// JavaScript objekt za views/moji-majstorluci.html. U app.js registrujemo ovaj objekt uz naziv frontend stranice, tako da SPApp zna koji init() treba
// pozvati.
const MojiMajstorluciController = {
    // Funkcija init() crta stablo s probno označenim uslugama i povezuje dugme za čuvanje. Poziva je app.js unutar onReady pri svakom ulasku u ovaj SPApp
    // prikaz. Ne prima parametre niti vraća vrijednost.
    init: function () {

        // SPApp pri prvom ulasku učita HTML i zadržava ga u DOM-u (HTML dokumentu u memoriji). OnReady poziva init() svaki put kada se vratimo na view.
        // Kao u profesoricinom Campus Events primjeru, svaki put pripremamo svjež prikaz iz demo podataka. Ne učitavamo ponovo index.html.
        // Na postojećim HTML elementima koristimo jQuery off("click").on("click", funkcija) za klik ili off("submit").on("submit", funkcija) za formu.
        // off uklanja prethodne jQuery funkcije za taj događaj, a on registruje novu. Tako se nakon više ulazaka jedan klik ili submit ne obrađuje više puta.

        // Zajednička funkcija iz category-tree.js prima element myTradesTree, niz probno odabranih ID-eva, true za checkboxe i false za admin dugmad. Prikazuje
        // postojeće probne usluge.
        nacrtajStablo(document.getElementById("myTradesTree"), odabraniMajstorluciM1, true, false);

        // Ponovnim ulaskom prikazujemo probne odabire i brišemo prethodnu poruku o čuvanju.
        document.getElementById("tradesMessage").textContent = "";

        // Tražimo dugme za čuvanje majstorluka. Klik pokreće arrow funkciju koja samo upisuje obavijest u tradesMessage; odabir nije poslan backendu niti
        // trajno sačuvan.
        const saveTrades = document.getElementById("saveTrades");

        if (saveTrades) {
            $(saveTrades).off("click").on("click", () => {
                document.getElementById("tradesMessage").textContent = "Odabrane kategorije nisu sačuvane u bazi u ovoj fazi.";
            });
        }
    }
};
