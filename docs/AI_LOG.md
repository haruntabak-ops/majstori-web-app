# AI usage log

> Ova evidencija se vodi za svaki milestone. Bilježe se AI alati koji su stvarno korišteni, sažeci najvažnijih zahtjeva te slučajevi u kojima je AI predložio pogrešno ili nepotpuno rješenje, kako je problem prepoznat i kako je ispravljen. Promptovi su sažeti i nisu predstavljeni kao doslovni citati.

## Milestone 1 – Početna struktura, statički frontend i plan baze podataka

**AI alati korišteni:** ChatGPT – pomoć pri izradi i doradi statičkog frontenda, organizaciji projektne dokumentacije, provjeri poslovnih pravila i pripremi strukture projekta. Prijedlozi su pregledani i prilagođavani prema zahtjevima predmeta i potrebama aplikacije Majstori Web App.

### Najvažniji zahtjevi upućeni AI alatu

- Izraditi statički frontend za aplikaciju za pronalaženje majstora u Bosni i Hercegovini, s prikazima prilagođenim ulogama posjetioca, majstora i administratora.
- Koristiti postojeću strukturu projekta i jQuery SPA navigaciju, bez uvođenja Bootstrapa ili dodatnih biblioteka bez dogovora.
- Uskladiti ponašanje ekrana s prethodno definisanim poslovnim pravilima, uključujući hijerarhiju kategorija, izbor majstorluka i pretragu majstora.
- Pripremiti projektnu dokumentaciju, uključujući `AGENTS.md`, `README.md`, ERD dokumentaciju i ovu evidenciju AI korištenja.

### Slučajevi u kojima je AI predložio pogrešno ili nepotpuno rješenje

1. **Demonstracijski podaci nisu bili dosljedno odvojeni od HTML prikaza.**  
   **Šta je bilo problematično:** U toku izrade frontenda razmatrali smo odvajanje demonstracijskih podataka od HTML prikaza kako bi buduće povezivanje s bazom i API-jem zahtijevalo manje izmjena prikaza. 
   **Kako je problem prepoznat:** Pregledom trenutnih fajlova uočeno je da se demonstracijski sadržaj nalazi na oba mjesta.  
   **Kako je pristupljeno rješenju:** Podaci potrebni za dinamičko crtanje stabla kategorija i prikaz probnih izbora definisani su u JavaScriptu. Preostali demonstracijski sadržaj u HTML-u može se refaktorisati kada bude potrebno za povezivanje s API-jem. U narednim milestone-ima demonstracijske podatke treba postepeno zamijeniti podacima koji se učitavaju preko backenda i baze.

2. **Prikaz „Moji majstorluci” nije omogućavao pravilan izbor iz cijelog stabla kategorija.**  
   **Šta je bilo pogrešno:** Prijedlog je polazio od već zabilježenih veza između majstora i kategorija, umjesto da majstoru prikaže cijelo stablo kategorija i označi njegove trenutne izbore. Takav pristup majstoru ne bi omogućio jednostavan izbor dodatnih ili novih kategorija.  
   **Kako je problem prepoznat:** Rješenje je upoređeno s poslovnim pravilom da majstor iz stabla svih kategorija (majstorluka) može birati više kategorija, uključujući kategorije koje ranije nije odabrao.  
   **Kako je ispravljeno:** Prikaz je prilagođen tako da se prikaže cijelo stablo kategorija, da postojeći izbori budu označeni i da majstor može označiti ili poništiti izbor te sačuvati izmjene.

3. **U pretragu je dodato polje „Dodatna riječ” koje nije bilo dio dogovorenih uslova pretrage.**  
   **Šta je bilo pogrešno:** AI je predložio dodatni parametar pretrage koji nije bio predviđen projektnim pravilima i nije imao definisanu svrhu.  
   **Kako je problem prepoznat:** Polje je upoređeno s prethodno utvrđenim zahtjevima za pretragu, koji se zasnivaju na kategorijama majstorluka, gradu i opcionalnom radijusu.  
   **Kako je ispravljeno:** Polje „Dodatna riječ” je uklonjeno, a pretraga je usklađena s definisanim parametrima.

