<?php
require_once __DIR__ . '/../lib/auth.php';
$user = require_login();
$userKey = preg_replace('/[^a-zA-Z0-9_-]/', '_', $user['email'] ?? 'player');
$sbUrl = env('SUPABASE_URL', '');
$sbAnon = env('SUPABASE_ANON_KEY', '');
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
        <div class="clock-widget">
          <div>
            <div class="clock-time" id="hud-clock">06:50 AM</div>
            <div class="clock-status" id="hud-clock-status">🌙 Pre-Shift</div>
          </div>
          <button class="clock-jump-btn" id="btn-jump-7am" type="button" title="Jump to 6:58 AM">⏩ 7AM</button>
        </div>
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

    <!-- Sims-4 Needs & Multiplayer Social Bar -->
    <div class="social-bar">
      <div class="sims-needs">
        <div class="need-pill" title="Energy">⚡ <div class="need-bar"><div class="need-fill" id="need-energy" style="width:90%"></div></div></div>
        <div class="need-pill" title="Social">💬 <div class="need-bar"><div class="need-fill" id="need-social" style="width:75%;background:#38bdf8"></div></div></div>
        <div class="need-pill" title="Fun">🎮 <div class="need-bar"><div class="need-fill" id="need-fun" style="width:80%;background:#a855f7"></div></div></div>
      </div>

      <div class="online-list" id="online-list">
        <span style="color:#94a3b8;">🌐 Solo (waiting for players...)</span>
      </div>

      <form class="chat-form" id="chat-form">
        <input class="chat-input" id="chat-input" type="text" maxlength="80" placeholder="Say hi to the office...">
        <button class="chat-send-btn" type="submit">Send</button>
      </form>
    </div>

    <!-- Controls & Quick Access Bar -->
    <footer class="controls-bar">
      <div>
        Move: <kbd>WASD</kbd> / <kbd>Arrows</kbd> · Sprint: <kbd>Shift</kbd> · Interact: <kbd>E</kbd> · Play w/ Player: <kbd>F</kbd> · Talk: <kbd>T</kbd>
      </div>
      <div class="quick-pc-btns">
        <button class="quick-btn" type="button" id="btn-office-1" style="border-color:#fbbf24;color:#fbbf24;">🐍 Office 1: Python</button>
        <button class="quick-btn" type="button" id="btn-office-2">🔒 Office 2: PHP (Lv.20)</button>
        <button class="quick-btn" type="button" id="btn-office-3">🟣 Office 3: C#</button>
        <button class="quick-btn" type="button" data-pc="pc1">💻 PC 1</button>
        <button class="quick-btn" type="button" data-pc="pc2">🐞 PC 2</button>
        <button class="quick-btn" type="button" data-pc="pc3">⚡ PC 3</button>
        <button class="quick-btn" type="button" id="btn-coffee">☕ Coffee</button>
        <button class="quick-btn" type="button" data-pc="tournament_board">🏆 Tournament</button>
        <button class="quick-btn" type="button" data-pc="back_room">🚪 Back Room</button>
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

  <!-- Username & Sprite Gate (Required before entering the office) -->
  <div class="username-gate" id="username-gate">
    <div class="gate-card">
      <h2>🤖 Welcome to CodeBuddy Office</h2>
      <p>Enter your <strong>Username</strong> to generate your unique Robot Buddy sprite and join other players!</p>
      <div class="gate-preview-wrap">
        <div class="gate-name-tag" id="gate-name-tag">Player</div>
        <canvas id="gate-preview-canvas" width="96" height="104"></canvas>
      </div>
      <input class="gate-input" id="gate-username-input" type="text" maxlength="16" placeholder="Enter your username..." autocomplete="off">
      <div class="gate-actions">
        <button class="gate-btn-random" id="gate-random-btn" type="button">🎲 Style</button>
        <button class="gate-btn-play" id="gate-play-btn" type="button">▶ Play</button>
      </div>
    </div>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
  <script src="/js/audio.js"></script>
  <script src="/js/sprites.js"></script>
  <script src="/js/game-data.js"></script>
  <script src="/js/play-engine.js"></script>
  <script src="/js/minigames.js"></script>
  <script src="/js/multiplayer.js"></script>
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

      let currentOffice = 1;

      function updateHUD() {
        const lv = getLevel(state.xp);
        const hearts = '❤️'.repeat(Math.max(0, state.hp)) + '🖤'.repeat(Math.max(0, state.maxHp - state.hp));
        document.getElementById('hud-hearts').textContent = hearts;
        document.getElementById('hud-level').textContent = `Lv. ${lv} Programmer Buddy`;
        document.getElementById('hud-xp').textContent = `⭐ ${state.xp} XP`;
        document.getElementById('hud-gems').textContent = `💎 ${state.gems}`;

        const o1Btn = document.getElementById('btn-office-1');
        const o2Btn = document.getElementById('btn-office-2');
        const o3Btn = document.getElementById('btn-office-3');
        if (o1Btn && o2Btn && o3Btn) {
          o1Btn.style.borderColor = currentOffice === 1 ? '#fbbf24' : '#334155';
          o1Btn.style.color = currentOffice === 1 ? '#fbbf24' : '#e2e8f0';
          if (lv >= 20) {
            o2Btn.textContent = '🐘 Office 2: PHP';
            o2Btn.style.borderColor = currentOffice === 2 ? '#a78bfa' : '#334155';
            o2Btn.style.color = currentOffice === 2 ? '#a78bfa' : '#e2e8f0';
          } else {
            o2Btn.textContent = `🔒 Office 2: PHP (Lv.20)`;
          }
          o3Btn.style.borderColor = currentOffice === 3 ? '#c084fc' : '#334155';
          o3Btn.style.color = currentOffice === 3 ? '#c084fc' : '#e2e8f0';
        }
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
      let minigames = null;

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
        if (minigames) minigames.cleanup();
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

      // PC 1: Python Chapters (Office 1), PHP Chapters (Office 2), or C# Chapters (Office 3)
      function openPC1(chaptersOverride) {
        const chapters = chaptersOverride || (
          currentOffice === 3 ? window.GameData.CSHARP_CHAPTERS :
          currentOffice === 2 ? window.GameData.PHP_CHAPTERS :
          window.GameData.CHAPTERS
        );
        const langIcon = currentOffice === 3 ? '🟣' : currentOffice === 2 ? '🐘' : '🐍';
        let chapterIdx = chapters.findIndex(c => !state.completedLessons.includes(c.id));
        if (chapterIdx === -1) chapterIdx = 0;
        let slideIdx = 0;

        function renderSlide() {
          const ch = chapters[chapterIdx];
          const slide = ch.slides[slideIdx];
          const tier = window.GameData.getTierFromXP(state.xp);
          const tierLabel = window.GameData.getTierLabel(tier);

          openModal(`${langIcon} ${ch.title}`);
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

      // Office 2 PC 2: PHP Bug Hunt (Find hidden error and type the fix)
      function openPHPBugHunt() {
        const list = window.GameData.PHP_BUG_HUNTS;
        const ch = list[Math.floor(Math.random() * list.length)];
        openModal(`🐞 PHP Bug Hunt: ${ch.title}`);
        modalBody.innerHTML = `
          <p>${escapeHtml(ch.prompt)}</p>
          <pre class="code-block">${escapeHtml(ch.code)}</pre>
          <input id="bh-input" class="typing-input" type="text" placeholder="Type the error / fix you found..." autocomplete="off" spellcheck="false">
          <div id="bh-feedback"></div>
          <div class="modal-footer">
            <button class="btn-ghost" id="bh-hint" type="button">💡 Hint</button>
            <button class="btn-primary" id="bh-submit" type="button">Submit Fix ▶</button>
          </div>
        `;
        const inp = document.getElementById('bh-input');
        inp.focus();

        document.getElementById('bh-hint').addEventListener('click', () => {
          document.getElementById('bh-feedback').innerHTML = `<div class="feedback-msg ok">💡 ${escapeHtml(ch.hint)}</div>`;
        });

        const check = () => {
          const val = inp.value.trim();
          const ok = ch.acceptedAnswers.some(ans => ans.toLowerCase() === val.toLowerCase());
          if (ok) {
            state.debugsCleared++;
            showCelebration('Bug Found & Fixed!', 'Great PHP debugging skills!', ch.xp, 1, false);
          } else {
            if (window.CodeBuddyAudio) window.CodeBuddyAudio.playSfx('hurt');
            game.triggerBuddyState('hurt', 1.2);
            document.getElementById('bh-feedback').innerHTML = `<div class="feedback-msg err">Not quite! Check the hint or inspect each line carefully.</div>`;
          }
        };
        document.getElementById('bh-submit').addEventListener('click', check);
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
      }

      // Office 2 PC 3: Power Outage Trigger
      function triggerPowerOutage() {
        if (window.CodeBuddyAudio) window.CodeBuddyAudio.playSfx('alert');
        game.setPowerOutage(true);
        game.sayRandom('⚡ Power Outage! All PCs shut down! Find the Backup Power Switch in the top-right corner!');
      }

      // Office 2 Top-Right Switch: Connect the Wires Minigame
      function openConnectWires() {
        openModal('⚡ Backup Power Switch — Connect the Wires', 'danger');
        modalBody.innerHTML = `
          <p style="margin-top:0;">Drag (or click left then right) to connect each colored wire to its matching terminal to restore electricity!</p>
          <canvas id="wires-canvas" width="460" height="300" style="width:100%;max-width:460px;display:block;margin:8px auto;border-radius:12px;border:2px solid #475569;background:#141619;cursor:crosshair;touch-action:none;"></canvas>
          <div id="wires-status" style="text-align:center;font-weight:700;color:#fbbf24;">0 / 4 Wires Connected</div>
        `;

        const wCanvas = document.getElementById('wires-canvas');
        const wCtx = wCanvas.getContext('2d');
        const statusEl = document.getElementById('wires-status');

        const COLORS = [
          { name: 'yellow', hex: '#facc15' },
          { name: 'red',    hex: '#ef4444' },
          { name: 'blue',   hex: '#2563eb' },
          { name: 'pink',   hex: '#ec4899' }
        ];

        const leftNodes = COLORS.map((c, i) => ({ ...c, x: 26, y: 48 + i * 68, connectedTo: null }));
        const shuffled = [...COLORS].sort(() => Math.random() - 0.5);
        const rightNodes = shuffled.map((c, i) => ({ ...c, x: 434, y: 48 + i * 68, connected: false }));

        let draggingIdx = null;
        let pointerPos = { x: 0, y: 0 };

        function drawWires() {
          wCtx.clearRect(0, 0, 460, 300);

          // Dark electrical box interior + background cables
          wCtx.fillStyle = '#141619';
          wCtx.fillRect(0, 0, 460, 300);
          wCtx.strokeStyle = 'rgba(255,255,255,0.05)';
          wCtx.lineWidth = 8;
          wCtx.beginPath();
          wCtx.moveTo(210, 0); wCtx.quadraticCurveTo(220, 150, 190, 300);
          wCtx.moveTo(255, 0); wCtx.quadraticCurveTo(240, 140, 270, 300);
          wCtx.stroke();

          // Left & right metal side rails
          wCtx.fillStyle = '#374151';
          wCtx.fillRect(0, 0, 36, 300);
          wCtx.fillRect(424, 0, 36, 300);

          // Draw connected wires
          leftNodes.forEach((ln) => {
            if (ln.connectedTo !== null) {
              const rn = rightNodes[ln.connectedTo];
              drawSingleWire(ln.x, ln.y, rn.x, rn.y, ln.hex);
            }
          });

          // Draw active drag wire
          if (draggingIdx !== null) {
            const ln = leftNodes[draggingIdx];
            drawSingleWire(ln.x, ln.y, pointerPos.x, pointerPos.y, ln.hex);
          }

          // Draw terminal caps
          leftNodes.forEach((ln, idx) => drawTerminal(ln.x, ln.y, ln.hex, true, draggingIdx === idx));
          rightNodes.forEach((rn) => drawTerminal(rn.x, rn.y, rn.hex, false, false));
        }

        function drawSingleWire(x1, y1, x2, y2, color) {
          wCtx.save();
          wCtx.strokeStyle = '#000';
          wCtx.lineWidth = 14;
          wCtx.lineCap = 'round';
          wCtx.beginPath();
          wCtx.moveTo(x1, y1);
          wCtx.lineTo(x2, y2);
          wCtx.stroke();

          wCtx.strokeStyle = color;
          wCtx.lineWidth = 9;
          wCtx.beginPath();
          wCtx.moveTo(x1, y1);
          wCtx.lineTo(x2, y2);
          wCtx.stroke();
          wCtx.restore();
        }

        function drawTerminal(x, y, color, isLeft, active) {
          // Yellow top indicator plate
          wCtx.fillStyle = active ? '#ffffff' : '#eab308';
          wCtx.fillRect(isLeft ? 4 : 434, y - 16, 22, 6);

          // Colored wire stub
          wCtx.fillStyle = color;
          wCtx.fillRect(isLeft ? 0 : 424, y - 6, 36, 12);

          // Copper strands tip
          wCtx.fillStyle = '#b45309';
          wCtx.beginPath();
          wCtx.arc(isLeft ? 34 : 426, y, 6, 0, Math.PI * 2);
          wCtx.fill();
        }

        function getPos(e) {
          const r = wCanvas.getBoundingClientRect();
          return {
            x: ((e.clientX - r.left) / r.width) * 460,
            y: ((e.clientY - r.top) / r.height) * 300
          };
        }

        function tryConnect(px, py) {
          if (draggingIdx === null) return;
          const ln = leftNodes[draggingIdx];
          for (let j = 0; j < rightNodes.length; j++) {
            const rn = rightNodes[j];
            if (Math.hypot(px - rn.x, py - rn.y) < 34 && rn.name === ln.name && !rn.connected) {
              ln.connectedTo = j;
              rn.connected = true;
              if (window.CodeBuddyAudio) window.CodeBuddyAudio.playSfx('click');
              const count = leftNodes.filter(n => n.connectedTo !== null).length;
              statusEl.textContent = `${count} / 4 Wires Connected`;
              if (count === 4) {
                game.setPowerOutage(false);
                state.eventsWon++;
                setTimeout(() => {
                  showCelebration('⚡ Electricity Restored!', 'All office computers are back online!', 250, 2, false);
                }, 400);
              }
              break;
            }
          }
        }

        wCanvas.addEventListener('pointerdown', (e) => {
          const pos = getPos(e);
          pointerPos = pos;
          // Check if clicking a left terminal
          for (let i = 0; i < leftNodes.length; i++) {
            if (Math.hypot(pos.x - leftNodes[i].x, pos.y - leftNodes[i].y) < 34 && leftNodes[i].connectedTo === null) {
              draggingIdx = i;
              drawWires();
              return;
            }
          }
          // Or if already selected a left wire, allow clicking matching right terminal
          if (draggingIdx !== null) {
            tryConnect(pos.x, pos.y);
            draggingIdx = null;
            drawWires();
          }
        });

        wCanvas.addEventListener('pointermove', (e) => {
          if (draggingIdx === null) return;
          pointerPos = getPos(e);
          drawWires();
        });

        wCanvas.addEventListener('pointerup', (e) => {
          if (draggingIdx === null) return;
          const pos = getPos(e);
          // Only release if dragged across to the right side
          if (pos.x > 250) {
            tryConnect(pos.x, pos.y);
            draggingIdx = null;
            drawWires();
          }
        });

        drawWires();
      }

      function handlePC(pcId) {
        if (pcId === 'back_room') {
          minigames.startBackRoomAdventure();
          return;
        }

        if (pcId === 'usb') {
          state.usbCollected = true;
          saveState();
          game.setUsbCollected(true);
          if (window.CodeBuddyAudio) window.CodeBuddyAudio.playSfx('celebrate');
          game.sayRandom('💾 Found the Missing USB! Bring it to the TV on the right wall to decode it!');
          return;
        }

        if (pcId === 'tv') {
          if (!state.usbCollected) {
            game.sayRandom('The TV has a USB port! Find the Missing USB on the coffee table first.');
          } else {
            minigames.openUSBDecoder();
          }
          return;
        }

        if (pcId === 'tournament_board') {
          minigames.openCodeTournament();
          return;
        }

        if (pcId === 'power_switch') {
          if (game.powerOutage) {
            openConnectWires();
          } else {
            game.sayRandom('Backup Power Switch looks good! All systems have electricity.');
          }
          return;
        }

        if (game.powerOutage) {
          game.sayRandom('⚡ No power! Fix the Backup Power Switch in the top-right corner first!');
          return;
        }

        if (currentOffice === 2) {
          if (pcId === 'pc1') openPC1(window.GameData.PHP_CHAPTERS);
          else if (pcId === 'pc2') openPHPBugHunt();
          else if (pcId === 'pc3') triggerPowerOutage();
          return;
        }

        if (currentOffice === 3) {
          if (pcId === 'pc1') openPC1(window.GameData.CSHARP_CHAPTERS);
          else if (pcId === 'pc2') minigames.openBugMonsterBoss();
          else if (pcId === 'pc3') minigames.openPythonSnakeBreakout();
          return;
        }

        if (pcId === 'pc1') openPC1();
        else if (pcId === 'pc2') openPC2();
        else if (pcId === 'pc3') openCyberAttack();
      }

      document.getElementById('btn-office-1').addEventListener('click', () => {
        currentOffice = 1;
        game.setOffice(1);
        updateHUD();
        game.sayRandom('Welcome back to Office 1: Python!');
      });

      document.getElementById('btn-office-2').addEventListener('click', () => {
        const lv = getLevel(state.xp);
        if (lv < 20) {
          game.sayRandom(`Office 2 (PHP) unlocks at Level 20! You are currently Level ${lv}. Keep coding!`);
          return;
        }
        currentOffice = 2;
        game.setOffice(2);
        updateHUD();
        game.sayRandom('Welcome to Office 2: PHP! Check out the new Bug Hunt & Power Switch!');
      });

      document.getElementById('btn-office-3').addEventListener('click', () => {
        currentOffice = 3;
        game.setOffice(3);
        updateHUD();
        game.sayRandom('Welcome to Office 3: C#! Beware of the Bug Monster & Python Snake!');
      });

      document.getElementById('btn-coffee').addEventListener('click', () => {
        minigames.openCoffeeDisaster();
      });

      document.querySelectorAll('.quick-btn[data-pc]').forEach(btn => {
        btn.addEventListener('click', () => handlePC(btn.dataset.pc));
      });

      // Sims-4 Needs state
      const needs = { energy: 90, social: 75, fun: 80 };
      function adjustNeeds(de, ds, df) {
        needs.energy = Math.max(10, Math.min(100, needs.energy + de));
        needs.social = Math.max(10, Math.min(100, needs.social + ds));
        needs.fun = Math.max(10, Math.min(100, needs.fun + df));
        document.getElementById('need-energy').style.width = needs.energy + '%';
        document.getElementById('need-social').style.width = needs.social + '%';
        document.getElementById('need-fun').style.width = needs.fun + '%';
      }

      let mp = null;
      let activeDuel = null;
      const PLAYER_ID = '<?= e($userKey) ?>_' + Math.random().toString(36).slice(2, 6);

      function openPlayerSocialMenu(rp) {
        openModal(`🤝 Play with ${rp.name}`);
        modalBody.innerHTML = `
          <p>Choose a Sims-4 style interaction with <strong>${escapeHtml(rp.name)}</strong>:</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0;">
            <button class="btn-primary" id="soc-wave" type="button">👋 Wave Hello</button>
            <button class="btn-primary" id="soc-highfive" type="button">🤝 High-Five (+Social)</button>
            <button class="btn-amber" id="soc-duel" type="button">⚔️ Code Duel (+50 XP)</button>
            <button class="btn-secondary" id="soc-chat" type="button">💬 Quick Chat</button>
          </div>
        `;
        document.getElementById('soc-wave').onclick = () => {
          if (mp) mp.sendEmote(rp.id, 'wave');
          game.triggerBuddyState('happy', 2.5, `👋 Hey ${rp.name}!`);
          adjustNeeds(0, 12, 8);
          closeModal();
        };
        document.getElementById('soc-highfive').onclick = () => {
          if (mp) mp.sendEmote(rp.id, 'highfive');
          state.xp += 10;
          saveState();
          game.triggerBuddyState('happy', 2.5, `🤝 High-five ${rp.name}! +10 XP`);
          adjustNeeds(-4, 20, 15);
          closeModal();
        };
        document.getElementById('soc-duel').onclick = () => {
          if (mp) mp.sendDuelInvite(rp.id, rp.name);
          game.sayRandom(`Sent a Code Duel challenge to ${rp.name}!`);
          closeModal();
        };
        document.getElementById('soc-chat').onclick = () => {
          closeModal();
          document.getElementById('chat-input').focus();
        };
      }

      function openDuelModal(duel) {
        const chapters = window.GameData.PYTHON_CHAPTERS || [];
        const allQ = chapters.flatMap(c => c.quiz || []);
        if (!allQ.length) return;
        const q = allQ[duel.qIdx % allQ.length];
        const opponentId = duel.fromId === PLAYER_ID ? duel.toId : duel.fromId;
        const opponentName = duel.fromId === PLAYER_ID ? duel.toName : duel.fromName;
        activeDuel = { opponentId, opponentName, finished: false };

        openModal(`⚔️ Code Duel vs ${opponentName}`);
        modalBody.innerHTML = `
          <p style="color:#fbbf24;font-weight:700;">First to answer correctly wins +50 XP & +10 Gems!</p>
          <p style="font-size:1.05rem;font-weight:700;margin:12px 0;">${escapeHtml(q.q)}</p>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${q.choices.map((ch, idx) => `<button class="btn-primary duel-choice" data-idx="${idx}" type="button">${escapeHtml(ch)}</button>`).join('')}
          </div>
          <p id="duel-feedback" style="margin-top:10px;font-weight:700;"></p>
        `;
        modalBody.querySelectorAll('.duel-choice').forEach(btn => {
          btn.addEventListener('click', () => {
            if (!activeDuel || activeDuel.finished) return;
            const idx = Number(btn.dataset.idx);
            const fb = document.getElementById('duel-feedback');
            if (idx === q.answer) {
              activeDuel.finished = true;
              if (mp) mp.sendDuelWin(opponentId);
              adjustNeeds(-8, 15, 25);
              showCelebration('⚔️ Code Duel Victory!', `You beat ${opponentName} in a live Code Duel!`, 50, 10, false);
            } else {
              fb.style.color = '#f87171';
              fb.textContent = '❌ Wrong answer! Try again fast!';
            }
          });
        });
      }

      // Boot game (paused until Username Gate is completed)
      updateHUD();
      game = new window.OfficeGame({
        canvas: document.getElementById('office-canvas'),
        minimapCanvas: document.getElementById('minimap-canvas'),
        onInteractPC: handlePC,
        onDialogue: showDialogue,
        onClickPlayer: openPlayerSocialMenu,
        onClockTick: (clockStr, hour, minute, shiftActive) => {
          document.getElementById('hud-clock').textContent = clockStr;
          document.getElementById('hud-clock-status').textContent = shiftActive ? '💼 Shift Active' : '🌙 Pre-Shift';
        },
        onShiftStart: () => {
          if (window.CodeBuddyAudio) window.CodeBuddyAudio.playSfx('celebrate');
          game.sayRandom('🕖 7:00 AM! All NPC employees are entering the office!');
        }
      });
      if (state.usbCollected) game.setUsbCollected(true);
      game.setPaused(true);

      minigames = window.CodeBuddyMinigames.create({
        openModal,
        closeModal,
        modalBody,
        showCelebration,
        state,
        saveState,
        game,
        goToOffice2: () => {
          currentOffice = 2;
          game.setOffice(2);
          updateHUD();
          game.sayRandom('Welcome to Office 2: PHP! Explore the new PHP lessons and Bug Hunt!');
        }
      });

      document.getElementById('btn-jump-7am').addEventListener('click', () => {
        game.setClockTime(6, 58);
        game.sayRandom('⏩ Fast-forwarded to 06:58 AM — watch the 7:00 AM shift arrival!');
      });

      document.getElementById('chat-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = document.getElementById('chat-input');
        const txt = inp.value.trim();
        if (!txt) return;
        inp.value = '';
        if (mp) mp.sendChat(txt);
        else game.triggerBuddyState('talk', 2.8, txt);
        adjustNeeds(0, 10, 5);
      });

      // Username & Sprite Design Gate
      const gateEl = document.getElementById('username-gate');
      const gateInput = document.getElementById('gate-username-input');
      const gateTag = document.getElementById('gate-name-tag');
      const gateCanvas = document.getElementById('gate-preview-canvas');
      const savedNameKey = 'codebuddy_username_<?= e($userKey) ?>';
      gateInput.value = localStorage.getItem(savedNameKey) || '';

      let currentDesign = window.RobotSprites.createFromSeed('<?= e($userKey) ?>:' + (gateInput.value || 'Buddy'));
      async function renderGatePreview() {
        const name = gateInput.value.trim() || 'Player';
        gateTag.textContent = name;
        const loaded = await window.RobotSprites.load(currentDesign);
        const gCtx = gateCanvas.getContext('2d');
        gCtx.clearRect(0, 0, gateCanvas.width, gateCanvas.height);
        const frame = loaded.anims.portrait[0];
        if (frame) gCtx.drawImage(frame, 0, 0, gateCanvas.width, gateCanvas.height);
      }

      gateInput.addEventListener('input', () => {
        const name = gateInput.value.trim() || 'Buddy';
        currentDesign = window.RobotSprites.createFromSeed('<?= e($userKey) ?>:' + name);
        renderGatePreview();
      });

      document.getElementById('gate-random-btn').addEventListener('click', () => {
        currentDesign = window.RobotSprites.randomDesign();
        renderGatePreview();
      });

      async function enterGame() {
        const username = gateInput.value.trim();
        if (!username || username.length < 2) {
          gateInput.focus();
          gateInput.style.borderColor = '#ef4444';
          return;
        }
        localStorage.setItem(savedNameKey, username);
        gateEl.classList.add('hidden');
        await game.setPlayerIdentity(username, currentDesign);

        const hudCtx = document.getElementById('hud-avatar-canvas').getContext('2d');
        hudCtx.clearRect(0, 0, 44, 44);
        const portrait = game.getPortraitCanvas();
        if (portrait) hudCtx.drawImage(portrait, 2, 2, 40, 40);

        game.setPaused(false);
        game.sayRandom(`Welcome ${username}! NPC employees arrive at 7:00 AM!`);

        // Connect Multiplayer
        mp = window.CodeBuddyMultiplayer.create({
          supabaseUrl: <?= json_encode($sbUrl) ?>,
          supabaseKey: <?= json_encode($sbAnon) ?>,
          playerId: PLAYER_ID,
          playerName: username,
          playerDesign: currentDesign,
          game,
          onPlayersChange: (peers) => {
            const listEl = document.getElementById('online-list');
            if (!peers.length) {
              listEl.innerHTML = '<span style="color:#94a3b8;">🌐 Solo (waiting for players...)</span>';
              return;
            }
            listEl.innerHTML = `<span style="color:#4ade80;font-weight:700;">🟢 ${peers.length + 1} Online:</span>` +
              peers.map(p => `<button class="online-pill" data-pid="${escapeHtml(p.id)}" type="button">${escapeHtml(p.name)}</button>`).join('');
            listEl.querySelectorAll('.online-pill').forEach(btn => {
              btn.addEventListener('click', () => {
                const target = peers.find(x => x.id === btn.dataset.pid);
                if (target) openPlayerSocialMenu(target);
              });
            });
          },
          onSocialEmote: (ev) => {
            if (window.CodeBuddyAudio) window.CodeBuddyAudio.playSfx('celebrate');
            const label = ev.kind === 'highfive' ? '🤝 High-five from' : '👋 Wave from';
            game.triggerBuddyState('happy', 2.8, `${label} ${ev.fromName}!`);
            adjustNeeds(0, 15, 10);
          },
          onDuelInvite: (inv) => {
            openModal('⚔️ Code Duel Challenge!');
            modalBody.innerHTML = `
              <p><strong>${escapeHtml(inv.fromName)}</strong> wants to play a live <strong>Code Duel</strong> with you!</p>
              <div class="modal-footer" style="justify-content:center;gap:12px;">
                <button class="btn-amber" id="duel-accept" type="button">⚔️ Accept Duel</button>
                <button class="btn-secondary" id="duel-decline" type="button">Decline</button>
              </div>
            `;
            document.getElementById('duel-accept').onclick = () => {
              mp.acceptDuel(inv);
            };
            document.getElementById('duel-decline').onclick = closeModal;
          },
          onDuelStart: (duel) => openDuelModal(duel),
          onDuelResult: (res) => {
            if (activeDuel && !activeDuel.finished) {
              activeDuel.finished = true;
              showCelebration('⚔️ Good Match!', `${res.winnerName} answered first! You earned +15 XP for playing together!`, 15, 3, false);
            }
          }
        });
        mp.connect();
        setInterval(() => { if (mp) mp.syncPosition(); }, 100);
      }

      document.getElementById('gate-play-btn').addEventListener('click', enterGame);
      gateInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') enterGame();
      });

      game.start().then(() => {
        renderGatePreview();
      });

      // Random Event trigger while exploring the office (Cyber Attack or Coffee Disaster)
      setInterval(() => {
        if (!gateEl.classList.contains('hidden')) return;
        if (!modalBackdrop.classList.contains('hidden')) return;
        if (state.hp > 0 && Math.random() < 0.45) {
          if (Math.random() < 0.4) minigames.openCoffeeDisaster();
          else openCyberAttack();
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
