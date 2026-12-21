<?php
require_once __DIR__ . '/../lib/auth.php';
$user = require_login();
$title = 'Dashboard';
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
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    }

    .cb-dashboard {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 48px;
      padding: 48px 8vw;
      background:
        radial-gradient(circle at 70% 50%, rgba(56, 189, 248, 0.12), transparent 55%),
        linear-gradient(135deg, #0b1d33 0%, #11304f 100%);
      color: #fff;
    }

    .cb-left {
      flex: 1;
      max-width: 440px;
    }

    .cb-logo {
      display: flex;
      align-items: center;
      gap: 14px;
      font-size: 2.8rem;
      font-weight: 800;
      letter-spacing: -1px;
      margin: 0 0 8px;
    }

    .cb-logo span { color: #fbbf24; }
    .cb-logo img {
      height: 56px;
      width: auto;
    }

    .cb-user {
      margin: 0 0 40px;
      color: #9fb3c8;
      font-size: 0.95rem;
    }
    .cb-user strong { color: #fff; }

    .cb-menu {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .cb-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 18px 24px;
      border-radius: 12px;
      background: linear-gradient(180deg, #fcd34d 0%, #f5b82e 100%);
      color: #1a2433;
      font-size: 1.3rem;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
      text-decoration: none;
      box-shadow: 0 0 18px rgba(251, 191, 36, 0.35);
      transition: transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease;
    }
    .cb-btn:hover {
      transform: translateY(-3px) scale(1.02);
      box-shadow: 0 0 30px rgba(251, 191, 36, 0.65);
      filter: brightness(1.05);
    }
    .cb-btn:active {
      transform: translateY(1px) scale(0.98);
      box-shadow: 0 0 10px rgba(251, 191, 36, 0.4);
    }
    .cb-btn:focus-visible {
      outline: 3px solid #38bdf8;
      outline-offset: 3px;
    }

    .cb-logout {
      display: inline-block;
      margin-top: 32px;
      color: #9fb3c8;
      font-size: 0.9rem;
      text-decoration: none;
      transition: color 0.15s ease;
    }
    .cb-logout:hover { color: #fbbf24; }

    .cb-right {
      flex: 1;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .cb-right img {
      width: 100%;
      max-width: 520px;
      border-radius: 20px;
      box-shadow: 0 0 40px rgba(56, 189, 248, 0.25);
    }

    @media (max-width: 800px) {
      .cb-dashboard {
        flex-direction: column;
        padding: 32px 6vw;
      }
      .cb-left { max-width: 100%; width: 100%; }
      .cb-logo, .cb-user { text-align: center; }
      .cb-logout { display: block; text-align: center; }
    }
  </style>
</head>
<body>
  <div class="cb-dashboard">
    <div class="cb-left">
      <h1 class="cb-logo">
        <img src="/assets/logo.png" alt="CodeBuddy logo">
         CODE<span>BUDDY</span>
      </h1>
      <p class="cb-user">Signed in as <strong><?= e($user['email'] ?? '') ?></strong></p>

      <nav class="cb-menu">
        <a class="cb-btn" href="/pages/play.php">▶ Play</a>
        <a class="cb-btn" href="/pages/settings.php">⚙ Settings</a>
      </nav>

      <a class="cb-logout" href="/actions/logout">Log out</a>
    </div>

    <div class="cb-right">
      <img src="/assets/robot-learns-python.gif" alt="Robot learning Python">
    </div>
  </div>
</body>
</html>