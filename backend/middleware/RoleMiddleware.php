<?php
require_once __DIR__ . '/../utils/exceptions.php';

/**
 * Middleware za autorizaciju, po uzoru na Campus Events App (Week 11).
 *
 * AuthMiddleware prije toga provjerava JWT i sprema podatke korisnika u Flight::get('user').
 * RoleMiddleware provjerava da li korisnikova uloga pripada nizu dozvoljenih uloga.
 * Ako uloga nije dozvoljena, vraća se HTTP 403 Forbidden.
 */
class RoleMiddleware
{
    private $allowed_roles;

    public function __construct($allowed_roles)
    {
        $this->allowed_roles = $allowed_roles;
    }

    public function before($params)
    {
        $user = Flight::get('user');
        if (!in_array($user['uloga'] ?? null, $this->allowed_roles, true)) {
            throw new ForbiddenException('Nemate dozvolu za ovu radnju.');
        }
    }
}
