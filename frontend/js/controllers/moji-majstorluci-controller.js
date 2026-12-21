// Controller za views/moji-majstorluci.html. Koristi isto stablo kategorija kao javna pretraga.
const MojiMajstorluciController = {
    // kategorije sadrži sve kategorije iz baze, odabrane sadrži ID-eve direktno označenih kategorija,
    // a Set otvorene pamti ID-eve otvorenih grana bez duplikata (isti način rada kao u javnoj pretrazi).
    kategorije: [],
    odabrane: [],
    otvorene: new Set(),

    init: function () {
        // Pri svakom ulasku učitavamo aktuelne podatke prijavljenog majstora.
        MojiMajstorluciController.ucitaj();

        // off sprečava višestruko registrovanje klika kada se korisnik više puta vrati na SPApp stranicu.
        $("#saveTrades").off("click").on("click", function () {
            MojiMajstorluciController.sacuvaj();
        });
    },

    ucitaj: function () {
        // Uklanjamo prethodni prikaz i onemogućavamo dugme dok ne dobijemo i kategorije i odabire iz baze.
        MojiMajstorluciController.kategorije = [];
        MojiMajstorluciController.odabrane = [];
        MojiMajstorluciController.otvorene = new Set();
        $("#myTradesTree").text("Učitavanje majstorluka...").attr("data-status", "info");
        $("#tradesMessage").text("");
        $("#saveTrades").prop("disabled", true);

        // Prvo GET /kategorije vraća cijelo stablo, kao ravan niz kategorija s id i roditelj_id.
        KategorijaService.getAll(function (kategorije) {
            MojiMajstorluciController.kategorije = kategorije;
            // Na početku otvaramo sve grane da korisnik vidi svoje odabire.
            for (const kategorija of kategorije) {
                MojiMajstorluciController.otvorene.add(Number(kategorija.id));
            }

            // Sada GET /moji-majstorluci vraća samo veze prijavljenog majstora prema njegovom JWT tokenu.
            // Svaka veza je objekt s poljima majstor_id i kategorija_id.
            MajstorService.getMojiMajstorluci(function (veze) {
                MojiMajstorluciController.ucitajOdabrane(veze);
                // Tek kada imamo oba niza, crtamo stablo s već označenim checkboxima.
                MojiMajstorluciController.prikaziStablo();
                $("#saveTrades").prop("disabled", false);
            }, function (message, xhr) {
                // Majstor koji nema profil još ne može čuvati veze u tabeli MAJSTOR_KATEGORIJE.
                if (xhr.status === 404) {
                    $("#myTradesTree").text("Prvo kreirajte svoj profil na stranici Moj profil.").attr("data-status", "warning");
                } else {
                    $("#myTradesTree").text(message).attr("data-status", "error");
                }
            });
        }, function (message) {
            $("#myTradesTree").text(message).attr("data-status", "error");
        });
    },

    ucitajOdabrane: function (veze) {
        // Odgovor backenda je niz objekata. Za označavanje checkboxa trebaju nam samo ID-evi kategorija.
        // Number() pretvara ID u broj, jer zajednička funkcija stabla upoređuje brojčane ID-eve.
        MojiMajstorluciController.odabrane = [];
        for (const veza of veze) {
            MojiMajstorluciController.odabrane.push(Number(veza.kategorija_id));
        }
    },

    prikaziStablo: function () {
        // Parametri: HTML kontejner, niz odabranih ID-eva, true za checkboxe, false za admin dugmad,
        // niz svih kategorija i Set otvorenih grana. Zajednička funkcija nacrtajStablo() već je prilagođena u Fazi 5.
        // Pri označavanju mijenja upravo proslijeđeni niz odabrane, pa i odabiri u zatvorenim granama ostaju zapamćeni.
        $("#myTradesTree").removeAttr("data-status");
        nacrtajStablo(document.getElementById("myTradesTree"), MojiMajstorluciController.odabrane,
            true, false, MojiMajstorluciController.kategorije, MojiMajstorluciController.otvorene);
    },

    sacuvaj: function () {
        // Šaljemo kompletan izbor direktno označenih kategorija. Prazan niz [] znači ukloniti sve veze.
        // Ne dodajemo automatski podkategorije i ne šaljemo ID majstora: backend ga pronalazi prema JWT-u.
        const podaci = {
            kategorija_ids: MojiMajstorluciController.odabrane
        };

        // Dok traje čuvanje onemogućavamo dugme i elemente stabla. Tako korisnik neće mijenjati
        // odabir dok backend sprema trenutni izbor.
        $("#saveTrades, #myTradesTree :input").prop("disabled", true);
        $("#tradesMessage").text("Čuvanje majstorluka...").attr("data-status", "info");
        MajstorService.sacuvajMojeMajstorluke(podaci, function (veze) {
            // Backend vraća konačni niz sačuvanih veza. Iz njega ponovo označavamo stablo.
            MojiMajstorluciController.ucitajOdabrane(veze);
            MojiMajstorluciController.prikaziStablo();
            $("#tradesMessage").text("Majstorluci su uspješno sačuvani.").attr("data-status", "success");
            $("#saveTrades").prop("disabled", false);
        }, function (message) {
            // Kod greške postojeći izbor ostaje u formi kako bi korisnik mogao ponoviti spremanje.
            $("#tradesMessage").text(message).attr("data-status", "error");
            $("#saveTrades, #myTradesTree :input").prop("disabled", false);
        });
    }
};
