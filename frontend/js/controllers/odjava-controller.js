// JavaScript objekt za views/odjava.html. U app.js registrujemo ovaj objekt uz naziv frontend stranice, tako da SPApp zna koji init() treba pozvati.
const OdjavaController = {
    // Funkcija init() priprema statički prikaz odjave; zasad nema stvarne sesije niti akcije odjavljivanja. Poziva je app.js unutar onReady pri svakom
    // ulasku u ovaj SPApp prikaz. Ne prima parametre niti vraća vrijednost.
    init: function () {

        // SPApp pri prvom ulasku učita HTML i zadržava ga u DOM-u (HTML dokumentu u memoriji). OnReady poziva init() svaki put kada se vratimo na view.
        // Odjava trenutno nema dinamičke podatke niti stvarnu sesiju, pa ova funkcija ne mora ništa dodatno izvršiti.

    }
};
