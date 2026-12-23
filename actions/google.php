<?php
require_once __DIR__ . '/../lib/auth.php';

// Sends the user to Supabase's Google sign-in. Supabase then returns to /auth/callback.
$scheme = is_https() ? 'https' : 'http';
$redirect = $scheme . '://' . $_SERVER['HTTP_HOST'] . '/auth/callback';

header('Location: ' . rtrim(env('SUPABASE_URL'), '/') . '/auth/v1/authorize?' . http_build_query([
    'provider' => 'google',
    'redirect_to' => $redirect,
]));
exit;
