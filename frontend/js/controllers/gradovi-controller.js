// Controller za views/gradovi.html. Koristi backend za sve operacije, uključujući Nominatim.
const GradoviController = {
    gradovi: [],
    foundCity: null,
    editingId: null,
    requestNumber: 0,

    init: function () {
        GradoviController.ponistiPretragu();
        GradoviController.editingId = null;
        $("#newCityPanel, #editCityPanel").prop("hidden", true);
        document.getElementById("newCityForm").reset();
        GradoviController.ucitaj();

        $("#addCity").off("click").on("click", function () {
            $("#editCityPanel").prop("hidden", true);
            $("#newCityPanel").prop("hidden", false);
            $("#cityApiMessage").text("");
        });
        $("#cancelNewCity").off("click").on("click", function () {
            GradoviController.ponistiPretragu();
            $("#newCityPanel").prop("hidden", true);
            $("#cityApiMessage").text("");
        });
        // Izmjena naziva nakon pretrage poništava stari rezultat. Potrebna je nova potvrda lokacije.
        $("#newCityName").off("input").on("input", function () {
            GradoviController.ponistiPretragu();
            $("#cityApiMessage").text("");
        });
        $("#newCityForm").off("submit").on("submit", function (e) {
            e.preventDefault();
            GradoviController.pronadji();
        });
        $("#saveCity").off("click").on("click", function () {
            GradoviController.dodaj();
        });
        $("#citiesTableBody").off("click").on("click", "[data-edit-city]", function () {
            GradoviController.otvoriEditor(Number(this.dataset.editCity));
        }).on("click", "[data-delete-city]", function () {
            GradoviController.obrisi(Number(this.dataset.deleteCity));
        });
        $("#editCityForm").off("submit").on("submit", function (e) {
            e.preventDefault();
            GradoviController.izmijeni();
        });
        $("#cancelEditCity").off("click").on("click", function () {
            $("#editCityPanel").prop("hidden", true);
            GradoviController.editingId = null;
        });
    },

    ucitaj: function (poruka = "") {
        $("#citiesTableBody").empty();
        $("#cityApiMessage").text("Učitavanje gradova...").attr("data-status", "info");
        $("#addCity").prop("disabled", true);
        GradService.getAll(function (gradovi) {
            GradoviController.gradovi = gradovi;
            const tbody = $("#citiesTableBody").empty();
            for (const grad of gradovi) {
                const red = $("<tr>");
                red.append($("<td>").text(grad.naziv));
                red.append($("<td>").text(Number(grad.latitude).toFixed(6)));
                red.append($("<td>").text(Number(grad.longitude).toFixed(6)));
                const akcije = $("<td>");
                akcije.append($("<button>").attr({type: "button", "data-edit-city": grad.id}).addClass("button secondary small").text("Uredi naziv"));
                akcije.append(" ", $("<button>").attr({type: "button", "data-delete-city": grad.id}).addClass("button button-danger small").text("Obriši"));
                tbody.append(red.append(akcije));
            }
            $("#addCity").prop("disabled", false);
            $("#cityApiMessage").text(poruka).attr("data-status", "success");
        }, function (message) {
            $("#cityApiMessage").text(message).attr("data-status", "error");
        });
    },

    ponistiPretragu: function () {
        // Brojem zahtjeva razlikujemo novu pretragu od zastarjelog odgovora.
        GradoviController.requestNumber++;
        GradoviController.foundCity = null;
        $("#cityCoordinates").prop("hidden", true);
        $("#cityMap").removeAttr("src");
        $("#saveCity").prop("disabled", true);
        $("#lookupCity").prop("disabled", false);
    },

    pronadji: function () {
        GradoviController.ponistiPretragu();
        const broj = GradoviController.requestNumber;
        const naziv = $("#newCityName").val().trim();
        $("#lookupCity").prop("disabled", true);
        $("#cityApiMessage").text("Pronalaženje lokacije...").attr("data-status", "info");
        // Nominatim se više ne poziva direktno iz preglednika, nego preko zaštićene REST rute.
        GradService.pronadji(naziv, function (grad) {
            if (broj !== GradoviController.requestNumber || location.hash !== "#gradovi") return;
            const lat = Number(grad.latitude);
            const lon = Number(grad.longitude);
            GradoviController.foundCity = {naziv: grad.naziv, latitude: lat, longitude: lon};
            $("#foundCityName").text("Pronađena lokacija: " + grad.display_name);
            $("#foundCityCoords").text("Geografska širina: " + lat.toFixed(6) + " · Geografska dužina: " + lon.toFixed(6));
            // Bbox i marker određuju prikaz pronađene lokacije na postojećoj OSM mapi.
            const delta = 0.08;
            const bbox = [lon - delta, lat - delta, lon + delta, lat + delta].join(",");
            $("#cityMap").attr("src", "https://www.openstreetmap.org/export/embed.html?bbox=" + encodeURIComponent(bbox) + "&layer=mapnik&marker=" + lat + "%2C" + lon);
            $("#cityCoordinates").prop("hidden", false);
            $("#saveCity, #lookupCity").prop("disabled", false);
            $("#cityApiMessage").text("Pregledajte koordinate i lokaciju na mapi, zatim potvrdite dodavanje.").attr("data-status", "info");
        }, function (message) {
            if (broj !== GradoviController.requestNumber || location.hash !== "#gradovi") return;
            $("#lookupCity").prop("disabled", false);
            $("#cityApiMessage").text(message).attr("data-status", "error");
        });
    },

    dodaj: function () {
        if (GradoviController.foundCity === null) return;
        GradoviController.blokiraj(true);
        $("#cityApiMessage").text("Spremanje grada...").attr("data-status", "info");
        GradService.add(GradoviController.foundCity, function () {
            GradoviController.blokiraj(false);
            GradoviController.ponistiPretragu();
            document.getElementById("newCityForm").reset();
            $("#newCityPanel").prop("hidden", true);
            GradoviController.ucitaj("Grad je uspješno dodan.");
        }, function (message) {
            GradoviController.blokiraj(false);
            $("#cityApiMessage").text(message).attr("data-status", "error");
        });
    },

    otvoriEditor: function (id) {
        const grad = GradoviController.gradovi.find(g => Number(g.id) === id);
        if (!grad) return;
        GradoviController.ponistiPretragu();
        $("#newCityPanel").prop("hidden", true);
        GradoviController.editingId = id;
        $("#editCityName").val(grad.naziv);
        $("#editCityPanel").prop("hidden", false);
        $("#cityApiMessage").text("");
    },

    izmijeni: function () {
        // Šaljemo isključivo naziv. Nema ponovnog geokodiranja niti izmjene koordinata.
        const id = GradoviController.editingId;
        if (id === null) return;
        GradoviController.blokiraj(true);
        GradService.update(id, {naziv: $("#editCityName").val().trim()}, function () {
            GradoviController.blokiraj(false);
            $("#editCityPanel").prop("hidden", true);
            GradoviController.editingId = null;
            GradoviController.ucitaj("Naziv grada je uspješno promijenjen.");
        }, function (message) {
            GradoviController.blokiraj(false);
            $("#cityApiMessage").text(message).attr("data-status", "error");
        });
    },

    obrisi: function (id) {
        const grad = GradoviController.gradovi.find(g => Number(g.id) === id);
        if (!grad || !window.confirm("Obrisati grad „" + grad.naziv + "“?")) return;
        GradoviController.blokiraj(true);
        // Backend provjerava koristi li grad makar jedan majstor i odbija brisanje ako je u upotrebi.
        GradService.delete(id, function () {
            GradoviController.blokiraj(false);
            $("#editCityPanel").prop("hidden", true);
            GradoviController.editingId = null;
            GradoviController.ucitaj("Grad je uspješno obrisan.");
        }, function (message) {
            GradoviController.blokiraj(false);
            $("#cityApiMessage").text(message).attr("data-status", "error");
        });
    },

    blokiraj: function (stanje) {
        $("#newCityPanel :input, #editCityPanel :input, #citiesTableBody button, #addCity").prop("disabled", stanje);
        if (!stanje && GradoviController.foundCity === null) $("#saveCity").prop("disabled", true);
    }
};
