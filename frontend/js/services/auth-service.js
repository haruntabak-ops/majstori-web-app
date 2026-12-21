// Rute za prijavu, dohvat prijavljenog korisnika i promjenu njegove lozinke.
const AuthService = {
    login: function (credentials, onSuccess, onError) {
        // Backend očekuje email i lozinku u tijelu zahtjeva.
        RestClient.post("prijava", credentials, onSuccess, onError);
    },

    me: function (onSuccess, onError) {
        // Backend iz JWT tokena prepoznaje kojem korisniku pripada zahtjev.
        RestClient.get("auth/me", onSuccess, onError);
    },

    changePassword: function (podaci, onSuccess, onError) {
        // PUT /promjena-lozinke prima staru, novu i potvrdu nove lozinke. JWT dodaje postojeći RestClient.
        RestClient.put("promjena-lozinke", podaci, onSuccess, onError);
    }
};
