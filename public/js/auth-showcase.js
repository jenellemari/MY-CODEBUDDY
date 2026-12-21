/**
 * Auth Page Seamless Pixel-Art Showcase:
 * 1) Buddy looks at a floating futuristic Python lesson
 * 2) Points at highlighted code examples
 * 3) Thinks with a hand on its chin
 * 4) Smiles with a lightbulb "Aha!" moment & welcomes the user (with voice)
 */
(function (global) {
  'use strict';

  const DURATION = 9.6;
  const WELCOME_LINE = 'Aha! I got it! Welcome to CodeBuddy! Ready to learn Python?';

  const FLOATING_SYMBOLS = [
    { text: 'print()',  x: 0.14, y: 0.18, speed: 0.7, phase: 0.0, size: 13 },
    { text: 'x = 42',   x: 0.82, y: 0.22, speed: 0.9, phase: 1.4, size: 13 },
    { text: 'for',      x: 0.12, y: 0.62, speed: 0.8, phase: 2.3, size: 12 },
    { text: '{ }',      x: 0.86, y: 0.56, speed: 0.6, phase: 3.1, size: 15 },
    { text: '[ ]',      x: 0.20, y: 0.80, speed: 0.75, phase: 4.2, size: 14 },
    { text: 'def()',    x: 0.78, y: 0.78, speed: 0.85, phase: 5.0, size: 12 }
  ];

  const LESSON_LINES = [
    { text: 'for i in range(3):', highlightAt: 2.3 },
    { text: '    print("CodeBuddy")', highlightAt: 3.1 },
    { text: '# Output: 3x Ready!', highlightAt: 3.9 }
  ];

  function easeInOut(x) {
    const c = Math.max(0, Math.min(1, x));
    return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
  }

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
        if (t >= 7.0 && !spokeThisLoop) {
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
          t = 7.05;
          spokeThisLoop = true;
          speakWelcome();
        } else {
          voiceBtn.textContent = '🔇 Buddy Voice: OFF';
          if (global.CodeBuddyAudio) global.CodeBuddyAudio.stopVoice();
          else if ('speechSynthesis' in global) global.speechSynthesis.cancel();
        }
      });
    }

    function drawFuturisticBackdrop(time) {
      // Deep dark futuristic slate-obsidian gradient
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.42, 20, W * 0.5, H * 0.45, 320);
      bg.addColorStop(0, '#161b2e');
      bg.addColorStop(0.55, '#090d18');
      bg.addColorStop(1, '#03050a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle futuristic floor grid
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 212, 59, 0.06)';
      ctx.lineWidth = 1;
      const horizonY = H * 0.68;
      for (let i = -6; i <= 6; i++) {
        ctx.beginPath();
        ctx.moveTo(W * 0.5 + i * 32, horizonY);
        ctx.lineTo(W * 0.5 + i * 95, H);
        ctx.stroke();
      }
      for (let r = 0; r < 5; r++) {
        const y = horizonY + Math.pow(r / 4, 1.5) * (H - horizonY);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      ctx.restore();

      // Floating Python symbols (print(), variables, loops, brackets)
      ctx.save();
      ctx.font = '700 13px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const sym of FLOATING_SYMBOLS) {
        const sx = sym.x * W + Math.cos(time * sym.speed * 0.6 + sym.phase) * 8;
        const sy = sym.y * H + Math.sin(time * sym.speed + sym.phase) * 10;
        const pulse = 0.25 + 0.2 * Math.sin(time * 2 + sym.phase);

        ctx.fillStyle = `rgba(255, 212, 59, ${pulse})`;
        ctx.font = `700 ${sym.size}px "Cascadia Code", Consolas, monospace`;
        ctx.fillText(sym.text, sx, sy);
      }
      ctx.restore();
    }

    function drawFloatingLesson(time) {
      const lx = W * 0.44;
      const ly = 58 + Math.sin(time * 2.1) * 4;
      const lw = 250;
      const lh = 132;

      ctx.save();
      // Outer yellow holographic glow
      ctx.shadowColor = 'rgba(255, 212, 59, 0.28)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = 'rgba(11, 17, 32, 0.92)';
      ctx.strokeStyle = 'rgba(255, 212, 59, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(lx, ly, lw, lh, 14);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Lesson header bar
      ctx.fillStyle = 'rgba(255, 212, 59, 0.12)';
      ctx.beginPath();
      ctx.roundRect(lx + 1, ly + 1, lw - 2, 28, [13, 13, 0, 0]);
      ctx.fill();

      ctx.fillStyle = '#FFD43B';
      ctx.font = '700 11px Inter, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚡ PYTHON LESSON · LOOPS', lx + 14, ly + 15);

      // Code lines with sequential yellow highlight during "Pointing" phase
      ctx.font = '600 12.5px "Cascadia Code", Consolas, monospace';
      LESSON_LINES.forEach((line, idx) => {
        const rowY = ly + 52 + idx * 24;
        const active = time >= line.highlightAt && time < 7.0;
        if (active) {
          ctx.fillStyle = 'rgba(255, 212, 59, 0.14)';
          ctx.beginPath();
          ctx.roundRect(lx + 10, rowY - 10, lw - 20, 20, 5);
          ctx.fill();
        }
        ctx.fillStyle = active ? '#FFD43B' : '#cbd5e1';
        ctx.fillText(line.text, lx + 16, rowY);
      });

      ctx.restore();
      return { x: lx, y: ly, w: lw, h: lh };
    }

    function drawPixelPointerAndChin(cx, cy, time, lessonBox) {
      // Phase 2 (2.2s - 4.6s): Pointing at code examples
      if (time >= 2.2 && time < 4.6) {
        const p = easeInOut(Math.min(1, (time - 2.2) / 0.45));
        const targetIdx = time < 3.1 ? 0 : time < 3.9 ? 1 : 2;
        const tx = lessonBox.x + 14;
        const ty = lessonBox.y + 52 + targetIdx * 24;
        const sx = cx + 34;
        const sy = cy - 8;
        const ex = sx + (tx - sx) * p;
        const ey = sy + (ty - sy) * p;

        ctx.save();
        ctx.strokeStyle = 'rgba(255, 212, 59, 0.75)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.setLineDash([]);

        // Glowing pointer dot
        ctx.fillStyle = '#FFD43B';
        ctx.beginPath();
        ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Phase 3 (4.6s - 7.0s): Thinking with hand on chin + thought bubble
      if (time >= 4.6 && time < 7.0) {
        const bob = Math.sin(time * 4) * 2.5;
        // Pixel-art hand raised to chin
        ctx.save();
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(cx + 8, cy + 4 + bob, 14, 10, 3);
        ctx.fill();
        ctx.stroke();

        // Thought dots & "?" bubble
        const pulse = 0.75 + 0.25 * Math.sin(time * 5);
        ctx.globalAlpha = pulse;
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#FFD43B';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(cx - 24, cy - 58, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.roundRect(cx - 56, cy - 102, 54, 34, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FFD43B';
        ctx.font = '800 16px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('hmm?', cx - 29, cy - 85);
        ctx.restore();
      }

      // Phase 4 (7.0s - 9.6s): Smiles + Lightbulb "Aha!" solution moment
      if (time >= 7.0) {
        const local = time - 7.0;
        const pop = easeInOut(Math.min(1, local / 0.35));

        ctx.save();
        // Lightbulb badge above head
        ctx.globalAlpha = pop;
        ctx.fillStyle = '#FFD43B';
        ctx.shadowColor = 'rgba(255, 212, 59, 0.8)';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(cx, cy - 82, 16 * pop, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 16px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('💡', cx, cy - 81);

        // Welcome banner at bottom
        ctx.fillStyle = 'rgba(11, 17, 32, 0.94)';
        ctx.strokeStyle = 'rgba(255, 212, 59, 0.65)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(64, H - 116, W - 128, 56, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FFD43B';
        ctx.font = '800 15px Inter, system-ui, sans-serif';
        ctx.fillText('Aha! Solution understood! Welcome to CodeBuddy!', cx + (W / 2 - cx), H - 94);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '500 12px Inter, system-ui, sans-serif';
        ctx.fillText('Sign in to start your Python adventure.', W / 2, H - 74);
        ctx.restore();
      }
    }

    function render() {
      drawFuturisticBackdrop(t);
      const lessonBox = drawFloatingLesson(t);

      // Seamless loop: Buddy stays on left-front, gently moves slightly forward during Smile
      const smileMix = t >= 7.0
        ? easeInOut(Math.min(1, (t - 7.0) / 0.5)) * (t > 9.1 ? easeInOut((9.6 - t) / 0.5) : 1)
        : 0;

      const bx = W * 0.24 + smileMix * (W * 0.04);
      const by = H * 0.57 + Math.sin(t * 2.4) * 4;
      const targetH = 114 + smileMix * 16;

      // Ground glow under Buddy
      const glow = ctx.createRadialGradient(bx, by + 48, 4, bx, by + 48, 58);
      glow.addColorStop(0, 'rgba(255, 212, 59, 0.35)');
      glow.addColorStop(1, 'rgba(255, 212, 59, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(bx, by + 48, 56, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      // Choose crisp pixel-art sprite frame per stage
      let frames = sprites.anims.idle;
      if (t >= 7.0) {
        frames = (sprites.anims.happy && sprites.anims.happy.length)
          ? sprites.anims.happy
          : sprites.anims.portrait;
      } else if (t >= 2.2 && t < 4.6) {
        frames = (sprites.anims.talk && sprites.anims.talk.length)
          ? sprites.anims.talk
          : sprites.anims.idle;
      } else if (t >= 4.6 && t < 7.0) {
        frames = (sprites.anims.idle && sprites.anims.idle.length)
          ? sprites.anims.idle
          : sprites.anims.talk;
      }

      if (frames && frames.length) {
        const f = frames[Math.floor(t * 5) % frames.length];
        const w = (f.width / f.height) * targetH;
        ctx.save();
        ctx.imageSmoothingEnabled = false; // Keep pixel art razor sharp
        // Subtle thoughtful tilt during Phase 3
        if (t >= 4.6 && t < 7.0) {
          ctx.translate(bx, by);
          ctx.rotate(-0.05 * Math.sin((t - 4.6) * 2));
          ctx.drawImage(f, -w / 2, -targetH / 2, w, targetH);
        } else {
          ctx.drawImage(f, bx - w / 2, by - targetH / 2, w, targetH);
        }
        ctx.restore();
      }

      drawPixelPointerAndChin(bx, by, t, lessonBox);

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
        if (prevT < 7.0 && t >= 7.0 && userInteracted && !spokeThisLoop) {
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
