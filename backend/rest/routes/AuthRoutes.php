<?php
/**
 * REST rute za autentikaciju, po uzoru na Campus Events App (Week 11).
 * Prijava je javna, a /auth/me zahtijeva ispravan JWT token.
 * Samostalna registracija nije predviđena; korisničke račune kreira administrator.
 */

// Prijava: prima email i lozinku, a nakon uspješne provjere vraća korisnika i JWT.
Flight::route('POST /prijava', function () {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::auth_service()->login($data));
});

// Dohvat prijavljenog korisnika: middleware provjeri token prije izvršavanja rute.
Flight::route('GET /auth/me', function () {
    Flight::json(Flight::auth_service()->get_profile(Flight::get('user')['id']));
})->addMiddleware(new AuthMiddleware());
