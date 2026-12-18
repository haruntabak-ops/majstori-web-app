# MajstoriWebApp — pregled REST ruta i autorizacije (Milestone 4)

**Stanje:** nakon implementacije i provjera autentikacije (faza 1), autorizacije (faza 2) i privatnih ruta (faza 2B).

**Namjena dokumenta:** pregled povezanosti frontend funkcionalnosti s implementiranim REST API-jem, prava pristupa po ulogama i smjernice za narednu fazu povezivanja frontenda s backendom.

Dokument dopunjava postojeći plan `FRONTEND_API_PLAN.md`: taj dokument opisuje prvobitno planirane rute, dok ovaj prikazuje stanje nakon implementacije navedenih M4 faza. Poslovna pravila ostaju ista.

## 1. Korisnici i pravila pristupa

Aplikacija razlikuje tri korisnička konteksta:

- **Anonimni korisnik (posjetilac)** — koristi javni dio aplikacije za pretragu i pregled majstora. Može se prijaviti na postojeći račun.
- **Majstor (`majstor`)** — nakon prijave kreira i uređuje vlastiti profil, bira vlastite majstorluke i mijenja lozinku.
- **Administrator (`admin`)** — kreira korisničke račune, pregleda podatke korisnika, upravlja stablom kategorija i dodaje provjerene gradove.

Javna samostalna registracija nije predviđena (P001, P002). Korisnički račun kreira administrator, a profil naknadno kreira majstor. Administrator nema vlastiti majstorski profil.

### Osnovni mehanizam zaštite

Pristup se kontroliše na backendu pomoću JWT-a i middlewarea, po uzoru na Campus Events App (Week 11).

| Mehanizam | Zaduženje |
|---|---|
| `AuthService` | Provjerava podatke za prijavu preko postojećeg servisa korisnika i izdaje JWT token. |
| `AuthMiddleware` | Provjerava token, potpis i istek. Nakon uspješne provjere postavlja podatke korisnika preko `Flight::set('user', ...)`. |
| `RoleMiddleware` | Provjerava da li je uloga korisnika iz provjerenog tokena među dozvoljenim ulogama. |
| `Roles` | Definiše dozvoljene uloge, uključujući `Roles::ADMIN` i `Roles::MAJSTOR`. |

Primjer zaštite administratorske rute:

```php
Flight::route('GET /admin/korisnici', function () {
    Flight::json(Flight::korisnik_service()->get_all_sa_profilima());
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware([Roles::ADMIN])]);
```

Prvo se provjerava autentikacija (ko je korisnik), a zatim autorizacija (ima li korisnik dozvolu za konkretnu radnju). Samo sakrivanje nedozvoljenih stavki menija na frontendu nije sigurnosna zaštita.

## 2. Anonimni korisnik — javni dio aplikacije

| Frontend stranica | Funkcionalnost | REST ruta | Status |
|---|---|---|---|
| `pocetna.html` | Statistika broja majstora, kategorija i gradova | `GET /statistika` | 🟢 Postoji |
| `pretraga.html` | Učitavanje stabla kategorija | `GET /kategorije` | 🟢 Postoji |
| `pretraga.html` | Učitavanje liste gradova | `GET /gradovi` | 🟢 Postoji |
| `pretraga.html` | Pretraga po kategorijama, gradu i radijusu | `GET /majstori` | 🟢 Postoji |
| `profil-majstora.html` | Pregled odabranog profila s pripadajućim majstorlucima | `GET /majstori/{id}` | 🟢 Postoji |
| `prijava.html` | Prijava na postojeći korisnički račun | `POST /prijava` | 🟢 Postoji |

Za ove rute nije potreban JWT token. Javne GET rute dostupne su i prijavljenim korisnicima kada su im potrebne za njihove funkcionalnosti.

### Pretraga majstora

Primjer zahtjeva:

```http
GET /majstori?kategorije=18,42&grad_id=4&radijus_km=100
```