4. **U administratorskom prikazu kategorija nedostajala je funkcionalnost brisanja kategorije.**  
   **Šta je bilo nepotpuno:** Početno rješenje je podržavalo dodavanje, uređivanje i premještanje kategorija, ali nije uključivalo brisanje.  
   **Kako je problem prepoznat:** Prilikom provjere administratorskih funkcionalnosti uočeno je da brisanje nije pokriveno, iako je potrebno za upravljanje hijerarhijom kategorija.  
   **Kako je ispravljeno:** Dodana je funkcionalnost brisanja kategorije, uz ograničenje da se mogu brisati samo kategorije bez podkategorija, u skladu s definisanim pravilima.

### Napomene za naredne milestone-e

- Prije prihvatanja AI prijedloga provjeriti ih u odnosu na Excel dokumentaciju poslovnih pravila, ERD i postojeći kod.
- Ne predstavljati demonstracijske podatke kao trajno pohranjene podatke iz baze. Njihova zamjena stvarnim API pozivima planirana je za kasnije milestone-e.
- U narednim milestone-ima dodavati nove zapise samo za stvarno korištene AI alate, stvarne promptove ili njihove sažetke te probleme koji su zaista uočeni i ispravljeni.

## Milestone 2 – Baza podataka i DAO sloj

**AI alati korišteni:** ChatGPT – pomoć pri analizi projektne dokumentacije i frontenda, planiranju DAO sloja, pisanju i komentarisanju PHP DAO metoda, pripremi SQL pretrage, testiranju i dopuni projektne dokumentacije. Prijedlozi su provjeravani i prilagođavani zahtjevima projekta i pristupu iz pokazne aplikacije **Campus Events App**.

### Najvažniji zahtjevi upućeni AI alatu

- Analizirati funkcionalnosti predviđene na postojećim frontend stranicama i u Excel specifikaciji, bez osmišljavanja novih funkcionalnosti, te dokumentovati plan: uloga → stranica → funkcionalnost → REST ruta → Service → DAO metoda (`docs/FRONTEND_API_PLAN.md`).
- Implementirati i dokumentovati DAO sloj na osnovu MySQL modela, uz zajednički `BaseDao`, zasebnu DAO klasu za svaku tabelu i prilagođavanje složenom primarnom ključu vezne tabele.
- Osmisliti SQL pretragu majstora prema kategorijama i njihovim potomcima, uz opcionalni grad i radijus. Majstor se pronalazi samo ako je eksplicitno odabrao traženu kategoriju ili nekog njenog potomka, ne samo roditelja.
- Napraviti jednostavan `backend/rest/dao/test.php` koji prikazuje CRUD operacije nad novim privremenim zapisima i rezultate scenarija pretrage 7a, 7b i 7c, bez mijenjanja postojećih podataka.

### Slučajevi u kojima je AI predložio pogrešno ili nepotpuno rješenje

1. **CRUD test je prvobitno bio ograničen na jednu tabelu.**  
   **Šta je bilo nepotpuno:** Prvi prijedlog testiranja izvodio je CRUD nad jednom testnom kategorijom, umjesto da provjeri sve tabele baze.  
   **Kako je problem prepoznat:** Zatražena je provjera DAO sloja za svih pet tabela, uz poseban tretman vezne tabele.  
   **Kako je ispravljeno:** Pripremljen je `test.php` s direktnim pozivima DAO metoda za svih pet tabela. Test koristi samo nove privremene zapise, izvršava CREATE, READ, UPDATE i DELETE (odnosno zamjenu veze kod vezne tabele), ispisuje rezultate i na kraju radi `ROLLBACK`. Nakon dodatne povratne informacije test je pojednostavljen po uzoru na `testv4.php` iz pokazne aplikacije.

