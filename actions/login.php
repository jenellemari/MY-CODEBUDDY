<?php
require_once __DIR__ . '/../lib/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') redirect('/login');

$email    = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

if ($email === '' || $password === '') redirect('/login', ['error' => 'Enter your email and password.']);

[$status, $data] = supabase_auth('/token?grant_type=password', ['email' => $email, 'password' => $password]);

if ($status !== 200 || empty($data['access_token'])) {
    redirect('/login', ['error' => 'Invalid email or password.']);
}

set_auth_cookies($data['access_token'], $data['refresh_token'], $data['expires_in'] ?? 3600);
redirect('/dashboard');
