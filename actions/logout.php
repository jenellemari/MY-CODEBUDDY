<?php
require_once __DIR__ . '/../lib/auth.php';

if (!empty($_COOKIE['sb_access_token'])) {
    supabase_auth('/logout', null, $_COOKIE['sb_access_token']);
}
clear_auth_cookies();
redirect('/login');
