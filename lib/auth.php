<?php
require_once __DIR__ . '/supabase.php';

// Vercel is serverless (no persistent PHP sessions), so we keep the
// Supabase tokens in HttpOnly cookies instead.
function is_https(): bool {
    return (($_SERVER['HTTPS'] ?? '') === 'on')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
}

function set_auth_cookies(string $access, string $refresh, int $expiresIn = 3600): void {
    $opts = [
        'path' => '/', 'secure' => is_https(),
        'httponly' => true, 'samesite' => 'Lax',
    ];
    setcookie('sb_access_token', $access, $opts + ['expires' => time() + $expiresIn]);
    setcookie('sb_refresh_token', $refresh, $opts + ['expires' => time() + 60 * 60 * 24 * 30]);
}

function clear_auth_cookies(): void {
    foreach (['sb_access_token', 'sb_refresh_token'] as $c) {
        setcookie($c, '', ['expires' => time() - 3600, 'path' => '/']);
    }
}

// Returns the Supabase user array, or null if not logged in.
function current_user(): ?array {
    $token = $_COOKIE['sb_access_token'] ?? null;
    if (!$token) return null;
    [$status, $user] = supabase_auth('/user', null, $token, 'GET');
    return $status === 200 ? $user : null;
}

function require_login(): array {
    $user = current_user();
    if (!$user) { header('Location: /login'); exit; }
    return $user;
}

function redirect(string $to, array $query = []): void {
    if ($query) $to .= '?' . http_build_query($query);
    header('Location: ' . $to);
    exit;
}

function e(?string $s): string { return htmlspecialchars($s ?? '', ENT_QUOTES, 'UTF-8'); }
