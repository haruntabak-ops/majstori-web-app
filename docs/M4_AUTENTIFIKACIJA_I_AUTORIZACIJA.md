# MajstoriWebApp — pregled REST ruta i autorizacije (Milestone 4)

**Stanje:** završno stanje M4 – povezani javni, majstorski i administratorski frontend, autentikacija, autorizacija i logiranje.

**Namjena dokumenta:** pregled povezanosti frontend funkcionalnosti s implementiranim REST API-jem, prava pristupa po ulogama i pregled stvarnih frontend poziva.

Dokument dopunjava postojeći plan `FRONTEND_API_PLAN.md`: taj dokument opisuje prvobitno planirane rute, dok ovaj prikazuje aktuelno implementirano stanje M4. Registar poslovnih pravila usklađen je s dogovorenim M4 proširenjima; raniji plan zadržan je kao dokument planiranja.

**Oznake poslovnih pravila, validacija i akcija**

Oznake korištene u ovom dokumentu odnose se na registar definisan
u dokumentu [Majstori_Web_App_dokumentacija.xlsx](Majstori_Web_App_dokumentacija.xlsx),
na sheetu `Poslovna_pravila`:

- **P** – poslovno pravilo (npr. P003)
- **V** – validacija (npr. V001)
- **A** – akcija (npr. A002)

Oznake omogućavaju povezivanje implementiranih funkcionalnosti
i REST ruta s odgovarajućim poslovnim pravilima, validacijama
i akcijama sistema.

## 1. Korisnici i pravila pristupa

Aplikacija razlikuje tri korisnička konteksta:

- **Anonimni korisnik (posjetilac)** — koristi javni dio aplikacije za pretragu i pregled majstora. Može se prijaviti na postojeći račun.
- **Majstor (`majstor`)** — nakon prijave kreira i uređuje vlastiti profil, bira vlastite majstorluke i mijenja lozinku.
- **Administrator (`admin`)** — kreira, pregleda i upravlja računima (e-mail, reset lozinke i brisanje), upravlja stablom kategorija i gradovima te mijenja vlastitu lozinku.

Javna samostalna registracija nije predviđena (P001, P002). Korisnički račun kreira administrator, a profil naknadno kreira majstor. Administrator nema vlastiti majstorski profil. Godišnju uplatu i produženje usluge administrator provjerava ručno izvan aplikacije (P001, P011). Vidjeti i poslovnu ideju u `README.md`.

### Osnovni mehanizam zaštite

Pristup se kontroliše na backendu pomoću JWT-a i middlewarea, po uzoru na Campus Events App (Week 11).

| Mehanizam | Zaduženje |
|---|---|
| `AuthService` | Provjerava podatke za prijavu preko postojećeg servisa korisnika i izdaje JWT token. |
| `AuthMiddleware` | Provjerava token, potpis, istek, postojanje računa i važeću ulogu. Nakon uspješne provjere postavlja podatke korisnika preko `Flight::set('user', ...)`. |
| `RoleMiddleware` | Provjerava da li je uloga korisnika iz provjerenog tokena među dozvoljenim ulogama. |
| `Roles` | Definiše dozvoljene uloge, uključujući `Roles::ADMIN` i `Roles::MAJSTOR`. |

Primjer zaštite administratorske rute:

```php
Flight::route('GET /admin/korisnici', function () {
    Flight::json(Flight::korisnik_service()->get_all_sa_profilima());
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware([Roles::ADMIN])]);
```

Prvo se provjerava autentikacija (ko je korisnik), a zatim autorizacija (ima li korisnik dozvolu za konkretnu radnju). Samo sakrivanje nedozvoljenih stavki menija na frontendu nije sigurnosna zaštita.

<a name="pregled-ruta"></a>

## 2. Pregled svih REST ruta i prava pristupa prema korisničkim ulogama

