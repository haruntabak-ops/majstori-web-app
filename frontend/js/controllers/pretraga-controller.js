// JavaScript objekt za views/pretraga.html. U app.js registrujemo ovaj objekt uz naziv frontend stranice, tako da SPApp zna koji init() treba pozvati.
const PretragaController = {
    // Funkcija init() popunjava gradove, prikazuje probne majstore, crta stablo i registruje slanje forme za pretragu. Poziva je app.js unutar onReady
    // pri svakom ulasku u ovaj SPApp prikaz. Ne prima parametre niti vraća vrijednost.
    init: function () {

        // SPApp pri prvom ulasku učita HTML i zadržava ga u DOM-u (HTML dokumentu u memoriji). OnReady poziva init() svaki put kada se vratimo na view.
        // Kao u profesoricinom Campus Events primjeru, svaki put pripremamo svjež prikaz iz demo podataka. Ne učitavamo ponovo index.html.
        // Na postojećim HTML elementima koristimo jQuery off("click").on("click", funkcija) za klik ili off("submit").on("submit", funkcija) za formu.
        // off uklanja prethodne jQuery funkcije za taj događaj, a on registruje novu. Tako se nakon više ulazaka jedan klik ili submit ne obrađuje više puta.

        // Popunjavamo select za grad iz demoGradoviM1. forEach za svaki grad poziva arrow funkciju koja kreira option, postavlja mu vrijednost i vidljivi
        // naziv grada pa ga dodaje pomoću appendChild.
        const citySelect = document.getElementById("city");

        // Zadržavamo samo početnu opciju Svi gradovi; zatim dodajemo trenutne demo gradove. Time se novi grad vidi nakon povratka, bez duplikata.
        citySelect.innerHTML = '<option value="">Svi gradovi</option>';
        demoGradoviM1.forEach(grad => {
            const option = document.createElement("option");
            option.value = grad.naziv;
            option.textContent = grad.naziv;
            citySelect.appendChild(option);
        });

        // Pronalazimo HTML element za primjere rezultata i element za broj majstora. length daje broj objekata u demoMajstoriM1.
        const results = document.getElementById("sampleSearchResults");
        const resultCount = document.getElementById("searchResultCount");

        if (resultCount) {
            resultCount.textContent = `${demoMajstoriM1.length} majstora`;
        }

        if (results) {
            // map za svaki objekt majstor stvara HTML karticu s njegovim imenom, sažetkom, kontaktom i gradom; join("") spaja sve kartice bez zareza.
            // Unutar kartice drugi map prolazi kategorije majstora (k je naziv kategorije) i pravi oznake tag. Link koristi #profil-majstora za SPApp
            // navigaciju, a data-profile-id čuva probni ID (trenutno ga javni profil još ne koristi).
            results.innerHTML = demoMajstoriM1.map(majstor => `
        <div class="card result-card">
          <div class="person-icon">♙</div>
          <div>
            <h3>${majstor.ime}</h3>
            <p>${majstor.sazetak}</p>
            <div class="meta"><span>⌖ ${majstor.grad}</span><span>☎ ${majstor.telefon}</span></div>
            <div class="tag-list">${majstor.kategorije.map(k => `<span class="tag">${k}</span>`).join("")}</div>
            <div style="margin-top:15px"><a class="button small" href="#profil-majstora" data-profile-id="${majstor.id}">Pogledaj profil</a></div>
          </div>
        </div>`).join("");
        }

        // Pozivamo zajedničku funkciju iz category-tree.js. Prazan niz [] znači da na početku nema označenih kategorija, true prikazuje checkboxe, a false
        // sakriva administratorska dugmad.
        nacrtajStablo(document.getElementById("searchCategoryTree"), [], true, false);

        // Tražimo formu pretrage. submit događaj izvršava arrow funkciju kada korisnik klikne Prikaži rezultate; parametar e je događaj. preventDefault()
        // sprečava slanje i osvježavanje cijele stranice.
        const searchForm = document.getElementById("searchForm");

        // Pri ulasku prikazujemo svježu formu bez ranijih kriterija, a probni rezultati su već ponovo nacrtani.
        if (searchForm) {
            searchForm.reset();
        }

        const criteria = document.getElementById("searchCriteria");
        criteria.hidden = true;
        criteria.innerHTML = "";

        if (searchForm) {
            $(searchForm).off("submit").on("submit", e => {
                e.preventDefault();

                // Poruku upisujemo u poseban HTML element, umjesto da svaki put dodajemo novi div ispred postojećih rezultata.
                const criteria = document.getElementById("searchCriteria");

                // Uzimamo označene checkboxe iz stabla. [... ] ih pretvara u niz, map za svaki input preuzima ID, a find traži kategoriju s tim brojčanim ID-em (x
                // je trenutna kategorija).
                // Ako je pronađena, vraća tekst naziva i ID-a, inače prazan tekst. filter(Boolean) zadržava samo neprazne vrijednosti.
                const odabrane = [...document.querySelectorAll("#searchCategoryTree .tree-checkbox:checked")].map(input => {
                    const k = kategorijeM1.find(x => x.id === Number(input.dataset.categoryId));
                    return k ? `${k.naziv} (ID: ${k.id})` : "";
                }).filter(Boolean);

                // Čitamo izabrani grad i radijus iz select elemenata. || "svi gradovi" znači da se za praznu vrijednost grada koristi taj tekst.
                const grad = document.getElementById("city").value || "svi gradovi";
                const radijus = document.getElementById("radius").value;

                // Sastavljamo poruku s kriterijima: join(", ") spaja odabrane nazive sa zarezom i razmakom; ternarni operator prikazuje sve kategorije ili bez
                // ograničenja ako nema odabira.
                // Poruka zamjenjuje prethodnu poruku i ne mijenja kartice. Prikazujemo je uklanjanjem hidden atributa; stvarno filtriranje još nije povezano.
                criteria.innerHTML = `<strong>Odabrani kriteriji (M1 demonstracija):</strong><br>Kategorije: ${odabrane.length ? odabrane.join(", ") : "sve kategorije"}<br>Grad: ${grad}<br>Udaljenost: ${radijus ? radijus + " km" : "bez ograničenja"}.<br>Rezultati su probni; stvarna pretraga će koristiti podatke iz baze.`;
                criteria.hidden = false;
            });
        }
    }
};
