<?php
require_once __DIR__ . '/../lib/auth.php';
if (current_user()) redirect('/dashboard');
$title = 'Create an account';
include __DIR__ . '/../partials/header.php';
?>
<form class="auth-form" method="POST" action="/actions/signup">
  <h1>Create an account</h1>
  <?php include __DIR__ . '/../partials/alerts.php'; ?>

  <label class="field">
    <span class="icon">✉</span>
    <input type="email" name="email" placeholder="Email address" required autocomplete="email">
  </label>
  <label class="field">
    <span class="icon">🔒</span>
    <input type="password" name="password" placeholder="Password" minlength="8" required autocomplete="new-password">
  </label>
  <label class="field">
    <span class="icon">🔒</span>
    <input type="password" name="confirm_password" placeholder="Confirm password" minlength="8" required autocomplete="new-password">
  </label>

  <button type="submit" class="btn btn-primary">Continue with Email</button>
  <a class="btn btn-secondary" href="/actions/google">Continue with Google</a>

  <p class="switch">Already have an account? <a href="/login">Sign in</a></p>
</form>
<?php include __DIR__ . '/../partials/footer.php'; ?>