Tabela prikazuje svih **40 implementiranih REST ruta**, grupisanih prema kategorijama (tagovima) u Swaggeru. Probna ruta `GET /` prikazana je zasebno jer nije dio Swagger dokumentacije. Zaštićene rute zahtijevaju važeći JWT, a za pojedine je potrebna i odgovarajuća uloga.

- 🟢 DA – pristup je dozvoljen; prazno polje – pristup nije dozvoljen.
- 🟠 \* – dodatna administratorska CRUD ruta zadržana zbog zahtjeva M3 i M4, koja nije povezana s korisničkim interfejsom (vidjeti poglavlje 7).
- Matrica prikazuje prava pristupa **REST API-ju**, a ne samo stavke vidljive u meniju. Javne rute dostupne su i prijavljenim korisnicima.

| REST ruta | Namjena | Posjetilac | Majstor | Admin |
|---|---|:---:|:---:|:---:|
| **provjera backenda** | | | | |
| `GET /` | Provjera da li je backend pokrenut | 🟢 DA | 🟢 DA | 🟢 DA |
| **autentikacija** | | | | |
| `POST /prijava` | Prijava korisnika i izdavanje JWT tokena | 🟢 DA | 🟢 DA | 🟢 DA |
| `GET /auth/me` | Dohvat trenutno prijavljenog korisnika |  | 🟢 DA | 🟢 DA |
| `PUT /promjena-lozinke` | Promjena vlastite lozinke |  | 🟢 DA | 🟢 DA |
| **statistika** | | | | |
| `GET /statistika` | Osnovna statistika aplikacije | 🟢 DA | 🟢 DA | 🟢 DA |
| **pretraga** | | | | |
| `GET /majstori` | Pretraga majstora po kategorijama, gradu i radijusu | 🟢 DA | 🟢 DA | 🟢 DA |
| **gradovi** | | | | |
| `GET /gradovi` | Dohvat svih gradova | 🟢 DA | 🟢 DA | 🟢 DA |
| `GET /gradovi/{id}` | Dohvat jednog grada | 🟢 DA | 🟢 DA | 🟢 DA |
| `POST /admin/gradovi` | Dodavanje grada |  |  | 🟢 DA |
| `PUT /admin/gradovi/{id}` | Izmjena isključivo naziva grada |  |  | 🟢 DA |
| `DELETE /admin/gradovi/{id}` | Brisanje grada koji nije u upotrebi |  |  | 🟢 DA |
| **nominatim** | | | | |
| `GET /lokacije/pretraga` | Pronalaženje lokacije grada u BiH preko Nominatima |  |  | 🟢 DA |
| **kategorije** | | | | |
| `GET /kategorije` | Dohvat svih kategorija | 🟢 DA | 🟢 DA | 🟢 DA |
| `GET /kategorije/korijeni` | Dohvat korijenskih kategorija | 🟢 DA | 🟢 DA | 🟢 DA |
| `GET /kategorije/{id}/djeca` | Dohvat direktnih potkategorija | 🟢 DA | 🟢 DA | 🟢 DA |
| `GET /kategorije/{id}` | Dohvat jedne kategorije | 🟢 DA | 🟢 DA | 🟢 DA |
| `POST /admin/kategorije` | Dodavanje kategorije |  |  | 🟢 DA |
| `PUT /admin/kategorije/{id}` | Izmjena ili premještanje kategorije |  |  | 🟢 DA |
| `DELETE /admin/kategorije/{id}` | Brisanje kategorije bez potkategorija i njenih veza |  |  | 🟢 DA |
| **korisnici** | | | | |
| `GET /admin/korisnici` | Dohvat korisnika i njihovih profila |  |  | 🟢 DA |
| `GET /admin/korisnici/{id}` | Dohvat korisnika i njegovog profila |  |  | 🟢 DA |
| `POST /admin/korisnici` | Kreiranje korisničkog računa |  |  | 🟢 DA |
| `PUT /admin/korisnici/{id}` | Izmjena e-maila, reset lozinke ili izmjena uloge (uloga samo kroz API) |  |  | 🟢 DA |
| `DELETE /admin/korisnici/{id}` | Brisanje računa i povezanog profila i veza |  |  | 🟢 DA |
| **majstori** | | | | |
| `GET /majstori/{id}` | Dohvat javnog profila majstora | 🟢 DA | 🟢 DA | 🟢 DA |
| `GET /admin/majstori` 🟠 \* | Dohvat svih profila majstora |  |  | 🟢 DA |
| `POST /admin/majstori` 🟠 \* | Kreiranje profila postojećeg majstorskog računa |  |  | 🟢 DA |
| `PUT /admin/majstori/{id}` 🟠 \* | Izmjena profila majstora |  |  | 🟢 DA |
| `DELETE /admin/majstori/{id}` 🟠 \* | Brisanje profila majstora |  |  | 🟢 DA |
| `GET /moj-profil` | Dohvat vlastitog profila majstora |  | 🟢 DA |  |
| `PUT /moj-profil` | Kreiranje ili ažuriranje vlastitog profila |  | 🟢 DA |  |
| **majstor-kategorije** | | | | |
| `GET /admin/majstor-kategorije` 🟠 \* | Dohvat svih veza majstor–kategorija |  |  | 🟢 DA |
| `GET /majstori/{majstor_id}/majstorluci` | Dohvat direktnih majstorluka jednog majstora | 🟢 DA | 🟢 DA | 🟢 DA |
| `GET /admin/majstor-kategorije/kategorija/{id}` 🟠 \* | Dohvat veza prema kategoriji |  |  | 🟢 DA |
| `GET /admin/majstor-kategorije/{majstor_id}/{kategorija_id}` 🟠 \* | Dohvat jedne veze majstor–kategorija |  |  | 🟢 DA |
| `POST /admin/majstor-kategorije` 🟠 \* | Dodavanje veze majstor–kategorija |  |  | 🟢 DA |
| `PUT /admin/majstori/{majstor_id}/majstorluci` 🟠 \* | Zamjena kompletnog izbora majstorluka određenog majstora |  |  | 🟢 DA |
| `DELETE /admin/majstor-kategorije/{majstor_id}/{kategorija_id}` 🟠 \* | Brisanje jedne veze majstor–kategorija |  |  | 🟢 DA |
| `GET /moji-majstorluci` | Dohvat vlastitih majstorluka |  | 🟢 DA |  |
| `PUT /moji-majstorluci` | Spremanje kompletnog izbora vlastitih majstorluka |  | 🟢 DA |  |

