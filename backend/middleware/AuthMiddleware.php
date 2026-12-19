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
 * Ako je token ispravan i račun još postoji s istom ulogom, podaci računa postaju dostupni preko Flight::get('user').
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

        // Brisanje računa i izmjena uloge sada su dostupni administratoru.
        // Zato provjeravamo da račun još postoji i da je uloga iz tokena i dalje važeća.
        $user = (array) $decoded->user;
        try {
            $racun = Flight::korisnik_service()->get_by_id($user['id']);
        } catch (NotFoundException $e) {
            throw new UnauthorizedException('Korisnički račun više ne postoji.');
        }
        if ($racun['uloga'] !== $user['uloga']) {
            throw new UnauthorizedException('Uloga korisnika je promijenjena. Prijavite se ponovo.');
        }
        Flight::set('user', $racun);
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
