<?php
/**
 * REST rute za profile majstora (M3) – javni profil i administratorski CRUD.
 *
 * GET /majstori s filterima definisan je posebno u PretragaRoutes.php, jer vraća listu i broj rezultata pretrage.
 * MajstorService vodi računa o vlasniku korisničkog profila, ispravnosti grada i direktno izabranim majstorlucima (P003–P005).
 *
 * Rute /admin/... u M4 štitimo JWT autentikacijom i provjerom uloge admin.
 * Rute /moj-profil i /moji-majstorluci u M4 koriste identitet iz JWT-a, a ne proizvoljni ID klijenta.
 * Swagger opisi: backend/public/v1/docs/paths/MajstorPaths.php.
 */

/**
 * GET /majstori/{id} – vraća javni profil izabranog majstora zajedno s direktno odabranim majstorlucima.
 * Ulaz: ID profila. Izlaz: JSON objekt profila (200) ili greška 404.
 */
Flight::route('GET /majstori/@id:[0-9]+', function ($id) {
    Flight::json(Flight::majstor_service()->get_by_id($id));
});

/**
 * GET /admin/majstori – vraća sve profile radi administratorskog pregleda i provjere CRUD operacija.
 * Ulaz: nema. Izlaz: JSON niz profila, HTTP 200.
 * Za javnu pretragu s parametrima koristimo GET /majstori iz PretragaRoutes.php.
 */
Flight::route('GET /admin/majstori', function () {
    Flight::json(Flight::majstor_service()->get_all());
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware([Roles::ADMIN])]);

/**
 * POST /admin/majstori – kreira profil za postojećeg korisnika uloge majstor.
 * Ulaz: JSON {"korisnik_id", "grad_id", "ime", "prezime", "telefon", "opis"}.
 * Izlaz: novokreirani profil s majstorlucima (201) ili greška 400; servis provjerava korisnika i grad (P003, P005).
 */
Flight::route('POST /admin/majstori', function () {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::majstor_service()->add($data), 201);
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware([Roles::ADMIN])]);

/**
 * PUT /admin/majstori/{id} – mijenja postojeći profil, ali ne mijenja vlasnika korisničkog računa.
 * Ulaz: ID profila i JSON s izmjenama. Izlaz: ažurirani profil (200) ili greška 400/404.
 * Provjeru grada i zabranu izmjene korisnik_id obavlja MajstorService.
 */
Flight::route('PUT /admin/majstori/@id:[0-9]+', function ($id) {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::majstor_service()->update($data, $id));
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware([Roles::ADMIN])]);

/**
 * DELETE /admin/majstori/{id} – briše profil majstora, ali ne i njegov korisnički račun.
 * Ulaz: ID profila. Izlaz: poruka o uspjehu (200) ili greška 404.
 * Baza uklanja povezane direktne veze iz MAJSTOR_KATEGORIJE prema svojim stranim ključevima.
 */
Flight::route('DELETE /admin/majstori/@id:[0-9]+', function ($id) {
    Flight::majstor_service()->delete($id);
    Flight::json(['message' => 'Profil majstora je obrisan.']);
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware([Roles::ADMIN])]);

/**
 * GET /moj-profil – dohvat profila prijavljenog majstora (M4).
 * Ulaz: JWT token; ID korisnika se čita iz provjerenog tokena.
 * Izlaz: vlastiti profil s majstorlucima (200); 404 ako profil još nije kreiran.
 */
Flight::route('GET /moj-profil', function () {
    $user = Flight::get('user');
    $korisnik_id = $user['id'];
    Flight::json(Flight::majstor_service()->get_by_korisnik_id($korisnik_id));
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware([Roles::MAJSTOR])]);

/**
 * PUT /moj-profil – sprema vlastiti profil prijavljenog majstora (P003, P005).
 * Ulaz: JWT token i JSON s podacima profila; korisnik_id određuje backend.
 * Izlaz: sačuvani profil (200), bilo da je kreiran prvi put ili ažuriran; neispravni podaci daju 400.
 */
Flight::route('PUT /moj-profil', function () {
    $user = Flight::get('user');
    $korisnik_id = $user['id'];
    $data = Flight::request()->data->getData();
    Flight::json(Flight::majstor_service()->sacuvaj_moj_profil($korisnik_id, $data));
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware([Roles::MAJSTOR])]);
