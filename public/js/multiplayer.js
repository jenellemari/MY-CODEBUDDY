/**
 * CodeBuddy Multiplayer & Sims-4 Social Engine
 * Uses Supabase Realtime (Presence + Broadcast) with BroadcastChannel fallback.
 */
(function (global) {
  'use strict';

  function createMultiplayer(opts) {
    const {
      supabaseUrl,
      supabaseKey,
      playerId,
      playerName,
      playerDesign,
      game,
      onPlayersChange,
      onChatMessage,
      onSocialEmote,
      onDuelInvite,
      onDuelStart,
      onDuelResult
    } = opts;

    let channel = null;
    let localBc = null;
    let connected = false;
    let lastSentAt = 0;
    let lastSentState = '';
    const peers = new Map();

    function notifyPeers() {
      if (onPlayersChange) {
        onPlayersChange(Array.from(peers.values()));
      }
    }

    function handleIncomingMove(payload) {
      if (!payload || payload.id === playerId) return;
      peers.set(payload.id, payload);
      game.upsertRemotePlayer(payload);
      notifyPeers();
    }

    function handleIncomingChat(payload) {
      if (!payload || !payload.text) return;
      if (payload.id !== playerId) {
        game.upsertRemotePlayer({
          id: payload.id,
          name: payload.name,
          bubble: payload.text
        });
      }
      if (onChatMessage) onChatMessage(payload);
    }

    function handleIncomingEmote(payload) {
      if (!payload || payload.fromId === playerId) return;
      if (payload.toId === playerId || !payload.toId) {
        if (onSocialEmote) onSocialEmote(payload);
      }
    }

    function connect() {
      // Local same-browser tab fallback
      if (typeof BroadcastChannel !== 'undefined') {
        localBc = new BroadcastChannel('codebuddy_office_local');
        localBc.onmessage = (ev) => {
          const msg = ev.data;
          if (!msg || !msg.type) return;
          if (msg.type === 'move') handleIncomingMove(msg.payload);
          else if (msg.type === 'chat') handleIncomingChat(msg.payload);
          else if (msg.type === 'emote') handleIncomingEmote(msg.payload);
          else if (msg.type === 'duel_invite' && msg.payload.toId === playerId && onDuelInvite) onDuelInvite(msg.payload);
          else if (msg.type === 'duel_accept' && (msg.payload.toId === playerId || msg.payload.fromId === playerId) && onDuelStart) onDuelStart(msg.payload);
          else if (msg.type === 'duel_win' && msg.payload.toId === playerId && onDuelResult) onDuelResult(msg.payload);
          else if (msg.type === 'leave' && msg.payload && msg.payload.id !== playerId) {
            peers.delete(msg.payload.id);
            game.removeRemotePlayer(msg.payload.id);
            notifyPeers();
          }
        };
      }

      if (!global.supabase || !supabaseUrl || !supabaseKey) {
        return;
      }

      const sb = global.supabase.createClient(supabaseUrl, supabaseKey);
      channel = sb.channel('codebuddy-office-arena', {
        config: {
          presence: { key: playerId },
          broadcast: { self: false }
        }
      });

      channel
        .on('presence', { event: 'sync' }, () => {
          const state = channel.presenceState();
          const activeIds = new Set();
          for (const key of Object.keys(state)) {
            const entries = state[key];
            if (!entries || !entries.length) continue;
            const p = entries[0];
            if (p.id === playerId) continue;
            activeIds.add(p.id);
            peers.set(p.id, p);
            game.upsertRemotePlayer(p);
          }
          for (const existingId of Array.from(peers.keys())) {
            if (!activeIds.has(existingId)) {
              peers.delete(existingId);
              game.removeRemotePlayer(existingId);
            }
          }
          notifyPeers();
        })
        .on('broadcast', { event: 'move' }, ({ payload }) => handleIncomingMove(payload))
        .on('broadcast', { event: 'chat' }, ({ payload }) => handleIncomingChat(payload))
        .on('broadcast', { event: 'emote' }, ({ payload }) => handleIncomingEmote(payload))
        .on('broadcast', { event: 'duel_invite' }, ({ payload }) => {
          if (payload && payload.toId === playerId && onDuelInvite) onDuelInvite(payload);
        })
        .on('broadcast', { event: 'duel_accept' }, ({ payload }) => {
          if (payload && (payload.toId === playerId || payload.fromId === playerId) && onDuelStart) onDuelStart(payload);
        })
        .on('broadcast', { event: 'duel_win' }, ({ payload }) => {
          if (payload && payload.toId === playerId && onDuelResult) onDuelResult(payload);
        })
        .subscribe(async (status) => {
          if (status === 'SUBSCRIBED') {
            connected = true;
            await channel.track({
              id: playerId,
              name: playerName,
              design: playerDesign,
              officeId: game.officeId,
              x: Math.round(game.player.x),
              y: Math.round(game.player.y),
              dir: game.player.dir,
              state: game.player.state
            });
          }
        });

      window.addEventListener('beforeunload', () => {
        if (localBc) {
          localBc.postMessage({ type: 'leave', payload: { id: playerId } });
        }
      });
    }

    function send(event, payload) {
      if (channel && connected) {
        channel.send({ type: 'broadcast', event, payload });
      }
      if (localBc) {
        localBc.postMessage({ type: event, payload });
      }
    }

    function syncPosition(force = false) {
      const now = performance.now();
      const x = Math.round(game.player.x);
      const y = Math.round(game.player.y);
      const key = `${game.officeId}:${x}:${y}:${game.player.dir}:${game.player.state}`;
      if (!force && (key === lastSentState || now - lastSentAt < 90)) return;
      lastSentAt = now;
      lastSentState = key;

      send('move', {
        id: playerId,
        name: playerName,
        design: playerDesign,
        officeId: game.officeId,
        x,
        y,
        dir: game.player.dir,
        state: game.player.state
      });
    }

    function sendChat(text) {
      const clean = String(text || '').trim().slice(0, 80);
      if (!clean) return;
      game.triggerBuddyState('talk', 3.0, clean);
      const payload = { id: playerId, name: playerName, text: clean };
      send('chat', payload);
      if (onChatMessage) onChatMessage(payload);
    }

    function sendEmote(toId, kind) {
      send('emote', {
        fromId: playerId,
        fromName: playerName,
        toId,
        kind
      });
    }

    function sendDuelInvite(toId, toName) {
      send('duel_invite', {
        fromId: playerId,
        fromName: playerName,
        toId,
        toName,
        qIdx: Math.floor(Math.random() * 100)
      });
    }

    function acceptDuel(invite) {
      const payload = {
        fromId: invite.fromId,
        fromName: invite.fromName,
        toId: playerId,
        toName: playerName,
        qIdx: invite.qIdx
      };
      send('duel_accept', payload);
      if (onDuelStart) onDuelStart(payload);
    }

    function sendDuelWin(opponentId) {
      send('duel_win', {
        winnerId: playerId,
        winnerName: playerName,
        toId: opponentId
      });
    }

    return {
      connect,
      syncPosition,
      sendChat,
      sendEmote,
      sendDuelInvite,
      acceptDuel,
      sendDuelWin,
      getPeers: () => Array.from(peers.values())
    };
  }

  global.CodeBuddyMultiplayer = { create: createMultiplayer };
})(window);
