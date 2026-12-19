// JavaScript objekt za views/gradovi.html. U app.js registrujemo ovaj objekt uz naziv frontend stranice, tako da SPApp zna koji init() treba pozvati.
const GradoviController = {
    // Broj zahtjeva razlikuje aktuelnu pretragu od zastarjelih odgovora API-ja; povećava se pri novom ulasku i pri novoj pretrazi.
    requestNumber: 0,

    // Funkcija init() popunjava tabelu gradova, priprema Nominatim API pretragu lokacije i probno dodavanje grada. Poziva je app.js unutar onReady pri
    // svakom ulasku u ovaj SPApp prikaz. Ne prima parametre niti vraća vrijednost.
    init: function () {

        // SPApp pri prvom ulasku učita HTML i zadržava ga u DOM-u (HTML dokumentu u memoriji). OnReady poziva init() svaki put kada se vratimo na view.
        // Kao u profesoricinom Campus Events primjeru, svaki put pripremamo svjež prikaz iz demo podataka. Ne učitavamo ponovo index.html.
        // Na postojećim HTML elementima koristimo jQuery off("click").on("click", funkcija) za klik ili off("submit").on("submit", funkcija) za formu.
        // off uklanja prethodne jQuery funkcije za taj događaj, a on registruje novu. Tako se nakon više ulazaka jedan klik ili submit ne obrađuje više puta.

        // Pronalazimo tbody (tijelo HTML tabele) u koji upisujemo gradove. map za svaki objekt grad kreira HTML red tr s tri ćelije td; join("") spaja
        // redove bez zareza.
        // Number pretvara koordinate u brojeve, a toFixed(4) ih pretvara u tekst s četiri decimale radi ujednačenog prikaza.
        const tbody = document.getElementById("citiesTableBody");

        if (tbody) {
            tbody.innerHTML = demoGradoviM1.map(grad =>
            `<tr><td>${grad.naziv}</td><td>${Number(grad.sirina).toFixed(4)}</td><td>${Number(grad.duzina).toFixed(4)}</td></tr>`
            ).join("");
        }

        // Pronalazimo dugme Dodaj grad i panel za unos. Kada oba postoje, registrujemo click događaj; hidden = !hidden naizmjenično prikazuje i skriva panel.
        const addCity = document.getElementById("addCity");
        const newCityPanel = document.getElementById("newCityPanel");

        if (addCity && newCityPanel) {
            $(addCity).off("click").on("click", () => {
                newCityPanel.hidden = !newCityPanel.hidden;
            });
        }

        // foundCity čuva posljednju pronađenu lokaciju. null znači da trenutno nema rezultata koji korisnik može dodati. Varijabla je dostupna oboma
        // događajima (pretraga i potvrda dodavanja).
        let foundCity = null;

        // Pronalazimo formu za unos grada. submit pokreće async arrow funkciju; async omogućava da unutar nje koristimo await dok čekamo odgovor vanjskog
        // API-ja, bez blokiranja interfejsa.
        const newCityForm = document.getElementById("newCityForm");

        // Po povratku poništavamo stari rezultat i poruku, zatvaramo formu i označavamo sve stare API zahtjeve kao zastarjele.
        GradoviController.requestNumber++;
        newCityPanel.hidden = true;
        newCityForm.reset();
        document.getElementById("cityApiMessage").textContent = "";
        document.getElementById("cityCoordinates").hidden = true;
        document.getElementById("cityMap").removeAttribute("src");

        if (newCityForm) {
            $(newCityForm).off("submit").on("submit", async e => {
                // Parametar e je događaj slanja forme. preventDefault zaustavlja običnu predaju forme, a trim() uklanja nepotrebne razmake s početka i kraja
                // unesenog naziva grada.
                e.preventDefault();
                const cityName = document.getElementById("newCityName").value.trim();

                // Pamtimo broj ovog konkretnog zahtjeva kako odgovor starog zahtjeva ne bi prikazao zastarjelu lokaciju.
                GradoviController.requestNumber++;
                const currentRequest = GradoviController.requestNumber;

                // Pronalazimo element za statusnu poruku i panel rezultata. Prije novog zahtjeva skrivamo stari rezultat, brišemo foundCity i korisniku javljamo da
                // pretraga traje.
                const message = document.getElementById("cityApiMessage");
                const result = document.getElementById("cityCoordinates");
                result.hidden = true;
                foundCity = null;
                message.textContent = "Pozivam geokodirajući API…";

                // try/catch omogućava da pokušamo izvršiti zahtjev i uhvatimo greške (npr. prekid mreže ili neuspješan HTTP odgovor) umjesto da se aplikacija
                // prekine bez objašnjenja.
                try {
                    // Sastavljamo URL Nominatim API-ja za geokodiranje (pretvaranje naziva mjesta u geografske koordinate). format=jsonv2 traži JSON, limit=5 najviše
                    // pet rezultata, addressdetails=1 detalje adrese.
                    // q je tekst upita koji uključuje naziv grada i Bosnia and Herzegovina; encodeURIComponent kodira posebne znakove/razmake da budu ispravni unutar
                    // URL parametra.
                    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&addressdetails=1&q=${encodeURIComponent(cityName + ", Bosnia and Herzegovina")}`;

                    // fetch šalje HTTP GET zahtjev vanjskom API-ju (nije naš PHP backend). Accept zaglavlje traži JSON odgovor. await čeka da stigne odgovor prije
                    // naredne linije.
                    const response = await fetch(url, {headers: {"Accept":"application/json"}});

                    // response.ok označava uspješan HTTP odgovor. Ako nije uspješan (npr. 429), throw new Error pravi grešku koja ide u catch block.
                    if (!response.ok) {
                        throw new Error(`API je vratio status ${response.status}`);
                    }

                    // response.json() pretvara sadržaj odgovora u JavaScript podatke; await čeka završetak. Očekujemo niz pronađenih lokacija. Ako je length 0,
                    // prikazujemo poruku i zaustavljamo funkciju.
                    const places = await response.json();

                    // Ako je korisnik pokrenuo novi zahtjev ili otišao na drugi view, ne prikazujemo rezultate starog, sporijeg zahtjeva.
                    if (currentRequest !== GradoviController.requestNumber || location.hash !== "#gradovi") {
                        return;
                    }

                    if (!places.length) {
                        message.textContent = `API je pozvan, ali lokacija za „${cityName}“ nije pronađena. Provjeri naziv i pokušaj ponovo.`;
                        return;
                    }

                    // find prolazi rezultate (x je jedna lokacija) i bira prvu čiji type ili addresstype odgovara gradu, općini ili sličnom naselju. /.../i je
                    // regularni izraz koji zanemaruje velika/mala slova.
                    // || "" koristi prazan tekst kada tip nije naveden, a || places[0] uzima prvi rezultat ako find ništa ne pronađe.
                    const place = places.find(x => /city|town|municipality|village/i.test(x.type || "") || /city|town|municipality/i.test(x.addresstype || "")) || places[0];

                    // U foundCity spremamo uneseni naziv, puni naziv s API-ja i koordinate kao brojeve. Taj objekt koristimo za prikaz i za naknadno dodavanje grada.
                    foundCity = {name: cityName, displayName: place.display_name, lat: Number(place.lat), lon: Number(place.lon)};

                    // Popunjavamo naziv i koordinate pronađene lokacije. latitude (lat) je širina, longitude (lon) dužina; toFixed(6) prikazuje šest decimala.
                    document.getElementById("foundCityName").textContent = `Pronađena lokacija: ${place.display_name}`;
                    document.getElementById("foundCityCoords").textContent = `API poziv uspješan. Geografska širina (latitude): ${foundCity.lat.toFixed(6)} · Geografska dužina (longitude): ${foundCity.lon.toFixed(6)}`;

                    // Pravimo bbox (granični pravougaonik mape) oko pronađene tačke. delta se dodaje/oduzima od longitude i latitude radi prikaza okoline, a ne samo
                    // tačke.
                    const delta = 0.08;
                    const bbox = `${foundCity.lon-delta},${foundCity.lat-delta},${foundCity.lon+delta},${foundCity.lat+delta}`;

                    // Postavljamo src iframe-a na OpenStreetMap ugrađenu mapu. bbox određuje područje prikaza, layer=mapnik sloj mape, marker označava pronađenu
                    // tačku (%2C je URL zapis zareza).
                    document.getElementById("cityMap").src = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${foundCity.lat}%2C${foundCity.lon}`;

                    // Prikazujemo rezultat i javljamo korisniku da je API pretraga gotova.
                    result.hidden = false;
                    message.textContent = "API poziv završen; pregledaj koordinate i označenu lokaciju na mapi.";

                    // Ako se pojavi greška u try dijelu, catch prima objekt err i ispisuje njegovu poruku, kako bi korisnik znao zašto lokacija nije prikazana.
                } catch (err) {
                    if (currentRequest !== GradoviController.requestNumber || location.hash !== "#gradovi") {
                        return;
                    }

                    message.textContent = `API poziv nije uspio: ${err.message}. Provjeri internet vezu i pokušaj kasnije.`;
                }
            });
        }

        // Dugme Dodaj na probnu listu ima zaseban click događaj: grad se ne dodaje automatski nakon API pretrage, nego tek kada korisnik potvrdi.
        const saveDemoCity = document.getElementById("saveDemoCity");

        if (saveDemoCity) {
            $(saveDemoCity).off("click").on("click", () => {
                // Ako nema pronađene lokacije, return prekida akciju. Uzimamo tijelo tabele gradova.
                if (!foundCity) {
                    return;
                }

                const tbody = document.querySelector("#citiesTable tbody");

                // Uzimamo prve ćelije redova tabele; spread pretvara kolekciju u niz, a some provjerava postoji li barem jedna ćelija td s istim nazivom grada.
                // trim i toLocaleLowerCase uklanjaju rubne razmake i zanemaruju velika/mala slova. Ako naziv već postoji, ispisujemo poruku i prekidamo funkciju.
                if ([...tbody.querySelectorAll("tr td:first-child")].some(td => td.textContent.trim().toLocaleLowerCase() === foundCity.name.toLocaleLowerCase())) {
                    document.getElementById("cityApiMessage").textContent = "Ovaj grad je već na probnoj listi.";
                    return;
                }

                // push dodaje novi objekt na kraj zajedničkog demo niza. Promjena je samo u memoriji preglednika; ne šaljemo INSERT u bazu.
                demoGradoviM1.push({ naziv: foundCity.name, sirina: foundCity.lat, duzina: foundCity.lon });

                // createElement pravi tr, innerHTML priprema ćelije, cells[0] je prva ćelija u koju sigurno upisujemo tekst naziva grada. appendChild dodaje novi
                // red na kraj tabele.
                const row = document.createElement("tr");
                row.innerHTML = `<td></td><td>${foundCity.lat.toFixed(6)}</td><td>${foundCity.lon.toFixed(6)}</td>`;
                row.cells[0].textContent = foundCity.name;
                tbody.appendChild(row);

                // Prikazujemo potvrdu dodavanja i jasno navodimo da nema trajnog čuvanja.
                document.getElementById("cityApiMessage").textContent = `Grad ${foundCity.name} dodat je na probnu listu. Podaci nisu trajno sačuvani u bazi.`;
            });
        }
    }
};
