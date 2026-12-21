/**
 * Auth Page Animated Showcase:
 * 1) Buddy studying Python at PC 1
 * 2) Buddy fixing a buggy PC 2
 * 3) Big Buddy zooming to the front to say "HI!" and welcome the user with voice!
 */
(function (global) {
  'use strict';

  const DURATION = 11.0; // seconds per loop
  const WELCOME_LINE = 'Hi there! Welcome to CodeBuddy! Ready to learn Python together?';

  function initShowcase() {
    const canvas = document.getElementById('auth-showcase-canvas');
    const barFill = document.getElementById('showcase-bar-fill');
    const voiceBtn = document.getElementById('showcase-voice-btn');
    if (!canvas || !global.RobotSprites) return;

    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    let sprites = { loaded: false, anims: {} };
    let t = 0;
    let lastTs = performance.now();
    let voiceEnabled = true;
    let userInteracted = false;
    let spokeThisLoop = false;

    function speakWelcome() {
      if (!voiceEnabled) return;
      if (global.CodeBuddyAudio) {
        global.CodeBuddyAudio.speakRobot(WELCOME_LINE);
      } else if ('speechSynthesis' in global) {
        try {
          global.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(WELCOME_LINE);
          u.pitch = 1.48;
          u.rate = 1.1;
          global.speechSynthesis.speak(u);
        } catch (_) {}
      }
    }

    const unlock = () => {
      if (!userInteracted) {
        userInteracted = true;
        if (t >= 6.8 && !spokeThisLoop) {
          spokeThisLoop = true;
          speakWelcome();
        }
      }
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });

    if (voiceBtn) {
      voiceBtn.addEventListener('click', () => {
        userInteracted = true;
        voiceEnabled = !voiceEnabled;
        if (voiceEnabled) {
          voiceBtn.textContent = '🔊 Buddy Voice: ON';
          t = 6.9; // Jump to Big Buddy welcome and speak!
          spokeThisLoop = true;
          speakWelcome();
        } else {
          voiceBtn.textContent = '🔇 Buddy Voice: OFF';
          if (global.CodeBuddyAudio) global.CodeBuddyAudio.stopVoice();
          else if ('speechSynthesis' in global) global.speechSynthesis.cancel();
        }
      });
    }

    function drawMiniOffice(ctx, elapsed) {
      // Tiled floor
      const tile = 36;
      for (let y = 96; y < H; y += tile) {
        for (let x = 0; x < W; x += tile) {
          ctx.fillStyle = (((x / tile) + (y / tile)) % 2 === 0) ? '#1c2b4f' : '#172444';
          ctx.fillRect(x, y, tile, tile);
        }
      }
      // Back wall
      ctx.fillStyle = '#0f1a36';
      ctx.fillRect(0, 0, W, 96);
      ctx.fillStyle = '#253969';
      ctx.fillRect(0, 92, W, 6);

      // Night windows
      [70, 350].forEach(wx => {
        ctx.fillStyle = '#091124';
        ctx.fillRect(wx, 18, 120, 56);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(wx + 22, 34, 5, 5);
        ctx.fillRect(wx + 74, 42, 5, 5);
      });

      // PC 1 (Study Python)
      drawDesk(ctx, 150, 175, '#2563eb', 'Py', false);
      // PC 2 (Debug / Fix)
      const isBuggy = elapsed >= 3.5 && elapsed < 5.4;
      const isFixed = elapsed >= 5.4 && elapsed < 6.8;
      drawDesk(ctx, 390, 175, isBuggy ? '#ef4444' : isFixed ? '#22c55e' : '#06b6d4', isBuggy ? '🐞' : isFixed ? '✅' : '</>', isBuggy);
    }

    function drawDesk(ctx, x, y, screenColor, icon, shake) {
      const sx = shake ? Math.sin(t * 45) * 3 : 0;
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.roundRect(x - 65, y - 22, 130, 50, 8);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(x - 32 + sx, y - 48, 64, 40, 6);
      ctx.fill();
      ctx.fillStyle = screenColor;
      ctx.beginPath();
      ctx.roundRect(x - 27 + sx, y - 43, 54, 30, 4);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(icon, x + sx, y - 28);
    }

    function drawFrame(frames, idx, cx, cy, targetH) {
      if (!frames || !frames.length) return;
      const f = frames[idx % frames.length];
      const w = (f.width / f.height) * targetH;
      ctx.drawImage(f, cx - w / 2, cy - targetH / 2, w, targetH);
    }

    function render() {
      ctx.clearRect(0, 0, W, H);

      // Top brand badge
      if (t < 6.8) {
        drawMiniOffice(ctx, t);

        if (t < 3.5) {
          // Scene 1: Studying Python at PC 1
          const bx = t < 1.0 ? 270 - (t * 120) : 150;
          const by = 245;
          const frames = t < 1.0 ? sprites.anims.walk : sprites.anims.idle;
          drawFrame(frames, Math.floor(t * 8), bx, by, 68);

          // Floating Python snippet
          const floatY = 108 - ((t * 14) % 18);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
          ctx.beginPath();
          ctx.roundRect(72, floatY, 156, 26, 8);
          ctx.fill();
          ctx.fillStyle = '#FFD43B';
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('print("Learning!")', 150, floatY + 13);

          drawCaption(ctx, '📚 Buddy studies Python lessons at PC 1');
        } else {
          // Scene 2: Running to PC 2 & Fixing the Bug
          const local = t - 3.5;
          const bx = local < 1.1 ? 150 + (local / 1.1) * 240 : 390;
          const by = 245;
          const isFixed = t >= 5.4;
          const frames = local < 1.1
            ? sprites.anims.run
            : isFixed ? sprites.anims.happy : sprites.anims.talk;
          drawFrame(frames, Math.floor(t * 10), bx, by, 68);

          if (isFixed) {
            ctx.fillStyle = 'rgba(20, 83, 45, 0.9)';
            ctx.beginPath();
            ctx.roundRect(330, 96, 120, 26, 8);
            ctx.fill();
            ctx.fillStyle = '#86efac';
            ctx.font = 'bold 12px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('✅ Bug Fixed!', 390, 109);
          }

          drawCaption(ctx, '🐞 Debugging code & defending against Cyber Attacks');
        }
      } else {
        // Scene 3: Big Buddy comes to the front and says HI!
        const local = t - 6.8;
        const progress = Math.min(1, local / 0.7);
        const scale = 0.55 + 0.45 * progress; // Zooms forward!

        // Spotlight backdrop
        const bg = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 280);
        bg.addColorStop(0, '#1e3a8a');
        bg.addColorStop(1, '#091326');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // Sparkle stars
        ctx.fillStyle = '#FFD43B';
        for (let i = 0; i < 6; i++) {
          const sx = 70 + ((i * 83) % (W - 140));
          const sy = 55 + Math.sin(t * 3 + i) * 18 + (i % 2) * 140;
          ctx.beginPath();
          ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }

        const bigFrames = (sprites.anims.portrait && sprites.anims.portrait.length)
          ? sprites.anims.portrait
          : sprites.anims.happy;
        const bounce = Math.sin(t * 7) * 6;
        drawFrame(bigFrames, Math.floor(t * 6), W / 2, H / 2 + 24 + bounce, 185 * scale);

        // Speech bubble
        if (local > 0.35) {
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#FFD43B';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(54, 28, W - 108, 66, 16);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 16px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('👋 "Hi! Welcome to CodeBuddy!"', W / 2, 50);
          ctx.font = '600 13px system-ui, sans-serif';
          ctx.fillStyle = '#334155';
          ctx.fillText('Ready to learn Python together?', W / 2, 72);
        }
      }

      if (barFill) {
        barFill.style.width = `${(t / DURATION) * 100}%`;
      }
    }

    function drawCaption(ctx, text) {
      ctx.fillStyle = 'rgba(9, 19, 38, 0.86)';
      ctx.beginPath();
      ctx.roundRect(24, 18, W - 48, 34, 10);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, W / 2, 35);
    }

    global.RobotSprites.load().then((res) => {
      sprites = res;
      const tick = (now) => {
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;
        const prevT = t;
        t += dt;
        if (t >= DURATION) {
          t = 0;
          spokeThisLoop = false;
        }
        // Trigger voice when entering Scene 3 (if user has interacted)
        if (prevT < 6.8 && t >= 6.8 && userInteracted && !spokeThisLoop) {
          spokeThisLoop = true;
          speakWelcome();
        }
        render();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  document.addEventListener('DOMContentLoaded', initShowcase);
})(window);
