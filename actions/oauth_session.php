<?php
require_once __DIR__ . '/../lib/auth.php';

// Receives tokens from pages/callback.php (JS reads them from the URL #fragment).
$in = json_decode(file_get_contents('php://input'), true) ?: [];
$access  = $in['access_token'] ?? '';
$refresh = $in['refresh_token'] ?? '';

header('Content-Type: application/json');

// Verify the token with Supabase before trusting it.
[$status] = supabase_auth('/user', null, $access, 'GET');
if ($status !== 200) { http_response_code(401); echo json_encode(['ok' => false]); exit; }

set_auth_cookies($access, $refresh, (int)($in['expires_in'] ?? 3600));
echo json_encode(['ok' => true]);
