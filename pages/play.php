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
          if (allowRandomAttack && Math.random() < 0.35) {
            setTimeout(() => openCyberAttack(), 600);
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

      // PC 1: Python Lessons + Quiz Time!
      function openPC1() {
        const lessons = window.GameData.LESSONS;
        // Pick next uncompleted lesson, or cycle
        let lessonIdx = lessons.findIndex(l => !state.completedLessons.includes(l.id));
        if (lessonIdx === -1) lessonIdx = Math.floor(Math.random() * lessons.length);
        let slideIdx = 0;

        function renderSlide() {
          const lesson = lessons[lessonIdx];
          const slide = lesson.slides[slideIdx];
          openModal(`🐍 Python Lesson: ${lesson.title}`);
          modalBody.innerHTML = `
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
              ${lessons.map((l, i) => `
                <button type="button" class="quick-btn" data-lidx="${i}"
                  style="${i === lessonIdx ? 'border-color:#fbbf24;color:#fbbf24;' : ''}">
                  ${state.completedLessons.includes(l.id) ? '✅ ' : ''}${l.title}
                </button>
              `).join('')}
            </div>
            <h3 style="margin:6px 0;">${slide.heading}</h3>
            <p style="color:#cbd5e1;line-height:1.45;">${slide.text}</p>
            <pre class="code-block">${slide.code}</pre>
            <div class="modal-footer">
              <span style="font-size:0.85rem;color:#93c5fd;">Slide ${slideIdx + 1} of ${lesson.slides.length}</span>
              <div style="display:flex;gap:8px;">
                ${slideIdx < lesson.slides.length - 1
                  ? `<button class="btn-primary" id="lesson-next" type="button">Next →</button>`
                  : `<button class="btn-amber" id="lesson-quiz" type="button">🏆 Start Quiz!</button>`
                }
              </div>
            </div>
          `;

          modalBody.querySelectorAll('[data-lidx]').forEach(btn => {
            btn.addEventListener('click', () => {
              lessonIdx = Number(btn.dataset.lidx);
              slideIdx = 0;
              renderSlide();
            });
          });

          const nextBtn = document.getElementById('lesson-next');
          if (nextBtn) nextBtn.addEventListener('click', () => { slideIdx++; renderSlide(); });

          const quizBtn = document.getElementById('lesson-quiz');
          if (quizBtn) quizBtn.addEventListener('click', () => renderQuiz(lesson));
        }

        function renderQuiz(lesson) {
          const q = lesson.quiz;
          let selected = -1;
          openModal('🏆 Quiz Time!');
          modalBody.innerHTML = `
            <p style="font-size:1.05rem;font-weight:700;">${q.question}</p>
            <div class="option-list">
              ${q.options.map((opt, idx) => `
                <button type="button" class="option-btn" data-opt="${idx}">
                  <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                  <span>${opt}</span>
                </button>
              `).join('')}
            </div>
            <div id="quiz-feedback"></div>
            <div class="modal-footer">
              <button class="btn-ghost" id="back-lesson" type="button">← Back to Lesson</button>
              <button class="btn-primary" id="submit-quiz" type="button">✅ Submit</button>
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

          document.getElementById('back-lesson').addEventListener('click', renderSlide);
          document.getElementById('submit-quiz').addEventListener('click', () => {
            const fb = document.getElementById('quiz-feedback');
            if (selected === -1) {
              fb.innerHTML = `<div class="feedback-msg err">Pick an answer first!</div>`;
              return;
            }
            if (selected === q.answerIndex) {
              btns[selected].classList.add('correct');
              if (!state.completedLessons.includes(lesson.id)) {
                state.completedLessons.push(lesson.id);
              }
              setTimeout(() => {
                showCelebration('Lesson Completed!', `Great job! You mastered "${lesson.title}"!`, lesson.xp, 1, true);
              }, 450);
            } else {
              btns[selected].classList.add('wrong');
              if (window.CodeBuddyAudio) window.CodeBuddyAudio.playSfx('hurt');
              game.triggerBuddyState('hurt', 1.2);
              fb.innerHTML = `<div class="feedback-msg err">Not quite! Hint: ${q.explanation}</div>`;
            }
          });
        }

        renderSlide();
      }

      // PC 2: Debugging (Fill-in-the-blank OR Find-the-Error)
      function openPC2() {
        const list = window.GameData.DEBUG_CHALLENGES;
        const ch = list[Math.floor(Math.random() * list.length)];
        openModal(`🐞 PC 2 Debugging: ${ch.title}`);

        if (ch.type === 'fill-blank') {
          modalBody.innerHTML = `
            <p>${ch.prompt}</p>
            <div class="code-block">${ch.codeParts[0]}<input id="dbg-blank" class="blank-input" type="text" placeholder="???" autocomplete="off">${ch.codeParts[1]}</div>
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
            <p>${ch.prompt}</p>
            <pre class="code-block">${ch.buggyCode}</pre>
            <div class="option-list">
              ${ch.options.map((opt, idx) => `
                <button type="button" class="option-btn" data-opt="${idx}">
                  <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                  <span>${opt}</span>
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

      // PC 3: Random Event - Cyber Attack Speed Typing Test!
      function openCyberAttack() {
        const attacks = window.GameData.CYBER_ATTACKS;
        const ev = attacks[Math.floor(Math.random() * attacks.length)];
        let timeLeft = ev.timeLimit;

        openModal(`⚠️ ${ev.title}`, 'danger');
        modalBody.innerHTML = `
          <p>${ev.description}</p>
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
            const ch = ev.targetCode[i] === ' ' ? '&nbsp;' : ev.targetCode[i];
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
