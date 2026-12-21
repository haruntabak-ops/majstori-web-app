<?php
require_once __DIR__ . '/../utils/Logger.php';

/**
 * Bilježi svaki zahtjev koji obrađuje REST API, po uzoru na Week 11.
 * Registruje se jednom u index.php pomoću Flight::before('start', ...).
 * Status i trajanje zahtjeva znamo na kraju izvršavanja, zato koristimo
 * PHP register_shutdown_function().
 */
class RequestLogMiddleware
{
    public function before()
    {
        $start = microtime(true);

        register_shutdown_function(function () use ($start) {
            $request = Flight::request();
            $user = Flight::has('user') ? Flight::get('user') : null;

            // U log ne upisujemo query parametre, tijelo zahtjeva ni JWT.
            Logger::info(sprintf(
                '%s %s %d user=%s role=%s %dms',
                $request->method,
                parse_url($request->url, PHP_URL_PATH),
                http_response_code(),
                $user['id'] ?? '-',
                $user['uloga'] ?? '-',
                round((microtime(true) - $start) * 1000)
            ));
        });
    }
}
