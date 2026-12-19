// SPApp je dodatak za jQuery koji učitava HTML sekcije bez osvježavanja cijele stranice.
// Ovdje povezujemo sekcije s Controllerima i pripremamo meni prema ulozi korisnika.
if (!window.jQuery || typeof window.jQuery.spapp !== "function") {
    document.querySelectorAll("main#spapp > section").forEach(function (section) {
        section.textContent = "SPApp nije učitan. Provjerite JavaScript biblioteke.";
    });
    console.error("SPApp nije učitan.");
} else {
    // Kod se pokreće kada je index.html spreman.
    window.jQuery(document).ready(function ($) {
        // Ključ odgovara hash-u i id-u sekcije iz index.html.
        const pages = {
            "pocetna": { title: "Početna", page: PocetnaController },
            "pretraga": { title: "Pretraga majstora", page: PretragaController },
            "profil-majstora": { title: "Profil majstora", page: ProfilMajstoraController },
            "prijava": { title: "Prijava", page: PrijavaController },
            "moj-profil": { title: "Moj profil", page: MojProfilController },
            "moji-majstorluci": { title: "Moji majstorluci", page: MojiMajstorluciController },
            "promjena-lozinke": { title: "Promjena lozinke", page: PromjenaLozinkeController },
            "korisnici": { title: "Korisnici", page: KorisniciController },
            "kategorije": { title: "Kategorije", page: KategorijeController },
            "gradovi": { title: "Gradovi", page: GradoviController },
            "odjava": { title: "Odjava", page: OdjavaController }
        };

        // Spisak stranica koje prikazujemo za svaku ulogu.
        // Ovo uređuje frontend navigaciju. Dozvole na REST rutama provjerava backend.
        const allowedPages = {
            "anonymous": ["pocetna", "pretraga", "profil-majstora", "prijava"],
            "majstor": ["moj-profil", "moji-majstorluci", "promjena-lozinke", "odjava", "pocetna", "pretraga", "profil-majstora"],
            "admin": ["korisnici", "kategorije", "gradovi", "promjena-lozinke", "odjava", "pocetna", "pretraga", "profil-majstora"]
        };

        // Mijenja meni i zaglavlje prema korisniku čiji se token nalazi u pregledniku.
        function updateLayout() {
            const user = Auth.getUser();
            const uloga = user ? user.uloga : "anonymous";

            document.querySelectorAll("[data-menu-section]").forEach(function (element) {
                element.hidden = element.dataset.menuSection !== uloga;
            });

            document.querySelector(".logout-link").hidden = !user;

            // Prikazujemo stvarni e-mail iz tokena, a ne demo ime.
            document.querySelector(".account-info strong").textContent = user ? user.email : "Anonimni korisnik";

            let status = "Bez prijave";
            if (uloga === Constants.ADMIN_ROLE) {
                status = "Administrator";
            } else if (uloga === Constants.MAJSTOR_ROLE) {
                status = "Majstor";
            }
            document.querySelector(".account-info span").innerHTML = '<i class="role-dot"></i> ' + status;

            const allowed = allowedPages[uloga];
            // Prva stranica u spisku je zadana stranica trenutne uloge.
            // Link s nazivom aplikacije uvijek vodi na javnu početnu stranicu.

            const key = location.hash.slice(1) || allowed[0];

            // Ako neko ručno upiše hash nedostupne stranice, preusmjeravamo ga.
            if (!allowed.includes(key)) {
                if (!user && pages[key]) {
                    location.hash = "#prijava";
                } else {
                    location.hash = "#" + allowed[0];
                }
                return;
            }

            if (!location.hash) {
                location.hash = "#" + key;
            }

            $("#pageTitle, #pageBreadcrumb").text(pages[key].title);
            $(".nav-link[data-page]").each(function () {
                $(this).toggleClass("active", this.dataset.page === key);
            });

            $(".sidebar").removeClass("open");
            window.scrollTo(0, 0);
        }

        // Otvaranje i zatvaranje menija na manjim ekranima.
        $("#mobileMenu").on("click", function () {
            $(".sidebar").toggleClass("open");
        });

        // Ako učitavanje HTML sekcije ne uspije, prikazujemo poruku u toj sekciji.
        // Greške REST zahtjeva obrađuje RestClient.
        $(document).ajaxError(function (event, xhr, settings) {
            if (settings.url.indexOf("views/") === -1) {
                return;
            }

            const filename = settings.url.split("?")[0].split("/").pop();
            document.querySelectorAll("main#spapp > section").forEach(function (section) {
                if (section.dataset.load === filename) {
                    section.innerHTML = '<div class="notice spapp-load-error"></div>';
                    section.firstElementChild.textContent = "Nije moguće učitati HTML prikaz: " + filename + " (HTTP " + xhr.status + ").";
                    section.classList.remove("spapp-created");
                }
            });
        });

        const app = $.spapp({
            templateDir: "./views/",
            defaultView: "pocetna"
        });

        // Za svaku sekciju registrujemo funkciju onReady.
        Object.keys(pages).forEach(function (key) {
            app.route({
                view: key,
                onReady: function () {
                    const section = document.getElementById(key);
                    const user = Auth.getUser();
                    const uloga = user ? user.uloga : "anonymous";

                    // HTML se možda učitao sa zakašnjenjem, nakon prelaska na drugu stranicu.
                    // Controller pokrećemo samo za sadašnju i dozvoljenu sekciju.
                    if (location.hash.slice(1) !== key || !allowedPages[uloga].includes(key)) {
                        return;
                    }

                    if (!section.children.length || section.querySelector(".spapp-loading, .spapp-load-error")) {
                        return;
                    }

                    // SPApp učita HTML, a Controller pripremi njegov sadržaj i događaje.
                    pages[key].page.init();
                }
            });
        });

        // Pri promjeni hash-a ažuriramo meni. SPApp posebno učitava sekciju.
        $(window).on("hashchange", updateLayout);
        updateLayout();
        app.run();
    });
}
