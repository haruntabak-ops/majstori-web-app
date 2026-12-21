// Controller javne pretrage. app.js poziva init() pri ulasku na views/pretraga.html.
const PretragaController = {
    // Ovdje čuvamo podatke potrebne za prikaz stabla i korisnikov izbor tokom pretrage.
    // kategorije se učitavaju iz baze, odabrane sadrži samo ID-eve označenih checkboxa,
    // a Set otvorene pamti ID-eve otvorenih grana bez duplikata.
    kategorije: [],
    odabrane: [],
    otvorene: new Set(),

    // Ova varijabla pamti da li se korisnik vraća preko dugmeta "Nazad na pretragu".
    // false znači običan ulazak na pretragu, a true znači povratak s profila.
    povratakSaProfila: false,

    init: function () {
        // SPApp zadržava HTML stranice pretrage u memoriji, uključujući formu, označene kategorije i rezultate.
        // Ako se vraćamo s profila, ne trebamo ponovo učitavati podatke ni poništavati kriterije.
        if (PretragaController.povratakSaProfila) {
            PretragaController.povratakSaProfila = false;
            return; // Prekidamo init() prije dijela koji briše prethodne kriterije.
        }

        // Pri običnom ulasku počinjemo s praznim filterima i učitavamo svježe podatke iz baze.
        PretragaController.kategorije = [];
        PretragaController.odabrane = [];
        PretragaController.otvorene = new Set();
        $("#city").html('<option value="">Svi gradovi</option>');
        $("#radius").val("").prop("disabled", true);
        $("#searchCategoryTree").text("Učitavanje kategorija...").attr("data-status", "info");
        $("#searchCriteria").text("").prop("hidden", true);

        // GET /gradovi. value opcije je ID grada koji šaljemo backendu, dok je naziv vidljiv korisniku.
        GradService.getAll(function (gradovi) {
            for (const grad of gradovi) {
                const option = document.createElement("option");
                option.value = grad.id;
                option.textContent = grad.naziv;
                document.getElementById("city").appendChild(option);
            }
        }, function (message) {
            PretragaController.prikaziPoruku(message);
        });

        // GET /kategorije. Čuvamo niz iz odgovora da stablo možemo više puta nacrtati bez novih HTTP zahtjeva.
        KategorijaService.getAll(function (kategorije) {
            PretragaController.kategorije = kategorije;
            // Na početku otvaramo sve grane. Korisnik ih može skupiti ili ponovo proširiti.
            for (const kategorija of kategorije) {
                PretragaController.otvorene.add(Number(kategorija.id));
            }
            PretragaController.prikaziStablo();
        }, function (message) {
            $("#searchCategoryTree").text(message).attr("data-status", "error");
        });

        // Radijus ima smisla samo ako je izabran grad. Kada korisnik izabere "Svi gradovi", poništavamo radijus.
        $("#city").off("change").on("change", function () {
            const bezGrada = $(this).val() === "";
            if (bezGrada) {
                $("#radius").val("");
            }
            $("#radius").prop("disabled", bezGrada);
        });

        // off uklanja prethodni događaj, jer SPApp zadržava HTML u memoriji i init() se može pozvati više puta.
        $("#searchForm").off("submit").on("submit", function (e) {
            e.preventDefault(); // Sprečavamo da obična HTML forma osvježi cijelu stranicu.
            PretragaController.pretrazi();
        });

        // Poništi uklanja i odabire iz zatvorenih grana, ne samo trenutno vidljive checkboxe.
        // Sprečavamo standardni reset forme i sami postavljamo početne vrijednosti, pa učitavamo sve majstore.
        $("#searchForm").off("reset").on("reset", function (e) {
            e.preventDefault();
            PretragaController.odabrane = [];
            $("#city").val("");
            $("#radius").val("").prop("disabled", true);
            PretragaController.prikaziStablo();
            PretragaController.pretrazi();
        });

        // Linkovi u karticama nastaju dinamički. Događaj registrujemo na njihovom stalnom roditeljskom elementu.
        // ID odabranog majstora predajemo Controlleru profila, a obični href="#profil-majstora" pokreće SPApp navigaciju.
        $("#sampleSearchResults").off("click", "[data-profile-id]").on("click", "[data-profile-id]", function () {
            ProfilMajstoraController.majstorId = Number(this.dataset.profileId);
        });

        // Sekcija profil-majstora već postoji u index.html, ali njen sadržaj SPApp učitava naknadno.
        // Zato click događaj registrujemo na cijeloj sekciji i određujemo da se izvrši samo za link koji vodi na pretragu.
        // Prilikom klika postavljamo povratakSaProfila na true, a href="#pretraga" pokreće uobičajenu SPApp navigaciju.
        $("#profil-majstora").off("click", 'a[href="#pretraga"]').on("click", 'a[href="#pretraga"]', function () {
            PretragaController.povratakSaProfila = true;
        });

        // Početni prikaz: nema filtera, pa backend vraća listu svih majstora.
        PretragaController.pretrazi();
    },

    prikaziStablo: function () {
        // Ista postojeća funkcija crta stablo, ali joj sada predajemo kategorije iz backenda umjesto demo niza.
        $("#searchCategoryTree").removeAttr("data-status");
        nacrtajStablo(document.getElementById("searchCategoryTree"), PretragaController.odabrane,
            true, false, PretragaController.kategorije, PretragaController.otvorene);
    },

    pretrazi: function () {
        // Odabrani ID-evi kategorija čuvaju se i kada je grana zatvorena. Grad i radijus čitamo iz select elemenata.
        const kategorije = PretragaController.odabrane;
        const gradId = $("#city").val();
        const radijusKm = $("#radius").val();

        $("#searchCriteria").text("").prop("hidden", true);
        $("#searchResultCount").text("Učitavanje...");
        $("#sampleSearchResults").empty();

        // Controller predaje kriterije servisu. Ne filtriramo majstore u JavaScriptu, nego koristimo postojeću SQL pretragu.
        MajstorService.pretrazi(kategorije, gradId, radijusKm, function (response) {
            // response.majstori je niz objekata, a response.count broj pronađenih majstora.
            PretragaController.prikaziRezultate(response);
        }, function (message) {
            $("#searchResultCount").text("–");
            PretragaController.prikaziPoruku(message);
        });
    },

    prikaziRezultate: function (response) {
        const results = $("#sampleSearchResults");
        results.empty();
        $("#searchResultCount").text(response.count + " majstora");

        if (response.count === 0) {
            results.append('<p data-status="info">Nema majstora za odabrane kriterije.</p>');
            return;
        }

        for (const majstor of response.majstori) {
            // Pravimo karticu istog izgleda kao u M1. Dinamičke podatke upisujemo u njene elemente pomoću text().
            const card = $(`<div class="card result-card">
                <div class="person-icon">♙</div>
                <div>
                    <h3></h3><p></p>
                    <div class="meta"><span class="result-city"></span><span class="result-phone"></span></div>
                    <div class="tag-list"></div>
                    <div style="margin-top:15px"><a class="button small" href="#profil-majstora">Pogledaj profil</a></div>
                </div>
            </div>`);

            card.find("h3").text(majstor.ime + " " + majstor.prezime);
            card.find("p").text(majstor.opis || "");
            let grad = "⌖ " + majstor.grad_naziv;
            if (majstor.udaljenost_km !== null) {
                grad += " (" + majstor.udaljenost_km + " km)";
            }
            card.find(".result-city").text(grad);
            card.find(".result-phone").text("☎ " + majstor.telefon);

            // SQL pretraga vraća direktno odabrane majstorluke kao tekst razdvojen zarezima.
            // split(", ") pravi niz pojedinačnih naziva. Ako nema majstorluka, ne pravimo praznu oznaku.
            if (majstor.majstorluci_nazivi) {
                const nazivi = majstor.majstorluci_nazivi.split(", ");
                for (const naziv of nazivi) {
                    card.find(".tag-list").append($('<span class="tag"></span>').text(naziv));
                }
            }

            // attr postavlja HTML atribut koji čuva ID profila za klik na link. append dodaje karticu u prikaz rezultata.
            card.find("a").attr("data-profile-id", majstor.id);
            results.append(card);
        }
    },

    prikaziPoruku: function (message) {
        $("#searchCriteria").text(message).attr("data-status", "error").prop("hidden", false);
    }
};
