// Controller za views/promjena-lozinke.html.
const PromjenaLozinkeController = {
    init: function () {
        // Pri svakom ulasku na stranicu uklanjamo ranije unijete lozinke i staru poruku.
        document.getElementById("passwordForm").reset();
        $("#passwordMessage").text("");
        $("#passwordForm :input").prop("disabled", false);

        // off uklanja stari submit događaj, a on registruje novi pri svakom ulasku u SPApp prikaz.
        $("#passwordForm").off("submit").on("submit", function (e) {
            e.preventDefault();
            PromjenaLozinkeController.sacuvaj();
        });
    },

    sacuvaj: function () {
        // val() čita vrijednosti iz tri password inputa. Nazivi ključeva odgovaraju postojećoj REST ruti.
        const podaci = {
            stara_lozinka: $("#currentPassword").val(),
            nova_lozinka: $("#newPassword").val(),
            potvrda_lozinke: $("#confirmPassword").val()
        };

        // Jednostavna provjera predviđena FRONTEND_API_PLAN.md: dvije nove lozinke se moraju podudarati.
        // Ako nisu iste, return prekida funkciju prije slanja AJAX zahtjeva. Backend svakako ponavlja provjeru.
        if (podaci.nova_lozinka !== podaci.potvrda_lozinke) {
            $("#passwordMessage").text("Nova lozinka i potvrda se ne podudaraju.").attr("data-status", "error");
            return;
        }

        // Servis šalje PUT /promjena-lozinke. Backend iz JWT-a utvrđuje korisnika,
        // provjerava trenutnu lozinku i čuva hash nove. Controller ne radi hashiranje.
        $("#passwordForm :input").prop("disabled", true);
        $("#passwordMessage").text("Promjena lozinke...").attr("data-status", "info");
        AuthService.changePassword(podaci, function () {
            // Uspješna promjena: praznimo sva tri polja. JWT ostaje prema postojećoj backend implementaciji.
            document.getElementById("passwordForm").reset();
            $("#passwordMessage").text("Lozinka je uspješno promijenjena.").attr("data-status", "success");
            $("#passwordForm :input").prop("disabled", false);
        }, function (message) {
            // Ako backend odbije promjenu, prikazujemo njegovu poruku i omogućavamo ponovni unos.
            $("#passwordMessage").text(message).attr("data-status", "error");
            $("#passwordForm :input").prop("disabled", false);
        });
    }
};
