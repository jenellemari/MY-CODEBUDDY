/**
 * Auth Page Presentation Showcase (inspired by the Python Lesson card):
 * Buddy stands on the right with a pointer stick, talking and explaining
 * what CodeBuddy is about across 3 smooth looping slides + optional voice-over.
 */
(function (global) {
  'use strict';

  const SLIDE_DURATION = 4.6;
  const SLIDES = [
    {
      badge: 'CodeBuddy · Game Guide (1/3)',
      heading: 'Welcome to\nCodeBuddy!',
      body: 'Explore the top-down office with your Robot Buddy and master Python step by step.',
      code: 'buddy = "Ready!"\nprint(buddy)',
      voice: 'Welcome to CodeBuddy! Explore the office with me and master Python step by step!'
    },
    {
      badge: 'CodeBuddy · 3 Computers (2/3)',
      heading: 'Lessons &\nBug Fixing!',
      body: 'Use PC 1 for Python chapters & quizzes, and PC 2 to debug broken code!',
      code: 'def fix_bug(code):\n    return "Fixed!"',
      voice: 'Use PC 1 for Python lessons and quizzes, and PC 2 to squash tricky code bugs!'
    },
    {
      badge: 'CodeBuddy · Cyber Events (3/3)',
      heading: 'Stop Cyber\nAttacks!',
      body: 'Type defense code fast on PC 3 before time runs out to earn XP and Gems!',
      code: 'if threat:\n    shield("Safe!")',
      voice: 'Watch out for Cyber Attacks on PC 3! Type fast to defend the office and earn XP!'
    }
  ];

  const TOTAL_DURATION = SLIDE_DURATION * SLIDES.length;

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
        const curSlide = Math.floor(t / SLIDE_DURATION) % SLIDES.length;
        lastSpokenSlide = curSlide;
        speakSlide(curSlide);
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
          const curSlide = Math.floor(t / SLIDE_DURATION) % SLIDES.length;
          lastSpokenSlide = curSlide;
          speakSlide(curSlide);
        } else {
          voiceBtn.textContent = '🔇 Buddy Voice: OFF';
          if (global.CodeBuddyAudio) global.CodeBuddyAudio.stopVoice();
          else if ('speechSynthesis' in global) global.speechSynthesis.cancel();
        }
      });
    }

    function drawWrappedText(text, x, y, maxW, lineH) {
      const words = text.split(' ');
      let line = '';
      let cy = y;
      for (let i = 0; i < words.length; i++) {
        const test = line ? line + ' ' + words[i] : words[i];
        if (ctx.measureText(test).width > maxW && line) {
          ctx.fillText(line, x, cy);
          line = words[i];
          cy += lineH;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, x, cy);
    }

    function render() {
      // Dark outer frame matching login page
      ctx.fillStyle = '#070b14';
      ctx.fillRect(0, 0, W, H);

      const slideIdx = Math.floor(t / SLIDE_DURATION) % SLIDES.length;
      const localT = t % SLIDE_DURATION;
      const slide = SLIDES[slideIdx];

      // Smooth fade at slide transitions
      const fadeIn = Math.min(1, localT / 0.35);
      const fadeOut = Math.min(1, (SLIDE_DURATION - localT) / 0.35);
      const contentAlpha = Math.min(fadeIn, fadeOut);

      // Royal-blue game card frame (like the uploaded reference)
      const pad = 22;
      const cardX = pad;
      const cardY = 20;
      const cardW = W - pad * 2;
      const cardH = H - 72;

      const frameGrad = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
      frameGrad.addColorStop(0, '#2563eb');
      frameGrad.addColorStop(1, '#1e3a8a');

      ctx.save();
      ctx.shadowColor = 'rgba(255, 212, 59, 0.22)';
      ctx.shadowBlur = 22;
      ctx.fillStyle = frameGrad;
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 18);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Top header bar
      ctx.fillStyle = '#0f2557';
      ctx.beginPath();
      ctx.roundRect(cardX + 10, cardY + 10, cardW - 20, 42, 10);
      ctx.fill();

      // Stylized Python emblem on header
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(cardX + 20, cardY + 18, 16, 14, 4);
      ctx.fill();
      ctx.fillStyle = '#FFD43B';
      ctx.beginPath();
      ctx.roundRect(cardX + 28, cardY + 26, 16, 14, 4);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 15px Inter, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(slide.badge, cardX + 54, cardY + 31);

      // Inner light presentation board
      const boardX = cardX + 14;
      const boardY = cardY + 62;
      const boardW = cardW - 28;
      const boardH = cardH - 76;

      ctx.fillStyle = '#eef4ff';
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(boardX, boardY, boardW, boardH, 12);
      ctx.fill();
      ctx.stroke();

      // Slide text + code on left side of board
      ctx.save();
      ctx.globalAlpha = contentAlpha;

      const textX = boardX + 20;
      const maxTextW = 248;

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 22px Inter, system-ui, sans-serif';
      const headLines = slide.heading.split('\n');
      headLines.forEach((hl, i) => {
        ctx.fillText(hl, textX, boardY + 32 + i * 26);
      });

      ctx.fillStyle = '#334155';
      ctx.font = '600 13.5px Inter, system-ui, sans-serif';
      drawWrappedText(slide.body, textX, boardY + 94, maxTextW, 19);

      // Dark code snippet box
      const codeY = boardY + 158;
      ctx.fillStyle = '#0b132b';
      ctx.strokeStyle = '#1e3a8a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(textX, codeY, 245, 72, 10);
      ctx.fill();
      ctx.stroke();

      ctx.font = '600 13.5px "Cascadia Code", Consolas, monospace';
      slide.code.split('\n').forEach((cl, i) => {
        ctx.fillStyle = i === 0 ? '#7dd3fc' : '#FFD43B';
        ctx.fillText(cl, textX + 14, codeY + 25 + i * 22);
      });
      ctx.restore();

      // Robot Buddy on the right side holding a pointer stick!
      const bx = boardX + boardW - 84;
      const by = boardY + boardH - 80 + Math.sin(t * 4) * 3;

      // Exclamation / excitement sparks above head
      const sparkPulse = 0.65 + 0.35 * Math.sin(t * 7);
      ctx.save();
      ctx.globalAlpha = sparkPulse;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.roundRect(bx - 14, by - 92, 7, 18, 3);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.roundRect(bx + 6, by - 88, 6, 15, 3);
      ctx.fill();
      ctx.restore();

      // Pointer stick aimed toward the code box
      ctx.save();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 24, by + 6);
      ctx.lineTo(bx - 82, by - 26 + Math.sin(t * 5) * 4);
      ctx.stroke();
      ctx.restore();

      // Draw Buddy sprite
      const frames = (sprites.anims.talk && sprites.anims.talk.length)
        ? sprites.anims.talk
        : (sprites.anims.happy || sprites.anims.idle);
      if (frames && frames.length) {
        const f = frames[Math.floor(t * 6) % frames.length];
        const targetH = 122;
        const w = (f.width / f.height) * targetH;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(f, bx - w / 2, by - targetH / 2, w, targetH);
        ctx.restore();
      }

      // Slide indicator dots at bottom of board
      for (let i = 0; i < SLIDES.length; i++) {
        ctx.fillStyle = i === slideIdx ? '#2563eb' : '#cbd5e1';
        ctx.beginPath();
        ctx.arc(boardX + boardW / 2 - 16 + i * 16, boardY + boardH - 14, 4, 0, Math.PI * 2);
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
        const curSlide = Math.floor(t / SLIDE_DURATION) % SLIDES.length;
        if (userInteracted && curSlide !== lastSpokenSlide) {
          lastSpokenSlide = curSlide;
          speakSlide(curSlide);
        }
        render();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  document.addEventListener('DOMContentLoaded', initShowcase);
})(window);
