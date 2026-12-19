// JavaScript objekt za views/kategorije.html. U app.js registrujemo ovaj objekt uz naziv frontend stranice, tako da SPApp zna koji init() treba
// pozvati.
const KategorijeController = {
    // Funkcija init() crta administratorsko stablo i priprema akcije dodavanja, uređivanja, premještanja i brisanja kategorija. Poziva je app.js unutar
    // onReady pri svakom ulasku u ovaj SPApp prikaz. Ne prima parametre niti vraća vrijednost.
    init: function () {

        // SPApp pri prvom ulasku učita HTML i zadržava ga u DOM-u (HTML dokumentu u memoriji). OnReady poziva init() svaki put kada se vratimo na view.
        // Kao u profesoricinom Campus Events primjeru, svaki put pripremamo svjež prikaz iz demo podataka. Ne učitavamo ponovo index.html.
        // Na postojećim HTML elementima koristimo jQuery off("click").on("click", funkcija) za klik ili off("submit").on("submit", funkcija) za formu.
        // off uklanja prethodne jQuery funkcije za taj događaj, a on registruje novu. Tako se nakon više ulazaka jedan klik ili submit ne obrađuje više puta.

        // Pri svakom ulasku crtamo stablo u HTML elementu adminCategoryTree. Prazan niz [] znači da nijedna kategorija nije označena, false skriva
        // checkboxe, a true prikazuje administratorska dugmad. Funkcija nacrtajStablo() nalazi se u category-tree.js.
        nacrtajStablo(document.getElementById("adminCategoryTree"), [], false, true);

        // Pronalazimo panel za uređivanje, formu i varijablu editingCategoryId. null znači da dodajemo novu kategoriju; brojčani ID znači da uređujemo
        // postojeću.
        const categoryPanel = document.getElementById("categoryEditor");
        const categoryForm = document.getElementById("categoryForm");
        let editingCategoryId = null;

        // Pri vraćanju na view zatvaramo prethodni editor i brišemo stare poruke, ali kategorije sačuvane u demo nizu ostaju.
        categoryPanel.hidden = true;
        categoryForm.reset();
        document.getElementById("categoryMessage").textContent = "";

        // Funkcija descendantsOf(id) prima ID kategorije i vraća Set koji sadrži taj ID i ID-eve svih njenih potomaka na svim nivoima. Koristimo je da
        // spriječimo premještanje kategorije unutar vlastitog podstabla.
        // Set počinje s datim ID-em. while ponavlja prolazak kroz kategorije sve dok pronalazimo novu kategoriju čiji je roditelj već u Set-u. k je trenutna
        // kategorija u for...of petlji.
        // changed postavljamo na true kada dodamo novi ID, pa se krug ponavlja dok više nema novih potomaka. Set.has provjerava da isto dijete nije već
        // dodano.
        function descendantsOf(id) {
            const result = new Set([id]);
            let changed = true;

            while (changed) {
                changed = false;

                for (const k of kategorijeM1) {
                    if (result.has(k.roditelj_id) && !result.has(k.id)) {
                        result.add(k.id);
                        changed = true;
                    }
                }
            }

            return result;
        }

        // Funkcija populateParentSelect(selectedId, excludeId) popunjava select nadređenih kategorija. selectedId je ID koji treba odmah označiti; excludeId
        // je ID kategorije koju uređujemo (ili null pri dodavanju).
        // Ne vraća vrijednost, nego mijenja sadržaj select elementa. Prvo brišemo prethodne opcije pomoću innerHTML = "".
        function populateParentSelect(selectedId, excludeId) {
            const select = document.getElementById("categoryParent");
            select.innerHTML = "";

            // Ako dodajemo novu kategoriju, skup zabranjenih ID-eva je prazan; ako uređujemo postojeću, blokiramo nju i sve njene potomke kako ne bi mogla
            // postati vlastiti roditelj.
            const blocked = excludeId === null ? new Set() : descendantsOf(excludeId);

            // filter zadržava kategorije koje nisu korijen i nisu u blocked skupu. forEach za svaku preostalu kategoriju k stvara option. String pretvara broj
            // ID u tekst za value.
            // depthOf daje dubinu, repeat ponavlja crticu radi prikaza hijerarhije, a Math.max osigurava nenegativan broj ponavljanja. appendChild dodaje
            // opciju u select.
            kategorijeM1.filter(k => k.id !== 1 && !blocked.has(k.id)).forEach(k => {
                const option = document.createElement("option");
                option.value = String(k.id);
                option.textContent = `${"— ".repeat(Math.max(0, depthOf(k.id)))}${k.naziv} (ID: ${k.id})`;
                select.appendChild(option);
            });

            // Korijen Sva majstorstva dodajemo posebno na početak selecta uz insertBefore. Zatim označavamo opciju čiji value odgovara selectedId.
            const rootOption = document.createElement("option");
            rootOption.value = "1";
            rootOption.textContent = "Sva majstorstva (glavni nivo)";
            select.insertBefore(rootOption, select.firstChild);
            select.value = String(selectedId);
        }

        // Funkcija depthOf(id) vraća broj nivoa između kategorije i korijena (korijen je 0). find najprije traži kategoriju, a zatim while ide prema
        // roditelju dok postoje kategorija i roditeljski ID.
        // U svakom koraku povećava depth za 1 (depth++) i traži roditeljski objekt. Povratna vrijednost depth koristi se za uvlačenje naziva u selectu.
        function depthOf(id) {
            let depth = 0,
                node = kategorijeM1.find(k => k.id === id);

            while (node && node.roditelj_id !== null) {
                depth++;
                node = kategorijeM1.find(k => k.id === node.roditelj_id);
            }

            return depth;
        }

        // Funkcija refreshAdminTree() ponovo crta stablo iz zajedničkog niza i provjerava jesu li vezane administratorske akcije. Poziva se nakon dodavanja,
        // izmjene ili brisanja. Nema parametre ni povratnu vrijednost.
        function refreshAdminTree() {
            nacrtajStablo(document.getElementById("adminCategoryTree"), [], false, true);
            attachAdminTreeActions();
        }

        // Funkcija openCategoryEditor(id) otvara panel za uređivanje ili dodavanje. id je ID postojeće kategorije, ili null ako se dodaje nova. Nema povratnu
        // vrijednost; postavlja polja u HTML-u.
        function openCategoryEditor(id) {
            // Pamtimo ID uređivanja i pomoću find tražimo objekt kategorije, osim pri dodavanju kada item postaje null.
            editingCategoryId = id;
            const item = id === null ? null : kategorijeM1.find(k => k.id === id);

            // Ternarni izrazi mijenjaju naslov, tekst dugmeta i postojeći naziv prema tome da li item postoji.
            document.getElementById("categoryEditorTitle").textContent = item ? "Uredi / premjesti kategoriju" : "Dodavanje kategorije";
            document.getElementById("saveCategoryButton").textContent = item ? "Sačuvaj izmjene" : "Dodaj kategoriju";
            document.getElementById("categoryName").value = item ? item.naziv : "";

            // Popunjavamo izbor roditelja. Kod uređivanja označavamo sadašnjeg roditelja; kod dodavanja označavamo korijen ID 1. id se prosljeđuje kao
            // excludeId.
            populateParentSelect(item ? item.roditelj_id : 1, id);

            // Čistimo staru poruku, prikazujemo panel i scrollIntoView ga pomjera u vidljivo područje ekrana.
            document.getElementById("categoryMessage").textContent = "";
            categoryPanel.hidden = false;
            categoryPanel.scrollIntoView({behavior:"smooth", block:"center"});
        }

        // Funkcija attachAdminTreeActions() registruje jedan click događaj na HTML elementu adminCategoryTree, u kojem se prikazuje cijelo stablo.
        // Funkcija ne prima parametre niti vraća vrijednost.
        // Delegiranje događaja znači da klik s potomka stiže do roditeljskog elementa (event bubbling), pa ne moramo ponovo vezivati click događaje
        // pojedinačno kada nacrtajStablo zamijeni unutrašnji HTML.
        function attachAdminTreeActions() {
            // Pronalazimo HTML div adminCategoryTree. Pri povratku na stranicu uklanjamo prethodnu funkciju koja obrađuje klikove i dodajemo novu.
            const tree = document.getElementById("adminCategoryTree");

            if (!tree) {
                return;
            }

            // Parametar event je click događaj, a event.target stvarni kliknuti HTML element. closest traži najbližeg pretka (ili sam element) koji odgovara
            // selektoru data-edit-category.
            $(tree).off("click").on("click", event => {
                const editButton = event.target.closest("[data-edit-category]");

                // Ako klik pripada dugmetu za uređivanje, dataset.editCategory čita ID iz data atributa, Number ga pretvara u broj, a openCategoryEditor otvara
                // formu. return prekida daljnju obradu klika.
                if (editButton) {
                    openCategoryEditor(Number(editButton.dataset.editCategory));
                    return;
                }

                // Ako nije klik na uređivanje, tražimo dugme za brisanje. Ako nema takvog dugmeta, nema akcije.
                const deleteButton = event.target.closest("[data-delete-category]");

                if (!deleteButton) {
                    return;
                }

                // Čitamo ID kategorije i pomoću find tražimo odgovarajući objekt. Ne dozvoljavamo brisanje korijena s ID-em 1 niti nepostojeće kategorije.
                const id = Number(deleteButton.dataset.deleteCategory);
                const category = kategorijeM1.find(k => k.id === id);

                if (!category || id === 1) {
                    return;
                }

                // djecaKategorije(id) vraća direktne podkategorije. Ako postoji barem jedna, prikazujemo poruku i zaustavljamo brisanje da ne izgubimo cijelo
                // podstablo ili ostavimo djecu bez roditelja.
                const children = djecaKategorije(id);
                const message = document.getElementById("categoryMessage");

                if (children.length > 0) {
                    message.textContent = `Kategoriju „${category.naziv}” nije moguće obrisati jer ima podkategorije. Prvo premjesti ili obriši njene podkategorije.`;
                    message.scrollIntoView({behavior: "smooth", block: "center"});
                    return;
                }

                // confirm prikazuje dijalog za potvrdu. Ako korisnik odustane, return prekida brisanje.
                if (!window.confirm(`Želiš li obrisati kategoriju „${category.naziv}”? Ova promjena je samo privremena u M1 demonstraciji.`)) {
                    return;
                }

                // findIndex vraća indeks objekta s traženim ID-em ili -1. splice(index, 1) uklanja tačno jedan element iz niza, pa se kategorija briše iz demo
                // podataka.
                const index = kategorijeM1.findIndex(k => k.id === id);

                if (index !== -1) {
                    kategorijeM1.splice(index, 1);
                }

                // indexOf traži ID u nizu odabranih majstorluka. Ako ga pronađe, splice uklanja taj odabir kako ne bi ostao ID kategorije koja više ne postoji.
                const selectedIndex = odabraniMajstorluciM1.indexOf(id);

                if (selectedIndex !== -1) {
                    odabraniMajstorluciM1.splice(selectedIndex, 1);
                }

                // Uklanjamo ID i iz skupa otvorenih grana, ispisujemo probnu potvrdu i pozivamo refreshAdminTree() da se izmjena vidi.
                otvoreneKategorijeM1.delete(id);
                message.textContent = `Kategorija „${category.naziv}” je obrisana iz M1 demonstracije. Promjena nije sačuvana u bazi.`;
                refreshAdminTree();
            });
        }

        // Povezujemo klikove na dugmad za uređivanje i brisanje kategorija unutar HTML elementa koji prikazuje stablo kategorija.
        attachAdminTreeActions();


        // Dugme Dodaj kategoriju poziva arrow funkciju koja prosljeđuje null u openCategoryEditor (nova kategorija, ne uređivanje).
        const addCategory = document.getElementById("addCategory");

        if (addCategory && categoryPanel) {
            $(addCategory).off("click").on("click", () => {
                openCategoryEditor(null);
            });
        }


        // Dugme Odustani sakriva panel i vraća editingCategoryId na null da se sljedeći unos ne tretira kao uređivanje stare kategorije.
        const cancelCategory = document.getElementById("cancelCategory");

        if (cancelCategory) {
            $(cancelCategory).off("click").on("click", () => {
                categoryPanel.hidden = true;
                editingCategoryId = null;
            });
        }

        // Registrujemo submit događaj forme. Arrow funkcija prima e, zaustavlja uobičajeno slanje forme, čita naziv bez rubnih razmaka i pretvara ID
        // roditelja iz selecta u broj.
        if (categoryForm) {
            $(categoryForm).off("submit").on("submit", e => {
                e.preventDefault();
                const name = document.getElementById("categoryName").value.trim();
                const parentId = Number(document.getElementById("categoryParent").value);

                // Ako je naziv prazan, prekidamo funkciju.
                if (!name) {
                    return;
                }

                // some provjerava postoji li druga kategorija s istim nazivom, bez obzira na mala/velika slova. Trenutni ID pri uređivanju izuzimamo da korisnik
                // smije zadržati isti naziv svoje kategorije.
                if (kategorijeM1.some(k => k.naziv.toLocaleLowerCase() === name.toLocaleLowerCase() && k.id !== editingCategoryId)) {
                    document.getElementById("categoryMessage").textContent = "Kategorija s tim nazivom već postoji.";
                    return;
                }

                // Ako imamo ID, uređujemo postojeću kategoriju. Ponovo provjeravamo postojanje objekta i da izabrani roditelj nije sama kategorija ili njen
                // potomak.
                // Nakon provjere ažuriramo naziv i roditelj_id direktno u objektu niza (mijenjamo vezu u hijerarhiji).
                if (editingCategoryId !== null) {
                    const item = kategorijeM1.find(k => k.id === editingCategoryId);

                    if (!item || parentId === editingCategoryId || descendantsOf(editingCategoryId).has(parentId)) {
                        document.getElementById("categoryMessage").textContent = "Premještanje nije dozvoljeno jer bi nastala neispravna hijerarhija.";
                        return;
                    }

                    item.naziv = name;
                    item.roditelj_id = parentId;

                    // Ako nema ID-a za uređivanje, dodajemo novu kategoriju. map pravi niz svih postojećih ID-eva, spread ih prosljeđuje Math.max(), a + 1 daje novi
                    // demo ID veći od trenutnog maksimuma.
                    // push dodaje novi objekt, a Set.add otvara njegovog roditelja radi prikaza nove kategorije.
                } else {
                    const newId = Math.max(...kategorijeM1.map(k => k.id)) + 1;
                    kategorijeM1.push({id:newId, naziv:name, roditelj_id:parentId});
                    otvoreneKategorijeM1.add(parentId);
                }

                // Zatvaramo formu i crtamo osvježeno stablo. Sve promjene ostaju samo u JavaScript memoriji; backend i baza još nisu povezani s ovim akcijama.
                categoryPanel.hidden = true;
                refreshAdminTree();
            });
        }
    }
};
