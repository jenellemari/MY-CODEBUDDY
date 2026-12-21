<?php
// Reads config from real environment variables (Vercel) or falls back to .env (local).
function env(string $key, ?string $default = null): ?string {
    static $file = null;
    if ($file === null) {
        $file = [];
        $path = __DIR__ . '/../.env';
        if (is_readable($path)) {
            foreach (file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
                if ($line[0] === '#' || strpos($line, '=') === false) continue;
                [$k, $v] = explode('=', $line, 2);
                $file[trim($k)] = trim($v);
            }
        }
    }
    $val = getenv($key);
    if ($val !== false && $val !== '') return $val;
    return $file[$key] ?? $default;
}