- Kategorije se proširuju na sve njihove potomke. Samo odabir nadređene kategorije kod majstora ne znači da je majstor odabrao sve podkategorije.
- Trenutna SQL implementacija koristi **OR između izabranih grana** (dovoljno je najmanje jedno podudaranje s traženim kategorijama ili njihovim potomcima).
- Naprimjer, za kategorije 18 i 42 iz stabla u početnim podacima, uz potomke 27, 29 i 43, 44, uslov je podudaranje s barem jednim ID-em iz skupa (18, 27, 29, 42, 43, 44), a ne AND između grana.
- Kategorijski i prostorni kriteriji kombinuju se logičkim AND.
- Bez grada nema prostornog filtera. Grad bez radijusa znači samo taj grad; grad s radijusom znači pretragu u približnoj zračnoj udaljenosti prema sačuvanim koordinatama.
- Bez filtera vraća se lista svih profila.

Odgovor sadrži `majstori` (niz rezultata) i `count` (broj rezultata). Klik na rezultat otvara javni profil na osnovu ID-a profila majstora; `GET /majstori/{id}` već vraća direktno odabrane majstorluke.

## 3. Majstor — privatni dio aplikacije

| Frontend stranica | Funkcionalnost | REST ruta | Status |
|---|---|---|---|
| `moj-profil.html` | Učitavanje vlastitog profila | `GET /moj-profil` | 🟢 Postoji |
| `moj-profil.html` | Prvo kreiranje ili kasnije ažuriranje vlastitog profila | `PUT /moj-profil` | 🟢 Postoji |
| `moj-profil.html` | Učitavanje gradova za izbor u profilu | `GET /gradovi` | 🟢 Postoji |
| `moji-majstorluci.html` | Prikaz stabla kategorija | `GET /kategorije` | 🟢 Postoji |
| `moji-majstorluci.html` | Učitavanje vlastitih direktnih odabira | `GET /moji-majstorluci` | 🟢 Postoji |
| `moji-majstorluci.html` | Spremanje kompletnog izbora kategorija | `PUT /moji-majstorluci` | 🟢 Postoji |
| `promjena-lozinke.html` | Promjena vlastite lozinke | `PUT /promjena-lozinke` | 🟢 Postoji |
| `odjava.html` | Odjava i povratak na javni dio | Uklanjanje JWT-a na frontendu | ⚪ Ne treba REST ruta |

Rute `/moj-profil` i `/moji-majstorluci` zaštićene su i autentikacijom i autorizacijom za ulogu `majstor`.

### Vlasništvo nad profilom (P003–P005)

Identitet korisnika dolazi iz provjerenog tokena:

```php
$user = Flight::get('user');
$korisnik_id = $user['id'];
```

Servis prema `korisnik_id` pronalazi vlastiti profil majstora. Frontend ne određuje ID vlasnika profila niti ID majstora čiji se majstorluci mijenjaju.

Primjer toka prvog kreiranja profila:

1. Administrator kreira korisnički račun.
2. Majstor se prijavljuje dodijeljenim korisničkim podacima.
3. `GET /moj-profil` vraća 404 ako njegov profil još nije kreiran; frontend prikazuje praznu formu za prvi unos.
4. Majstor bira postojeći grad, unosi obavezne podatke i šalje `PUT /moj-profil`.
5. Servis kreira profil ako ne postoji ili ažurira postojeći profil.
6. Majstor zatim može koristiti stranicu svojih majstorluka. Ako profil još ne postoji, privatne rute za majstorluke vraćaju 404; frontend ga treba uputiti na kreiranje profila.

Spremanje profila koristi polja `ime`, `prezime`, `telefon`, `opis` i `grad_id`.

### Spremanje majstorluka (P004)

Frontend učitava sve kategorije i postojeće direktne odabire, zatim crta stablo s označenim checkboxovima. Tek prilikom potvrde šalje kompletan novi izbor, naprimjer:

```json
{
  "kategorija_ids": [20, 27]
}
```

`PUT /moji-majstorluci` u transakciji dodaje nove, uklanja odznačene i zadržava neizmijenjene veze. Prazan niz uklanja sve odabire. Označavanje roditelja ne označava automatski njegove potomke.

