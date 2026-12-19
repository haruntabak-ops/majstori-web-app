// JavaScript objekt za views/moj-profil.html. U app.js registrujemo ovaj objekt uz naziv frontend stranice, tako da SPApp zna koji init() treba
// pozvati.
const MojProfilController = {
    // Funkcija init() popunjava formu ličnog profila majstora i registruje njen submit događaj. Poziva je app.js unutar onReady pri svakom ulasku u ovaj
    // SPApp prikaz. Ne prima parametre niti vraća vrijednost.
    init: function () {

        // SPApp pri prvom ulasku učita HTML i zadržava ga u DOM-u (HTML dokumentu u memoriji). OnReady poziva init() svaki put kada se vratimo na view.
        // Kao u profesoricinom Campus Events primjeru, svaki put pripremamo svjež prikaz iz demo podataka. Ne učitavamo ponovo index.html.
        // Na postojećim HTML elementima koristimo jQuery off("click").on("click", funkcija) za klik ili off("submit").on("submit", funkcija) za formu.
        // off uklanja prethodne jQuery funkcije za taj događaj, a on registruje novu. Tako se nakon više ulazaka jedan klik ili submit ne obrađuje više puta.

        // Uzimamo prvog probnog majstora (indeks 0) iz demoMajstoriM1 u demo-data.js. Ovo nije profil stvarno prijavljenog korisnika.
        const profile = demoMajstoriM1[0];

        // Stara poruka pripada prethodnom pokušaju čuvanja. Brišemo je pri ulasku i ispod ponovo popunjavamo originalne demo podatke.
        document.getElementById("profileMessage").textContent = "";

        // Tražimo input za ime. Ako postoji, popunjavamo formu profilom; value određuje sadržaj inputa, selecta ili textarea elementa.
        const firstName = document.getElementById("firstName");

        if (firstName) {
            // split(" ") dijeli puno ime na niz riječi. [0] uzima prvu riječ kao ime, slice(1) preostale riječi, a join(" ") ih spaja u prezime s razmacima.
            firstName.value = profile.ime.split(" ")[0];
            document.getElementById("lastName").value = profile.ime.split(" ").slice(1).join(" ");
            document.getElementById("profilePhone").value = profile.telefon;
            document.getElementById("description").value = profile.opis;

            // Pronalazimo padajući meni za grad. forEach prolazi niz demoGradoviM1; parametar grad je jedan objekt. createElement pravi option, a appendChild
            // ga dodaje u select.
            const citySelect = document.getElementById("profileCity");

            // Prvo brišemo dosadašnje opcije kako se isti gradovi ne bi duplirali nakon povratka na stranicu.
            citySelect.innerHTML = "";
            demoGradoviM1.forEach(grad => {
                const option = document.createElement("option");
                option.value = grad.naziv;
                option.textContent = grad.naziv;
                citySelect.appendChild(option);
            });

            // Kada postoje sve opcije, postavljamo value selecta na grad probnog profila kako bi taj grad bio označen.
            citySelect.value = profile.grad;
        }

        // Tražimo formu ličnog profila. Pri submit događaju arrow funkcija prima e, zaustavlja slanje forme i prikazuje obavijest. Ne mijenja demo profil
        // niti bazu.
        const profileForm = document.getElementById("profileForm");

        if (profileForm) {
            $(profileForm).off("submit").on("submit", e => {
                e.preventDefault();
                document.getElementById("profileMessage").textContent = "Promjene nisu sačuvane: ovo je statički prikaz za M1.";
            });
        }
    }
};
