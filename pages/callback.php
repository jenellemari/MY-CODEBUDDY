<?php
// Google sign-in lands here. Supabase puts the tokens in the URL #fragment,
// which the server can't see, so JS forwards them to actions/oauth_session.php.
$title = 'Signing you in…';
include __DIR__ . '/../partials/header.php';
?>
<div class="auth-form"><h1>Signing you in…</h1></div>
<script>
  const p = new URLSearchParams(location.hash.slice(1));
  const access = p.get('access_token');
  if (!access) { location.replace('/login?error=' + encodeURIComponent('Google sign-in failed.')); }
  else {
    fetch('/actions/oauth_session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        access_token: access,
        refresh_token: p.get('refresh_token'),
        expires_in: p.get('expires_in')
      })
    }).then(r => r.json()).then(d => {
      location.replace(d.ok ? '/dashboard' : '/login?error=' + encodeURIComponent('Google sign-in failed.'));
    });
  }
</script>
<?php include __DIR__ . '/../partials/footer.php'; ?>
