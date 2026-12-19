// Frontend servis za javnu pretragu, pregled pojedinačnog majstora i rad s vlastitim profilom i majstorlucima.
const MajstorService = {
    pretrazi: function (kategorije, gradId, radijusKm, onSuccess, onError) {
        // Query parametri su vrijednosti iza znaka ? u URL-u. U niz dodajemo samo kriterije koje je korisnik odabrao.
        const parametri = [];

        // join(",") pretvara npr. niz [15, 18, 21] u tekst "15,18,21".
        // encodeURIComponent priprema tekst za URL (zarezi postaju %2C).
        if (kategorije.length > 0) {
            parametri.push("kategorije=" + encodeURIComponent(kategorije.join(",")));
        }
        if (gradId !== "") {
            parametri.push("grad_id=" + gradId);
        }
        if (radijusKm !== "") {
            parametri.push("radijus_km=" + radijusKm);
        }

        // Bez kriterija pozivamo GET /majstori. Ako ih ima, join("&") ih odvaja znakom &.
        let url = "majstori";
        if (parametri.length > 0) {
            url += "?" + parametri.join("&");
        }

        // Backend sam obavlja filtriranje i vraća objekt {majstori: [...], count: broj}.
        RestClient.get(url, onSuccess, onError);
    },

    getById: function (id, onSuccess, onError) {
        // GET /majstori/{id} već vraća profil, grad i niz direktno odabranih majstorluka.
        RestClient.get("majstori/" + id, onSuccess, onError);
    },

    getMojProfil: function (onSuccess, onError) {
        // GET /moj-profil vraća profil prijavljenog majstora. ID korisnika backend čita iz JWT tokena.
        RestClient.get("moj-profil", onSuccess, onError);
    },

    sacuvajMojProfil: function (podaci, onSuccess, onError) {
        // PUT /moj-profil sprema podatke vlastitog profila: ime, prezime, telefon, opis i grad_id.
        RestClient.put("moj-profil", podaci, onSuccess, onError);
    },

    getMojiMajstorluci: function (onSuccess, onError) {
        // GET /moji-majstorluci vraća niz direktnih veza prijavljenog majstora s kategorijama.
        RestClient.get("moji-majstorluci", onSuccess, onError);
    },

    sacuvajMojeMajstorluke: function (podaci, onSuccess, onError) {
        // PUT /moji-majstorluci prima objekt {kategorija_ids: [...]}. Backend sprema kompletan novi izbor.
        RestClient.put("moji-majstorluci", podaci, onSuccess, onError);
    }
};
