// JavaScript objekt za views/pocetna.html. U app.js registrujemo ovaj objekt uz naziv frontend stranice, tako da SPApp zna koji init() treba pozvati.
const PocetnaController = {
    // Funkcija init() prikazuje probne statistike na početnoj stranici. Poziva je app.js unutar onReady pri svakom ulasku u ovaj SPApp prikaz. Ne prima
    // parametre niti vraća vrijednost.
    init: function () {

        // SPApp pri prvom ulasku učita HTML i zadržava ga u DOM-u (HTML dokumentu u memoriji). OnReady poziva init() svaki put kada se vratimo na view.
        // Kao u profesoricinom Campus Events primjeru, svaki put pripremamo svjež prikaz iz demo podataka. Ne učitavamo ponovo index.html.

        // Tražimo tri HTML elementa iz views/pocetna.html prema njihovim ID-evima. U njih upisujemo brojeve majstora, kategorija i gradova.
        const artisans = document.getElementById("statArtisans");
        const categories = document.getElementById("statCategories");
        const cities = document.getElementById("statCities");

        // Prije upisa provjeravamo postoji li element. textContent mijenja samo tekst, a length vraća broj elemenata niza. Broj majstora koristimo iz
        // demoStatistikaM1, ne iz baze.
        if (artisans) {
            artisans.textContent = demoStatistikaM1.majstori;
        }

        if (categories) {
            categories.textContent = kategorijeM1.length;
        }

        if (cities) {
            cities.textContent = demoGradoviM1.length;
        }
    }
};
