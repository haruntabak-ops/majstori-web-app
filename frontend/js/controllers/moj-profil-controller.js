// Controller za views/moj-profil.html. SPApp preko app.js poziva init() pri svakom ulasku na stranicu.
const MojProfilController = {
    init: function () {
        // Frontend ne mora znati ID profila ili korisnika. Backend prepoznaje prijavljenog majstora iz JWT tokena.
        MojProfilController.ucitaj();

        // off uklanja prethodni submit događaj, a on registruje novi. SPApp zadržava formu u DOM-u,
        // pa bez off jedan klik na dugme nakon više ulazaka može pokrenuti više zahtjeva.
        $("#profileForm").off("submit").on("submit", function (e) {
            e.preventDefault(); // Ne osvježavamo cijelu stranicu, nego podatke spremamo AJAX zahtjevom.
            MojProfilController.sacuvaj();
        });
    },

    ucitaj: function () {
        // Brišemo prethodno prikazane podatke i privremeno onemogućavamo formu dok čekamo odgovor backenda.
        // jQuery selektor :input pronalazi input, select, textarea i button elemente unutar forme.
        $("#profileForm :input").prop("disabled", true);
        $("#firstName, #lastName, #profilePhone, #description").val("");
        $("#profileCity").html('<option value="">Odaberite grad</option>');
        $("#profileMessage").text("Učitavanje profila...").attr("data-status", "info");

        // Prvo učitavamo gradove. U option.value spremamo ID grada, dok se korisniku prikazuje naziv.
        // Tako prilikom spremanja profila šaljemo grad_id, a ne proizvoljno uneseni naziv ili koordinate.
        GradService.getAll(function (gradovi) {
            const citySelect = document.getElementById("profileCity");
            for (const grad of gradovi) {
                const option = document.createElement("option");
                option.value = grad.id;
                option.textContent = grad.naziv;
                citySelect.appendChild(option);
            }

            // Tek nakon što je select popunjen gradovima dohvatamo vlastiti profil.
            // Ova funkcija se izvršava nakon uspješnog GET /moj-profil zahtjeva.
            MajstorService.getMojProfil(function (profile) {
                MojProfilController.popuniFormu(profile);
                $("#profileMessage").text("");
                $("#profileForm :input").prop("disabled", false);
            }, function (message, xhr) {
                // GET /moj-profil vraća 404 ako prijavljeni majstor još nije kreirao svoj profil.
                // To nije prepreka za unos: ostavljamo praznu formu i omogućavamo kreiranje prvog profila.
                if (xhr.status === 404) {
                    $("#profileMessage").text("Još nemate profil. Unesite svoje podatke i sačuvajte ih.").attr("data-status", "warning");
                    $("#profileForm :input").prop("disabled", false);
                } else {
                    // Kod ostalih grešaka ne prikazujemo stare podatke i ne omogućavamo čuvanje nepoznatog stanja.
                    $("#profileMessage").text(message).attr("data-status", "error");
                }
            });
        }, function (message) {
            // Ako nije moguće učitati gradove, ostavljamo formu onemogućenom i prikazujemo poruku.
            $("#profileMessage").text(message).attr("data-status", "error");
        });
    },

    popuniFormu: function (profile) {
        // profile je JSON objekt koji je vratio backend. Ime i prezime su odvojena polja.
        // val() postavlja sadržaj inputa, textarea elementa ili odabranu vrijednost selecta.
        $("#firstName").val(profile.ime);
        $("#lastName").val(profile.prezime);
        $("#profilePhone").val(profile.telefon);
        $("#description").val(profile.opis);
        $("#profileCity").val(profile.grad_id);
    },

    sacuvaj: function () {
        // Iz forme čitamo vrijednosti i sastavljamo JS objekt s nazivima polja koje očekuje backend.
        // Number() pretvara tekstualnu vrijednost odabranog option elementa u broj.
        const podaci = {
            ime: $("#firstName").val(),
            prezime: $("#lastName").val(),
            telefon: $("#profilePhone").val(),
            opis: $("#description").val(),
            grad_id: Number($("#profileCity").val())
        };

        // RestClient će ovaj objekt pretvoriti u JSON i dodati JWT u Authorization zaglavlje.
        // Ne šaljemo korisnik_id ni id majstora. PUT /moj-profil koristi identitet iz JWT-a
        // i na backendu odlučuje hoće li ažurirati postojeći profil ili kreirati prvi profil.
        $("#profileForm :input").prop("disabled", true);
        $("#profileMessage").text("Čuvanje profila...").attr("data-status", "info");
        MajstorService.sacuvajMojProfil(podaci, function (profile) {
            // Uspješan odgovor sadrži sačuvane podatke. Njima ponovo popunjavamo formu.
            MojProfilController.popuniFormu(profile);
            $("#profileMessage").text("Podaci profila su uspješno sačuvani.").attr("data-status", "success");
            $("#profileForm :input").prop("disabled", false);
        }, function (message) {
            // Backend provjerava podatke. Pri grešci zadržavamo unos da ga korisnik može ispraviti.
            $("#profileMessage").text(message).attr("data-status", "error");
            $("#profileForm :input").prop("disabled", false);
        });
    }
};