2. **Generički CRUD nije u potpunosti odgovarao veznoj tabeli.**  
   **Šta je bilo problematično:** Generičke metode u `BaseDao` polaze od standardne kolone `id`, koju tabela `MAJSTOR_KATEGORIJE` nema.  
   **Kako je problem prepoznat:** Provjerom ERD modela i složenog primarnog ključa (`majstor_id`, `kategorija_id`) uočeno je da se iste operacije ne mogu primjenjivati na sve tabele bez prilagođavanja.  
   **Kako je ispravljeno:** Za veznu tabelu koriste se namjenske metode `MajstorKategorijaDao`, a `BaseDao` je minimalno dopunjen zaštitom od neodgovarajućih generičkih operacija zasnovanih na `id`.

3. **Prvobitni prijedlog pretrage bio je nepotrebno komplikovan u servisnom sloju.**  
   **Šta je bilo problematično:** Predloženo je da servis učitava sve kategorije, sve veze majstora i kategorija, sve majstore i sve gradove korištenjem `get_all()` iz četiri DAO klase, pa da u PHP-u sam pronalazi potomke, podudaranja i odgovarajuće lokacije. Takav pristup nepotrebno učitava podatke i komplikuje budući servis.  
   **Kako je problem prepoznat:** Postavljeno je pitanje može li MySQL direktno obaviti hijerarhijsku pretragu i filtriranje, umjesto da se kompletan skup podataka prenosi u PHP. Dodatno je zatraženo da PHP rješenje bude što bliže SQL upitima koji se posebno provjeravaju u DataGripu.  
   **Kako je ispravljeno:** Implementirana je namjenska `MajstorDao::pretrazi()` metoda s rekurzivnim SQL upitom (`WITH RECURSIVE`, `JSON_TABLE`, `EXISTS`), uz opcionalni grad i radijus. Nakon prolaznog prijedloga dinamičkog sastavljanja SQL dijelova, upit je pojednostavljen tako da je blizak testnim upitima 7a, 7b i 7c. Servis će u narednom milestoneu prosljeđivati filtere DAO metodi, umjesto da sam filtrira sve zapise.

### Rezultat provjere

- DAO metode su testirane kroz `backend/rest/dao/test.php`. Pretrage 7a, 7b i 7c vratile su očekivane majstore, uključujući isključivanje onih koji su odabrali samo nadređenu kategoriju ili su izvan radijusa.
- CRUD operacije nad privremenim zapisima svih pet tabela ispisale su očekivane rezultate; sačuvani ispis nalazi se u `backend/rest/dao/test_php_rezultat.txt`.


## Milestone 3 – Servisni sloj, REST API i Swagger/OpenAPI

**AI alati korišteni:** ChatGPT – pomoć pri planiranju i implementaciji servisnog sloja, poslovnih pravila, REST ruta, integraciji vanjskog Nominatim API-ja, pripremi Swagger/OpenAPI dokumentacije, testiranju i dopuni projektne dokumentacije. Prijedlozi su pregledani i prilagođavani postojećem DAO sloju, poslovnim pravilima i pristupu iz pokazne aplikacije **Campus Events App (Week 06)**.

### Najvažniji zahtjevi upućeni AI alatu

- Implementirati servisni sloj na osnovu postojećih DAO klasa, uz zajednički `BaseService` za osnovne CRUD operacije i posebne servise za poslovnu logiku. Poštovati postojeća poslovna pravila, uključujući ograničenja za gradove, hijerarhiju kategorija i veze između majstora i kategorija.
- Prilagoditi `MajstorKategorijaService` složenom primarnom ključu vezne tabele i omogućiti transakcijsku zamjenu izbora majstorluka, bez nepotrebnog mijenjanja DAO sloja.
- Implementirati inicijalni REST API pomoću FlightPHP-a, uz odvajanje REST, Service i DAO sloja. Organizovati rute prema funkcionalnostima aplikacije i koristiti postojeće servisne metode.
- Implementirati inicijalni backend poziv prema vanjskom Nominatim API-ju za pronalaženje geografskih koordinata gradova, uz odgovarajuće konfiguracijske postavke.
- Pripremiti inicijalne verzije jednostavnih PHP testova za dohvat podataka, CRUD operacije, poslovna pravila i vanjski API. Provjeriti dio REST ruta kroz browser i PowerShell.
- Napraviti inicijalnu verziju Swagger/OpenAPI dokumentacije po uzoru na pokaznu aplikaciju **Campus Events App**, uz opis endpointa, ulaznih podataka, odgovora i poslovnih pravila. Omogućiti pregled i testiranje ruta kroz Swagger UI.

