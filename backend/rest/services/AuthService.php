<?php
require_once __DIR__ . '/KorisnikService.php';
require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../utils/Logger.php';

use Firebase\JWT\JWT;

/**
 * Servis za JWT autentikaciju, po uzoru na Campus Events App (Week 11).
 *
 * Provjeru e-maila i lozinke već obavlja KorisnikService::provjeri_prijavu().
 * Ovaj servis nakon uspješne provjere izdaje JWT token i vraća podatke korisnika.
 * Korisničke račune i dalje kreira samo administrator.
 */
class AuthService
{
    private $korisnik_service;

    public function __construct($korisnik_service = null)
    {
        $this->korisnik_service = $korisnik_service ?? new KorisnikService();
    }

    /**
     * Prijava na postojeći korisnički račun.
     * Ulaz: $data s poljima email i lozinka.
     * Izlaz: Korisnik bez hasha i JWT token; neispravni podaci izazivaju 400 ili 401.
     */
    public function login($data)
    {
        // E-mail i lozinka moraju biti tekstualne vrijednosti.
        if (!is_string($data['email'] ?? null) || !is_string($data['lozinka'] ?? null)) {
            throw new ValidationException('Potrebni su email i lozinka.');
        }
        Validator::required($data, ['email', 'lozinka']);

        // Koristimo već implementiranu provjeru lozinke iz M3; ne ponavljamo DAO upit niti password_verify().
        try {
            $korisnik = $this->korisnik_service->provjeri_prijavu($data['email'], $data['lozinka']);
        } catch (UnauthorizedException $e) {
            // Ne zapisujemo email, lozinku ni druge podatke neuspješne prijave.
            Logger::error('LOGIN FAILED', true);
            throw $e;
        }

        // Uspješna prijava se bilježi tek nakon izdavanja tokena.
        $token = $this->create_token($korisnik);
        Logger::info("LOGIN user={$korisnik['id']} role={$korisnik['uloga']}", true);
        return ['user' => $korisnik, 'token' => $token];
    }

    /**
     * Vraća račun trenutno prijavljenog korisnika bez hasha.
     * ID korisnika dolazi iz provjerenog JWT tokena, a ne iz podataka koje šalje klijent.
     */
    public function get_profile($korisnik_id)
    {
        return $this->korisnik_service->get_by_id($korisnik_id);
    }

    /**
     * Promjena vlastite lozinke prijavljenog korisnika (P006).
     * Provjerava unos i potvrdu nove lozinke, a postojeći KorisnikService
     * provjerava staru lozinku, validira novu i sprema njen bcrypt hash.
     */
    public function promijeni_lozinku($korisnik_id, $data)
    {
        if (!is_string($data['stara_lozinka'] ?? null) ||
            !is_string($data['nova_lozinka'] ?? null) ||
            !is_string($data['potvrda_lozinke'] ?? null)) {
            throw new ValidationException('Potrebne su stara, nova i potvrda nove lozinke.');
        }

        Validator::required($data, ['stara_lozinka', 'nova_lozinka', 'potvrda_lozinke']);

        if ($data['nova_lozinka'] !== $data['potvrda_lozinke']) {
            throw new ValidationException('Nova lozinka i potvrda se ne podudaraju.');
        }

        return $this->korisnik_service->promijeni_lozinku(
            $korisnik_id, $data['stara_lozinka'], $data['nova_lozinka']
        );
    }

    /**
     * Kreira JWT (header.payload.signature), potpisan algoritmom HS256.
     * Payload nije šifrovan, zato u njega ne stavljamo lozinku niti hash.
     * iat je vrijeme izdavanja, a exp vrijeme isteka tokena (Unix timestamp).
     */
    private function create_token($korisnik)
    {
        $payload = [
            'user' => [
                'id' => $korisnik['id'],
                'email' => $korisnik['email'],
                'uloga' => $korisnik['uloga']
            ],
            'iat' => time(),
            'exp' => time() + (int) Config::JWT_EXPIRATION()
        ];
        return JWT::encode($payload, Config::JWT_SECRET(), 'HS256');
    }
}
