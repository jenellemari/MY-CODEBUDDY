<?php /* expects $title */ ?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= e($title ?? 'MyCodeBuddy') ?></title>
  <style><?php readfile(__DIR__ . '/../public/css/auth.css'); ?></style>
</head>
<body>
<div class="auth-layout">
  <!-- LEFT: Robot Buddy Gameplay & Welcome Showcase -->
  <aside class="auth-media" id="live-video">
    <canvas id="auth-showcase-canvas" width="540" height="420"></canvas>
    <div class="showcase-overlay">
      <div class="showcase-bar-track"><div class="showcase-bar-fill" id="showcase-bar-fill"></div></div>
      <button type="button" class="showcase-voice-btn" id="showcase-voice-btn">🔊 Buddy Voice: ON</button>
    </div>
  </aside>
  <script src="/js/audio.js"></script>
  <script src="/js/sprites.js"></script>
  <script src="/js/auth-showcase.js"></script>
  <main class="auth-panel">
