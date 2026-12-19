// JavaScript objekt za views/prijava.html. U app.js registrujemo ovaj objekt uz naziv frontend stranice, tako da SPApp zna koji init() treba pozvati.
const PrijavaController = {
    // Funkcija init() povezuje formu prijave s probnom porukom. Poziva je app.js unutar onReady pri svakom ulasku u ovaj SPApp prikaz. Ne prima parametre
    // niti vraća vrijednost.
    init: function () {

        // SPApp pri prvom ulasku učita HTML i zadržava ga u DOM-u (HTML dokumentu u memoriji). OnReady poziva init() svaki put kada se vratimo na view.
        // Kao u profesoricinom Campus Events primjeru, svaki put pripremamo svjež prikaz iz demo podataka. Ne učitavamo ponovo index.html.
        // Na postojećim HTML elementima koristimo jQuery off("click").on("click", funkcija) za klik ili off("submit").on("submit", funkcija) za formu.
        // off uklanja prethodne jQuery funkcije za taj događaj, a on registruje novu. Tako se nakon više ulazaka jedan klik ili submit ne obrađuje više puta.

        // getElementById nalazi formu loginForm iz views/prijava.html.
        const loginForm = document.getElementById("loginForm");

        // Pri povratku uklanjamo stari unos (uključujući lozinku) i prethodnu poruku. reset() vraća HTML polja na početne vrijednosti.
        if (loginForm) {
            loginForm.reset();
        }

        document.getElementById("loginMessage").textContent = "";

        // Ako forma postoji, jQuery off("submit").on("submit") povezuje submit događaj (slanje forme klikom na dugme ili Enterom). Arrow funkcija prima e, objekt događaja.
        // e.preventDefault() zaustavlja uobičajeno slanje forme i osvježavanje stranice. Umjesto prijave samo ispisujemo probnu poruku u loginMessage; nema
        // provjere korisničkih podataka.
        if (loginForm) {
            $(loginForm).off("submit").on("submit", e => {
                e.preventDefault();
                document.getElementById("loginMessage").textContent = "Forma je samo probna — prijava još nije povezana s bazom.";
            });
        }
    }
};