### Slučajevi u kojima je AI predložio pogrešno ili nepotpuno rješenje

1. **Prvobitno rješenje nije obuhvatilo potrebno lokalno podešavanje HTTPS certifikata za Nominatim API.**  
   **Šta je bilo nepotpuno:** Implementiran je poziv Nominatim API-ju iz `NominatimService.php`, ali prvobitne upute nisu obuhvatile moguće probleme s provjerom SSL certifikata u lokalnoj PHP konfiguraciji. Zbog toga vanjski API nije odmah radio na razvojnom računaru. Problem nije bio u samim poslovnim pravilima servisa, nego u lokalnom okruženju.  
   **Kako je problem prepoznat:** Prilikom izvršavanja testa vanjskog API-ja pojavila se greška provjere SSL certifikata.  
   **Kako je ispravljeno:** Preuzeta je zbirka pouzdanih CA certifikata `cacert.pem` sa zvanične stranice https://curl.se/ca/cacert.pem i podešene su stavke `curl.cainfo` i `openssl.cafile` u lokalnom `php.ini`. SSL provjera nije isključivana. Nakon podešavanja uspješno je izvršen test `test_3_vanjski_api.php` za pronalaženje koordinata Sarajeva putem `NominatimService.php`.

2. **Iste Swagger ulazne sheme korištene su za POST i PUT operacije.**  
   **Šta je bilo pogrešno:** Prvobitni prijedlog Swagger dokumentacije koristio je iste ulazne sheme za dodavanje (`POST`) i izmjenu (`PUT`) pojedinih podataka, iako servisi za te operacije imaju različita pravila. Naprimjer, `GradPaths.php` za POST zahtijeva naziv i obje koordinate, dok PUT dozvoljava izmjenu naziva grada i/ili pojedinačnih koordinata, bez obaveze slanja svih polja. Slično tome, u `KategorijaPaths.php` POST zahtijeva naziv kategorije, a `roditelj_id` je opcionalan (ako nije naveden, postavlja se na `null`). PUT omogućava izmjenu naziva, roditeljske kategorije ili oba podatka.  
   **Kako je problem prepoznat:** Prilikom pregleda Swagger dokumentacije i poređenja ulaznih shema s implementiranim servisnim pravilima uočeno je da dokumentacija ne razlikuje dovoljno zahtjeve za dodavanje i izmjenu.  
   **Kako je ispravljeno:** U `doc_setup.php` definisane su odvojene ulazne sheme za dodavanje i izmjenu, a odgovarajući `Paths` fajlovi prilagođeni su tako da POST i PUT koriste odgovarajuće sheme.

3. **Prvobitni opisi Swagger endpointa bili su nedovoljno detaljni.**  
   **Šta je bilo nepotpuno:** Prva verzija Swagger/OpenAPI dokumentacije sadržavala je kratke opise REST metoda koji nisu dovoljno jasno objašnjavali njihovo ponašanje, ulazne parametre i važna poslovna pravila.  
   **Kako je problem prepoznat:** Pregledom generisane dokumentacije kroz Swagger UI uočeno je da samo naziv i kratak opis metode nisu dovoljni za razumijevanje pojedinih funkcionalnosti, naročito kod pretrage majstora, hijerarhije kategorija i operacija s posebnim ograničenjima.  
   **Kako je ispravljeno:** Naknadno su prošireni opisi endpointa u `backend/public/v1/docs/paths/`, uz jasnije navođenje svrhe operacija, značenja parametara, ponašanja sistema i relevantnih poslovnih pravila. Dokumentacija je zatim ponovo pregledana kroz Swagger UI.

### Rezultat provjere

