<?php
// Single entry point / router (used by Vercel and by the local dev server).
$path = rtrim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/') ?: '/';

$routes = [
    '/'                   => 'pages/login.php',
    '/login'              => 'pages/login.php',
    '/signup'             => 'pages/signup.php',
    '/dashboard'          => 'pages/dashboard.php',
    '/play'               => 'pages/play.php',
    '/pages/play.php'     => 'pages/play.php',
    '/settings'           => 'pages/settings.php',
    '/pages/settings.php' => 'pages/settings.php',
    '/auth/callback'      => 'pages/callback.php',
    '/actions/login'      => 'actions/login.php',
    '/actions/signup'     => 'actions/signup.php',
    '/actions/logout'     => 'actions/logout.php',
    '/actions/google'     => 'actions/google.php',
    '/actions/oauth_session' => 'actions/oauth_session.php',
];

if (isset($routes[$path])) {
    require __DIR__ . '/../' . $routes[$path];
    exit;
}

// Locally, let the built-in server serve public/ files (css, js, images).
if (PHP_SAPI === 'cli-server') return false;

http_response_code(404);
echo 'Not found';
