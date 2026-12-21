// Funkcije za rad s JWT tokenom u pregledniku.
const Auth = {
    saveToken: function (token) {
        // Čuvamo samo token, ne i lozinku korisnika.
        localStorage.setItem(Constants.TOKEN_KEY, token);
    },

    getToken: function () {
        return localStorage.getItem(Constants.TOKEN_KEY);
    },

    getUser: function () {
        const token = Auth.getToken();
        if (!token) {
            return null;
        }

        try {
            // JWT ima tri dijela. Drugi dio sadrži podatke o korisniku i vrijeme isteka.
            const parts = token.split(".");
            if (parts.length !== 3) {
                Auth.clear();
                return null;
            }

            // Pretvaramo drugi dio tokena u JavaScript objekt.
            // Ovim samo čitamo njegov sadržaj; potpis provjerava backend.
            const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
            const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
            const payload = JSON.parse(new TextDecoder().decode(bytes));

            // exp je vrijeme isteka u sekundama, a Date.now() vraća milisekunde.
            if (!payload.exp || payload.exp * 1000 <= Date.now() || !payload.user) {
                Auth.clear();
                return null;
            }

            if (payload.user.uloga !== Constants.ADMIN_ROLE && payload.user.uloga !== Constants.MAJSTOR_ROLE) {
                Auth.clear();
                return null;
            }

            return payload.user;
        } catch (error) {
            // Ako token ne možemo pročitati, uklanjamo ga.
            Auth.clear();
            return null;
        }
    },

    isLoggedIn: function () {
        return Auth.getUser() !== null;
    },

    clear: function () {
        localStorage.removeItem(Constants.TOKEN_KEY);
    },

    logout: function () {
        // Nakon uklanjanja tokena vraćamo se na javnu početnu stranicu.
        Auth.clear();
        window.location.hash = "#pocetna";
    }
};
