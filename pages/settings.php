<?php
require_once __DIR__ . '/../lib/auth.php';
$user = require_login();
$title = 'Settings';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= e($title) ?> | CodeBuddy</title>
  <style>
    * { box-sizing: border-box; }

    body {
      margin: 0;
      min-height: 100vh;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      background:
        radial-gradient(circle at 75% 25%, rgba(56, 189, 248, 0.14), transparent 55%),
        linear-gradient(135deg, #0b1d33 0%, #11304f 100%);
      color: #f8fafc;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px 16px;
    }

    .settings-card {
      width: 100%;
      max-width: 560px;
      background: rgba(15, 31, 61, 0.92);
      border: 2px solid #2b4c8c;
      border-radius: 18px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.55);
      padding: 28px;
    }

    .settings-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      border-bottom: 1px solid rgba(148, 163, 184, 0.2);
      padding-bottom: 16px;
      margin-bottom: 22px;
    }

    .settings-title {
      margin: 0;
      font-size: 1.6rem;
      font-weight: 800;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .settings-title span { color: #fbbf24; }

    .user-pill {
      font-size: 0.85rem;
      color: #9fb3c8;
      margin: 4px 0 0;
    }
    .user-pill strong { color: #fff; }

    .back-link {
      padding: 8px 14px;
      border-radius: 10px;
      background: #1e3a6e;
      color: #e2e8f0;
      text-decoration: none;
      font-size: 0.88rem;
      font-weight: 600;
      border: 1px solid #3b82f6;
      white-space: nowrap;
      transition: background 0.15s;
    }
    .back-link:hover { background: #2563eb; }

    .section-label {
      font-size: 0.8rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: #38bdf8;
      margin: 0 0 12px;
    }

    .setting-group {
      background: rgba(9, 19, 38, 0.65);
      border: 1px solid #243b6b;
      border-radius: 14px;
      padding: 16px;
      margin-bottom: 18px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .setting-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .setting-info h3 {
      margin: 0 0 3px;
      font-size: 1rem;
      font-weight: 700;
    }

    .setting-info p {
      margin: 0;
      font-size: 0.84rem;
      color: #94a3b8;
    }

    /* Toggle Switch */
    .switch {
      position: relative;
      display: inline-block;
      width: 52px;
      height: 28px;
      flex-shrink: 0;
    }
    .switch input { opacity: 0; width: 0; height: 0; }
    .slider {
      position: absolute;
      inset: 0;
      cursor: pointer;
      background: #334155;
      border-radius: 999px;
      transition: background 0.2s;
    }
    .slider::before {
      content: "";
      position: absolute;
      width: 22px;
      height: 22px;
      left: 3px;
      top: 3px;
      background: #fff;
      border-radius: 50%;
      transition: transform 0.2s;
    }
    .switch input:checked + .slider { background: #22c55e; }
    .switch input:checked + .slider::before { transform: translateX(24px); }

    /* Volume Slider & Select */
    .range-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 170px;
    }
    input[type="range"] {
      flex: 1;
      accent-color: #fbbf24;
      cursor: pointer;
    }
    .vol-val {
      width: 40px;
      text-align: right;
      font-weight: 700;
      font-size: 0.88rem;
      color: #fbbf24;
    }

    select.track-select {
      padding: 8px 12px;
      border-radius: 8px;
      border: 1px solid #3b82f6;
      background: #0f172a;
      color: #f8fafc;
      font-weight: 600;
      font-size: 0.9rem;
    }

    .test-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }

    .btn-test {
      padding: 8px 14px;
      border-radius: 8px;
      border: 1px solid #38bdf8;
      background: rgba(56, 189, 248, 0.14);
      color: #7dd3fc;
      font-weight: 700;
      font-size: 0.85rem;
      cursor: pointer;
    }
    .btn-test:hover { background: rgba(56, 189, 248, 0.25); }

    .save-status {
      font-size: 0.85rem;
      font-weight: 700;
      color: #4ade80;
      opacity: 0;
      transition: opacity 0.2s;
    }
    .save-status.show { opacity: 1; }

    /* Footer Actions */
    .settings-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-top: 22px;
      flex-wrap: wrap;
    }

    .btn-play {
      padding: 12px 20px;
      border-radius: 10px;
      background: linear-gradient(180deg, #fcd34d 0%, #f5b82e 100%);
      color: #1a2433;
      font-weight: 800;
      text-decoration: none;
      font-size: 0.95rem;
      box-shadow: 0 0 16px rgba(251, 191, 36, 0.35);
    }
    .btn-play:hover { filter: brightness(1.06); }

    .btn-logout {
      padding: 12px 20px;
      border-radius: 10px;
      background: rgba(239, 68, 68, 0.16);
      border: 1px solid #ef4444;
      color: #fca5a5;
      font-weight: 800;
      text-decoration: none;
      font-size: 0.95rem;
      transition: background 0.15s, color 0.15s;
    }
    .btn-logout:hover {
      background: #ef4444;
      color: #fff;
    }
  </style>
</head>
<body>
  <main class="settings-card">
    <div class="settings-header">
      <div>
        <h1 class="settings-title">⚙ <span>Settings</span></h1>
        <p class="user-pill">Signed in as <strong><?= e($user['email'] ?? '') ?></strong></p>
      </div>
      <a class="back-link" href="/dashboard">← Dashboard</a>
    </div>

    <p class="section-label">🎵 Music &amp; Audio</p>
    <section class="setting-group">
      <div class="setting-row">
        <div class="setting-info">
          <h3>Background Music</h3>
          <p>Play chiptune music while exploring the office</p>
        </div>
        <label class="switch" aria-label="Toggle Background Music">
          <input type="checkbox" id="opt-music-enabled">
          <span class="slider"></span>
        </label>
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <h3>Music Volume</h3>
          <p>Adjust background soundtrack loudness</p>
        </div>
        <div class="range-wrap">
          <input type="range" id="opt-music-vol" min="0" max="100" step="5">
          <span class="vol-val" id="val-music-vol">50%</span>
        </div>
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <h3>Music Track</h3>
          <p>Choose your coding vibe</p>
        </div>
        <select class="track-select" id="opt-music-track">
          <option value="office">Office Lo-Fi Chip</option>
          <option value="cyber">Cyber Synth</option>
          <option value="chill">Chill Study</option>
        </select>
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <h3>Sound Effects (SFX)</h3>
          <p>Buddy chatter, quiz alerts, and celebrations</p>
        </div>
        <label class="switch" aria-label="Toggle Sound Effects">
          <input type="checkbox" id="opt-sfx-enabled">
          <span class="slider"></span>
        </label>
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <h3>Happy Robot Voice Over</h3>
          <p>Buddy speaks his dialogues aloud with a cheerful robot voice</p>
        </div>
        <label class="switch" aria-label="Toggle Robot Voice Over">
          <input type="checkbox" id="opt-voice-enabled">
          <span class="slider"></span>
        </label>
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <h3>SFX Volume</h3>
          <p>Adjust sound effect loudness</p>
        </div>
        <div class="range-wrap">
          <input type="range" id="opt-sfx-vol" min="0" max="100" step="5">
          <span class="vol-val" id="val-sfx-vol">70%</span>
        </div>
      </div>

      <div class="test-row">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn-test" id="btn-test-music">▶ Test Music</button>
          <button type="button" class="btn-test" id="btn-test-sfx">🔊 Test SFX</button>
          <button type="button" class="btn-test" id="btn-test-voice">🤖 Test Voice</button>
        </div>
        <span class="save-status" id="save-status">✓ Saved</span>
      </div>
    </section>

    <div class="settings-actions">
      <a class="btn-play" href="/play">▶ Enter Play Arena</a>
      <a class="btn-logout" href="/actions/logout">🚪 Log out</a>
    </div>
  </main>

  <script src="/js/audio.js"></script>
  <script>
    (function () {
      'use strict';

      const audio = window.CodeBuddyAudio;
      const musicEnabledEl = document.getElementById('opt-music-enabled');
      const musicVolEl     = document.getElementById('opt-music-vol');
      const musicVolVal    = document.getElementById('val-music-vol');
      const musicTrackEl   = document.getElementById('opt-music-track');
      const sfxEnabledEl   = document.getElementById('opt-sfx-enabled');
      const voiceEnabledEl = document.getElementById('opt-voice-enabled');
      const sfxVolEl       = document.getElementById('opt-sfx-vol');
      const sfxVolVal      = document.getElementById('val-sfx-vol');
      const testMusicBtn   = document.getElementById('btn-test-music');
      const testSfxBtn     = document.getElementById('btn-test-sfx');
      const testVoiceBtn   = document.getElementById('btn-test-voice');
      const saveStatus     = document.getElementById('save-status');

      let toastTimer = null;
      function flashSaved() {
        saveStatus.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => saveStatus.classList.remove('show'), 1400);
      }

      function syncUI() {
        const s = audio.loadSettings();
        musicEnabledEl.checked = !!s.musicEnabled;
        musicVolEl.value = s.musicVolume;
        musicVolVal.textContent = s.musicVolume + '%';
        musicTrackEl.value = s.musicTrack;
        sfxEnabledEl.checked = !!s.sfxEnabled;
        voiceEnabledEl.checked = s.voiceEnabled !== false;
        sfxVolEl.value = s.sfxVolume;
        sfxVolVal.textContent = s.sfxVolume + '%';
      }

      function persist() {
        const updated = audio.saveSettings({
          musicEnabled: musicEnabledEl.checked,
          musicVolume: Number(musicVolEl.value),
          musicTrack: musicTrackEl.value,
          sfxEnabled: sfxEnabledEl.checked,
          voiceEnabled: voiceEnabledEl.checked,
          sfxVolume: Number(sfxVolEl.value)
        });
        musicVolVal.textContent = updated.musicVolume + '%';
        sfxVolVal.textContent = updated.sfxVolume + '%';
        if (!updated.musicEnabled && audio.isPlaying()) {
          audio.stopMusic();
          testMusicBtn.textContent = '▶ Test Music';
        }
        flashSaved();
      }

      [musicEnabledEl, musicVolEl, musicTrackEl, sfxEnabledEl, voiceEnabledEl, sfxVolEl].forEach(el => {
        el.addEventListener('input', persist);
        el.addEventListener('change', persist);
      });

      testMusicBtn.addEventListener('click', () => {
        if (audio.isPlaying()) {
          audio.stopMusic();
          testMusicBtn.textContent = '▶ Test Music';
        } else {
          if (!musicEnabledEl.checked) {
            musicEnabledEl.checked = true;
            persist();
          }
          audio.startMusic();
          testMusicBtn.textContent = '⏹ Stop Music';
        }
      });

      testSfxBtn.addEventListener('click', () => {
        audio.playSfx('celebrate');
      });

      testVoiceBtn.addEventListener('click', () => {
        if (!voiceEnabledEl.checked) {
          voiceEnabledEl.checked = true;
          persist();
        }
        audio.speakRobot('Beep boop! My circuits are proud of you!');
      });

      syncUI();
    })();
  </script>
</body>
</html>
