<?php
require_once __DIR__ . '/../lib/auth.php';
$user = require_login();
$userKey = preg_replace('/[^a-zA-Z0-9_-]/', '_', $user['email'] ?? 'player');
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Play Office Arena | CodeBuddy</title>
  <link rel="stylesheet" href="/css/play.css">
</head>
<body>
  <div class="arena-shell">
    <!-- Top HUD -->
    <header class="hud-bar">
      <div class="hud-left">
        <div class="hud-avatar">
          <canvas id="hud-avatar-canvas" width="44" height="44"></canvas>
        </div>
        <div class="hud-stats">
          <div class="hud-hearts" id="hud-hearts" aria-label="Health">❤️❤️❤️</div>
          <div class="hud-meta">
            <span id="hud-level">Lv. 1 Programmer Buddy</span>
            <span class="badge-xp" id="hud-xp">⭐ 0 XP</span>
            <span class="badge-gem" id="hud-gems">💎 0</span>
          </div>
        </div>
      </div>

      <div class="hud-right">
        <div class="minimap-box">
          <div class="minimap-title">Office</div>
          <canvas id="minimap-canvas" width="120" height="72"></canvas>
        </div>
        <a class="btn-back" href="/settings">⚙ Settings</a>
        <a class="btn-back" href="/dashboard">← Dashboard</a>
      </div>
    </header>

    <!-- Top-Down Office Canvas -->
    <div class="viewport-wrap">
      <canvas id="office-canvas" width="960" height="580"></canvas>

      <!-- Pokemon-style Buddy Dialogue Box -->
      <div class="dialogue-box hidden" id="dialogue-box">
        <canvas class="dialogue-portrait" id="dialogue-portrait" width="56" height="56"></canvas>
        <div class="dialogue-content">
          <div class="dialogue-name">Programmer Buddy</div>
          <div class="dialogue-text" id="dialogue-text">Hey! Ready to write some Python?</div>
        </div>
        <div class="dialogue-actions">
          <button class="dlg-btn" id="dlg-chat-btn" type="button">Chat</button>
          <button class="dlg-btn secondary" id="dlg-close-btn" type="button">OK</button>
        </div>
      </div>
    </div>

    <!-- Controls & Quick Access Bar -->
    <footer class="controls-bar">
      <div>
        Move: <kbd>WASD</kbd> / <kbd>Arrows</kbd> · Sprint: <kbd>Shift</kbd> · Interact: <kbd>E</kbd> · Talk: <kbd>T</kbd>
      </div>
      <div class="quick-pc-btns">
        <button class="quick-btn" type="button" data-pc="pc1">💻 PC 1: Lesson</button>
        <button class="quick-btn" type="button" data-pc="pc2">🐞 PC 2: Debug</button>
        <button class="quick-btn" type="button" data-pc="pc3">⚡ PC 3: Event</button>
      </div>
    </footer>
  </div>

  <!-- Shared Modal Backdrop -->
  <div class="modal-backdrop hidden" id="modal-backdrop">
    <div class="game-modal" id="game-modal">
      <div class="modal-header">
        <h2 class="modal-title" id="modal-title">Computer Terminal</h2>
        <button class="modal-close" id="modal-close-btn" type="button" aria-label="Close">✕</button>
      </div>
      <div class="modal-body" id="modal-body"></div>
    </div>
  </div>

  <script src="/js/audio.js"></script>
  <script src="/js/sprites.js"></script>
  <script src="/js/game-data.js"></script>
  <script src="/js/play-engine.js"></script>
  <script>
    (function () {
      'use strict';

      const STORAGE_KEY = 'codebuddy_progress_<?= e($userKey) ?>';
      const defaultState = { hp: 3, maxHp: 3, xp: 0, gems: 0, completedLessons: [], debugsCleared: 0, eventsWon: 0 };
      let state = Object.assign({}, defaultState, JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));

      function escapeHtml(str) {
        return String(str ?? '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      function saveState() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        updateHUD();
      }

      function getLevel(xp) {
        return Math.floor(xp / 250) + 1;
      }

      function updateHUD() {
        const hearts = '❤️'.repeat(Math.max(0, state.hp)) + '🖤'.repeat(Math.max(0, state.maxHp - state.hp));
        document.getElementById('hud-hearts').textContent = hearts;
        document.getElementById('hud-level').textContent = `Lv. ${getLevel(state.xp)} Programmer Buddy`;
        document.getElementById('hud-xp').textContent = `⭐ ${state.xp} XP`;
        document.getElementById('hud-gems').textContent = `💎 ${state.gems}`;
      }

      const dialogueBox = document.getElementById('dialogue-box');
      const dialogueText = document.getElementById('dialogue-text');
      const dialoguePortrait = document.getElementById('dialogue-portrait');
      const modalBackdrop = document.getElementById('modal-backdrop');
      const gameModal = document.getElementById('game-modal');
      const modalTitle = document.getElementById('modal-title');
      const modalBody = document.getElementById('modal-body');

      let activeTimer = null;
      let game = null;

      function showDialogue(text, portraitCanvas) {
        if (window.CodeBuddyAudio) window.CodeBuddyAudio.speakRobot(text);
        dialogueText.textContent = text;
        const pCtx = dialoguePortrait.getContext('2d');
        pCtx.clearRect(0, 0, 56, 56);
        if (portraitCanvas) {
          pCtx.drawImage(portraitCanvas, 4, 4, 48, 48);
        }
        dialogueBox.classList.remove('hidden');
      }

      document.getElementById('dlg-close-btn').addEventListener('click', () => {
        dialogueBox.classList.add('hidden');
        if (window.CodeBuddyAudio) window.CodeBuddyAudio.stopVoice();
      });
      document.getElementById('dlg-chat-btn').addEventListener('click', () => {
        game.sayRandom();
      });

      function openModal(title, modeClass) {
        if (activeTimer) { clearInterval(activeTimer); activeTimer = null; }
        if (window.CodeBuddyAudio) window.CodeBuddyAudio.stopVoice();
        gameModal.className = 'game-modal' + (modeClass ? ' ' + modeClass : '');
        modalTitle.textContent = title;
        modalBackdrop.classList.remove('hidden');
        dialogueBox.classList.add('hidden');
        game.setPaused(true);
      }

      function closeModal() {
        if (activeTimer) { clearInterval(activeTimer); activeTimer = null; }
        modalBackdrop.classList.add('hidden');
        game.setPaused(false);
      }

      document.getElementById('modal-close-btn').addEventListener('click', closeModal);

      // Celebration screen
      function showCelebration(heading, subtitle, xpGain, gemGain, allowRandomAttack) {
        if (window.CodeBuddyAudio) window.CodeBuddyAudio.playSfx('celebrate');
        const prevLv = getLevel(state.xp);
        state.xp += xpGain;
        state.gems += gemGain;
        saveState();
        const newLv = getLevel(state.xp);

        game.triggerBuddyState('happy', 3.5, 'Woohoo! Great job!');
        openModal('🎉 Celebration!', 'celebrate');

        modalBody.innerHTML = `
          <div class="celebrate-banner">${heading}</div>
          <p>${subtitle}</p>
          ${newLv > prevLv ? `<p style="color:#fde047;font-weight:800;">🎊 LEVEL UP! You are now Lv. ${newLv}!</p>` : ''}
          <canvas id="celebrate-robot" width="96" height="96" style="margin:6px auto;display:block;"></canvas>
          <div class="celebrate-rewards">
            <span class="badge-xp">⭐ +${xpGain} XP</span>
            <span class="badge-gem">💎 +${gemGain}</span>
          </div>
          <button class="btn-amber" id="celebrate-ok" type="button">Continue Exploring</button>
        `;

        const cCanvas = document.getElementById('celebrate-robot');
        const cCtx = cCanvas.getContext('2d');
        const happyFrames = game.sprites.anims.happy || game.sprites.anims.portrait || [];
        if (happyFrames.length) {
          const f = happyFrames[0];
          cCtx.drawImage(f, 8, 8, 80, 80);
        }

        document.getElementById('celebrate-ok').addEventListener('click', () => {
          closeModal();
          if (allowRandomAttack && Math.random() < 0.5) {
            setTimeout(() => openCyberAttack(), 650);
          } else {
            game.sayRandom("Beep boop! My circuits are proud of you!");
          }
        });
      }

      // Reboot screen if HP hits 0
      function showRebootModal() {
        openModal('⚠️ System Overload!', 'danger');
        modalBody.innerHTML = `
          <p>Buddy ran out of hearts! Let's run a quick system reboot to restore full power.</p>
          <div class="modal-footer" style="justify-content:center;">
            <button class="btn-primary" id="reboot-btn" type="button">🔋 Reboot Buddy (Restore ❤️❤️❤️)</button>
          </div>
        `;
        document.getElementById('reboot-btn').addEventListener('click', () => {
          state.hp = state.maxHp;
          saveState();
          closeModal();
          game.sayRandom("Systems restored! Ready to write some Python!");
        });
      }

      // PC 1: Python Chapters (Multi-slide Lessons + Long Chapter Quiz scaled by XP)
      function openPC1() {
        const chapters = window.GameData.CHAPTERS;
        let chapterIdx = chapters.findIndex(c => !state.completedLessons.includes(c.id));
        if (chapterIdx === -1) chapterIdx = 0;
        let slideIdx = 0;

        function renderSlide() {
          const ch = chapters[chapterIdx];
          const slide = ch.slides[slideIdx];
          const tier = window.GameData.getTierFromXP(state.xp);
          const tierLabel = window.GameData.getTierLabel(tier);

          openModal(`🐍 ${ch.title}`);
          modalBody.innerHTML = `
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
              ${chapters.map((c, i) => `
                <button type="button" class="quick-btn" data-cidx="${i}"
                  style="${i === chapterIdx ? 'border-color:#fbbf24;color:#fbbf24;' : ''}">
                  ${state.completedLessons.includes(c.id) ? '✅ ' : ''}Ch ${c.chapterNum}
                </button>
              `).join('')}
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <h3 style="margin:0;">${escapeHtml(slide.heading)}</h3>
              <span style="font-size:0.78rem;font-weight:700;color:#fbbf24;">${tierLabel}</span>
            </div>
            <p style="color:#cbd5e1;line-height:1.45;">${escapeHtml(slide.text)}</p>
            <pre class="code-block">${escapeHtml(slide.code)}</pre>
            <div class="modal-footer">
              <span style="font-size:0.85rem;color:#93c5fd;">Slide ${slideIdx + 1} of ${ch.slides.length} · Quiz: ${ch.quiz.length} Qs</span>
              <div style="display:flex;gap:8px;">
                ${slideIdx > 0 ? `<button class="btn-ghost" id="lesson-prev" type="button">← Prev</button>` : ''}
                ${slideIdx < ch.slides.length - 1
                  ? `<button class="btn-primary" id="lesson-next" type="button">Next →</button>`
                  : `<button class="btn-amber" id="lesson-quiz" type="button">🏆 Start Chapter Quiz (${ch.quiz.length} Qs)</button>`
                }
              </div>
            </div>
          `;

          modalBody.querySelectorAll('[data-cidx]').forEach(btn => {
            btn.addEventListener('click', () => {
              chapterIdx = Number(btn.dataset.cidx);
              slideIdx = 0;
              renderSlide();
            });
          });

          const prevBtn = document.getElementById('lesson-prev');
          if (prevBtn) prevBtn.addEventListener('click', () => { slideIdx--; renderSlide(); });

          const nextBtn = document.getElementById('lesson-next');
          if (nextBtn) nextBtn.addEventListener('click', () => { slideIdx++; renderSlide(); });

          const quizBtn = document.getElementById('lesson-quiz');
          if (quizBtn) quizBtn.addEventListener('click', () => startChapterQuiz(ch));
        }

        function startChapterQuiz(ch) {
          const tier = window.GameData.getTierFromXP(state.xp);
          // When player has higher XP, put harder questions first and include all chapter questions
          const questions = [...ch.quiz].sort((a, b) => {
            if (tier >= 2) return (b.tier || 1) - (a.tier || 1);
            return (a.tier || 1) - (b.tier || 1);
          });

          let qIdx = 0;
          let score = 0;

          function renderQuestion() {
            const q = questions[qIdx];
            const qTier = window.GameData.getTierLabel(q.tier || 1);
            let selected = -1;
            let answered = false;

            openModal(`🏆 ${ch.title} — Quiz (${qIdx + 1}/${questions.length})`);
            modalBody.innerHTML = `
              <div style="display:flex;justify-content:space-between;font-size:0.82rem;color:#93c5fd;margin-bottom:8px;">
                <span>Question ${qIdx + 1} of ${questions.length} · Score: ${score}</span>
                <span>${qTier}</span>
              </div>
              <p style="font-size:1.05rem;font-weight:700;margin-top:0;">${escapeHtml(q.question)}</p>
              <div class="option-list">
                ${q.options.map((opt, idx) => `
                  <button type="button" class="option-btn" data-opt="${idx}">
                    <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                    <span>${escapeHtml(opt)}</span>
                  </button>
                `).join('')}
              </div>
              <div id="quiz-feedback"></div>
              <div class="modal-footer">
                <button class="btn-ghost" id="back-lesson" type="button">← Lesson</button>
                <button class="btn-primary" id="submit-quiz" type="button">✅ Submit</button>
              </div>
            `;

            const btns = modalBody.querySelectorAll('.option-btn');
            const submitBtn = document.getElementById('submit-quiz');

            btns.forEach(b => {
              b.addEventListener('click', () => {
                if (answered) return;
                btns.forEach(x => x.classList.remove('selected'));
                b.classList.add('selected');
                selected = Number(b.dataset.opt);
              });
            });

            document.getElementById('back-lesson').addEventListener('click', renderSlide);
            submitBtn.addEventListener('click', () => {
              if (answered) {
                qIdx++;
                if (qIdx < questions.length) {
                  renderQuestion();
                } else {
                  const passed = score >= Math.ceil(questions.length * 0.6);
                  if (passed && !state.completedLessons.includes(ch.id)) {
                    state.completedLessons.push(ch.id);
                  }
                  const bonusXp = score * 20 + (tier >= 2 ? 40 : 0);
                  const totalXp = ch.xp + bonusXp;
                  showCelebration(
                    passed ? `Chapter ${ch.chapterNum} Cleared!` : `Chapter ${ch.chapterNum} Complete!`,
                    `You scored ${score} / ${questions.length} on "${ch.title}"!`,
                    passed ? totalXp : Math.max(40, score * 20),
                    passed ? 2 : 1,
                    true
                  );
                }
                return;
              }

              const fb = document.getElementById('quiz-feedback');
              if (selected === -1) {
                fb.innerHTML = `<div class="feedback-msg err">Pick an answer first!</div>`;
                return;
              }

              answered = true;
              if (selected === q.answerIndex) {
                score++;
                btns[selected].classList.add('correct');
                if (window.CodeBuddyAudio) window.CodeBuddyAudio.playSfx('celebrate');
                fb.innerHTML = `<div class="feedback-msg ok">✅ Correct! ${escapeHtml(q.explanation)}</div>`;
              } else {
                btns[selected].classList.add('wrong');
                btns[q.answerIndex].classList.add('correct');
                if (window.CodeBuddyAudio) window.CodeBuddyAudio.playSfx('hurt');
                game.triggerBuddyState('hurt', 1.2);
                fb.innerHTML = `<div class="feedback-msg err">❌ ${escapeHtml(q.explanation)}</div>`;
              }
              submitBtn.textContent = qIdx < questions.length - 1 ? 'Next Question →' : 'Finish Quiz 🏆';
              submitBtn.className = 'btn-amber';
            });
          }

          renderQuestion();
        }

        renderSlide();
      }

      // PC 2: Debugging (Scaled by player XP tier)
      function openPC2() {
        const tier = window.GameData.getTierFromXP(state.xp);
        const all = window.GameData.DEBUG_CHALLENGES;
        let pool = all.filter(c => c.tier === tier);
        if (!pool.length) pool = all.filter(c => c.tier <= tier);
        const ch = pool[Math.floor(Math.random() * pool.length)];
        const tierLabel = window.GameData.getTierLabel(ch.tier);

        openModal(`🐞 PC 2 (${tierLabel}): ${ch.title}`);

        if (ch.type === 'fill-blank') {
          modalBody.innerHTML = `
            <p>${escapeHtml(ch.prompt)}</p>
            <div class="code-block">${escapeHtml(ch.codeParts[0])}<input id="dbg-blank" class="blank-input" type="text" placeholder="???" autocomplete="off">${escapeHtml(ch.codeParts[1])}</div>
            <div id="dbg-feedback"></div>
            <div class="modal-footer">
              <button class="btn-ghost" id="dbg-hint" type="button">💡 Hint</button>
              <button class="btn-primary" id="dbg-submit" type="button">Run Fix ▶</button>
            </div>
          `;
          const inp = document.getElementById('dbg-blank');
          inp.focus();

          document.getElementById('dbg-hint').addEventListener('click', () => {
            document.getElementById('dbg-feedback').innerHTML = `<div class="feedback-msg ok">💡 ${ch.hint}</div>`;
          });

          const checkBlank = () => {
            const val = inp.value.trim();
            if (val === ch.answer) {
              state.debugsCleared++;
              showCelebration('Bug Squashed!', 'Your Python fix compiled cleanly!', ch.xp, 1, true);
            } else {
              if (window.CodeBuddyAudio) window.CodeBuddyAudio.playSfx('hurt');
              game.triggerBuddyState('hurt', 1.2);
              document.getElementById('dbg-feedback').innerHTML = `<div class="feedback-msg err">SyntaxError! Try again or check the hint.</div>`;
            }
          };
          document.getElementById('dbg-submit').addEventListener('click', checkBlank);
          inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') checkBlank(); });
        } else {
          let selected = -1;
          modalBody.innerHTML = `
            <p>${escapeHtml(ch.prompt)}</p>
            <pre class="code-block">${escapeHtml(ch.buggyCode)}</pre>
            <div class="option-list">
              ${ch.options.map((opt, idx) => `
                <button type="button" class="option-btn" data-opt="${idx}">
                  <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                  <span>${escapeHtml(opt)}</span>
                </button>
              `).join('')}
            </div>
            <div id="dbg-feedback"></div>
            <div class="modal-footer">
              <button class="btn-ghost" id="dbg-hint" type="button">💡 Hint</button>
              <button class="btn-primary" id="dbg-submit" type="button">Apply Fix ▶</button>
            </div>
          `;
          const btns = modalBody.querySelectorAll('.option-btn');
          btns.forEach(b => {
            b.addEventListener('click', () => {
              btns.forEach(x => x.classList.remove('selected'));
              b.classList.add('selected');
              selected = Number(b.dataset.opt);
            });
          });
          document.getElementById('dbg-hint').addEventListener('click', () => {
            document.getElementById('dbg-feedback').innerHTML = `<div class="feedback-msg ok">💡 ${ch.hint}</div>`;
          });
          document.getElementById('dbg-submit').addEventListener('click', () => {
            if (selected === ch.answerIndex) {
              state.debugsCleared++;
              showCelebration('Bug Squashed!', 'You found and fixed the error!', ch.xp, 1, true);
            } else {
              if (selected >= 0) btns[selected].classList.add('wrong');
              if (window.CodeBuddyAudio) window.CodeBuddyAudio.playSfx('hurt');
              game.triggerBuddyState('hurt', 1.2);
              document.getElementById('dbg-feedback').innerHTML = `<div class="feedback-msg err">That didn't fix the bug! Try another option.</div>`;
            }
          });
        }
      }

      // PC 3: Random Event - Cyber Attack Speed Typing Test (Alert sound + XP-scaled difficulty)
      function openCyberAttack() {
        const tier = window.GameData.getTierFromXP(state.xp);
        const attacks = window.GameData.CYBER_ATTACKS;
        let pool = attacks.filter(a => a.tier === tier);
        if (!pool.length) pool = attacks.filter(a => a.tier <= tier);
        const ev = pool[Math.floor(Math.random() * pool.length)];
        const tierLabel = window.GameData.getTierLabel(ev.tier);
        let timeLeft = ev.timeLimit;

        if (window.CodeBuddyAudio) window.CodeBuddyAudio.playSfx('alert');
        openModal(`🚨 ${ev.title} (${tierLabel})`, 'danger');
        modalBody.innerHTML = `
          <p>${escapeHtml(ev.description)}</p>
          <div style="display:flex;justify-content:space-between;font-weight:800;font-size:0.9rem;">
            <span>⏱️ Time Remaining</span>
            <span id="ca-time">${timeLeft.toFixed(1)}s</span>
          </div>
          <div class="timer-track"><div class="timer-fill" id="ca-bar"></div></div>
          <div class="typing-target" id="ca-target"></div>
          <input id="ca-input" class="typing-input" type="text" placeholder="Type the exact Python code here..." autocomplete="off" spellcheck="false">
        `;

        const targetEl = document.getElementById('ca-target');
        const inputEl = document.getElementById('ca-input');
        const timeEl = document.getElementById('ca-time');
        const barEl = document.getElementById('ca-bar');

        function renderTarget(typed) {
          let html = '';
          for (let i = 0; i < ev.targetCode.length; i++) {
            const ch = escapeHtml(ev.targetCode[i]);
            if (i < typed.length) {
              html += typed[i] === ev.targetCode[i]
                ? `<span class="ch-ok">${ch}</span>`
                : `<span class="ch-err">${ch}</span>`;
            } else {
              html += `<span class="ch-rem">${ch}</span>`;
            }
          }
          targetEl.innerHTML = html;
        }

        renderTarget('');
        inputEl.focus();

        activeTimer = setInterval(() => {
          timeLeft -= 0.1;
          if (timeLeft <= 0) {
            clearInterval(activeTimer);
            activeTimer = null;
            state.hp = Math.max(0, state.hp - 1);
            saveState();
            if (window.CodeBuddyAudio) window.CodeBuddyAudio.playSfx('hurt');
            game.triggerBuddyState('hurt', 2.5, 'Ouch! Too slow!');

            if (state.hp <= 0) {
              showRebootModal();
            } else {
              openModal('💥 Cyber Attack Hit!', 'danger');
              modalBody.innerHTML = `
                <p>Time ran out! The rogue script hit Buddy for <strong>-1 ❤️</strong>.</p>
                <p>Expected: <code>${ev.targetCode}</code></p>
                <div class="modal-footer" style="justify-content:flex-end;">
                  <button class="btn-amber" id="ca-retry" type="button">Try Another Event</button>
                  <button class="btn-ghost" id="ca-exit" type="button">Back to Office</button>
                </div>
              `;
              document.getElementById('ca-retry').addEventListener('click', openCyberAttack);
              document.getElementById('ca-exit').addEventListener('click', closeModal);
            }
            return;
          }
          timeEl.textContent = `${timeLeft.toFixed(1)}s`;
          barEl.style.width = `${(timeLeft / ev.timeLimit) * 100}%`;
        }, 100);

        inputEl.addEventListener('input', () => {
          const val = inputEl.value;
          renderTarget(val);
          if (val === ev.targetCode) {
            clearInterval(activeTimer);
            activeTimer = null;
            state.eventsWon++;
            showCelebration('Attack Repelled!', 'Lightning-fast Python typing! The office is safe!', ev.xp, 1, false);
          }
        });
      }

      function handlePC(pcId) {
        if (pcId === 'pc1') openPC1();
        else if (pcId === 'pc2') openPC2();
        else if (pcId === 'pc3') openCyberAttack();
      }

      document.querySelectorAll('.quick-btn').forEach(btn => {
        btn.addEventListener('click', () => handlePC(btn.dataset.pc));
      });

      // Boot game
      updateHUD();
      game = new window.OfficeGame({
        canvas: document.getElementById('office-canvas'),
        minimapCanvas: document.getElementById('minimap-canvas'),
        onInteractPC: handlePC,
        onDialogue: showDialogue
      });

      game.start().then(() => {
        const hudCtx = document.getElementById('hud-avatar-canvas').getContext('2d');
        const portrait = game.getPortraitCanvas();
        if (portrait) hudCtx.drawImage(portrait, 2, 2, 40, 40);
      });

      // Random Cyber Attack trigger while exploring the office
      setInterval(() => {
        if (!modalBackdrop.classList.contains('hidden')) return;
        if (state.hp > 0 && Math.random() < 0.45) {
          openCyberAttack();
        }
      }, 38000);

      // Start background music on first user interaction per browser autoplay rules
      const unlockAudio = () => {
        if (window.CodeBuddyAudio && !window.CodeBuddyAudio.isPlaying()) {
          window.CodeBuddyAudio.startMusic();
        }
        window.removeEventListener('keydown', unlockAudio);
        window.removeEventListener('pointerdown', unlockAudio);
      };
      window.addEventListener('keydown', unlockAudio);
      window.addEventListener('pointerdown', unlockAudio);
    })();
  </script>
</body>
</html>
