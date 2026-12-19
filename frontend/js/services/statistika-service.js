// Frontend servis za statistiku na početnoj stranici. Koristi postojeći RestClient, kao servisi u pokaznom projektu.
const StatistikaService = {
    get: function (onSuccess, onError) {
        // GET /statistika vraća jedan JSON objekt s brojem majstora, kategorija i gradova.
        RestClient.get("statistika", onSuccess, onError);
    }
};
