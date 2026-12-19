// JavaScript objekt za views/korisnici.html. U app.js registrujemo ovaj objekt uz naziv frontend stranice, tako da SPApp zna koji init() treba pozvati.
const KorisniciController = {
    // Funkcija init() popunjava tabelu, omogućava probno dodavanje računa i pregled detalja korisnika. Poziva je app.js unutar onReady pri svakom ulasku
    // u ovaj SPApp prikaz. Ne prima parametre niti vraća vrijednost.
    init: function () {

        // SPApp pri prvom ulasku učita HTML i zadržava ga u DOM-u (HTML dokumentu u memoriji). OnReady poziva init() svaki put kada se vratimo na view.
        // Kao u profesoricinom Campus Events primjeru, svaki put pripremamo svjež prikaz iz demo podataka. Ne učitavamo ponovo index.html.
        // Na postojećim HTML elementima koristimo jQuery off("click").on("click", funkcija) za klik ili off("submit").on("submit", funkcija) za formu.
        // off uklanja prethodne jQuery funkcije za taj događaj, a on registruje novu. Tako se nakon više ulazaka jedan klik ili submit ne obrađuje više puta.

        // Tražimo tijelo tabele usersTableBody. map od svakog objekta korisnik pravi jedan HTML red (email, uloga, ime, grad i dugme Pregled), join("")
        // spaja sve redove.
        // Ternarni operator bira prikaz uloge i sivu klasu za admina; || "—" prikazuje crtu ako podatak nedostaje. data-user na dugmetu čuva ID računa.
        const tbody = document.getElementById("usersTableBody");

        if (tbody) {
            tbody.innerHTML = demoKorisniciM1.map(korisnik => `
        <tr>
          <td>${korisnik.email}</td>
          <td><span class="pill ${korisnik.uloga === "admin" ? "gray" : ""}">${korisnik.uloga === "admin" ? "Admin" : "Majstor"}</span></td>
          <td>${korisnik.ime || "—"}</td>
          <td>${korisnik.grad || "—"}</td>
          <td><button class="button secondary small" data-user="${korisnik.id}">Pregled</button></td>
        </tr>`).join("");
        }

        // Pronalazimo dugme Dodaj korisnika i skriveni panel forme. Klik mijenja hidden u suprotnu vrijednost, pa se panel prikazuje ili zatvara.
        const addUser = document.getElementById("addUser");
        const newUserPanel = document.getElementById("newUserPanel");

        if (addUser && newUserPanel) {
            $(addUser).off("click").on("click", () => {
                newUserPanel.hidden = !newUserPanel.hidden;
            });
        }

        // Dugme Odustani registruje click događaj koji sakriva panel. Ne kreira račun.
        const cancelNewUser = document.getElementById("cancelNewUser");

        if (cancelNewUser) {
            $(cancelNewUser).off("click").on("click", () => {
                newUserPanel.hidden = true;
            });
        }

        // Pronalazimo formu za dodavanje računa. Kada se izvrši submit, arrow funkcija prima e (objekt događaja) i preventDefault sprečava uobičajeno slanje
        // forme i ponovno učitavanje.
        const newUserForm = document.getElementById("newUserForm");

        // Zatvaramo prethodnu formu i pregled detalja; brišemo poruke i unos lozinke. Tabela je ponovo iscrtana iz zajedničkog demo niza.
        newUserPanel.hidden = true;
        newUserForm.reset();
        document.getElementById("newUserMessage").textContent = "";
        document.getElementById("userDetails").style.display = "none";
        document.getElementById("userDetails").innerHTML = "";

        if (newUserForm) {
            $(newUserForm).off("submit").on("submit", e => {
                e.preventDefault();

                // Čitamo uneseni email bez rubnih razmaka i izabranu ulogu (admin/artisan). Uzimamo tbody korisničke tabele za provjeru i dodavanje.
                const email = document.getElementById("newUserEmail").value.trim();
                const role = document.getElementById("newUserRole").value;
                const tbody = document.querySelector("#usersTable tbody");

                // querySelectorAll nalazi prvu td ćeliju svakog reda. Spread [...] pretvara kolekciju u niz, a some provjerava ima li barem jedna ista email adresa
                // (td je trenutna ćelija).
                // Pretvaramo email i tekst ćelije u mala slova prije poređenja da bi se dva jednaka emaila prepoznala bez obzira na velika/mala slova. Ako račun
                // postoji, prikazujemo poruku i prekidamo akciju.
                if ([...tbody.querySelectorAll("tr td:first-child")].some(td => td.textContent.trim().toLowerCase() === email.toLowerCase())) {
                    document.getElementById("newUserMessage").textContent = "Korisnik s ovim e-mailom već postoji na probnoj listi.";
                    return;
                }

                // Ternarni operator pretvara tehnički naziv uloge u tekst koji će korisnik vidjeti: Admin ili Majstor.
                const roleLabel = role === "admin" ? "Admin" : "Majstor";

                // U niz dodajemo probni račun. Date.now() daje trenutno vrijeme u milisekundama pa se koristi za jednostavan demo ID; ne kreira se stvarni račun, a
                // unesena lozinka se uopće ne obrađuje niti čuva.
                demoKorisniciM1.push({ id: `demo-${Date.now()}`, email, uloga: role, ime: "", grad: "", telefon: "" });

                // Kreiramo novi red i pripremamo HTML ćelije. cells[0] je prva ćelija; textContent upisuje email kao običan tekst. appendChild dodaje red na kraj
                // tabele.
                const row = document.createElement("tr");
                row.innerHTML = `<td></td><td><span class="pill ${role === "admin" ? "gray" : ""}">${roleLabel}</span></td><td>—</td><td>—</td><td><span class="muted">Novi probni račun</span></td>`;
                row.cells[0].textContent = email;
                tbody.appendChild(row);

                // Obavještavamo korisnika da je račun dodat samo probno. reset() vraća polja forme na početne vrijednosti.
                document.getElementById("newUserMessage").textContent = `Probni račun ${email} (${roleLabel}) dodat je u tabelu. Nije sačuvan u bazi.`;
                newUserForm.reset();
            });
        }

        // Za svako postojeće dugme Pregled (button je trenutni element) registrujemo click događaj. Unutrašnja arrow funkcija prikazuje detalje upravo tog
        // računa.
        document.querySelectorAll("[data-user]").forEach(button => button.addEventListener("click", () => {
            // Pronalazimo panel s detaljima i pomoću find tražimo objekt računa. item je trenutni objekt u nizu; upoređujemo njegov ID s vrijednošću data-user
            // atributa kliknutog dugmeta.
            // Ako panel ili račun ne postoji, prekidamo funkciju. find inače vraća prvi odgovarajući objekt ili undefined.
            const box = document.getElementById("userDetails");
            const korisnik = demoKorisniciM1.find(item => item.id === button.dataset.user);

            if (!box || !korisnik) {
                return;
            }

            // CSS display = "block" prikazuje prethodno skriveni panel. Ako je uloga artisan, tražimo profil s istim ID-em korisnika.
            box.style.display = "block";

            if (korisnik.uloga === "artisan") {
                const majstor = demoMajstoriM1.find(item => item.id === korisnik.id);

                // Upisujemo HTML forme za čitanje podataka. Ternarni izrazi prvo biraju podatke pronađenog profila, a ako profil ne postoji koriste podatke
                // računa ili podrazumijevanu poruku. readonly sprečava uređivanje polja.
                box.innerHTML = `<h3>Pregled korisnika: ${korisnik.email}</h3>
        <div class="grid grid-2" style="margin-top:15px">
          <div class="field"><label>Uloga</label><input value="Majstor" readonly></div>
          <div class="field"><label>Ime i prezime</label><input value="${majstor ? majstor.ime : (korisnik.ime || "Nije uneseno")}" readonly></div>
          <div class="field"><label>Grad</label><input value="${majstor ? majstor.grad : (korisnik.grad || "Nije uneseno")}" readonly></div>
          <div class="field"><label>Telefon</label><input value="${majstor ? majstor.telefon : (korisnik.telefon || "Nije uneseno")}" readonly></div>
          <div class="field" style="grid-column:1/-1"><label>Opis</label><textarea readonly>${majstor ? majstor.opis : "Profil još nije popunjen."}</textarea></div>
        </div>
        <p style="margin-top:12px;color:var(--muted);font-size:11px">Podaci profila su samo za čitanje. Majstorluci nisu prikazani ovdje.</p>`;
            } else {
                // Za admina prikazujemo samo ulogu, jer administrator nema profil majstora.
                box.innerHTML = `<h3>Pregled korisnika: ${korisnik.email}</h3>
        <div class="field" style="max-width:320px;margin-top:15px"><label>Uloga</label><input value="Admin" readonly></div>
        <p style="margin-top:12px;color:var(--muted);font-size:11px">Administrator nema profil majstora.</p>`;
            }
        }));
    }
};
