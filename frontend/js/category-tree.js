// Zajedničke funkcije za hijerarhijsko stablo kategorija; iste funkcije koriste pretraga, administracija kategorija i Moji majstorluci.
// Funkcija djecaKategorije(id) prima ID kategorije i vraća novi niz njenih direktnih podkategorija. filter prolazi kroz kategorijeM1, a k je trenutni
// objekt kategorije.
// Arrow funkcija k => k.roditelj_id === id vraća true samo kada je roditelj te kategorije upravo zadani ID. Npr. djecaKategorije(10) vraća kategorije
// direktno ispod Električara.
function djecaKategorije(id) {
    return kategorijeM1.filter(k => k.roditelj_id === id);
}

// Funkcija nacrtajStablo generiše HTML cijelog stabla i upisuje ga u odabrani HTML element. Ne vraća vrijednost jer neposredno mijenja sadržaj
// stranice.
// Parametri: kontejner je HTML element u koji crtamo stablo; odabrane je niz ID-eva označenih kategorija; saCheckboxima određuje ima li polja za
// odabir; adminActions određuje ima li dugmadi za uređivanje/brisanje.
// Primjer: nacrtajStablo(element, [], false, true) crta administratorsko stablo bez checkboxa, ali sa dugmadima za uređivanje.
function nacrtajStablo(kontejner, odabrane, saCheckboxima, adminActions) {
    // Ako HTML element ne postoji, return prekida funkciju da ne pokušamo postaviti njegov sadržaj.
    if (!kontejner) {
        return;
    }

    // Unutrašnja funkcija grana(k, nivo) prima objekt jedne kategorije i dubinu u stablu (korijen je 0), a vraća HTML tekst te kategorije i njenih
    // vidljivih potomaka.
    // Radi rekurzivno: poziva samu sebe za podkategorije sve dok nema otvorenih potomaka. To omogućava prikaz proizvoljnog broja nivoa bez pisanja
    // posebne petlje za svaki nivo.
    function grana(k, nivo) {
        // Pronalazimo direktne podkategorije i provjeravamo je li trenutna kategorija u skupu otvorenih (Set.has vraća true ako sadrži ID).
        const djeca = djecaKategorije(k.id);
        const otvoreno = otvoreneKategorijeM1.has(k.id);

        // Ternarni operator bira ikonu: otvoreni ili zatvoreni folder ako ima djece, inače ikonu dokumenta. djeca.length je broj podkategorija; vrijednost
        // 0 se u uslovu ponaša kao false.
        const ikona = djeca.length ? (otvoreno ? "📂" : "📁") : "📄";

        // Checkbox stvaramo samo ako je saCheckboxima true i kategorija nije korijen (ID 1). data-category-id pamti ID za kasniji JavaScript pristup, a
        // checked označava ranije izabrane kategorije.
        // Template literal (tekst između obrnutih navodnika) koristi ${...} za umetanje vrijednosti varijable ili izraza direktno u generisani HTML.
        const oznaka = saCheckboxima && k.id !== 1
            ? `<input class="tree-checkbox" type="checkbox" data-category-id="${k.id}" ${odabrane.includes(k.id) ? "checked" : ""} aria-label="Odaberi ${k.naziv}">`
            : "";

        // Za administratorsko stablo dodajemo dugmad Uredi / premjesti i Obriši za svaki čvor osim korijena. data-edit-category i data-delete-category
        // čuvaju ID na kojem akcija treba raditi.
        const adminButtons = adminActions && k.id !== 1
            ? `<span class="tree-admin-actions"><button type="button" data-edit-category="${k.id}">Uredi / premjesti</button><button type="button" class="button-danger" data-delete-category="${k.id}">Obriši</button></span>`
            : "";

        // Sastavljamo HTML reda: nivo stabla spremamo kao CSS varijablu, uz dugme za otvaranje/zatvaranje grane (ako ima djece), ikonu, checkbox, ime, ID i
        // eventualne admin akcije.
        // Ako nema djece, prazan span zauzima mjesto dugmeta kako bi se redovi poravnali.
        let html = `<div class="tree-node" style="--tree-level:${nivo}"><div class="tree-row">${djeca.length
            ? `<button class="tree-toggle" type="button" data-toggle-category="${k.id}" aria-label="${otvoreno ? "Skupi" : "Proširi"} ${k.naziv}">${otvoreno ? "▾" : "▸"}</button>`
            : `<span class="tree-toggle-placeholder"></span>`}<span class="tree-folder">${ikona}</span>${oznaka}<span class="tree-name">${k.naziv}</span><span class="tree-id">ID: ${k.id}</span>${adminButtons}</div>`;

        // Ako kategorija ima djecu i otvorena je, map() poziva grana za svako dijete d na sljedećem nivou (nivo + 1) i vraća niz HTML tekstova. join("") ih
        // spaja bez zareza između elemenata.
        // Dodajemo ovaj HTML unutar tree-children elementa, čiji CSS vizuelno uvlači potomke. Ovo je rekurzivni korak.
        if (djeca.length && otvoreno) {
            html += `<div class="tree-children">${djeca.map(d => grana(d, nivo + 1)).join("")}</div>`;
        }

        // Vraćamo završen HTML čvora zajedno sa zatvarajućim div elementom. Zatvorena grana ili list ne pozivaju grana ponovo, pa rekurzija staje.
        return html + `</div>`;
    }

    // Crtanje počinje od prvog objekta u nizu kategorijeM1 (korijen, nivo 0). innerHTML zamjenjuje prethodni HTML stabla novim sadržajem.
    kontejner.innerHTML = `<div class="category-tree">${grana(kategorijeM1[0], 0)}</div>`;

    // Nakon crtanja pronalazimo sva dugmad za otvaranje/zatvaranje. forEach za svako dugme btn registruje click događaj; unutrašnja arrow funkcija
    // izvršava se tek kada se klikne baš to dugme.
    // Klikom mijenjamo Set otvorenih ID-eva i ponovo crtamo stablo. Kako innerHTML ukloni stara dugmad, njihovi prethodni click događaji više nisu na
    // novim elementima.
    kontejner.querySelectorAll("[data-toggle-category]").forEach(btn => btn.addEventListener("click", () => {
        // dataset.toggleCategory čita data-toggle-category kao tekst; Number ga pretvara u broj da bismo ga mogli upoređivati s brojčanim ID-evima
        // kategorija.
        const id = Number(btn.dataset.toggleCategory);

        // Ako je kategorija otvorena uklanjamo njen ID iz Set-a, inače ga dodajemo.
        if (otvoreneKategorijeM1.has(id)) {
            otvoreneKategorijeM1.delete(id);
        } else {
            otvoreneKategorijeM1.add(id);
        }

        // Prije ponovnog crtanja pamtimo trenutno označene checkboxe. :checked nalazi označena polja; spread [... ] pretvara kolekciju HTML elemenata u
        // niz, a map() iz svakog inputa uzima brojčani ID.
        // Ovdje se pamte vidljivi odabiri u stablu, ne trajno u bazi.
        const checked = [...kontejner.querySelectorAll(".tree-checkbox:checked")].map(input => Number(input.dataset.categoryId));

        // Ponovo pozivamo funkciju s istim HTML elementom i postavkama, ali s upravo očitanim odabranim ID-evima. Time se novi HTML prilagođava stanju
        // otvorenih grana.
        nacrtajStablo(kontejner, checked, saCheckboxima, adminActions);
    }));
}
