<?php
/**
 * REST rute za autentikaciju, po uzoru na Campus Events App (Week 11).
 * Prijava je javna, a /auth/me i /promjena-lozinke zahtijevaju ispravan JWT token.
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

/**
 * PUT /promjena-lozinke – prijavljeni korisnik mijenja vlastitu lozinku (P006).
 * Ulaz: JWT token, stara_lozinka, nova_lozinka i potvrda_lozinke.
 * Izlaz: korisnički račun bez hasha (200); greška 400 za neispravne podatke.
 */
Flight::route('PUT /promjena-lozinke', function () {
    $user = Flight::get('user');
    $korisnik_id = $user['id'];
    $data = Flight::request()->data->getData();
    Flight::json(Flight::auth_service()->promijeni_lozinku($korisnik_id, $data));
})->addMiddleware(new AuthMiddleware());
