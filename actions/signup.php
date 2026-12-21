<?php
require_once __DIR__ . '/../lib/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') redirect('/signup');

$email    = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';
$confirm  = $_POST['confirm_password'] ?? '';

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) redirect('/signup', ['error' => 'Please enter a valid email address.']);
if (strlen($password) < 8)                       redirect('/signup', ['error' => 'Password must be at least 8 characters.']);
if ($password !== $confirm)                      redirect('/signup', ['error' => 'Passwords do not match.']);

[$status, $data] = supabase_auth('/signup', ['email' => $email, 'password' => $password]);

if ($status >= 400) {
    $msg = $data['msg'] ?? $data['message'] ?? $data['error_description'] ?? $data['error'] ?? 'Could not create account.';
    redirect('/signup', ['error' => $msg . ' (code ' . $status . ')']);
}

// If "Confirm email" is ON in Supabase, no session is returned yet.
if (!empty($data['access_token'])) {
    set_auth_cookies($data['access_token'], $data['refresh_token'], $data['expires_in'] ?? 3600);
    redirect('/dashboard');
}
redirect('/login', ['success' => 'Account created! Check your email to confirm, then sign in.']);
