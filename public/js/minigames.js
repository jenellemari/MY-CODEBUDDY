/**
 * CodeBuddy Mini-Games Suite:
 * 1) Coffee Disaster (wipe spilled coffee off the desk)
 * 2) Back Room Adventure Chain:
 *    - Room 1: Maze with pushable boxes + 4 robot components
 *    - Room 2: Pac-Man style Bolt Collector + chasing bug creatures + Key
 *    - Room 3: Programming Language Memory Match (JAVA, JAVASCRIPT, C#, PHP, PYTHON)
 *    - Room 4: Abandoned Office — Haunted Computer + System Glitch (click real bugs)
 *    - Room 5: Mystery Package -> Achievement -> Send to Office 2!
 */
(function (global) {
  'use strict';

  function createSuite(ctxApi) {
    const { openModal, closeModal, modalBody, showCelebration, state, saveState, game, goToOffice2 } = ctxApi;

    let activeLoop = null;
    let activeKeyHandler = null;

    function cleanup() {
      if (activeLoop) {
        clearInterval(activeLoop);
        cancelAnimationFrame(activeLoop);
        activeLoop = null;
      }
      if (activeKeyHandler) {
        window.removeEventListener('keydown', activeKeyHandler);
        activeKeyHandler = null;
      }
    }

    // =========================================================================
    // 1. COFFEE DISASTER (Wipe spilled coffee from the desk)
    // =========================================================================
    function openCoffeeDisaster() {
      cleanup();
      if (global.CodeBuddyAudio) global.CodeBuddyAudio.playSfx('alert');
      openModal('☕ Coffee Disaster!', 'danger');
      modalBody.innerHTML = `
        <p style="margin-top:0;">Someone spilled coffee near the computer! Drag your sponge across the table to wipe it up before it shorts the keyboard!</p>
        <div style="display:flex;justify-content:space-between;font-weight:800;font-size:0.9rem;margin-bottom:6px;">
          <span id="coffee-pct">Cleaned: 0%</span>
          <span id="coffee-time">⏱️ 15.0s</span>
        </div>
        <canvas id="coffee-canvas" width="460" height="270" style="width:100%;max-width:460px;display:block;margin:0 auto;border-radius:12px;border:2px solid #f59e0b;background:#d97706;cursor:grab;touch-action:none;"></canvas>
      `;

      const canvas = document.getElementById('coffee-canvas');
      const ctx = canvas.getContext('2d');
      const pctEl = document.getElementById('coffee-pct');
      const timeEl = document.getElementById('coffee-time');

      // Generate coffee spill blobs
      const drops = [];
      for (let i = 0; i < 38; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.random() * 88;
        drops.push({
          x: 230 + Math.cos(ang) * dist * 1.4,
          y: 145 + Math.sin(ang) * dist * 0.85,
          r: 16 + Math.random() * 14,
          wiped: false
        });
      }

      let sponge = { x: 80, y: 80, down: false };
      let timeLeft = 15.0;
      let done = false;

      function render() {
        // Desk surface
        ctx.fillStyle = '#d97706';
        ctx.fillRect(0, 0, 460, 270);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(10, 10, 440, 250);

        // Keyboard & Monitor edge at top
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.roundRect(140, 14, 180, 34, 6);
        ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('💻 PC MONITOR', 230, 35);

        // Tipped coffee mug
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.roundRect(44, 118, 34, 24, 6);
        ctx.fill();
        ctx.fillStyle = '#451a03';
        ctx.beginPath();
        ctx.ellipse(78, 130, 5, 11, 0, 0, Math.PI * 2);
        ctx.fill();

        // Coffee blobs
        for (const d of drops) {
          if (d.wiped) continue;
          ctx.fillStyle = 'rgba(69, 26, 3, 0.82)';
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Sponge
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#854d0e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(sponge.x - 22, sponge.y - 14, 44, 28, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#854d0e';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('🧽', sponge.x, sponge.y + 4);
      }

      function wipeAt(px, py) {
        if (done) return;
        sponge.x = px;
        sponge.y = py;
        let wipedCount = 0;
        for (const d of drops) {
          if (!d.wiped && Math.hypot(px - d.x, py - d.y) < d.r + 22) {
            d.wiped = true;
          }
          if (d.wiped) wipedCount++;
        }
        const pct = Math.round((wipedCount / drops.length) * 100);
        pctEl.textContent = `Cleaned: ${pct}%`;
        render();

        if (wipedCount === drops.length) {
          done = true;
          cleanup();
          showCelebration('☕ Desk Spotless!', 'You saved the computer from the coffee spill!', 130, 1, false);
        }
      }

      const getPos = (e) => {
        const r = canvas.getBoundingClientRect();
        return {
          x: ((e.clientX - r.left) / r.width) * 460,
          y: ((e.clientY - r.top) / r.height) * 270
        };
      };

      canvas.addEventListener('pointerdown', (e) => {
        sponge.down = true;
        const p = getPos(e);
        wipeAt(p.x, p.y);
      });
      canvas.addEventListener('pointermove', (e) => {
        const p = getPos(e);
        sponge.x = p.x;
        sponge.y = p.y;
        if (sponge.down) wipeAt(p.x, p.y);
        else render();
      });
      window.addEventListener('pointerup', () => { sponge.down = false; });

      activeLoop = setInterval(() => {
        timeLeft -= 0.1;
        if (timeLeft <= 0) {
          done = true;
          cleanup();
          state.hp = Math.max(0, state.hp - 1);
          saveState();
          if (global.CodeBuddyAudio) global.CodeBuddyAudio.playSfx('hurt');
          game.triggerBuddyState('hurt', 2.0, 'Soggy keyboard!');
          closeModal();
          game.sayRandom('Oh no, the coffee soaked the desk! Try wiping faster next time!');
          return;
        }
        timeEl.textContent = `⏱️ ${timeLeft.toFixed(1)}s`;
      }, 100);

      render();
    }

    // =========================================================================
    // 2. BACK ROOM ADVENTURE CHAIN (5 Rooms)
    // =========================================================================
    function startBackRoomAdventure() {
      openMazeRoom();
    }

    // --- ROOM 1: Maze with Pushable Boxes + 4 Robot Components ---
    function openMazeRoom() {
      cleanup();
      openModal('🚪 Room 1/4: Back Room Maze');
      modalBody.innerHTML = `
        <p style="margin:0 0 8px;">Push crates with <kbd>WASD</kbd>/<kbd>Arrows</kbd> to clear a path, collect all <strong>4 Robot Parts</strong> to repair Buddy, then reach the <strong style="color:#4ade80;">Exit</strong>!</p>
        <div id="maze-status" style="font-weight:800;color:#fbbf24;margin-bottom:6px;">Parts: 0 / 4</div>
        <canvas id="maze-canvas" width="440" height="320" style="width:100%;max-width:440px;display:block;margin:0 auto;border-radius:10px;border:2px solid #38bdf8;background:#0f172a;"></canvas>
      `;

      const canvas = document.getElementById('maze-canvas');
      const ctx = canvas.getContext('2d');
      const statusEl = document.getElementById('maze-status');
      const TS = 40; // 11 cols x 8 rows

      // 1 = Wall, 0 = Floor, 2 = Crate (pushable), 3 = Component, 4 = Exit
      const grid = [
        [1,1,1,1,1,1,1,1,1,1,1],
        [1,0,0,2,0,1,3,0,2,3,1],
        [1,0,1,1,0,1,0,1,1,0,1],
        [1,3,2,0,0,0,0,2,0,0,1],
        [1,0,1,0,1,1,0,1,0,1,1],
        [1,0,0,0,2,3,0,0,2,4,1],
        [1,1,1,0,0,0,1,0,0,0,1],
        [1,1,1,1,1,1,1,1,1,1,1]
      ];
      let player = { r: 1, c: 1 };
      let parts = 0;

      function render() {
        ctx.clearRect(0, 0, 440, 320);
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 11; c++) {
            const x = c * TS, y = r * TS;
            const cell = grid[r][c];
            ctx.fillStyle = (r + c) % 2 === 0 ? '#1e293b' : '#172033';
            ctx.fillRect(x, y, TS, TS);

            if (cell === 1) {
              ctx.fillStyle = '#475569';
              ctx.fillRect(x + 1, y + 1, TS - 2, TS - 2);
            } else if (cell === 2) {
              // Pushable wooden crate
              ctx.fillStyle = '#b45309';
              ctx.fillRect(x + 4, y + 4, TS - 8, TS - 8);
              ctx.strokeStyle = '#fbbf24';
              ctx.strokeRect(x + 4, y + 4, TS - 8, TS - 8);
              ctx.fillStyle = '#fef08a';
              ctx.font = '18px sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('📦', x + TS / 2, y + TS / 2);
            } else if (cell === 3) {
              ctx.font = '20px sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('⚙️', x + TS / 2, y + TS / 2);
            } else if (cell === 4) {
              ctx.fillStyle = parts >= 4 ? '#16a34a' : '#7f1d1d';
              ctx.fillRect(x + 4, y + 4, TS - 8, TS - 8);
              ctx.fillStyle = '#fff';
              ctx.font = 'bold 11px sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(parts >= 4 ? 'EXIT' : 'LOCK', x + TS / 2, y + TS / 2);
            }
          }
        }

        // Draw Buddy
        const pFrames = game.sprites.anims.idle || [];
        if (pFrames.length) {
          ctx.drawImage(pFrames[0], player.c * TS + 4, player.r * TS + 2, 32, 36);
        } else {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(player.c * TS + 20, player.r * TS + 20, 12, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      activeKeyHandler = (e) => {
        const k = e.key.toLowerCase();
        let dr = 0, dc = 0;
        if (k === 'w' || k === 'arrowup') dr = -1;
        else if (k === 's' || k === 'arrowdown') dr = 1;
        else if (k === 'a' || k === 'arrowleft') dc = -1;
        else if (k === 'd' || k === 'arrowright') dc = 1;
        else return;

        e.preventDefault();
        const nr = player.r + dr;
        const nc = player.c + dc;
        const target = grid[nr]?.[nc];
        if (target === undefined || target === 1) return;

        if (target === 2) {
          // Push crate if space behind it is empty floor (0)
          const br = nr + dr;
          const bc = nc + dc;
          if (grid[br]?.[bc] === 0) {
            grid[br][bc] = 2;
            grid[nr][nc] = 0;
            player.r = nr;
            player.c = nc;
            if (global.CodeBuddyAudio) global.CodeBuddyAudio.playSfx('click');
          }
        } else {
          player.r = nr;
          player.c = nc;
          if (target === 3) {
            grid[nr][nc] = 0;
            parts++;
            statusEl.textContent = parts >= 4 ? 'Parts: 4 / 4 — Exit Unlocked!' : `Parts: ${parts} / 4`;
            if (global.CodeBuddyAudio) global.CodeBuddyAudio.playSfx('celebrate');
          } else if (target === 4 && parts >= 4) {
            cleanup();
            openPacManRoom();
            return;
          }
        }
        render();
      };

      window.addEventListener('keydown', activeKeyHandler);
      render();
    }

    // --- ROOM 2: Pac-Man Bolt Collector + Chasing Bug Creatures ---
    function openPacManRoom() {
      cleanup();
      openModal('👾 Room 2/4: Bug-Infested Vault');
      modalBody.innerHTML = `
        <p style="margin:0 0 8px;">Use <kbd>WASD</kbd>/<kbd>Arrows</kbd> to collect all <strong>Bolts (🔩)</strong> while dodging the <strong>Bug Creatures (🐞)</strong>! Collect them all to spawn the <strong>Key (🔑)</strong>!</p>
        <div id="pac-status" style="font-weight:800;color:#fbbf24;margin-bottom:6px;">Bolts Left: ...</div>
        <canvas id="pac-canvas" width="440" height="320" style="width:100%;max-width:440px;display:block;margin:0 auto;border-radius:10px;border:2px solid #fbbf24;background:#090d16;"></canvas>
      `;

      const canvas = document.getElementById('pac-canvas');
      const ctx = canvas.getContext('2d');
      const statusEl = document.getElementById('pac-status');
      const TS = 40;

      // 1 = Wall, 2 = Bolt, 0 = Empty, 3 = Key
      const map = [
        [1,1,1,1,1,1,1,1,1,1,1],
        [1,0,2,2,2,1,2,2,2,2,1],
        [1,2,1,1,2,1,2,1,1,2,1],
        [1,2,2,2,2,2,2,2,2,2,1],
        [1,2,1,2,1,0,1,2,1,2,1],
        [1,2,2,2,2,2,2,2,2,2,1],
        [1,2,1,1,2,1,2,1,1,2,1],
        [1,1,1,1,1,1,1,1,1,1,1]
      ];

      let boltsLeft = 0;
      map.forEach(row => row.forEach(v => { if (v === 2) boltsLeft++; }));
      statusEl.textContent = `Bolts Left: ${boltsLeft}`;

      let player = { r: 1, c: 1 };
      let bugs = [
        { r: 5, c: 9, dr: 0, dc: -1 },
        { r: 3, c: 5, dr: 0, dc: 1 }
      ];
      let keySpawned = false;

      function render() {
        ctx.clearRect(0, 0, 440, 320);
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 11; c++) {
            const x = c * TS, y = r * TS;
            if (map[r][c] === 1) {
              ctx.fillStyle = '#1e3a8a';
              ctx.fillRect(x + 2, y + 2, TS - 4, TS - 4);
            } else if (map[r][c] === 2) {
              ctx.fillStyle = '#fbbf24';
              ctx.beginPath();
              ctx.arc(x + 20, y + 20, 5, 0, Math.PI * 2);
              ctx.fill();
            } else if (map[r][c] === 3) {
              ctx.font = '22px sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('🔑', x + 20, y + 20);
            }
          }
        }

        // Draw Bugs
        ctx.font = '22px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const b of bugs) {
          ctx.fillText('🐞', b.c * TS + 20, b.r * TS + 20);
        }

        // Draw Buddy
        const pFrames = game.sprites.anims.run || game.sprites.anims.idle || [];
        if (pFrames.length) {
          ctx.drawImage(pFrames[0], player.c * TS + 4, player.r * TS + 2, 32, 36);
        }
      }

      activeKeyHandler = (e) => {
        const k = e.key.toLowerCase();
        let dr = 0, dc = 0;
        if (k === 'w' || k === 'arrowup') dr = -1;
        else if (k === 's' || k === 'arrowdown') dr = 1;
        else if (k === 'a' || k === 'arrowleft') dc = -1;
        else if (k === 'd' || k === 'arrowright') dc = 1;
        else return;

        e.preventDefault();
        const nr = player.r + dr, nc = player.c + dc;
        if (map[nr]?.[nc] !== 1) {
          player.r = nr;
          player.c = nc;
          if (map[nr][nc] === 2) {
            map[nr][nc] = 0;
            boltsLeft--;
            if (global.CodeBuddyAudio) global.CodeBuddyAudio.playSfx('click');
            if (boltsLeft === 0 && !keySpawned) {
              keySpawned = true;
              map[4][5] = 3;
              statusEl.textContent = '🔑 Key Spawned in the center! Grab it!';
              if (global.CodeBuddyAudio) global.CodeBuddyAudio.playSfx('celebrate');
            } else {
              statusEl.textContent = `Bolts Left: ${boltsLeft}`;
            }
          } else if (map[nr][nc] === 3) {
            cleanup();
            openMemoryRoom();
            return;
          }
          render();
        }
      };
      window.addEventListener('keydown', activeKeyHandler);

      activeLoop = setInterval(() => {
        // Move chasing bugs
        for (const b of bugs) {
          const dirs = [[-1,0],[1,0],[0,-1],[0,1]].filter(([dr,dc]) => map[b.r + dr]?.[b.c + dc] !== 1);
          // Prefer direction closer to Buddy 65% of the time
          dirs.sort((a, d2) => {
            const distA = Math.hypot((b.r + a[0]) - player.r, (b.c + a[1]) - player.c);
            const distB = Math.hypot((b.r + d2[0]) - player.r, (b.c + d2[1]) - player.c);
            return distA - distB;
          });
          const pick = Math.random() < 0.65 ? dirs[0] : dirs[Math.floor(Math.random() * dirs.length)];
          if (pick) {
            b.r += pick[0];
            b.c += pick[1];
          }
          if (b.r === player.r && b.c === player.c) {
            if (global.CodeBuddyAudio) global.CodeBuddyAudio.playSfx('hurt');
            player.r = 1;
            player.c = 1;
            statusEl.textContent = '💥 Caught by a Bug! Respawned at start!';
          }
        }
        render();
      }, 420);

      render();
    }

    // --- ROOM 3: Memory Challenge (JAVA, JAVASCRIPT, C#, PHP, PYTHON) ---
    function openMemoryRoom() {
      cleanup();
      if (global.CodeBuddyAudio) global.CodeBuddyAudio.playSfx('celebrate');
      openModal('🧠 Room 3/4: Memory Challenge');

      const LANGS = [
        { id: 'java',   label: 'JAVA',       color: '#f97316' },
        { id: 'js',     label: 'JAVASCRIPT', color: '#facc15' },
        { id: 'csharp', label: 'C#',         color: '#a855f7' },
        { id: 'php',    label: 'PHP',        color: '#6366f1' },
        { id: 'python', label: 'PYTHON',     color: '#38bdf8' }
      ];
      const deck = [...LANGS, ...LANGS].sort(() => Math.random() - 0.5);
      let flipped = [];
      let matched = new Set();
      let locked = false;

      modalBody.innerHTML = `
        <p style="margin-top:0;">Match all <strong>5 programming language pairs</strong> to unlock the Abandoned Office!</p>
        <div id="mem-grid" style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:12px 0;">
          ${deck.map((card, i) => `
            <button type="button" class="quick-btn mem-card" data-idx="${i}"
              style="height:74px;font-size:0.8rem;font-weight:800;display:flex;align-items:center;justify-content:center;border-radius:10px;border:2px solid #334155;background:#0f172a;color:#94a3b8;">
              ?
            </button>
          `).join('')}
        </div>
        <div id="mem-status" style="text-align:center;font-weight:700;color:#fbbf24;">Matches: 0 / 5</div>
      `;

      const cards = modalBody.querySelectorAll('.mem-card');
      const statusEl = document.getElementById('mem-status');

      cards.forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.idx);
          if (locked || flipped.includes(idx) || matched.has(idx)) return;

          const item = deck[idx];
          btn.textContent = item.label;
          btn.style.borderColor = item.color;
          btn.style.color = item.color;
          btn.style.background = '#1e293b';
          flipped.push(idx);
          if (global.CodeBuddyAudio) global.CodeBuddyAudio.playSfx('click');

          if (flipped.length === 2) {
            locked = true;
            const [a, b] = flipped;
            if (deck[a].id === deck[b].id) {
              matched.add(a);
              matched.add(b);
              flipped = [];
              locked = false;
              statusEl.textContent = `Matches: ${matched.size / 2} / 5`;
              if (global.CodeBuddyAudio) global.CodeBuddyAudio.playSfx('celebrate');
              if (matched.size === deck.length) {
                setTimeout(openHauntedOffice, 550);
              }
            } else {
              setTimeout(() => {
                [a, b].forEach(i => {
                  cards[i].textContent = '?';
                  cards[i].style.borderColor = '#334155';
                  cards[i].style.color = '#94a3b8';
                  cards[i].style.background = '#0f172a';
                });
                flipped = [];
                locked = false;
              }, 650);
            }
          }
        });
      });
    }

    // --- ROOM 4: Abandoned Office — Haunted Computer + System Glitch (Click Real Bugs!) ---
    function openHauntedOffice() {
      cleanup();
      if (global.CodeBuddyAudio) global.CodeBuddyAudio.playSfx('alert');
      openModal('👻 Room 4/4: The Haunted Computer', 'danger');

      modalBody.innerHTML = `
        <p style="margin-top:0;">You entered an abandoned office! An old CRT computer is flashing strange messages... and a <strong>System Glitch</strong> spawned real bugs on the hardware!</p>
        <div class="code-block" style="border-color:#ef4444;color:#fca5a5;">
          > CRT_LOG: "I AM TRAPPED IN THE LOOP..."<br>
          > DECODE SECRET WORD: <strong>P _ T _ O N</strong>
        </div>
        <div id="glitch-box" style="position:relative;height:145px;background:#090d16;border:2px dashed #ef4444;border-radius:10px;margin:10px 0;overflow:hidden;">
          <div id="glitch-msg" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:0.85rem;pointer-events:none;">
            🪲 Click all 6 crawling bugs to restore the faulty system!
          </div>
        </div>
        <div id="haunt-puzzle" style="display:none;">
          <input id="haunt-input" class="typing-input" type="text" placeholder="Type the decoded secret word..." autocomplete="off">
          <div id="haunt-fb"></div>
          <div class="modal-footer" style="justify-content:flex-end;">
            <button class="btn-amber" id="haunt-submit" type="button">Unlock Secret 📦</button>
          </div>
        </div>
      `;

      const glitchBox = document.getElementById('glitch-box');
      const glitchMsg = document.getElementById('glitch-msg');
      const puzzleDiv = document.getElementById('haunt-puzzle');

      let bugsLeft = 6;
      const icons = ['🪲', '🪳', '🦟', '🕷️', '🪲', '🪳'];
      for (let i = 0; i < 6; i++) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = icons[i];
        b.style.cssText = `position:absolute;left:${20 + Math.random() * 360}px;top:${15 + Math.random() * 95}px;font-size:1.5rem;background:transparent;border:none;cursor:pointer;transition:transform 0.1s;`;
        b.addEventListener('click', () => {
          b.remove();
          bugsLeft--;
          if (global.CodeBuddyAudio) global.CodeBuddyAudio.playSfx('click');
          if (bugsLeft === 0) {
            glitchBox.style.borderColor = '#22c55e';
            glitchMsg.style.color = '#86efac';
            glitchMsg.textContent = '✅ System Restored! Now decode the secret word below!';
            puzzleDiv.style.display = 'block';
            document.getElementById('haunt-input').focus();
          } else {
            glitchMsg.textContent = `🪲 ${bugsLeft} bugs remaining...`;
          }
        });
        glitchBox.appendChild(b);
      }

      const checkSecret = () => {
        const val = document.getElementById('haunt-input').value.trim().toUpperCase();
        if (val === 'PYTHON') {
          openMysteryPackage();
        } else {
          if (global.CodeBuddyAudio) global.CodeBuddyAudio.playSfx('hurt');
          document.getElementById('haunt-fb').innerHTML = `<div class="feedback-msg err">Hint: P _ T _ O N (the language Buddy teaches!)</div>`;
        }
      };
      document.getElementById('haunt-submit').addEventListener('click', checkSecret);
      document.getElementById('haunt-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') checkSecret(); });
    }

    // --- ROOM 5: Mystery Package -> Achievement -> Send to Office 2 ---
    function openMysteryPackage() {
      cleanup();
      if (global.CodeBuddyAudio) global.CodeBuddyAudio.playSfx('celebrate');
      openModal('📦 Mystery Package Found!', 'celebrate');
      modalBody.innerHTML = `
        <p>After solving the Haunted Computer, an unknown <strong>Mystery Package</strong> appeared on the desk!</p>
        <div id="pkg-box" style="font-size:4.2rem;cursor:pointer;margin:10px 0;" title="Click to open!">📦</div>
        <button class="btn-amber" id="open-pkg-btn" type="button">🎁 Open Mystery Package</button>
      `;

      const unbox = () => {
        if (!state.achievements) state.achievements = [];
        if (!state.achievements.includes('Ghost in the Machine')) {
          state.achievements.push('Ghost in the Machine');
        }
        state.xp += 400;
        state.gems += 5;
        saveState();
        if (global.CodeBuddyAudio) global.CodeBuddyAudio.playSfx('celebrate');
        game.triggerBuddyState('happy', 3.5, 'Achievement Unlocked!');

        modalBody.innerHTML = `
          <div class="celebrate-banner">🏆 Achievement Unlocked!</div>
          <h3 style="margin:8px 0;color:#fde047;">"Ghost in the Machine"</h3>
          <p>You escaped the Back Room, beat the Maze, Bug Vault, Memory Challenge, and Haunted Computer!</p>
          <div class="celebrate-rewards">
            <span class="badge-xp">⭐ +400 XP</span>
            <span class="badge-gem">💎 +5</span>
          </div>
          <button class="btn-primary" id="to-office2-btn" type="button">🐘 Teleport to Office 2 (PHP) →</button>
        `;

        document.getElementById('to-office2-btn').addEventListener('click', () => {
          closeModal();
          if (goToOffice2) goToOffice2();
        });
      };

      document.getElementById('pkg-box').addEventListener('click', unbox);
      document.getElementById('open-pkg-btn').addEventListener('click', unbox);
    }

    return {
      openCoffeeDisaster,
      startBackRoomAdventure,
      cleanup
    };
  }

  global.CodeBuddyMinigames = { create: createSuite };
})(window);
