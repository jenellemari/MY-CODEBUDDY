<?php
require_once __DIR__ . '/env.php';

// Calls the Supabase Auth REST API. Returns [httpStatus, decodedJson].
function supabase_auth(string $path, ?array $body = null, ?string $bearer = null, string $method = 'POST'): array {
    $url = rtrim(env('SUPABASE_URL'), '/') . '/auth/v1' . $path;
    $headers = [
        'apikey: ' . env('SUPABASE_ANON_KEY'),
        'Content-Type: application/json',
    ];
    if ($bearer) $headers[] = 'Authorization: Bearer ' . $bearer;

    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_CUSTOMREQUEST  => $method,
        CURLOPT_HTTPHEADER     => $headers,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 15,
    ]);
    if ($body !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body));
    $res = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    return [$status, json_decode($res ?: '[]', true) ?: []];
}
