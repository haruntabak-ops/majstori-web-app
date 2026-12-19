// Zajedničke funkcije za hijerarhijsko stablo kategorija; iste funkcije koriste pretraga, administracija kategorija i Moji majstorluci.
// Funkcija djecaKategorije(id) prima ID kategorije i vraća novi niz njenih direktnih podkategorija. filter prolazi kroz proslijeđeni niz kategorija, a k je trenutni
// objekt kategorije.
// Arrow funkcija k => k.roditelj_id === id vraća true samo kada je roditelj te kategorije upravo zadani ID. Npr. djecaKategorije(10) vraća kategorije
// direktno ispod Električara.
// Podrazumijevana vrijednost kategorijeM1 privremeno ostaje za administratorske stranice koje još nisu povezane.
function djecaKategorije(id, kategorije = kategorijeM1) {
    return kategorije.filter(function (k) {
        // null označava korijensku kategoriju; Number pretvara ID iz JSON odgovora u broj.
        if (id === null) {
            return k.roditelj_id === null;
        }
        return k.roditelj_id !== null && Number(k.roditelj_id) === id;
    });
}

// Funkcija nacrtajStablo generiše HTML cijelog stabla i upisuje ga u odabrani HTML element. Ne vraća vrijednost jer neposredno mijenja sadržaj
// stranice.
// Parametri: kontejner je HTML element u koji crtamo stablo; odabrane je niz ID-eva označenih kategorija; saCheckboxima određuje ima li polja za
// odabir; adminActions određuje ima li dugmadi za uređivanje/brisanje.
// Primjer: nacrtajStablo(element, [], false, true) crta administratorsko stablo bez checkboxa, ali sa dugmadima za uređivanje.
// Dodatni parametri kategorije i otvorene omogućavaju korištenje podataka iz baze. Ako ih ne proslijedimo,
// demonstracijske stranice iz M1 i dalje mogu koristiti postojeće pozive s četiri parametra.
function nacrtajStablo(kontejner, odabrane, saCheckboxima, adminActions, kategorije = kategorijeM1, otvorene = otvoreneKategorijeM1) {
    // Ako HTML element ne postoji, return prekida funkciju da ne pokušamo postaviti njegov sadržaj.
    if (!kontejner) {
        return;
    }

    // Demo stranice još ne mijenjaju sačuvani demo izbor. slice() pravi kopiju niza.
    // U javnoj pretrazi koristimo originalni niz iz Controllera i pamtimo promjene checkboxa.
    if (arguments.length === 4) {
        odabrane = odabrane.slice();
    }

    // Unutrašnja funkcija grana(k, nivo) prima objekt jedne kategorije i dubinu u stablu (korijen je 0), a vraća HTML tekst te kategorije i njenih
    // vidljivih potomaka.
    // Radi rekurzivno: poziva samu sebe za podkategorije sve dok nema otvorenih potomaka. To omogućava prikaz proizvoljnog broja nivoa bez pisanja
    // posebne petlje za svaki nivo.
    function grana(k, nivo) {
        // Pronalazimo direktne podkategorije i provjeravamo je li trenutna kategorija u skupu otvorenih (Set.has vraća true ako sadrži ID).
        const id = Number(k.id);
        const djeca = djecaKategorije(id, kategorije);
        const otvoreno = otvorene.has(id);

        // Ternarni operator bira ikonu: otvoreni ili zatvoreni folder ako ima djece, inače ikonu dokumenta. djeca.length je broj podkategorija; vrijednost
        // 0 se u uslovu ponaša kao false.
        const ikona = djeca.length ? (otvoreno ? "📂" : "📁") : "📄";

        // Checkbox stvaramo samo ako je saCheckboxima true i kategorija nije korijen (ID 1). data-category-id pamti ID za kasniji JavaScript pristup, a
        // checked označava ranije izabrane kategorije.
        // Template literal (tekst između obrnutih navodnika) koristi ${...} za umetanje vrijednosti varijable ili izraza direktno u generisani HTML.
        const oznaka = saCheckboxima && id !== 1
            ? `<input class="tree-checkbox" type="checkbox" data-category-id="${k.id}" ${odabrane.includes(id) ? "checked" : ""} aria-label="Odaberi kategoriju">`
            : "";

        // Za administratorsko stablo dodajemo dugmad Uredi / premjesti i Obriši za svaki čvor osim korijena. data-edit-category i data-delete-category
        // čuvaju ID na kojem akcija treba raditi.
        const adminButtons = adminActions && id !== 1
            ? `<span class="tree-admin-actions"><button type="button" data-edit-category="${k.id}">Uredi / premjesti</button><button type="button" class="button-danger" data-delete-category="${k.id}">Obriši</button></span>`
            : "";

        // Sastavljamo HTML reda: nivo stabla spremamo kao CSS varijablu, uz dugme za otvaranje/zatvaranje grane (ako ima djece), ikonu, checkbox, ime, ID i
        // eventualne admin akcije.
        // Ako nema djece, prazan span zauzima mjesto dugmeta kako bi se redovi poravnali.
        let html = `<div class="tree-node" style="--tree-level:${nivo}"><div class="tree-row">${djeca.length
            ? `<button class="tree-toggle" type="button" data-toggle-category="${k.id}" aria-label="${otvoreno ? "Skupi" : "Proširi"} kategoriju">${otvoreno ? "▾" : "▸"}</button>`
            : `<span class="tree-toggle-placeholder"></span>`}<span class="tree-folder">${ikona}</span>${oznaka}<span class="tree-name" data-name-id="${id}"></span><span class="tree-id">ID: ${k.id}</span>${adminButtons}</div>`;

        // Ako kategorija ima djecu i otvorena je, map() poziva grana za svako dijete d na sljedećem nivou (nivo + 1) i vraća niz HTML tekstova. join("") ih
        // spaja bez zareza između elemenata.
        // Dodajemo ovaj HTML unutar tree-children elementa, čiji CSS vizuelno uvlači potomke. Ovo je rekurzivni korak.
        if (djeca.length && otvoreno) {
            html += `<div class="tree-children">${djeca.map(d => grana(d, nivo + 1)).join("")}</div>`;
        }

        // Vraćamo završen HTML čvora zajedno sa zatvarajućim div elementom. Zatvorena grana ili list ne pozivaju grana ponovo, pa rekurzija staje.
        return html + `</div>`;
    }

    // Korijenske kategorije nemaju roditelja (roditelj_id je null). Crtamo svaku od njih, kao i njihove potomke.
    // map poziva grana za svaki korijen, a join("") spaja njihove HTML tekstove.
    const korijeni = djecaKategorije(null, kategorije);
    if (korijeni.length === 0) {
        kontejner.textContent = "Nema kategorija.";
        return;
    }
    kontejner.innerHTML = `<div class="category-tree">${korijeni.map(k => grana(k, 0)).join("")}</div>`;

    // Nazive iz baze upisujemo kao običan tekst u odgovarajuće span elemente.
    kontejner.querySelectorAll("[data-name-id]").forEach(function (element) {
        const id = Number(element.dataset.nameId);
        const kategorija = kategorije.find(k => Number(k.id) === id);
        element.textContent = kategorija.naziv;
    });

    // Checkboxe povezujemo s nizom odabrane. Pri označavanju dodajemo ID u niz, pri uklanjanju ga brišemo.
    // Tako odabir ostaje zapamćen i kada zatvorena grana više nema checkbox u trenutno prikazanom HTML-u.
    kontejner.querySelectorAll(".tree-checkbox").forEach(function (input) {
        input.addEventListener("change", function () {
            const id = Number(input.dataset.categoryId);
            const indeks = odabrane.indexOf(id);
            // indexOf vraća -1 ako ID nije u nizu. splice uklanja jedan element na pronađenom indeksu.
            if (input.checked && indeks === -1) {
                odabrane.push(id);
            } else if (!input.checked && indeks !== -1) {
                odabrane.splice(indeks, 1);
            }
        });
    });

    // Klik na dugme mijenja samo stanje otvorenih grana, a zatim ponovo crta stablo iz istih podataka.
    kontejner.querySelectorAll("[data-toggle-category]").forEach(function (btn) {
        btn.addEventListener("click", function () {
            const id = Number(btn.dataset.toggleCategory);
            if (otvorene.has(id)) {
                otvorene.delete(id);
            } else {
                otvorene.add(id);
            }

            // Prosljeđujemo iste nizove i Set. Ne gubimo oznake skrivenih checkboxa niti ponovo pozivamo backend.
            nacrtajStablo(kontejner, odabrane, saCheckboxima, adminActions, kategorije, otvorene);
        });
    });
}
