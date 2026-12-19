// Controller za views/kategorije.html. Stablo se učitava iz baze pri svakom ulasku.
const KategorijeController = {
    kategorije: [],
    otvorene: new Set(),
    editingCategoryId: null,
    brojZahtjeva: 0,

    init: function () {
        KategorijeController.kategorije = [];
        KategorijeController.otvorene = new Set([1]);
        KategorijeController.editingCategoryId = null;
        $("#categoryEditor").prop("hidden", true);
        document.getElementById("categoryForm").reset();
        KategorijeController.ucitaj();

        $("#addCategory").off("click").on("click", function () {
            KategorijeController.otvoriEditor(null);
        });
        $("#cancelCategory").off("click").on("click", function () {
            $("#categoryEditor").prop("hidden", true);
        });
        $("#categoryForm").off("submit").on("submit", function (e) {
            e.preventDefault();
            KategorijeController.sacuvaj();
        });
        // Delegiranje događaja: dugmad ostaju funkcionalna i nakon ponovnog crtanja stabla.
        $("#adminCategoryTree").off("click").on("click", "[data-edit-category]", function () {
            KategorijeController.otvoriEditor(Number(this.dataset.editCategory));
        }).on("click", "[data-delete-category]", function () {
            KategorijeController.obrisi(Number(this.dataset.deleteCategory));
        });
    },

    ucitaj: function (poruka = "") {
        const broj = ++KategorijeController.brojZahtjeva;
        $("#adminCategoryTree").text("Učitavanje kategorija...").attr("data-status", "info");
        $("#categoryMessage").text(poruka).attr("data-status", "success");
        $("#addCategory, #categoryForm :input").prop("disabled", true);
        KategorijaService.getAll(function (kategorije) {
            if (broj !== KategorijeController.brojZahtjeva) return;
            KategorijeController.kategorije = kategorije;
            // Nakon učitavanja uklanjamo statusnu boju prije ponovnog crtanja stabla.
            $("#adminCategoryTree").removeAttr("data-status");
            nacrtajStablo(document.getElementById("adminCategoryTree"), [], false, true,
                kategorije, KategorijeController.otvorene);
            $("#addCategory, #categoryForm :input").prop("disabled", false);
        }, function (message) {
            if (broj !== KategorijeController.brojZahtjeva) return;
            $("#adminCategoryTree").text(message).attr("data-status", "error");
        });
    },

    // Pronalazimo ID-eve kategorije i svih njenih potomaka. Njih ne nudimo kao nove roditelje.
    descendantsOf: function (id) {
        const result = new Set([id]);
        let changed = true;
        while (changed) {
            changed = false;
            for (const k of KategorijeController.kategorije) {
                if (k.roditelj_id !== null && result.has(Number(k.roditelj_id)) && !result.has(Number(k.id))) {
                    result.add(Number(k.id));
                    changed = true;
                }
            }
        }
        return result;
    },

    depthOf: function (kategorija) {
        let depth = 0;
        let node = kategorija;
        while (node && node.roditelj_id !== null) {
            depth++;
            node = KategorijeController.kategorije.find(k => Number(k.id) === Number(node.roditelj_id));
        }
        return depth;
    },

    otvoriEditor: function (id) {
        const item = KategorijeController.kategorije.find(k => Number(k.id) === id);
        if (id !== null && (!item || id === 1)) return;
        KategorijeController.editingCategoryId = id;
        $("#categoryEditorTitle").text(item ? "Uredi / premjesti kategoriju" : "Dodavanje kategorije");
        $("#saveCategoryButton").text(item ? "Sačuvaj izmjene" : "Dodaj kategoriju");
        $("#categoryName").val(item ? item.naziv : "");
        const blocked = item ? KategorijeController.descendantsOf(id) : new Set();
        const select = $("#categoryParent").empty();
        // Korijen ID 1 ostaje glavni nivo stabla. Ne nudi se premještanje unutar vlastitog podstabla.
        for (const k of KategorijeController.kategorije) {
            if (!blocked.has(Number(k.id))) {
                select.append($("<option>").val(k.id).text("— ".repeat(KategorijeController.depthOf(k)) + k.naziv + " (ID: " + k.id + ")"));
            }
        }
        // Ako u bazi već postoji dodatni korijen, može zadržati vrijednost null.
        if (item && item.roditelj_id === null) {
            select.prepend($("<option>").val("null").text("Bez nadređene kategorije"));
            select.val("null");
        } else {
            select.val(item ? String(item.roditelj_id) : "1");
        }
        $("#categoryEditor").prop("hidden", false);
        $("#categoryMessage").text("");
        document.getElementById("categoryEditor").scrollIntoView({behavior: "smooth", block: "center"});
    },

    sacuvaj: function () {
        const id = KategorijeController.editingCategoryId;
        const roditelj = $("#categoryParent").val();
        const podaci = {naziv: $("#categoryName").val().trim(), roditelj_id: roditelj === "null" ? null : Number(roditelj)};
        $("#categoryForm :input, #addCategory, #adminCategoryTree button").prop("disabled", true);
        $("#categoryMessage").text("Čuvanje kategorije...").attr("data-status", "info");
        function uspjeh() {
            $("#categoryEditor").prop("hidden", true);
            if (podaci.roditelj_id !== null) KategorijeController.otvorene.add(podaci.roditelj_id);
            KategorijeController.ucitaj(id === null ? "Kategorija je uspješno dodana." : "Kategorija je uspješno izmijenjena.");
        }
        function greska(message) {
            $("#categoryMessage").text(message).attr("data-status", "error");
            $("#categoryForm :input, #addCategory, #adminCategoryTree button").prop("disabled", false);
        }
        // Backend provjerava duplikate i cikluse, i kada se zahtjev pošalje izvan frontenda.
        if (id === null) KategorijaService.add(podaci, uspjeh, greska);
        else KategorijaService.update(id, podaci, uspjeh, greska);
    },

    obrisi: function (id) {
        const kategorija = KategorijeController.kategorije.find(k => Number(k.id) === id);
        if (!kategorija || id === 1) return;
        if (djecaKategorije(id, KategorijeController.kategorije).length > 0) {
            $("#categoryMessage").text("Kategorija ima potkategorije. Prvo ih premjestite ili obrišite.").attr("data-status", "error");
            return;
        }
        if (!window.confirm("Obrisati kategoriju „" + kategorija.naziv + "“? Uklanjaju se i njene veze s majstorima.")) return;
        $("#adminCategoryTree button, #addCategory, #categoryForm :input").prop("disabled", true);
        KategorijaService.delete(id, function () {
            $("#categoryEditor").prop("hidden", true);
            KategorijeController.otvorene.delete(id);
            KategorijeController.ucitaj("Kategorija je uspješno obrisana.");
        }, function (message) {
            $("#categoryMessage").text(message).attr("data-status", "error");
            $("#adminCategoryTree button, #addCategory, #categoryForm :input").prop("disabled", false);
        });
    }
};
