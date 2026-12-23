/**
 * CodeBuddy Web Audio Chiptune Music & SFX Manager
 * Persists user preferences in localStorage ('codebuddy_audio_settings')
 * and synthesizes retro chiptune loops + game SFX without external audio files.
 */
(function (global) {
  'use strict';

  const SETTINGS_KEY = 'codebuddy_audio_settings';
  const DEFAULT_SETTINGS = {
    musicEnabled: true,
    musicVolume: 50,
    sfxEnabled: true,
    sfxVolume: 70,
    voiceEnabled: true,
    musicTrack: 'office'
  };

  // Frequencies (Hz) for simple retro melodies
  const TRACKS = {
    office: {
      tempoMs: 260,
      wave: 'triangle',
      notes: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46]
    },
    cyber: {
      tempoMs: 190,
      wave: 'square',
      notes: [440.0, 523.25, 659.25, 587.33, 440.0, 783.99, 659.25, 523.25]
    },
    chill: {
      tempoMs: 360,
      wave: 'sine',
      notes: [392.0, 493.88, 587.33, 493.88, 349.23, 440.0, 523.25, 440.0]
    }
  };

  let ctx = null;
  let loopTimer = null;
  let stepIdx = 0;

  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      return Object.assign({}, DEFAULT_SETTINGS, raw ? JSON.parse(raw) : {});
    } catch (_) {
      return Object.assign({}, DEFAULT_SETTINGS);
    }
  }

  function saveSettings(next) {
    const merged = Object.assign({}, loadSettings(), next);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
    return merged;
  }

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, durationSec, wave, gainVal) {
    const audio = ensureContext();
    if (!audio || gainVal <= 0.001) return;

    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = wave || 'triangle';
    osc.frequency.setValueAtTime(freq, audio.currentTime);

    gain.gain.setValueAtTime(0.001, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(gainVal, audio.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + durationSec);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + durationSec + 0.02);
  }

  function startMusic() {
    stopMusic();
    const s = loadSettings();
    if (!s.musicEnabled || s.musicVolume <= 0) return;

    ensureContext();
    const track = TRACKS[s.musicTrack] || TRACKS.office;
    stepIdx = 0;

    loopTimer = setInterval(() => {
      const cur = loadSettings();
      if (!cur.musicEnabled || cur.musicVolume <= 0) {
        stopMusic();
        return;
      }
      const activeTrack = TRACKS[cur.musicTrack] || TRACKS.office;
      const freq = activeTrack.notes[stepIdx % activeTrack.notes.length];
      stepIdx++;
      const vol = (cur.musicVolume / 100) * 0.08;
      playTone(freq, (activeTrack.tempoMs / 1000) * 0.8, activeTrack.wave, vol);
    }, track.tempoMs);
  }

  function stopMusic() {
    if (loopTimer) {
      clearInterval(loopTimer);
      loopTimer = null;
    }
  }

  function playSfx(type) {
    const s = loadSettings();
    if (!s.sfxEnabled || s.sfxVolume <= 0) return;
    const vol = (s.sfxVolume / 100) * 0.14;

    if (type === 'celebrate') {
      playTone(523.25, 0.12, 'triangle', vol);
      setTimeout(() => playTone(659.25, 0.12, 'triangle', vol), 90);
      setTimeout(() => playTone(783.99, 0.16, 'triangle', vol), 180);
      setTimeout(() => playTone(1046.5, 0.25, 'triangle', vol), 280);
    } else if (type === 'hurt') {
      playTone(220, 0.14, 'sawtooth', vol);
      setTimeout(() => playTone(155, 0.22, 'sawtooth', vol), 110);
    } else if (type === 'alert') {
      // Dramatic Cyber Attack red-alert siren (3-pulse klaxon)
      for (let i = 0; i < 3; i++) {
        const offset = i * 240;
        setTimeout(() => playTone(880, 0.11, 'sawtooth', vol * 0.9), offset);
        setTimeout(() => playTone(620, 0.11, 'sawtooth', vol * 0.85), offset + 110);
      }
    } else if (type === 'talk') {
      // Cute happy robot beep-boop warble
      const base = 580 + Math.random() * 140;
      playTone(base, 0.055, 'square', vol * 0.45);
      setTimeout(() => playTone(base * 1.25, 0.06, 'triangle', vol * 0.45), 55);
      setTimeout(() => playTone(base * 1.5, 0.07, 'square', vol * 0.4), 115);
    } else {
      playTone(740, 0.07, 'triangle', vol * 0.7);
    }
  }

  function stopVoice() {
    if ('speechSynthesis' in global) {
      global.speechSynthesis.cancel();
    }
  }

  function speakRobot(text) {
    const s = loadSettings();
    if (!s.voiceEnabled || !text) return;

    // Play cheerful robot chirp intro
    if (s.sfxEnabled && s.sfxVolume > 0) {
      playSfx('talk');
    }

    if (!('speechSynthesis' in global)) return;

    try {
      global.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.pitch = 1.48; // Cheerful, upbeat robotic pitch
      utter.rate = 1.12;  // Energetic tempo
      utter.volume = Math.max(0.15, Math.min(1, (s.sfxVolume || 70) / 100));

      const voices = global.speechSynthesis.getVoices();
      if (voices && voices.length) {
        const preferred = voices.find(v =>
          /en/i.test(v.lang) && /(google|microsoft|zira|david|samantha|natural)/i.test(v.name)
        ) || voices.find(v => /en/i.test(v.lang)) || voices[0];
        if (preferred) utter.voice = preferred;
      }

      global.speechSynthesis.speak(utter);
    } catch (_) {
      // Fallback already played via talk chirp
    }
  }

  global.CodeBuddyAudio = {
    loadSettings,
    saveSettings,
    startMusic,
    stopMusic,
    playSfx,
    speakRobot,
    stopVoice,
    isPlaying: () => !!loopTimer
  };
})(window);
