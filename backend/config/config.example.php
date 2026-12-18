<?php
/*
 * Configuration TEMPLATE.
 *
 * 1. Copy this file to config.php (same folder).
 * 2. Put your own values into config.php.
 *
 * config.php is listed in .gitignore and must NEVER be committed,
 * because it contains secrets (database password, JWT secret, API keys).
 * This example file IS committed so everybody knows which settings exist.
 */
class Config
{
    public static function DB_HOST()     { return self::get_env('DB_HOST', '127.0.0.1'); }
    public static function DB_PORT()     { return self::get_env('DB_PORT', 3306); }
    public static function DB_NAME()     { return self::get_env('DB_NAME', 'majstori_web_app'); }
    public static function DB_USER()     { return self::get_env('DB_USER', 'root'); }
    public static function DB_PASSWORD() { return self::get_env('DB_PASSWORD', ''); }

    /* ---------- Vanjski API: Nominatim (bez API ključa) ---------- */
    public static function NOMINATIM_URL() { return self::get_env('NOMINATIM_URL', 'https://nominatim.openstreetmap.org'); }
    public static function NOMINATIM_TIMEOUT() { return self::get_env('NOMINATIM_TIMEOUT', 5); }
    // Prije objave aplikacije postaviti prepoznatljiv User-Agent s kontaktom u okruženju.
    public static function NOMINATIM_USER_AGENT() { return self::get_env('NOMINATIM_USER_AGENT', 'MajstoriWebApp/1.0'); }

    /* ---------- Autentikacija (JWT) ---------- */
    /** Dugačak slučajni tajni ključ (najmanje 32 znaka); stvarna vrijednost samo u lokalnoj konfiguraciji. */
    public static function JWT_SECRET()
    {
        $secret = self::get_env('JWT_SECRET', '');
        if (strlen($secret) < 32) {
            throw new RuntimeException('JWT_SECRET mora imati najmanje 32 znaka.');
        }
        return $secret;
    }

    /** Trajanje JWT tokena u sekundama (podrazumijevano 24 sata). */
    public static function JWT_EXPIRATION() { return self::get_env('JWT_EXPIRATION', 60 * 60 * 24); }

    /**
     * Environment variables (set on the server) win over the default values above.
     */
    public static function get_env($name, $default)
    {
        $value = getenv($name);
        return ($value !== false && trim($value) !== '') ? $value : $default;
    }
}