### Promjena lozinke (P006)

Ruta `PUT /promjena-lozinke` zahtijeva ispravan JWT i služi za promjenu vlastite lozinke prijavljenog korisnika (majstor ili admin). Frontend trenutno predviđa ovu stranicu za majstora.

Tijelo zahtjeva sadrži `stara_lozinka`, `nova_lozinka` i `potvrda_lozinke`. Backend provjerava staru lozinku, podudaranje nove lozinke i potvrde te ispravnost nove lozinke. Sprema se samo novi hash, ne obična lozinka.

## 4. Administrator — administratorski dio aplikacije

| Frontend stranica | Funkcionalnost | REST ruta | Status |
|---|---|---|---|
| `korisnici.html` | Lista korisnika i pripadajućih profila (ako postoje) | `GET /admin/korisnici` | 🟢 Postoji |
| `korisnici.html` | Pregled detalja korisnika | `GET /admin/korisnici/{id}` | 🟢 Postoji |
| `korisnici.html` | Kreiranje korisničkog računa | `POST /admin/korisnici` | 🟢 Postoji |
| `kategorije.html` | Prikaz stabla kategorija | `GET /kategorije` | 🟢 Postoji |
| `kategorije.html` | Dodavanje kategorije | `POST /admin/kategorije` | 🟢 Postoji |
| `kategorije.html` | Preimenovanje ili premještanje kategorije | `PUT /admin/kategorije/{id}` | 🟢 Postoji |
| `kategorije.html` | Brisanje kategorije-lista | `DELETE /admin/kategorije/{id}` | 🟢 Postoji |
| `gradovi.html` | Lista gradova i koordinata | `GET /gradovi` | 🟢 Postoji |
| `gradovi.html` | Pronalaženje lokacije preko Nominatima | `GET /lokacije/pretraga?naziv=...` | 🟢 Postoji |
| `gradovi.html` | Spremanje grada nakon potvrde lokacije | `POST /admin/gradovi` | 🟢 Postoji |
| `odjava.html` | Odjava i povratak na javni dio | Uklanjanje JWT-a na frontendu | ⚪ Ne treba REST ruta |

Sve rute s prefiksom `/admin/` i ruta `/lokacije/pretraga` zahtijevaju JWT i ulogu `admin`. Javne rute za čitanje kategorija i gradova se ponovo koriste, bez dupliciranja.

### Korisnički računi (P001, P002)

Administrator kreira račun slanjem polja `email`, `lozinka` i `uloga`. Backend validira jedinstvenost e-mail adrese i sprema hash lozinke. Lista i detalji korisnika ne vraćaju hash; polje `profil` može biti `null` ako nema pripadajućeg profila majstora.

Administratorski frontend omogućava kreiranje računa i pregled podataka. Ne nudi uređivanje podataka profila ni odabranih majstorluka pojedinačnog majstora.

### Kategorije (P007, P008, V001, V002, A001)

Administrator može dodavati kategorije, preimenovati ih, premještati unutar stabla i brisati kategorije koje nemaju potomaka. Backend odbija nastanak ciklusa i brisanje čvora s djecom. Premještanje kategorije ne mijenja direktne veze majstora; brisanje lista uklanja njegove veze i samu kategoriju u transakciji, bez brisanja profila i računa.

### Gradovi (P009, P010, V004)

1. Administrator unese naziv grada.
2. Frontend poziva `GET /lokacije/pretraga?naziv=...`, a backend preko NominatimService kontaktira vanjski API.
3. Odgovor sadrži naziv, `display_name`, `latitude` i `longitude`.
4. Frontend prikazuje pronađenu lokaciju na postojećoj OSM mapi.
5. Nakon administratorove potvrde, frontend šalje naziv i koordinate preko `POST /admin/gradovi`.
6. Grad postaje dostupan za pretragu i izbor pri uređivanju profila.

