// JavaScript objekt za views/promjena-lozinke.html. U app.js registrujemo ovaj objekt uz naziv frontend stranice, tako da SPApp zna koji init() treba
// pozvati.
const PromjenaLozinkeController = {
    // Funkcija init() priprema događaj forme za demonstraciju promjene lozinke. Poziva je app.js unutar onReady pri svakom ulasku u ovaj SPApp prikaz. Ne
    // prima parametre niti vraća vrijednost.
    init: function () {

        // SPApp pri prvom ulasku učita HTML i zadržava ga u DOM-u (HTML dokumentu u memoriji). OnReady poziva init() svaki put kada se vratimo na view.
        // Kao u profesoricinom Campus Events primjeru, svaki put pripremamo svjež prikaz iz demo podataka. Ne učitavamo ponovo index.html.
        // Na postojećim HTML elementima koristimo jQuery off("click").on("click", funkcija) za klik ili off("submit").on("submit", funkcija) za formu.
        // off uklanja prethodne jQuery funkcije za taj događaj, a on registruje novu. Tako se nakon više ulazaka jedan klik ili submit ne obrađuje više puta.

        // Pronalazimo formu s poljima za trenutnu i novu lozinku i potvrdu iz views/promjena-lozinke.html.
        const passwordForm = document.getElementById("passwordForm");

        // Pri povratku uklanjamo stari unos (uključujući lozinku) i prethodnu poruku. reset() vraća HTML polja na početne vrijednosti.
        if (passwordForm) {
            passwordForm.reset();
        }

        document.getElementById("passwordMessage").textContent = "";

        // Registrujemo submit događaj. Parametar e je događaj; preventDefault() sprečava slanje forme i osvježavanje stranice. U passwordMessage prikazujemo
        // poruku.
        // Funkcija ne provjerava niti mijenja lozinku i ne šalje unesene vrijednosti serveru.
        if (passwordForm) {
            $(passwordForm).off("submit").on("submit", e => {
                e.preventDefault();
                document.getElementById("passwordMessage").textContent = "Promjena lozinke još nije povezana s backendom.";
            });
        }
    }
};
