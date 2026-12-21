<?php /* expects $title */ ?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= e($title ?? 'MyCodeBuddy') ?></title>
  <link rel="stylesheet" href="/css/auth.css">
</head>
<body>
<div class="auth-layout">
  <!-- LEFT: reserved for the live video later -->
  <aside class="auth-media" id="live-video"></aside>
  <main class="auth-panel">
