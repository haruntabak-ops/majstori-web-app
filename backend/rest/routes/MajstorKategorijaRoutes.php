<?php
/**
 * REST rute za direktne veze majstor–kategorija (M3).
 *
 * Tabela MAJSTOR_KATEGORIJE nema obični id; jednu vezu određuju majstor_id i kategorija_id.
 * Zato su GET jedne veze i DELETE definisani s OBA ID-a, a PUT mijenja kompletan izbor kategorija jednog majstora.
 * MajstorKategorijaService provjerava da majstor i kategorija postoje, odbija duplikate i mijenja izbor u transakciji (P004).
 *
 * Administratorske CRUD rute ostaju za potrebe M3 i Swagger testiranja; aplikacija koristi /moji-majstorluci uz JWT identitet.
 * U M4 sve /admin rute zahtijevaju ispravan JWT i ulogu admin.
 * Swagger opisi: backend/public/v1/docs/paths/MajstorKategorijaPaths.php.
 */

/**
 * GET /admin/majstor-kategorije – vraća sve direktne parove majstor_id/kategorija_id iz vezne tabele.
 * Ulaz: nema. Izlaz: JSON niz veza, HTTP 200.
 */
Flight::route('GET /admin/majstor-kategorije', function () {
    Flight::json(Flight::majstor_kategorija_service()->get_all());
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware([Roles::ADMIN])]);

/**
 * GET /majstori/{majstor_id}/majstorluci – vraća direktno odabrane kategorije jednog javnog profila majstora.
 * Ulaz: ID majstora. Izlaz: JSON niz direktnih veza (200) ili greška 404.
 * Ovdje ne dodajemo automatski kategorije potomaka (P004).
 */
Flight::route('GET /majstori/@majstor_id:[0-9]+/majstorluci', function ($majstor_id) {
    Flight::json(Flight::majstor_kategorija_service()->get_by_majstor_id($majstor_id));
});

/**
 * GET /admin/majstor-kategorije/kategorija/{id} – vraća sve direktne veze s odabranom kategorijom.
 * Ulaz: ID kategorije. Izlaz: JSON niz veza, HTTP 200; nepostojeća kategorija daje 404.
 */
Flight::route('GET /admin/majstor-kategorije/kategorija/@id:[0-9]+', function ($id) {
    Flight::json(Flight::majstor_kategorija_service()->get_by_kategorija_id($id));
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware([Roles::ADMIN])]);

/**
 * GET /admin/majstor-kategorije/{majstor_id}/{kategorija_id} – vraća jedan par iz vezne tabele.
 * Ulaz: oba dijela složenog ključa. Izlaz: JSON objekt veze (200) ili greška 404.
 */
Flight::route('GET /admin/majstor-kategorije/@majstor_id:[0-9]+/@kategorija_id:[0-9]+', function ($majstor_id, $kategorija_id) {
    Flight::json(Flight::majstor_kategorija_service()->get_by_keys($majstor_id, $kategorija_id));
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware([Roles::ADMIN])]);

/**
 * POST /admin/majstor-kategorije – dodaje jednu direktnu vezu između profila i kategorije.
 * Ulaz: JSON {"majstor_id": broj, "kategorija_id": broj}. Izlaz: novi par (201) ili greška 400/404.
 * Servis odbija duplikat i ne označava automatski potkategorije (P004).
 */
Flight::route('POST /admin/majstor-kategorije', function () {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::majstor_kategorija_service()->add($data), 201);
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware([Roles::ADMIN])]);

/**
 * PUT /admin/majstori/{majstor_id}/majstorluci – zamjenjuje kompletan izbor direktnih kategorija jednog majstora.
 * Ulaz: ID majstora i JSON {"kategorija_ids": [12, 15, 18]}; prazan niz [] uklanja sve veze.
 * Izlaz: JSON niz konačnih veza (200) ili greška 400/404. Servis briše uklonjene i dodaje nove veze u jednoj transakciji.
 * Za veznu tabelu nema običnog PUT /{id}, jer ne postoji jednostavni primarni ključ.
 */
Flight::route('PUT /admin/majstori/@majstor_id:[0-9]+/majstorluci', function ($majstor_id) {
    $data = Flight::request()->data->getData();
    // Servis odlučuje koje veze treba dodati ili obrisati; ruta samo čita niz poslanih ID-jeva.
    Flight::json(Flight::majstor_kategorija_service()->zamijeni_izbor($majstor_id, $data['kategorija_ids'] ?? null));
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware([Roles::ADMIN])]);

/**
 * DELETE /admin/majstor-kategorije/{majstor_id}/{kategorija_id} – briše tačno jednu vezu.
 * Ulaz: oba dijela složenog ključa. Izlaz: poruka (200) ili greška 404.
 * Profil majstora i sama kategorija ostaju u bazi; briše se samo njihov odnos.
 */
Flight::route('DELETE /admin/majstor-kategorije/@majstor_id:[0-9]+/@kategorija_id:[0-9]+', function ($majstor_id, $kategorija_id) {
    Flight::majstor_kategorija_service()->delete_by_keys($majstor_id, $kategorija_id);
    Flight::json(['message' => 'Veza majstora i kategorije je obrisana.']);
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware([Roles::ADMIN])]);

/**
 * GET /moji-majstorluci – vraća direktne odabire prijavljenog majstora (P004).
 * Ulaz: JWT token. Servis pronalazi ID njegovog profila prema ID-u korisničkog računa.
 * Izlaz: niz direktnih veza (200); 404 ako korisnik još nema profil.
 */
Flight::route('GET /moji-majstorluci', function () {
    $user = Flight::get('user');
    $korisnik_id = $user['id'];
    Flight::json(Flight::majstor_service()->get_moji_majstorluci($korisnik_id));
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware([Roles::MAJSTOR])]);

/**
 * PUT /moji-majstorluci – sprema kompletan izbor vlastitih direktnih kategorija (P004).
 * Ulaz: JWT token i JSON {"kategorija_ids": [12, 15, 18]}; [] uklanja sve veze.
 * Izlaz: konačan izbor veza (200), greška 400 za neispravne kategorije ili 404 bez profila.
 */
Flight::route('PUT /moji-majstorluci', function () {
    $user = Flight::get('user');
    $korisnik_id = $user['id'];
    $data = Flight::request()->data->getData();
    Flight::json(Flight::majstor_service()->sacuvaj_moje_majstorluke($korisnik_id, $data['kategorija_ids'] ?? null));
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware([Roles::MAJSTOR])]);
