// Controller za views/pocetna.html. app.js poziva init() pri svakom ulasku na početnu stranicu.
const PocetnaController = {
    init: function () {
        // Dok čekamo odgovor backenda, ne prikazujemo stare brojeve iz prethodnog ulaska na stranicu.
        $("#statArtisans, #statCategories, #statCities").text("–");
        $("#statMessage").prop("hidden", true).text("");

        // Service poziva RestClient, a RestClient šalje AJAX GET zahtjev.
        // Funkcija koja prima stats izvršava se tek nakon uspješnog odgovora. stats je JSON objekt iz backend servisa.
        StatistikaService.get(function (stats) {
            // jQuery selektor #id pronalazi HTML element prema ID-u, a text() postavlja njegov tekst.
            $("#statArtisans").text(stats.majstori);
            $("#statCategories").text(stats.kategorije);
            $("#statCities").text(stats.gradovi);
        }, function (message) {
            // Ako zahtjev ne uspije, RestClient pripremi poruku greške. Prikazujemo je umjesto probnih brojeva.
            $("#statMessage").text(message).attr("data-status", "error").prop("hidden", false);
        });
    }
};