🟠 \* – Dodatne REST rute zadržane zbog zahtjeva M3 i M4, koje nisu povezane s korisničkim interfejsom. Vidjeti [poglavlje 7](#dodatne-rute).

## 3. Anonimni korisnik — javni dio aplikacije

| Frontend stranica | Funkcionalnost | REST ruta | Status |
|---|---|---|---|
| `pocetna.html` | Statistika broja majstora, kategorija i gradova | `GET /statistika` | 🟢 Povezano |
| `pretraga.html` | Učitavanje stabla kategorija | `GET /kategorije` | 🟢 Povezano |
| `pretraga.html` | Učitavanje liste gradova | `GET /gradovi` | 🟢 Povezano |
| `pretraga.html` | Pretraga po kategorijama, gradu i radijusu | `GET /majstori` | 🟢 Povezano |
| `profil-majstora.html` | Pregled odabranog profila s pripadajućim majstorlucima | `GET /majstori/{id}` | 🟢 Povezano |
| `prijava.html` | Prijava na postojeći korisnički račun | `POST /prijava` | 🟢 Povezano |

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

## 4. Majstor — privatni dio aplikacije

| Frontend stranica | Funkcionalnost | REST ruta | Status |
|---|---|---|---|
| `moj-profil.html` | Učitavanje vlastitog profila | `GET /moj-profil` | 🟢 Povezano |
| `moj-profil.html` | Prvo kreiranje ili kasnije ažuriranje vlastitog profila | `PUT /moj-profil` | 🟢 Povezano |
| `moj-profil.html` | Učitavanje gradova za izbor u profilu | `GET /gradovi` | 🟢 Povezano |
| `moji-majstorluci.html` | Prikaz stabla kategorija | `GET /kategorije` | 🟢 Povezano |
| `moji-majstorluci.html` | Učitavanje vlastitih direktnih odabira | `GET /moji-majstorluci` | 🟢 Povezano |
| `moji-majstorluci.html` | Spremanje kompletnog izbora kategorija | `PUT /moji-majstorluci` | 🟢 Povezano |
| `promjena-lozinke.html` | Promjena vlastite lozinke | `PUT /promjena-lozinke` | 🟢 Povezano |
| `odjava.html` | Odjava i povratak na javni dio | Uklanjanje JWT-a na frontendu | ⚪ Ne treba REST ruta |

Rute `/moj-profil` i `/moji-majstorluci` zaštićene su i autentikacijom i autorizacijom za ulogu `majstor`.

### Vlasništvo nad profilom (P003–P005, P013)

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
6. Majstor zatim može koristiti stranicu svojih majstorluka. Ako profil još ne postoji, privatne rute za majstorluke vraćaju 404; frontend ga upućuje na kreiranje profila.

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

Ruta `PUT /promjena-lozinke` zahtijeva ispravan JWT i služi za promjenu vlastite lozinke prijavljenog korisnika (majstor ili admin). Ista frontend stranica dostupna je majstoru i administratoru.

Tijelo zahtjeva sadrži `stara_lozinka`, `nova_lozinka` i `potvrda_lozinke`. Backend provjerava staru lozinku, podudaranje nove lozinke i potvrde te ispravnost nove lozinke. Sprema se samo novi hash, ne obična lozinka.

## 5. Administrator — administratorski dio aplikacije

| Frontend stranica | Funkcionalnost | REST ruta | Status |
|---|---|---|---|
| `korisnici.html` | Lista korisnika i pripadajućih profila (ako postoje) | `GET /admin/korisnici` | 🟢 Povezano |
| `korisnici.html` | Pregled detalja korisnika | `GET /admin/korisnici/{id}` | 🟢 Povezano |
| `korisnici.html` | Kreiranje korisničkog računa | `POST /admin/korisnici` | 🟢 Povezano |
| `korisnici.html` | Promjena e-mail adrese | `PUT /admin/korisnici/{id}` | 🟢 Povezano |
| `korisnici.html` | Resetovanje lozinke na zahtjev korisnika | `PUT /admin/korisnici/{id}` | 🟢 Povezano |
| `korisnici.html` | Brisanje korisničkog računa | `DELETE /admin/korisnici/{id}` | 🟢 Povezano |
| `kategorije.html` | Prikaz stabla kategorija | `GET /kategorije` | 🟢 Povezano |
| `kategorije.html` | Dodavanje kategorije | `POST /admin/kategorije` | 🟢 Povezano |
| `kategorije.html` | Preimenovanje ili premještanje kategorije | `PUT /admin/kategorije/{id}` | 🟢 Povezano |
| `kategorije.html` | Brisanje kategorije-lista | `DELETE /admin/kategorije/{id}` | 🟢 Povezano |
| `gradovi.html` | Lista gradova i koordinata | `GET /gradovi` | 🟢 Povezano |
| `gradovi.html` | Pronalaženje lokacije preko Nominatima | `GET /lokacije/pretraga?naziv=...` | 🟢 Povezano |
| `gradovi.html` | Spremanje grada nakon potvrde lokacije | `POST /admin/gradovi` | 🟢 Povezano |
| `gradovi.html` | Izmjena isključivo naziva grada | `PUT /admin/gradovi/{id}` | 🟢 Povezano |
| `gradovi.html` | Brisanje nekorištenog grada | `DELETE /admin/gradovi/{id}` | 🟢 Povezano |
| `promjena-lozinke.html` | Promjena vlastite lozinke administratora | `PUT /promjena-lozinke` | 🟢 Povezano |
| `odjava.html` | Odjava i povratak na javni dio | Uklanjanje JWT-a na frontendu | ⚪ Ne treba REST ruta |

Sve rute s prefiksom `/admin/` i ruta `/lokacije/pretraga` zahtijevaju JWT i ulogu `admin`. Javne rute za čitanje kategorija i gradova se ponovo koriste, bez dupliciranja.

### Korisnički računi (P001, P002, P011, P012, V005, V006, A002)

Administrator kreira račun slanjem polja `email`, `lozinka` i `uloga`. Backend validira jedinstvenost e-mail adrese i sprema hash lozinke. Lista i detalji korisnika ne vraćaju hash; polje `profil` može biti `null` ako nema pripadajućeg profila majstora.

Administratorski frontend omogućava kreiranje, pregled i brisanje računa te promjenu e-maila ili resetovanje lozinke na zahtjev korisnika. Obje izmjene koriste postojeći PUT endpoint; šalje se samo polje koje se mijenja, npr. `{"email":"novi@primjer.ba"}` ili `{"lozinka":"Primjer123"}`. Backend zadržava mogućnost izmjene uloge kroz isti endpoint (M3/M4 CRUD), ali administratorska stranica ne nudi promjenu uloge postojećeg računa.

E-mail ostaje jedinstven (validacija i UNIQUE ograničenje u bazi). Administrator ne smije obrisati vlastiti račun, a vlastitu lozinku mijenja preko zajedničke stranice za promjenu lozinke, uz staru lozinku. Brisanje drugog računa uklanja i povezani profil i njegove veze s kategorijama preko ON DELETE CASCADE. Frontend ne nudi uređivanje tuđih profila ni njihovih majstorluka.

Namjenski zapisi u `info.log` označeni su s `*** INFO`: kreiranje računa (REGISTER), promjena polja računa (USER UPDATED), brisanje računa (USER DELETED) i promjena vlastite lozinke (PASSWORD CHANGED). Sadrže ID korisnika, ID administratora kad je primjenjivo i nazive izmijenjenih polja, nikada lozinku, hash ni JWT. Standardni zapis rute ostaje zaseban red; status administriranja kategorija i gradova bilježi se standardnim zapisima HTTP zahtjeva.

### Kategorije (P007, P008, V001, V002, A001)

Administrator može dodavati kategorije, preimenovati ih, premještati unutar stabla i brisati kategorije koje nemaju potomaka. Backend odbija nastanak ciklusa i brisanje čvora s djecom. Premještanje kategorije ne mijenja direktne veze majstora; brisanje lista uklanja njegove veze i samu kategoriju u transakciji, bez brisanja profila i računa.

### Gradovi (P009, P010, V004, V007, V008)

1. Administrator unese naziv grada.
2. Frontend poziva `GET /lokacije/pretraga?naziv=...`, a backend preko NominatimService kontaktira vanjski API (parametri `countrycodes=ba` i `q=<naziv>, Bosnia and Herzegovina` ograničavaju pretragu na BiH).
3. Odgovor sadrži naziv, `display_name`, `latitude` i `longitude`.
4. Frontend prikazuje pronađenu lokaciju na postojećoj OSM mapi.
5. Nakon administratorove potvrde, frontend šalje naziv i koordinate preko `POST /admin/gradovi`.
6. Grad postaje dostupan za pretragu i izbor pri uređivanju profila.

Dogovorena M4 dorada pravila P010: administrator može ispraviti samo naziv postojećeg grada, uključujući grad koji je već u upotrebi; ID i koordinate ostaju isti. `PUT /admin/gradovi/{id}` prima `{"naziv":"Novi naziv"}` i odbija slanje koordinata (400). Naziv se provjerava radi duplikata. `DELETE /admin/gradovi/{id}` dozvoljen je samo ako nijedan profil majstora ne koristi grad (409 u suprotnom). Ne ponavlja se geokodiranje pri preimenovanju. Ako Nominatim nije dostupan, frontend prikazuje poruku; nema upisa bez potvrđenog rezultata pretrage kroz ovaj prikaz.

## 6. Zajedničke autentikacijske funkcionalnosti

| Funkcionalnost | REST ruta / postupak | Pristup |
|---|---|---|
| Prijava putem e-maila i lozinke | `POST /prijava` | Javno |
| Dohvat vlastitog korisničkog računa | `GET /auth/me` | Ispravan JWT |
| Promjena vlastite lozinke | `PUT /promjena-lozinke` | Ispravan JWT |
| Odjava | Uklanjanje lokalno sačuvanog tokena | Prijavljeni korisnik |

Uspješna prijava vraća objekt `user` (ID, e-mail i uloga, bez hasha) i `token`. JWT koristi HS256 i podešeno trajanje (podrazumijevano 24 sata). Tajni ključ ostaje u lokalnoj konfiguraciji, a ne u repozitoriju.

RestClient na frontendu za zaštićene zahtjeve šalje zaglavlje:

```http
Authorization: Bearer <JWT_TOKEN>
```

JWT je stateless. Odjava uklanja sačuvani token na strani klijenta kao u pokaznom primjeru profesorice (Week 11, `frontend/js/auth.js`), pa posebna ruta `POST /odjava` nije potrebna. To ne poništava već izdati token na serveru: njegova kopija može važiti do isteka. Nakon dodavanja brisanja računa u GUI, AuthMiddleware dodatno provjerava da račun postoji i da uloga odgovara tokenu. Brisanje računa ili promjena uloge zato odbija stare tokene (401). Promjena lozinke, uključujući administratorski reset, sama po sebi ne opoziva već izdati JWT; on može važiti do isteka. Nema evidencije sesija niti liste opozvanih tokena.

### HTTP statusi i značenje za frontend

| HTTP status | Značenje za frontend |
|---|---|
| 200 | Uspješna obrada zahtjeva. |
| 201 | Uspješno kreiran zapis (npr. korisnik, kategorija ili grad putem POST). |
| 400 | Neispravni podaci ili kriteriji; prikazati poruku backenda. |
| 401 | Neuspješna prijava ili, na zaštićenoj ruti, nedostajući/neispravan/istekao token ili račun više ne postoji odnosno promijenjena mu je uloga. |
| 403 | Korisnik je autentikovan, ali nema potrebnu ulogu. |
| 404 | Traženi resurs ne postoji (poseban očekivani slučaj: prvi unos profila). |
| 409 | Konflikt s postojećim stanjem, npr. pokušaj brisanja grada koji je u upotrebi. |
| 500 | Neočekivana greška servera. |
| 503 | Vanjski servis trenutno nije dostupan ili poziv prema njemu nije uspio. |

<a name="dodatne-rute"></a>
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

Stoga označene rute nisu povezane s administratorskim korisničkim interfejsom, ali ostaju dostupne kroz REST API uz obaveznu administratorsku autentikaciju i autorizaciju. Tehnički ih je moguće pozvati kroz Swagger ili drugi HTTP klijent s važećim administratorskim JWT tokenom.

Neovisno o akademskim zahtjevima M3 i M4, ove rute trebalo bi ukloniti iz REST API-ja kako bi on izlagao samo operacije koje su potrebne i opravdane definisanim poslovnim pravilima aplikacije MajstoriWebApp.

### Ukupan pregled implementiranih ruta

| Pristup | Broj |
|---|---:|
| Javne rute (uključujući probnu GET rutu i prijavu) | 12 |
| Samo admin | 22 |
| Samo majstor | 4 |
| Obje prijavljene uloge (samo autentikacija) | 2 |
| **Ukupno** | **40** |


