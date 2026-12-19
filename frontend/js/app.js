// Ovo je glavni JavaScript fajl aplikacije: ovdje povezujemo HTML stranice sa njihovim JavaScript objektima, određujemo navigaciju i mijenjamo izgled
// zajedničkog menija.
// SPApp je dodatak za jQuery iz profesoricinog Campus Events primjera. SPA (Single Page Application) je aplikacija u kojoj se mijenja sadržaj
// centralnog dijela bez ponovnog učitavanja cijelog index.html dokumenta.
// Prije pokretanja provjeravamo postoji li jQuery i njegova funkcija spapp. Ako se jQuery učita drugi put nakon SPApp-a, novi jQuery objekt više nema
// taj dodatak.
if (!window.jQuery || typeof window.jQuery.spapp !== "function") {
    // querySelectorAll nalazi sve odgovarajuće HTML elemente; selektor > znači direktno dijete. forEach prolazi kroz svaki pronađeni element. Parametar
    // section je trenutna sekcija.
    // U svaku sekciju upisujemo poruku greške pomoću innerHTML (HTML sadržaj elementa) kako korisnik ne bi gledao praznu stranicu.
    document.querySelectorAll("main#spapp > section").forEach(function (section) {
        section.innerHTML = '<div class="notice">SPApp nije učitan. Provjeri da se u index.html prvo učitava js/lib/jquery.min.js, zatim js/lib/jquery.spapp.js i da nema druge kopije jQueryja. Pokreni aplikaciju preko Live Servera.</div>';
    });

    // console.error ispisuje tehničku grešku u konzoli preglednika (F12 > Console), što olakšava pronalazak problema.
    console.error("SPApp nije učitan: provjeri redoslijed skripti i postoji li druga kopija jQueryja.");
} else {
    // ready pokreće ovu anonimnu funkciju kada je osnovni HTML dokument spreman za korištenje. Parametar $ je jQuery, pa možemo koristiti kraći zapis $()
    // za pronalaženje i mijenjanje HTML elemenata.
    window.jQuery(document).ready(function ($) {
        // Objekt pages je spisak svih 11 frontend stranica. Ključ (npr. pocetna) mora biti jednak id-u section elementa iz index.html i dijelu linka nakon
        // znaka #.
        // Za svaki ključ čuvamo title (naslov stranice) i page (JavaScript objekt iz js/controllers/ koji ima funkciju init). Tako ne moramo pisati posebno
        // pravilo navigacije za svaku stranicu.
        const pages = {
            "pocetna": { title: "Početna", page: PocetnaController },
            "pretraga": { title: "Pretraga majstora", page: PretragaController },
            "profil-majstora": { title: "Profil majstora", page: ProfilMajstoraController },
            "prijava": { title: "Prijava", page: PrijavaController },
            "moj-profil": { title: "Moj profil", page: MojProfilController },
            "moji-majstorluci": { title: "Moji majstorluci", page: MojiMajstorluciController },
            "promjena-lozinke": { title: "Promjena lozinke", page: PromjenaLozinkeController },
            "korisnici": { title: "Korisnici", page: KorisniciController },
            "kategorije": { title: "Kategorije", page: KategorijeController },
            "gradovi": { title: "Gradovi", page: GradoviController },
            "odjava": { title: "Odjava", page: OdjavaController },
        };

        // Pronalazimo select za probni izbor uloge iz index.html. getElementById traži element prema njegovom id atributu; ako ga ne nađe, vraća null.
        const demoRole = document.getElementById("demoRole");

        // Funkcija primijeniDemoUlogu() prilagođava meni i zaglavlje izabranoj demo ulozi. Poziva se pri pokretanju i pri promjeni izbora uloge; ne prima
        // parametre niti vraća rezultat.
        // Ovo je isključivo demonstracija izgleda, ne provjera identiteta, dozvola, sesije niti stvarna prijava.
        function primijeniDemoUlogu() {
            // Ternarni operator uslov ? vrijednostAkoJeTačno : vrijednostAkoJeNetačno bira vrijednost selecta ako postoji, inače koristi anonymous (anonimni
            // korisnik).
            const uloga = demoRole ? demoRole.value : "anonymous";

            // Svaki meni ima data-menu-section atribut kojim smo označili kojoj ulozi pripada. Parametar el predstavlja jedan pronađeni HTML element.
            // dataset.menuSection čita vrijednost tog atributa, a hidden sakriva sve elemente koji ne odgovaraju trenutnoj ulozi. !== provjerava da li su
            // vrijednosti različite.
            document.querySelectorAll("[data-menu-section]").forEach(el => {
                el.hidden = el.dataset.menuSection !== uloga;
            });

            // Dugme za odjavu prikazujemo samo ulogama koje u demonstraciji predstavljaju prijavljene korisnike. Tačka u selektoru .logout-link označava CSS
            // klasu.
            const logout = document.querySelector(".logout-link");

            if (logout) {
                logout.hidden = uloga === "anonymous";
            }

            // Tražimo ime i status u zaglavlju. textContent postavlja običan tekst, dok innerHTML omogućava da uz tekst prikažemo i HTML element za obojenu
            // tačkicu.
            const userName = document.querySelector(".account-info strong");
            const status = document.querySelector(".account-info span");

            if (userName && status) {
                userName.textContent = uloga === "admin" ? "Demo administrator" : uloga === "artisan" ? "Amir Hadžić" : "Anonimni korisnik";
                status.innerHTML = `<i class="role-dot"></i> ${uloga === "admin" ? "Prikaz za M1 · admin" : uloga === "artisan" ? "Prikaz za M1 · majstor" : "Prikaz za M1 · anonimni korisnik"}`;
            }

            // location.hash je dio URL adrese nakon znaka # (npr. #gradovi). Uklanjamo #, a operator || bira pocetna kada ne postoji naziv stranice.
            const current = location.hash.replace("#", "") || "pocetna";

            // Za svaku demo ulogu pravimo niz dostupnih stranica. includes(current) provjerava nalazi li se trenutna stranica u tom nizu. Ako nije, izmjenom
            // hash-a prelazimo na prvu stranicu uloge.
            // Ovo ograničenje utiče samo na frontend prikaz; ne predstavlja sigurnosnu zaštitu backenda.
            const allowed = uloga === "anonymous" ? ["pocetna", "pretraga", "prijava", "profil-majstora"] :
                uloga === "artisan" ? ["moj-profil", "moji-majstorluci", "promjena-lozinke"] :
                ["korisnici", "kategorije", "gradovi"];

            if (!allowed.includes(current)) {
                location.hash = allowed[0];
            }
        }

        // Funkcija updateLayout() ažurira zajedničko zaglavlje i meni pri promjeni stranice, bez učitavanja njenog HTML sadržaja (to radi SPApp). Nema
        // parametre ni povratnu vrijednost.
        function updateLayout() {
            // slice(1) preskače prvi znak # u URL-u i ostavlja ključ aktivne stranice. Ako URL nema hash, koristimo pocetna.
            const key = location.hash.slice(1) || "pocetna";

            // Ako ključ ne postoji u našem objektu pages, vraćamo korisnika na početnu stranicu. return prekida funkciju da ne pokušamo koristiti nepostojeći
            // zapis.
            if (!pages[key]) {
                location.hash = "#pocetna";
                return;
            }

            // $() je jQuery selektor; # označava id, a zarez omogućava izbor oba elementa odjednom. text() postavlja naslov iz pages objekta na oba mjesta u
            // zaglavlju.
            $("#pageTitle, #pageBreadcrumb").text(pages[key].title);

            // each() poziva funkciju za svaki pronađeni link koji ima data-page atribut. Unutar obične function, this predstavlja trenutni HTML link.
            // $(this) ga pretvara u jQuery objekt kako bismo mogli koristiti toggleClass: dodaje klasu active ako je data-page jednak ključu aktivne
            // stranice, inače je uklanja.
            $(".nav-link[data-page]").each(function () {
                $(this).toggleClass("active", this.dataset.page === key);
            });

            // Pri prelasku na drugu stranicu zatvaramo mobilni meni. Odmah se vraćamo na vrh, kao u Campus Events. Ne koristimo smooth pomjeranje jer
            // ono može vizuelno ostaviti utisak da se pomjera cijelo zaglavlje i lijevi meni.
            $(".sidebar").removeClass("open");
            window.scrollTo(0, 0);
        }

        // Ako demo select postoji, jQuery on("change", ...) povezuje promjenu njegove vrijednosti s funkcijom primijeniDemoUlogu. Zapis bez () prosljeđuje
        // funkciju koja će se pozvati tek kada se dogodi promjena.
        // Zatim je pozivamo ručno pomoću () da odmah postavimo početni izgled.
        if (demoRole) {
            $("#demoRole").on("change", primijeniDemoUlogu);
            primijeniDemoUlogu();
        }

        // Klik na dugme mobilnog menija poziva anonimnu funkciju: toggleClass naizmjenično dodaje ili uklanja klasu open, a CSS prema toj klasi prikazuje
        // ili sakriva meni.
        $("#mobileMenu").on("click", function () {
            $(".sidebar").toggleClass("open");
        });

        // ajaxError registruje funkciju koja se izvršava kada jQuery AJAX zahtjev ne uspije. AJAX omogućava učitavanje sadržaja u pozadini bez osvježavanja
        // cijelog dokumenta.
        // Parametar event predstavlja događaj, xhr sadrži odgovor/status zahtjeva, a settings sadrži njegove postavke, uključujući URL.
        $(document).ajaxError(function (event, xhr, settings) {
            // indexOf vraća poziciju traženog teksta, odnosno -1 ako ga nema. Ovdje obrađujemo samo greške pri učitavanju HTML prikaza iz views/ foldera;
            // ostale preskačemo.
            if (settings.url.indexOf("views/") === -1) {
                return;
            }

            // split("?")[0] uklanja eventualne URL parametre; split("/") i pop() izdvajaju posljednji dio putanje, odnosno naziv HTML fajla.
            const filename = settings.url.split("?")[0].split("/").pop();

            // U svim sekcijama tražimo onu čiji data-load odgovara fajlu koji nije učitan. Samo toj sekciji prikazujemo poruku s putanjom i HTTP statusom
            // (npr. 404 znači da fajl nije pronađen).
            document.querySelectorAll("main#spapp > section").forEach(function (section) {
                if (section.dataset.load === filename) {
                    section.innerHTML = '<div class="notice spapp-load-error"></div>';
                    section.firstElementChild.textContent = "Nije moguće učitati HTML prikaz: " +
                    settings.url + " (HTTP " + xhr.status + "). Provjeri folder views/ i Live Server.";

                    // SPApp oznakom spapp-created pamti da je sekcija učitana. Uklanjamo tu klasu da bi ponovni ulazak mogao pokušati učitati HTML iznova.
                    section.classList.remove("spapp-created");
                }
            });
            console.error("SPApp: neuspješno učitavanje", settings.url, xhr.status);
        });

        // Kreiramo SPApp objekt pozivom profesoricine jQuery biblioteke. templateDir govori gdje se nalaze HTML prikazi, a defaultView određuje početnu
        // stranicu kada URL nema hash.
        // SPApp čita section elemente iz main#spapp i njihove data-load atribute. CSS spapp.css koristi :target da prikaže sekciju prema hash-u.
        const app = $.spapp({
            templateDir: "./views/",
            defaultView: "pocetna"
        });

        // Object.keys(pages) vraća niz ključeva svih stranica. forEach za svaki ključ poziva funkciju, a parametar key je naziv trenutne stranice.
        // app.route registruje ponašanje frontend prikaza (ovo nije PHP/REST ruta). view je njegov ključ, a onReady je funkcija koju SPApp poziva nakon
        // učitavanja prikaza i pri ponovnom ulasku.
        Object.keys(pages).forEach(function (key) {
            app.route({
                view: key,
                onReady: function () {
                    // Pronalazimo trenutnu HTML sekciju. Ako je još prazna, sadrži poruku učitavanja ili poruku greške, prekidamo onReady kako init ne bi tražio
                    // elemente koji još ne postoje.
                    const section = document.getElementById(key);

                    if (!section.children.length || section.querySelector(".spapp-loading, .spapp-load-error")) {
                        return;
                    }

                    // Pozivamo init() objekta konkretne stranice pri SVAKOM ulasku. On ponovo priprema sadržaj iz trenutnih demo podataka; off().on() uklanja
                    // stare i registruje nove događaje bez dupliranja. SPApp zadržava zajednički index.html, zaglavlje i meni.
                    pages[key].page.init();
                }
            });
        });

        // hashchange je događaj koji se aktivira kada se promijeni dio URL-a iza #. Njime ažuriramo zajedničko zaglavlje; SPApp ima svoj zaseban handler
        // kojim učitava i prikazuje view.
        $(window).on("hashchange", updateLayout);

        // Ručno postavljamo odgovarajući naslov i aktivni link za početni URL.
        updateLayout();

        // run() pokreće SPApp: registruje praćenje hash-a i otvara početni ili trenutno izabrani view. Biblioteka pomoću jQuery load() prvi put učitava
        // odgovarajući HTML iz views/ foldera.
        app.run();
    });
}
