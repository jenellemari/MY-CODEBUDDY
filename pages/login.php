<?php
require_once __DIR__ . '/../lib/auth.php';
if (current_user()) redirect('/dashboard');
$title = 'Sign in';
include __DIR__ . '/../partials/header.php';
?>
<form class="auth-form" method="POST" action="/actions/login">
  <h1>Welcome back</h1>
  <?php include __DIR__ . '/../partials/alerts.php'; ?>

  <label class="field">
    <span class="icon">✉</span>
    <input type="email" name="email" placeholder="Email address" required autocomplete="email">
  </label>
  <label class="field">
    <span class="icon">🔒</span>
    <input type="password" name="password" placeholder="Password" required autocomplete="current-password">
  </label>

  <button type="submit" class="btn btn-primary">Sign in</button>
  <a class="btn btn-secondary" href="/actions/google">Continue with Google</a>

  <p class="switch">Don't have an account? <a href="/signup">Sign up</a></p>
</form>
<?php include __DIR__ . '/../partials/footer.php'; ?>
