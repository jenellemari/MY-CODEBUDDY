<?php
require_once __DIR__ . '/../lib/auth.php';
$user = require_login();
$title = 'Dashboard';
include __DIR__ . '/../partials/header.php';
?>
<div class="auth-form">
  <h1>You're in 🎉</h1>
  <p class="switch">Signed in as <strong><?= e($user['email'] ?? '') ?></strong></p>
  <a class="btn btn-primary" href="/actions/logout">Log out</a>
</div>
<?php include __DIR__ . '/../partials/footer.php'; ?>
