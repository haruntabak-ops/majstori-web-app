// Controller upravlja formom za prijavu iz views/prijava.html.
const PrijavaController = {
    init: function () {
        const loginForm = document.getElementById("loginForm");
        if (!loginForm) {
            return;
        }

        loginForm.reset();
        const message = document.getElementById("loginMessage");
        const button = loginForm.querySelector("button[type=submit]");
        message.textContent = "";
        button.disabled = false;

        // off uklanja prethodni događaj, a on postavlja novi.
        // Tako isti klik ne pokreće prijavu više puta.
        $(loginForm).off("submit").on("submit", function (event) {
            event.preventDefault();
            if (button.disabled) {
                return;
            }

            PrijavaController.login(loginForm, button, message);
        });
    },

    login: function (loginForm, button, message) {
        // Nazivi polja odgovaraju podacima koje prima PHP backend.
        const credentials = {
            email: document.getElementById("email").value.trim(),
            lozinka: document.getElementById("password").value
        };

        button.disabled = true;
        message.textContent = "Provjera podataka...";
        message.dataset.status = "info";

        // Service šalje zahtjev preko RestClienta.
        AuthService.login(credentials, function (response) {
            button.disabled = false;
            loginForm.reset();
            message.textContent = "";

            // Ako je korisnik napustio formu, ne mijenjamo njegov trenutni prikaz.
            if (window.location.hash !== "#prijava") {
                return;
            }

            if (!response || typeof response.token !== "string") {
                message.textContent = "Backend nije vratio token.";
                message.dataset.status = "error";
                return;
            }

            Auth.saveToken(response.token);
            const user = Auth.getUser();
            if (!user) {
                message.textContent = "Dobiveni token nije ispravan.";
                message.dataset.status = "error";
                return;
            }

            // Nakon prijave otvaramo prvu stranicu korisnikove uloge.
            if (user.uloga === Constants.ADMIN_ROLE) {
                window.location.hash = "#korisnici";
            } else {
                window.location.hash = "#moj-profil";
            }
        }, function (errorMessage) {
            button.disabled = false;
            document.getElementById("password").value = "";
            message.textContent = errorMessage;
            message.dataset.status = "error";
        });

    }
};
