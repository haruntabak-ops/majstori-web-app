// JavaScript objekt za views/profil-majstora.html. U app.js registrujemo ovaj objekt uz naziv frontend stranice, tako da SPApp zna koji init() treba
// pozvati.
const ProfilMajstoraController = {
    // Funkcija init() popunjava javni profil podacima prvog probnog majstora. Poziva je app.js unutar onReady pri svakom ulasku u ovaj SPApp prikaz. Ne
    // prima parametre niti vraća vrijednost.
    init: function () {

        // SPApp pri prvom ulasku učita HTML i zadržava ga u DOM-u (HTML dokumentu u memoriji). OnReady poziva init() svaki put kada se vratimo na view.
        // Kao u profesoricinom Campus Events primjeru, svaki put pripremamo svjež prikaz iz demo podataka. Ne učitavamo ponovo index.html.

        // Uzimamo prvi objekt iz niza demoMajstoriM1 (indeks 0). Trenutna demonstracija uvijek prikazuje taj profil, ne bira još majstora prema ID-u linka
        // iz pretrage.
        const profile = demoMajstoriM1[0];

        // Pomoćna arrow funkcija putText(id, value) prima ID HTML elementa i tekst koji u njega upisujemo. Ako element postoji, koristi textContent. Ne
        // vraća vrijednost; služi da istu provjeru ne pišemo šest puta.
        const putText = (id, value) => {
            const element = document.getElementById(id);

            if (element) {
                element.textContent = value;
            }
        };

        // Pozivamo putText za naslov, ime u kartici, sažetak, grad, telefon i opis. Template literal ubacuje vrijednosti u tekst zajedno sa ikonama.
        putText("publicProfileName", profile.ime);
        putText("publicProfileCardName", profile.ime);
        putText("publicProfileSummary", profile.sazetak);
        putText("publicProfileCity", `⌖ ${profile.grad}`);
        putText("publicProfilePhone", `☎ ${profile.telefon}`);
        putText("publicProfileDescription", profile.opis);

        // Za svaku kategoriju k iz profila map() formira span s CSS klasom tag, a join("") spaja sve spanove u jedan HTML tekst bez zareza. innerHTML
        // prikazuje sve oznake.
        const tags = document.getElementById("publicProfileTags");

        if (tags) {
            tags.innerHTML = profile.kategorije.map(k => `<span class="tag">${k}</span>`).join("");
        }

        // Pronalazimo readonly polja za kontakt, pa preko value upisujemo telefon i grad. readonly omogućava čitanje bez uređivanja u ovoj formi.
        const phone = document.getElementById("publicContactPhone");
        const city = document.getElementById("publicContactCity");

        if (phone) {
            phone.value = profile.telefon;
        }

        if (city) {
            city.value = profile.grad;
        }
    }
};
