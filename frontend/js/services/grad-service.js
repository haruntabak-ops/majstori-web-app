// Frontend servis za gradove i pronalaženje lokacije preko backenda.
const GradService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("gradovi", onSuccess, onError);
    },

    pronadji: function (naziv, onSuccess, onError) {
        // Backend kontaktira Nominatim; naziv kodiramo kao query parametar.
        RestClient.get("lokacije/pretraga?naziv=" + encodeURIComponent(naziv), onSuccess, onError);
    },

    add: function (podaci, onSuccess, onError) {
        RestClient.post("admin/gradovi", podaci, onSuccess, onError);
    },

    update: function (id, podaci, onSuccess, onError) {
        RestClient.put("admin/gradovi/" + id, podaci, onSuccess, onError);
    },

    delete: function (id, onSuccess, onError) {
        RestClient.delete("admin/gradovi/" + id, onSuccess, onError);
    }
};
