// Rute koje se odnose na prijavu i trenutno prijavljenog korisnika.
const AuthService = {
    login: function (credentials, onSuccess, onError) {
        // Backend očekuje email i lozinku u tijelu zahtjeva.
        RestClient.post("prijava", credentials, onSuccess, onError);
    },

    me: function (onSuccess, onError) {
        // Backend iz JWT tokena prepoznaje kojem korisniku pripada zahtjev.
        RestClient.get("auth/me", onSuccess, onError);
    }
};
