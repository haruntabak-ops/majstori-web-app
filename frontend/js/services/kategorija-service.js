// Frontend servis za kategorije majstorluka.
const KategorijaService = {
    getAll: function (onSuccess, onError) {
        // Backend vraća ravan niz kategorija (id, naziv, roditelj_id).
        RestClient.get("kategorije", onSuccess, onError);
    },

    add: function (podaci, onSuccess, onError) {
        RestClient.post("admin/kategorije", podaci, onSuccess, onError);
    },

    update: function (id, podaci, onSuccess, onError) {
        RestClient.put("admin/kategorije/" + id, podaci, onSuccess, onError);
    },

    delete: function (id, onSuccess, onError) {
        RestClient.delete("admin/kategorije/" + id, onSuccess, onError);
    }
};
