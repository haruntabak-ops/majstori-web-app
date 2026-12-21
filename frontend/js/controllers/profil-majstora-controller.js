// Controller javnog profila. ID profila dobija iz kartice na stranici za pretragu.
const ProfilMajstoraController = {
    majstorId: null,

    init: function () {
        // Pri ulasku skrivamo sadržaj prethodno prikazanog profila dok ne dobijemo novi iz baze.
        $("#publicProfileContent").prop("hidden", true);
        $("#publicProfileName").text("Profil majstora");
        $("#publicProfileMessage").text("Učitavanje profila...").attr("data-status", "info").prop("hidden", false);

        // Ako je stranica otvorena direktno, a prethodno nije izabran majstor, nemamo ID za REST zahtjev.
        const id = ProfilMajstoraController.majstorId;
        if (id === null) {
            $("#publicProfileMessage").text("Odaberite majstora na stranici za pretragu.").attr("data-status", "warning");
            return;
        }

        // GET /majstori/{id} već vraća sve podatke potrebne za profil, uključujući niz majstorluka.
        MajstorService.getById(id, function (profile) {
            // Prikazujemo odgovor za majstora koji je trenutno odabran.
            if (ProfilMajstoraController.majstorId === id) {
                ProfilMajstoraController.prikaziProfil(profile);
            }
        }, function (message) {
            $("#publicProfileMessage").text(message).attr("data-status", "error");
        });
    },

    prikaziProfil: function (profile) {
        // Backend vraća ime i prezime kao zasebna polja, a naziv grada kao grad_naziv.
        const imePrezime = profile.ime + " " + profile.prezime;
        $("#publicProfileName, #publicProfileCardName").text(imePrezime);
        $("#publicProfileCity").text("⌖ " + profile.grad_naziv);
        $("#publicProfilePhone").text("☎ " + profile.telefon);
        $("#publicProfileDescription").text(profile.opis || "");

        // empty() uklanja prethodne oznake, a append() dodaje span za svaku direktno odabranu kategoriju.
        const tags = $("#publicProfileTags");
        tags.empty();
        for (const kategorija of profile.majstorluci) {
            tags.append($('<span class="tag"></span>').text(kategorija.naziv));
        }

        // val() postavlja vrijednost input polja. Polja su readonly pa korisnik može pročitati, ali ne i izmijeniti kontakt.
        $("#publicContactPhone").val(profile.telefon);
        $("#publicContactCity").val(profile.grad_naziv);
        $("#publicProfileMessage").prop("hidden", true);
        $("#publicProfileContent").prop("hidden", false);
    }
};
