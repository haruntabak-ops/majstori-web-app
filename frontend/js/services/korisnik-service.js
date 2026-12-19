// Frontend servis za administratorsko upravljanje korisničkim računima.
const KorisnikService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("admin/korisnici", onSuccess, onError);
    },

    getById: function (id, onSuccess, onError) {
        RestClient.get("admin/korisnici/" + id, onSuccess, onError);
    },

    add: function (podaci, onSuccess, onError) {
        RestClient.post("admin/korisnici", podaci, onSuccess, onError);
    },

    update: function (id, podaci, onSuccess, onError) {
        // Ista PUT ruta prima samo polja koja želimo izmijeniti.
        RestClient.put("admin/korisnici/" + id, podaci, onSuccess, onError);
    },

    delete: function (id, onSuccess, onError) {
        RestClient.delete("admin/korisnici/" + id, onSuccess, onError);
    }
};
