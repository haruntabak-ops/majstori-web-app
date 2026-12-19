// Frontend servis za kategorije majstorluka.
const KategorijaService = {
    getAll: function (onSuccess, onError) {
        // Backend vraća ravan niz kategorija (id, naziv, roditelj_id). Controller koristi taj niz za crtanje stabla.
        RestClient.get("kategorije", onSuccess, onError);
    }
};
