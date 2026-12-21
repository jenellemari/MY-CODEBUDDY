/**
 * Auth Page Sleek Showcase:
 * Minimalist dark-and-gold holographic animation matching the login/signup design
 * (no 2D game map) with a floating Buddy greeting & voice-over.
 */
(function (global) {
  'use strict';

  const DURATION = 9.0;
  const WELCOME_LINE = 'Hi there! Welcome to CodeBuddy! Ready to learn Python together?';
  const CODE_LINES = [
    'buddy = CodeBuddy(mode="learn")',
    'buddy.practice("Python")',
    'print("Welcome, Coder!")'
  ];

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

    const particles = Array.from({ length: 22 }, (_, i) => ({
      x: (i * 73) % W,
      y: (i * 97) % H,
      r: 1.2 + (i % 3) * 0.9,
      speed: 10 + (i % 5) * 6,
      alpha: 0.18 + (i % 4) * 0.12
    }));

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
        if (t >= 4.5 && !spokeThisLoop) {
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
          t = 4.6;
          spokeThisLoop = true;
          speakWelcome();
        } else {
          voiceBtn.textContent = '🔇 Buddy Voice: OFF';
          if (global.CodeBuddyAudio) global.CodeBuddyAudio.stopVoice();
          else if ('speechSynthesis' in global) global.speechSynthesis.cancel();
        }
      });
    }

    function drawBackdrop(dt) {
      // Deep obsidian gradient matching login/signup
      const bg = ctx.createRadialGradient(W / 2, H * 0.44, 15, W / 2, H * 0.44, 290);
      bg.addColorStop(0, '#1e1b10');
      bg.addColorStop(0.45, '#0d0f14');
      bg.addColorStop(1, '#050505');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle rising gold/blue bokeh particles
      for (const p of particles) {
        p.y -= p.speed * dt;
        if (p.y < -10) p.y = H + 10;
        ctx.fillStyle = p.r > 2
          ? `rgba(255, 212, 59, ${p.alpha})`
          : `rgba(56, 189, 248, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawOrbitalRings(cx, cy, radius, time) {
      ctx.save();
      ctx.translate(cx, cy);

      // Outer golden ring
      ctx.rotate(time * 0.45);
      ctx.strokeStyle = 'rgba(255, 212, 59, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, radius * 0.42, 0.25, 0, Math.PI * 2);
      ctx.stroke();

      // Inner Python-blue ring
      ctx.rotate(-time * 0.9);
      ctx.strokeStyle = 'rgba(48, 105, 152, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 0.82, radius * 0.34, -0.35, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    }

    function drawCodeCard(alpha, time) {
      if (alpha <= 0.02) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      const cw = 330;
      const ch = 112;
      const cx = (W - cw) / 2;
      const cy = H - ch - 62;

      ctx.fillStyle = 'rgba(20, 20, 20, 0.92)';
      ctx.strokeStyle = 'rgba(255, 212, 59, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, ch, 14);
      ctx.fill();
      ctx.stroke();

      // Window dots
      ['#ef4444', '#FFD43B', '#22c55e'].forEach((c, idx) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(cx + 18 + idx * 14, cy + 16, 4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Typed code lines
      const totalChars = Math.floor(Math.min(1, time / 3.6) * 78);
      let remaining = totalChars;
      ctx.font = '600 12.5px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      CODE_LINES.forEach((line, idx) => {
        const shown = line.slice(0, Math.max(0, remaining));
        remaining -= line.length;
        ctx.fillStyle = idx === 2 ? '#FFD43B' : '#cbd5e1';
        ctx.fillText(shown, cx + 18, cy + 44 + idx * 22);
      });

      ctx.restore();
    }

    function render(dt) {
      drawBackdrop(dt);

      const cx = W / 2;
      const isWelcome = t >= 4.5;
      const cy = isWelcome ? H * 0.43 : H * 0.34;
      const floatY = Math.sin(t * 2.6) * 7;

      // Soft golden halo behind Buddy
      const halo = ctx.createRadialGradient(cx, cy + floatY, 10, cx, cy + floatY, isWelcome ? 135 : 95);
      halo.addColorStop(0, 'rgba(255, 212, 59, 0.28)');
      halo.addColorStop(1, 'rgba(255, 212, 59, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy + floatY, isWelcome ? 135 : 95, 0, Math.PI * 2);
      ctx.fill();

      drawOrbitalRings(cx, cy + floatY, isWelcome ? 115 : 88, t);

      // Buddy sprite (smoothly scales up when welcoming)
      const scale = isWelcome
        ? 110 + 42 * Math.min(1, (t - 4.5) / 0.6)
        : 108;
      const frames = (isWelcome && sprites.anims.portrait && sprites.anims.portrait.length)
        ? sprites.anims.portrait
        : (sprites.anims.happy && sprites.anims.happy.length ? sprites.anims.happy : sprites.anims.idle);

      if (frames && frames.length) {
        const f = frames[Math.floor(t * 5) % frames.length];
        const w = (f.width / f.height) * scale;
        ctx.drawImage(f, cx - w / 2, cy + floatY - scale / 2, w, scale);
      }

      if (!isWelcome) {
        // Phase 1: Minimalist Python code card
        const cardAlpha = t < 3.9 ? Math.min(1, t / 0.5) : Math.max(0, (4.5 - t) / 0.6);
        drawCodeCard(cardAlpha, t);
      } else {
        // Phase 2: Sleek Welcome Greeting
        const local = t - 4.5;
        const alpha = Math.min(1, local / 0.45);
        ctx.save();
        ctx.globalAlpha = alpha;

        ctx.fillStyle = 'rgba(20, 20, 20, 0.92)';
        ctx.strokeStyle = 'rgba(255, 212, 59, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(68, H - 144, W - 136, 76, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FFD43B';
        ctx.font = '800 17px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Hi! Welcome to CodeBuddy 👋', cx, H - 116);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '500 13px Inter, system-ui, sans-serif';
        ctx.fillText('Your AI companion for mastering Python.', cx, H - 90);

        ctx.restore();
      }

      if (barFill) {
        barFill.style.width = `${(t / DURATION) * 100}%`;
      }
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
        if (prevT < 4.5 && t >= 4.5 && userInteracted && !spokeThisLoop) {
          spokeThisLoop = true;
          speakWelcome();
        }
        render(dt);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  document.addEventListener('DOMContentLoaded', initShowcase);
})(window);
