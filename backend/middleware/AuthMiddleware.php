<?php
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../utils/exceptions.php';

use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Firebase\JWT\ExpiredException;

/**
 * Middleware za autentikaciju, po uzoru na Campus Events App (Week 11).
 *
 * FlightPHP poziva before() prije izvršavanja zaštićene rute.
 * Nedostajući, neispravan ili istekao token daje HTTP 401.
 * Ako je token ispravan, njegovi podaci o korisniku postaju dostupni preko Flight::get('user').
 */
class AuthMiddleware
{
    public function before($params)
    {
        $token = $this->read_token();
        if (!$token) {
            throw new UnauthorizedException('Nedostaje autentikacijski token.');
        }

        // Tajni ključ se čita iz konfiguracije; algoritam mora biti isti kao pri izdavanju tokena.
        $key = new Key(Config::JWT_SECRET(), 'HS256');
        try {
            $decoded = JWT::decode($token, $key);
        } catch (ExpiredException $e) {
            throw new UnauthorizedException('Sesija je istekla. Prijavite se ponovo.');
        } catch (Exception $e) {
            throw new UnauthorizedException('Neispravan autentikacijski token.');
        }

        // Tek nakon provjere potpisa i isteka prosljeđujemo identitet korisnika ruti.
        Flight::set('user', (array) $decoded->user);
    }

    /** Čita token iz HTTP zaglavlja Authorization: Bearer <token>. */
    private function read_token()
    {
        $header = Flight::request()->getHeader('Authorization');
        if (!$header) {
            // Na nekim Apache konfiguracijama Authorization se nalazi u ovoj varijabli.
            $header = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
        }
        if (preg_match('/^Bearer\s+(\S+)$/i', $header, $matches)) {
            return $matches[1];
        }
        return null;
    }
}
