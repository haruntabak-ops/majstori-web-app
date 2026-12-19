// Zajedničke funkcije za slanje HTTP zahtjeva našem backendu.
const RestClient = {
    // method je HTTP metoda, url je ruta, a data su podaci koje šaljemo.
    // onSuccess pozivamo pri uspjehu, a onError pri grešci.
    request: function (method, url, data, onSuccess, onError) {
        $.ajax({
            url: Constants.API_BASE_URL + url,
            type: method,
            contentType: "application/json",
            dataType: "json",
            data: data ? JSON.stringify(data) : undefined,

            // Ako postoji token, dodajemo ga u zaglavlje HTTP zahtjeva.
            beforeSend: function (xhr) {
                const token = Auth.getToken();
                if (token) {
                    xhr.setRequestHeader("Authorization", "Bearer " + token);
                }
            },

            success: function (response) {
                // Prosljeđujemo podatke funkciji koja je poslala zahtjev.
                if (onSuccess) {
                    onSuccess(response);
                }
            },

            error: function (xhr) {
                RestClient.handleError(xhr, url, onError);
            }
        });
    },

    get: function (url, onSuccess, onError) {
        RestClient.request("GET", url, null, onSuccess, onError);
    },

    post: function (url, data, onSuccess, onError) {
        RestClient.request("POST", url, data, onSuccess, onError);
    },

    put: function (url, data, onSuccess, onError) {
        RestClient.request("PUT", url, data, onSuccess, onError);
    },

    delete: function (url, onSuccess, onError) {
        RestClient.request("DELETE", url, null, onSuccess, onError);
    },

    handleError: function (xhr, url, onError) {
        // Koristimo poruku backenda ako je dobivena.
        let message = "Došlo je do greške (HTTP " + xhr.status + ").";
        if (xhr.responseJSON && xhr.responseJSON.error) {
            message = xhr.responseJSON.error;
        } else if (xhr.status === 0) {
            message = "Nije moguće povezati se s backendom. Provjerite je li PHP server pokrenut.";
        }

        // 401 na prijavi znači neuspješnu prijavu.
        // Na drugim rutama 401 znači da se korisnik mora ponovo prijaviti.
        if (xhr.status === 401 && url !== "prijava") {
            Auth.clear();
            alert("Potrebno je ponovo se prijaviti.");
            window.location.hash = "#prijava";
            return;
        }

        if (xhr.status === 403) {
            message = "Nemate dozvolu za ovu radnju.";
        }

        // Ako Controller ima svoju obradu greške, pozivamo je.
        // U suprotnom prikazujemo običnu poruku.
        if (onError) {
            onError(message, xhr);
        } else {
            alert(message);
        }
    }
};
