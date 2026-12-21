/**
 * Auth Page Interactive Game Trailer:
 * Sleek dark-and-gold glassmorphic showcase featuring our crisp blocky
 * Roblox-style Robot Buddy demonstrating Python lessons, debugging, and
 * cyber-attack defense with live code typing, XP pops, and robot voice-over.
 */
(function (global) {
  'use strict';

  const SLIDE_DURATION = 4.6;
  const SLIDES = [
    {
      tag: 'CHAPTERS & QUIZZES',
      title: 'Learn Python by Playing',
      sub: 'Study interactive lessons with Buddy and level up!',
      code: ['name = "Coder"', 'print(f"Hi, {name}!")'],
      output: '>> Hi, Coder!  +100 XP ⭐',
      outColor: '#4ade80',
      voice: 'Welcome to CodeBuddy! Learn Python chapters with me and earn XP!'
    },
    {
      tag: 'DEBUGGING LAB',
      title: 'Squash Real Python Bugs',
      titleColor: '#38bdf8',
      sub: 'Fix broken snippets and master clean Python logic.',
      code: ['def heal(hp):', '    return hp + 1'],
      output: '>> ✅ Bug Squashed!  +1 💎',
      outColor: '#38bdf8',
      voice: 'Step into the Debugging Lab to fix broken Python code and collect gems!'
    },
    {
      tag: 'CYBER ATTACK EVENTS',
      title: 'Type Fast. Save the Office.',
      titleColor: '#fbbf24',
      sub: 'Beat the countdown timer when hackers strike!',
      code: ['if threat == True:', '    shield.activate()'],
      output: '>> 🛡️ Threat Blocked!  Lv. UP!',
      outColor: '#fbbf24',
      voice: 'Defend against surprise Cyber Attacks by typing Python fast! Ready to play?'
    }
  ];

  const TOTAL_DURATION = SLIDE_DURATION * SLIDES.length;

  const SYMBOLS = [
    { txt: 'print()', x: 0.12, y: 0.16, sp: 0.6, ph: 0.2 },
    { txt: 'def',     x: 0.88, y: 0.20, sp: 0.8, ph: 1.5 },
    { txt: 'for i',   x: 0.10, y: 0.82, sp: 0.7, ph: 2.7 },
    { txt: '{ }',     x: 0.88, y: 0.78, sp: 0.5, ph: 3.9 },
    { txt: '==',      x: 0.50, y: 0.10, sp: 0.9, ph: 4.8 }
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
    let lastSpokenSlide = -1;

    function speakSlide(idx) {
      if (!voiceEnabled || !userInteracted) return;
      const line = SLIDES[idx].voice;
      if (global.CodeBuddyAudio) {
        global.CodeBuddyAudio.speakRobot(line);
      } else if ('speechSynthesis' in global) {
        try {
          global.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(line);
          u.pitch = 1.48;
          u.rate = 1.1;
          global.speechSynthesis.speak(u);
        } catch (_) {}
      }
    }

    const unlock = () => {
      if (!userInteracted) {
        userInteracted = true;
        const cur = Math.floor(t / SLIDE_DURATION) % SLIDES.length;
        lastSpokenSlide = cur;
        speakSlide(cur);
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
          const cur = Math.floor(t / SLIDE_DURATION) % SLIDES.length;
          lastSpokenSlide = cur;
          speakSlide(cur);
        } else {
          voiceBtn.textContent = '🔇 Buddy Voice: OFF';
          if (global.CodeBuddyAudio) global.CodeBuddyAudio.stopVoice();
          else if ('speechSynthesis' in global) global.speechSynthesis.cancel();
        }
      });
    }

    function render() {
      // Sleek obsidian background matching login/signup
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 20, W * 0.5, H * 0.45, 310);
      bg.addColorStop(0, '#181c2b');
      bg.addColorStop(0.6, '#0a0d16');
      bg.addColorStop(1, '#040508');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle drifting Python symbols
      ctx.save();
      ctx.font = '700 12px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const s of SYMBOLS) {
        const sx = s.x * W + Math.cos(t * s.sp + s.ph) * 8;
        const sy = s.y * H + Math.sin(t * s.sp + s.ph) * 8;
        ctx.fillStyle = `rgba(255, 212, 59, ${0.14 + 0.1 * Math.sin(t * 2 + s.ph)})`;
        ctx.fillText(s.txt, sx, sy);
      }
      ctx.restore();

      const slideIdx = Math.floor(t / SLIDE_DURATION) % SLIDES.length;
      const localT = t % SLIDE_DURATION;
      const slide = SLIDES[slideIdx];
      const fade = Math.min(Math.min(1, localT / 0.35), Math.min(1, (SLIDE_DURATION - localT) / 0.35));

      ctx.save();
      ctx.globalAlpha = fade;

      // Top tag pill
      ctx.fillStyle = 'rgba(255, 212, 59, 0.12)';
      ctx.strokeStyle = 'rgba(255, 212, 59, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(W / 2 - 88, 28, 176, 24, 999);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFD43B';
      ctx.font = '800 10.5px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(slide.tag, W / 2, 40);

      // Headline & subtext
      ctx.fillStyle = slide.titleColor || '#f8fafc';
      ctx.font = '800 22px Inter, system-ui, sans-serif';
      ctx.fillText(slide.title, W / 2, 76);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 13px Inter, system-ui, sans-serif';
      ctx.fillText(slide.sub, W / 2, 102);

      // Glassmorphic dark IDE Terminal Card
      const cardX = 36;
      const cardY = 128;
      const cardW = W - 72;
      const cardH = 148;

      ctx.fillStyle = 'rgba(13, 18, 30, 0.92)';
      ctx.strokeStyle = 'rgba(255, 212, 59, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = 'rgba(255, 212, 59, 0.14)';
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 16);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Terminal dots
      ['#ef4444', '#FFD43B', '#22c55e'].forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(cardX + 20 + i * 14, cardY + 18, 4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Typewriter code lines
      const fullCode = slide.code.join('\n');
      const charsToShow = Math.floor(Math.min(1, localT / 1.9) * fullCode.length);
      const shownLines = fullCode.slice(0, charsToShow).split('\n');

      ctx.font = '600 14px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = 'left';
      shownLines.forEach((ln, i) => {
        ctx.fillStyle = i === 0 ? '#7dd3fc' : '#FFD43B';
        ctx.fillText(ln, cardX + 22, cardY + 52 + i * 24);
      });

      // Output badge appears after typing finishes
      const showOutput = localT >= 2.1;
      if (showOutput) {
        const pop = Math.min(1, (localT - 2.1) / 0.25);
        ctx.save();
        ctx.globalAlpha = fade * pop;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.beginPath();
        ctx.roundRect(cardX + 18, cardY + 102, cardW - 140, 30, 8);
        ctx.fill();

        ctx.fillStyle = slide.outColor;
        ctx.font = '700 13px "Cascadia Code", Consolas, monospace';
        ctx.fillText(slide.output, cardX + 28, cardY + 117);
        ctx.restore();
      }

      // Crisp Blocky Roblox-Style Buddy standing on the right of the IDE card!
      const bx = cardX + cardW - 58;
      const by = cardY + cardH + 46 + Math.sin(t * 4) * 3;

      // Ground glow under Buddy
      const glow = ctx.createRadialGradient(bx, by + 40, 2, bx, by + 40, 44);
      glow.addColorStop(0, 'rgba(255, 212, 59, 0.35)');
      glow.addColorStop(1, 'rgba(255, 212, 59, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(bx, by + 40, 44, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      const frames = showOutput
        ? sprites.anims.happy
        : sprites.anims.talk;

      if (frames && frames.length) {
        const f = frames[Math.floor(t * 5) % frames.length];
        const targetH = 98;
        const w = (f.width / f.height) * targetH;
        ctx.drawImage(f, bx - w / 2, by - targetH / 2, w, targetH);
      }

      // Slide indicator dots
      for (let i = 0; i < SLIDES.length; i++) {
        ctx.fillStyle = i === slideIdx ? '#FFD43B' : 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.arc(W / 2 - 16 + i * 16, H - 54, i === slideIdx ? 4.5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      if (barFill) {
        barFill.style.width = `${(t / TOTAL_DURATION) * 100}%`;
      }
    }

    global.RobotSprites.load().then((res) => {
      sprites = res;
      const tick = (now) => {
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;
        t += dt;
        if (t >= TOTAL_DURATION) {
          t = 0;
          lastSpokenSlide = -1;
        }
        const cur = Math.floor(t / SLIDE_DURATION) % SLIDES.length;
        if (userInteracted && cur !== lastSpokenSlide) {
          lastSpokenSlide = cur;
          speakSlide(cur);
        }
        render();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  document.addEventListener('DOMContentLoaded', initShowcase);
})(window);
