// Frontend servis za gradove. Controller dobija podatke iz backenda, a ne iz demo niza.
const GradService = {
    getAll: function (onSuccess, onError) {
        // GET /gradovi vraća niz gradova. Svaki grad ima svoj ID, naziv i koordinate.
        RestClient.get("gradovi", onSuccess, onError);
    }
};