Administratorski frontend ne nudi izmjenu ili brisanje postojećih gradova. To je dogovoreno poslovno pravilo radi očuvanja povezanih profila i rezultata pretrage.

## 5. Zajedničke autentikacijske funkcionalnosti

| Funkcionalnost | REST ruta / postupak | Pristup |
|---|---|---|
| Prijava putem e-maila i lozinke | `POST /prijava` | Javno |
| Dohvat vlastitog korisničkog računa | `GET /auth/me` | Ispravan JWT |
| Promjena vlastite lozinke | `PUT /promjena-lozinke` | Ispravan JWT |
| Odjava | Uklanjanje lokalno sačuvanog tokena | Prijavljeni korisnik |

Uspješna prijava vraća objekt `user` (ID, e-mail i uloga, bez hasha) i `token`. JWT koristi HS256 i podešeno trajanje (podrazumijevano 24 sata). Tajni ključ ostaje u lokalnoj konfiguraciji, a ne u repozitoriju.

Frontend za zaštićene zahtjeve treba slati zaglavlje:

```http
Authorization: Bearer <JWT_TOKEN>
```

JWT je stateless. Odjava uklanja sačuvani token na strani klijenta kao u pokaznom primjeru profesorice (Week 11, `frontend/js/auth.js`), pa posebna ruta `POST /odjava` nije potrebna. To ne poništava već izdati token na serveru: njegova kopija može važiti do isteka. Promjena uloge ili brisanje računa također ne opoziva automatski ranije izdati JWT.

## 6. Matrica pristupa REST rutama

| Grupa ruta | Anonimni | Majstor | Admin |
|---|:---:|:---:|:---:|
| Javne GET rute i `POST /prijava` | 🟢 Da | 🟢 Da | 🟢 Da |
| Sve `/admin/...` rute | 🔴 Ne | 🔴 Ne | 🟢 Da |
| `GET /lokacije/pretraga` | 🔴 Ne | 🔴 Ne | 🟢 Da |
| `GET /moj-profil` i `PUT /moj-profil` | 🔴 Ne | 🟢 Da | 🔴 Ne |
| `GET /moji-majstorluci` i `PUT /moji-majstorluci` | 🔴 Ne | 🟢 Da | 🔴 Ne |
| `PUT /promjena-lozinke` | 🔴 Ne | 🟢 Da | 🟢 Da |
| `GET /auth/me` | 🔴 Ne | 🟢 Da | 🟢 Da |

Matrica prikazuje **REST pristup**, ne nužno stavke vidljive u meniju. Javne rute mogu se koristiti i kada je korisnik prijavljen.

| HTTP status | Značenje za frontend |
|---|---|
| 200 | Uspješna obrada zahtjeva. |
| 201 | Uspješno kreiran zapis (npr. korisnik, kategorija ili grad putem POST). |
| 400 | Neispravni podaci ili kriteriji; prikazati poruku backenda. |
| 401 | Neuspješna prijava ili, na zaštićenoj ruti, nedostajući/neispravan/istekao token. |
| 403 | Korisnik je autentikovan, ali nema potrebnu ulogu. |
| 404 | Traženi resurs ne postoji (poseban očekivani slučaj: prvi unos profila). |
| 409 | Konflikt s postojećim stanjem, npr. pokušaj izmjene ili brisanja grada koji je u upotrebi. |
| 500 | Neočekivana greška servera. |
| 503 | Vanjski servis trenutno nije dostupan ili poziv prema njemu nije uspio. |

## 7. Dodatne REST rute iz M3

Sljedeće postojeće rute dopunjuju API za čitanje pojedinih resursa i opće CRUD operacije. Nisu potrebne za sve funkcionalnosti planiranog frontenda.

### Dodatne javne rute

| REST ruta | Namjena |
|---|---|
| `GET /` | Provjera da li je backend pokrenut. |
| `GET /gradovi/{id}` | Dohvat pojedinačnog grada. |
| `GET /kategorije/korijeni` | Dohvat korijenskih kategorija. |
| `GET /kategorije/{id}/djeca` | Dohvat direktnih potkategorija. |
| `GET /kategorije/{id}` | Dohvat pojedinačne kategorije. |
| `GET /majstori/{majstor_id}/majstorluci` | Dohvat direktnih veza profila s kategorijama. |

