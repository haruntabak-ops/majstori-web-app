// Controller za views/korisnici.html. SPApp poziva init() pri svakom ulasku.
const KorisniciController = {
    odabraniId: null,
    brojZahtjeva: 0,

    init: function () {
        KorisniciController.brojZahtjeva++;
        KorisniciController.odabraniId = null;
        $("#newUserPanel, #userDetails").prop("hidden", true);
        document.getElementById("newUserForm").reset();
        document.getElementById("userResetForm").reset();
        $("#newUserMessage, #userDetailsMessage").text("");
        KorisniciController.ucitaj();

        // off/on sprečava višestruko izvršavanje događaja nakon povratka na SPApp stranicu.
        $("#addUser").off("click").on("click", function () {
            $("#newUserPanel").prop("hidden", !$("#newUserPanel").prop("hidden"));
        });
        $("#cancelNewUser").off("click").on("click", function () {
            document.getElementById("newUserForm").reset();
            $("#newUserPanel").prop("hidden", true);
        });
        $("#newUserForm").off("submit").on("submit", function (e) {
            e.preventDefault();
            KorisniciController.dodaj();
        });
        $("#usersTableBody").off("click").on("click", "[data-user]", function () {
            KorisniciController.pregled(Number(this.dataset.user));
        });
        $("#closeUserDetails").off("click").on("click", function () {
            KorisniciController.odabraniId = null;
            $("#userDetails").prop("hidden", true);
            document.getElementById("userResetForm").reset();
        });
        $("#userEmailForm").off("submit").on("submit", function (e) {
            e.preventDefault();
            if (!window.confirm("Potvrđujete li promjenu e-maila na zahtjev korisnika?")) return;
            KorisniciController.izmijeni({email: $("#editUserEmail").val().trim()}, "E-mail je uspješno promijenjen.");
        });
        $("#userResetForm").off("submit").on("submit", function (e) {
            e.preventDefault();
            const lozinka = $("#resetUserPassword").val();
            if (lozinka !== $("#resetUserConfirm").val()) {
                $("#userDetailsMessage").text("Nova lozinka i potvrda se ne podudaraju.").attr("data-status", "error");
                return;
            }
            if (!window.confirm("Potvrđujete li resetovanje lozinke na zahtjev korisnika?")) return;
            KorisniciController.izmijeni({lozinka: lozinka}, "Lozinka je uspješno resetovana.");
        });
        $("#deleteUser").off("click").on("click", function () {
            KorisniciController.obrisi();
        });
    },

    ucitaj: function (poruka = "") {
        // GET /admin/korisnici već vraća povezane profile s nazivima gradova.
        const broj = ++KorisniciController.brojZahtjeva;
        $("#usersTableBody").empty();
        $("#newUserMessage").text("Učitavanje korisnika...").attr("data-status", "info");
        $("#addUser, #newUserForm :input").prop("disabled", true);
        KorisnikService.getAll(function (korisnici) {
            if (broj !== KorisniciController.brojZahtjeva) return;
            KorisniciController.prikaziTabelu(korisnici);
            $("#newUserMessage").text(poruka).attr("data-status", "success");
            $("#addUser, #newUserForm :input").prop("disabled", false);
        }, function (message) {
            if (broj === KorisniciController.brojZahtjeva) $("#newUserMessage").text(message).attr("data-status", "error");
        });
    },

    prikaziTabelu: function (korisnici) {
        const tbody = $("#usersTableBody").empty();
        for (const korisnik of korisnici) {
            const profil = korisnik.profil;
            const red = $("<tr>");
            // Podatke iz baze upisujemo kao tekst, a ne kao HTML.
            red.append($("<td>").text(korisnik.email));
            const uloga = $("<span>").addClass("pill").text(korisnik.uloga === "admin" ? "Admin" : "Majstor");
            if (korisnik.uloga === "admin") uloga.addClass("gray");
            red.append($("<td>").append(uloga));
            red.append($("<td>").text(profil ? profil.ime + " " + profil.prezime : "—"));
            red.append($("<td>").text(profil ? profil.grad_naziv : "—"));
            red.append($("<td>").append($("<button>").attr({type: "button", "data-user": korisnik.id})
                .addClass("button secondary small").text("Pregled")));
            tbody.append(red);
        }
    },

    dodaj: function () {
        const podaci = {email: $("#newUserEmail").val().trim(), lozinka: $("#newUserPassword").val(), uloga: $("#newUserRole").val()};
        $("#newUserForm :input, #addUser").prop("disabled", true);
        $("#newUserMessage").text("Kreiranje računa...").attr("data-status", "info");
        KorisnikService.add(podaci, function () {
            document.getElementById("newUserForm").reset();
            $("#newUserPanel").prop("hidden", true);
            KorisniciController.ucitaj("Korisnički račun je uspješno kreiran.");
        }, function (message) {
            $("#newUserMessage").text(message).attr("data-status", "error");
            $("#newUserForm :input, #addUser").prop("disabled", false);
        });
    },

    pregled: function (id, poruka = "") {
        KorisniciController.odabraniId = id;
        $("#userDetails").prop("hidden", true);
        $("#userDetailsMessage").text("");
        document.getElementById("userResetForm").reset();
        // GET detalje dohvatamo po ID-u računa, a profil može biti null.
        const broj = KorisniciController.brojZahtjeva;
        KorisnikService.getById(id, function (korisnik) {
            if (broj !== KorisniciController.brojZahtjeva || id !== KorisniciController.odabraniId) return;
            const profil = korisnik.profil;
            const user = Auth.getUser();
            const vlastiti = user && Number(user.id) === id;
            $("#userDetailsTitle").text("Pregled korisnika: " + korisnik.email);
            $("#detailRole").val(korisnik.uloga === "admin" ? "Admin" : "Majstor");
            $("#userProfileDetails").prop("hidden", !profil);
            $("#detailName").val(profil ? profil.ime + " " + profil.prezime : "");
            $("#detailCity").val(profil ? profil.grad_naziv : "");
            $("#detailPhone").val(profil ? profil.telefon : "");
            $("#detailDescription").val(profil ? profil.opis : "");
            $("#userProfileNote").text(profil ? "Podaci profila služe samo za čitanje." :
                (korisnik.uloga === "admin" ? "Administrator nema profil majstora." : "Profil još nije kreiran."));
            $("#editUserEmail").val(korisnik.email);
            $("#userResetForm").prop("hidden", vlastiti);
            $("#ownPasswordNote").prop("hidden", !vlastiti);
            $("#deleteUser").prop("hidden", vlastiti);
            $("#userDetails :input").prop("disabled", false);
            $("#userDetailsMessage").text(poruka).attr("data-status", "success");
            $("#userDetails").prop("hidden", false);
        }, function (message) {
            if (broj === KorisniciController.brojZahtjeva && id === KorisniciController.odabraniId) $("#newUserMessage").text(message).attr("data-status", "error");
        });
    },

    izmijeni: function (podaci, poruka) {
        const id = KorisniciController.odabraniId;
        if (id === null) return;
        $("#userDetails :input, #usersTableBody button").prop("disabled", true);
        $("#userDetailsMessage").text("Čuvanje izmjene...").attr("data-status", "info");
        // Šaljemo samo e-mail ili lozinku; uloga i profil ostaju nepromijenjeni.
        KorisnikService.update(id, podaci, function () {
            const user = Auth.getUser();
            if (podaci.email && user && Number(user.id) === id && podaci.email.toLowerCase() !== user.email.toLowerCase()) {
                // Nakon izmjene vlastite adrese potrebna je nova prijava kako bi i JWT sadržavao novi e-mail.
                Auth.clear();
                alert("E-mail je promijenjen. Prijavite se ponovo s novim e-mailom.");
                location.hash = "#prijava";
                return;
            }
            document.getElementById("userResetForm").reset();
            KorisniciController.ucitaj(poruka);
            KorisniciController.pregled(id, poruka);
        }, function (message) {
            $("#userDetailsMessage").text(message).attr("data-status", "error");
            $("#userDetails :input, #usersTableBody button").prop("disabled", false);
        });
    },

    obrisi: function () {
        const id = KorisniciController.odabraniId;
        if (id === null || !window.confirm("Trajno obrisati račun? Briše se i njegov profil s odabranim majstorlucima, ako postoji.")) return;
        $("#userDetails :input, #usersTableBody button").prop("disabled", true);
        KorisnikService.delete(id, function () {
            KorisniciController.odabraniId = null;
            $("#userDetails").prop("hidden", true);
            KorisniciController.ucitaj("Korisnički račun je obrisan.");
        }, function (message) {
            $("#userDetailsMessage").text(message).attr("data-status", "error");
            $("#userDetails :input, #usersTableBody button").prop("disabled", false);
        });
    }
};