- Implementiran je servisni sloj s devet servisnih klasa, uključujući `BaseService`, te potrebnim poslovnim pravilima i pomoćnim klasama.
- Test `backend/rest/services/test_1_dohvat.php` završio je sa **34 uspješne provjere od 34**, bez neuspješnih provjera.
- Test `backend/rest/services/test_2_crud.php` završio je sa **36 uspješnih provjera od 36**, bez neuspješnih provjera. Testiranje je obuhvatilo CRUD operacije, validaciju i poslovna pravila.
- Test `backend/rest/services/test_3_vanjski_api.php` uspješno je pozvao Nominatim API i vratio geografske koordinate Sarajeva. Rezultati testova sačuvani su u odgovarajućim TXT fajlovima u `backend/rest/services/`.
- Implementirano je **32 REST endpointa** organizovana u osam PHP fajlova u `backend/rest/routes/`. Dio ruta ručno je provjeren kroz browser i PowerShell, uključujući pretrage 7a, 7b i 7c te dodavanje i brisanje probnog grada. Komande i URL-ovi dokumentovani su u `backend/rest/routes/README_testiranje_ruta.md`.
- Pripremljena je Swagger/OpenAPI dokumentacija (v1) u `backend/public/v1/docs/`. Dokumentacija i odabrane REST rute provjerene su kroz Swagger UI.
- Povezivanje postojećeg frontenda s REST API-jem, JWT autentifikacija i zaštita administratorskih ruta ostaju za narednu fazu.

## Milestone 4 – Autentifikacija, autorizacija, middleware, logiranje i povezani frontend

**AI alati korišteni:** ChatGPT – pomoć pri reorganizaciji frontenda, implementaciji JWT autentifikacije i autorizacije, middlewarea i logiranja, povezivanju frontend funkcionalnosti s REST API-jem, usklađivanju poslovnih pravila, Swagger dokumentacije i završnoj doradi dokumentacije. Prijedlozi su pregledani i prilagođavani postojećem kodu, zahtjevima predmeta i pristupu iz pokazne aplikacije **Campus Events App (Week 11)**.

### Najvažniji zahtjevi upućeni AI alatu

- Reorganizovati JavaScript kod po stranicama (`controllers`) i primijeniti jQuery SPApp po uzoru na pokaznu aplikaciju, uz zadržavanje postojećeg izgleda, funkcionalnosti i razumljivih komentara.
- Implementirati inicijalnu verziju JWT autentifikacije i autorizacije prema ulogama, koristeći već implementiranu provjeru lozinke, postojeći servisni sloj i konfiguraciju. Predložiti način zaštite pristupa vlastitom profilu i majstorlucima na osnovu provjerenog tokena.
- Implementirati inicijalnu verziju dodatnog middlewarea za logiranje zahtjeva i centralnu obradu grešaka te info i error logova prema zahtjevima predmeta. Predložiti naknadne dopune radi preciznijeg i razumljivijeg evidentiranja pojedinačnih događaja, bez pohranjivanja osjetljivih podataka.
- Implementirati inicijalno povezivanje javnog dijela, privatnog dijela majstora i administratorskog dijela s backendom, postepeno po funkcionalnim cjelinama. Ponovo koristiti postojeće rute i servise gdje god je moguće, zamijeniti demonstracijske podatke stvarnim API odgovorima i prilagoditi navigaciju korisničkim ulogama.
- Predložiti i implementirati dopune administratorskih funkcionalnosti za upravljanje računima, kategorijama i gradovima u skladu s naknadno preciziranim poslovnim pravilima. Prilagoditi pozivanje Nominatim API-ja preko backenda uz zadržavanje potvrde lokacije na mapi prije upisa.
- Pripremiti prijedloge dopuna Swagger/OpenAPI dokumentacije, mapiranja implementiranih REST ruta prema korisničkim ulogama i usklađivanja projektne dokumentacije, uz zadržavanje ranijih milestone zapisa.

### Slučajevi u kojima je AI predložio pogrešno ili nepotpuno rješenje