### Dodatne administratorske CRUD rute

🟠 \* — dodatna ruta zadržana zbog zahtjeva M3 i M4; nije potrebna za predviđene funkcionalnosti aplikacije.

| REST ruta | Namjena |
|---|---|
| `PUT /admin/korisnici/{id}` 🟠 \* | Izmjena korisničkog računa. |
| `DELETE /admin/korisnici/{id}` 🟠 \* | Brisanje računa i povezanih podataka prema pravilima baze. |
| `PUT /admin/gradovi/{id}` 🟠 \* | Izmjena grada koji se ne koristi u profilima. |
| `DELETE /admin/gradovi/{id}` 🟠 \* | Brisanje grada koji se ne koristi u profilima. |
| `GET /admin/majstori` 🟠 \* | Administratorski dohvat svih profila. |
| `POST /admin/majstori` 🟠 \* | Kreiranje profila postojećeg majstorskog računa. |
| `PUT /admin/majstori/{id}` 🟠 \* | Izmjena profila. |
| `DELETE /admin/majstori/{id}` 🟠 \* | Brisanje profila. |
| `GET /admin/majstor-kategorije` 🟠 \* | Lista direktnih veza majstora i kategorija. |
| `GET /admin/majstor-kategorije/kategorija/{id}` 🟠 \* | Veze određene kategorije. |
| `GET /admin/majstor-kategorije/{majstor_id}/{kategorija_id}` 🟠 \* | Dohvat pojedinačne veze. |
| `POST /admin/majstor-kategorije` 🟠 \* | Dodavanje pojedinačne veze. |
| `PUT /admin/majstori/{majstor_id}/majstorluci` 🟠 \* | Zamjena kompletnog izbora kategorija određenog majstora. |
| `DELETE /admin/majstor-kategorije/{majstor_id}/{kategorija_id}` 🟠 \* | Brisanje pojedinačne veze. |

**NAPOMENA za M4 (🟠 \*):** Rute označene zvjezdicom zadržane su zbog eksplicitnih zahtjeva M3 za implementaciju svih CRUD operacija nad svim entitetima i zahtjeva M4 da administrator ima pravo izvršavanja tih operacija. Ove dodatne rute nisu potrebne za realizaciju funkcionalnosti definisanih poslovnim pravilima i planom frontenda aplikacije **MajstoriWebApp** (vidjeti `Majstori_Web_App_dokumentacija.xlsx` i `FRONTEND_API_PLAN.md`).

Sa poslovnog aspekta, administrator ne treba uređivati profil pojedinačnog majstora niti određivati koje usluge majstor pruža. Majstor sam poznaje svoje podatke, stručnost i usluge koje nudi, te je odgovoran za sadržaj vlastitog profila i izbor svojih majstorluka (P003, P004). Uređivanje tih podataka umjesto majstora nije uloga administratora. Pregled podataka koji su administratoru potrebni već je omogućen stranicom korisničkih računa.

Stoga označene rute neće biti povezane s administratorskim korisničkim interfejsom, ali ostaju dostupne kroz REST API uz obaveznu administratorsku autentikaciju i autorizaciju. Tehnički ih je moguće pozvati kroz Swagger ili drugi HTTP klijent s važećim administratorskim JWT tokenom.

Neovisno o akademskim zahtjevima M3 i M4, ove rute trebalo bi ukloniti iz REST API-ja kako bi on izlagao samo operacije koje su potrebne i opravdane definisanim poslovnim pravilima aplikacije MajstoriWebApp.

### Ukupan pregled implementiranih ruta

| Pristup | Broj |
|---|---:|
| Javne rute (uključujući probnu GET rutu i prijavu) | 12 |
| Samo admin | 22 |
| Samo majstor | 4 |
| Obje prijavljene uloge (samo autentikacija) | 2 |
| **Ukupno** | **40** |