1. **SPA navigacija nije bila usklađena s pokaznim primjerom.**  
   **Šta je bilo problematično:** Ranije je korištena posebna JavaScript klasa za SPA navigaciju. Iako je ostvarivala navigaciju bez učitavanja cijele stranice, nije pratila način rada s jQuery SPApp dodatkom iz pokazne aplikacije.  
   **Kako je problem prepoznat:** Prilikom pripreme M4 upoređen je postojeći kod frontenda s pokaznim primjerima i zatraženo je usklađivanje pristupa.  
   **Kako je ispravljeno:** Ranija klasa zamijenjena je SPApp dodatkom. Zadržani su postojeći HTML prikazi i navigacija kroz hash, a logika pojedinačnih prikaza organizovana je u controller fajlovima i inicijalizuje se pri otvaranju odgovarajuće stranice.

2. **Prva prilagodba REST ruta iz M3 nije obuhvatila privatne rute za majstora.**  
   **Šta je bilo nepotpuno:** Prvobitna prilagodba fokusirala se na zaštitu postojećih ruta, ali nije osigurala namjenske rute kroz koje prijavljeni majstor može učitati, kreirati i ažurirati vlastiti profil te pregledati i mijenjati vlastite majstorluke.  
   **Kako je problem prepoznat:** Poređenjem s funkcionalnostima frontenda i planom ruta uočeno je da samo javne i administratorske CRUD rute nisu dovoljne za privatni dio majstora. Nije prihvatljivo prepustiti određivanje vlasnika profila klijentu niti koristiti administratorske rute za te funkcionalnosti.  
   **Kako je ispravljeno:** Dodane su GET i PUT rute `/moj-profil` i `/moji-majstorluci`, zaštićene JWT autentifikacijom i ulogom majstora. Identitet korisnika uzima se iz provjerenog tokena, a postojeće servisne i DAO metode ponovo se koriste, uz namjenske metode za vlastite podatke. Zadržane su javne GET rute za gradove i kategorije bez njihovog dupliciranja.

3. **Početno logiranje nije pružalo dovoljno precizne zapise o pojedinim događajima.**  
   **Šta je bilo nepotpuno:** Standardni zapis zahtjeva pokazuje HTTP metodu, rutu i status, ali sam po sebi nije dovoljan da se jasno razlikuju uspješna prijava, registracija, izmjena računa, reset lozinke, brisanje računa ili promjena vlastite lozinke. Bilo je potrebno preciznije razlikovati i pozive vanjskog API-ja i njegove greške.  
   **Kako je problem prepoznat:** Tokom pregleda i testiranja logova zatraženo je ujednačavanje namjenskih zapisa, naročito radi razumljivijeg praćenja događaja pri demonstraciji aplikacije.  
   **Kako je ispravljeno:** Zadržani su standardni middleware zapisi za HTTP zahtjeve, a namjenski zapisi ujednačeni su oznakama `*** INFO` i `*** ERROR`. Dopunjeni su zapisi o kreiranju računa (ID administratora, ID i uloga novog korisnika), izmjeni e-maila/resetu lozinke ili promjeni uloge kroz REST API (ID-evi i samo nazivi izmijenjenih polja), brisanju računa, promjeni vlastite lozinke, uspješnoj i neuspješnoj prijavi te vanjskom API-ju (status, trajanje i greške). Lozinke, hashovi i tokeni ne pohranjuju se u logove.

### Rezultat provjere

- Uvedena je JWT autentifikacija, autorizacija prema ulogama, middleware za logiranje i obradu grešaka te Swagger podrška za Bearer token. Zaštićene i javne rute i njihova prava pristupa dokumentovana su u `docs/M4_AUTENTIFIKACIJA_I_AUTORIZACIJA.md`.
- Postepeno su povezani javni, majstorski i administratorski frontend. Nakon dorada ručno su provjeravane funkcionalnosti prijave, rada majstora i administracije, korištenja vanjskog API-ja i statusnih poruka. Ručnim testiranjem potvrđeno je da aplikacija radi, uključujući otvaranje na mobitelu preko lokalne mreže.
- Logiranje je dopunjavano tokom razvoja, a testovi servisnog sloja prilagođeni izmijenjenim poslovnim pravilima. Ranije M3 rezultate ne predstavljamo kao rezultate novog izvršavanja M4 testova.
- Preostali zahtjevi M5, uključujući završne frontend validacije i objavu aplikacije, nisu predmet ovog milestonea.
