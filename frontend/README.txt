MAJSTORI WEB APP — FRONTEND

Pokretanje:
1. Raspakujte ZIP.
2. Otvorite folder s frontend kodom u Visual Studio Code.
3. Pokrenite index.html pomoću ekstenzije Live Server.
   Nemojte otvarati index.html direktno preko file:// jer SPApp učitava HTML prikaze iz views/ pomoću jQuery AJAX-a.

Struktura:
- index.html: zajednički raspored, bočni meni, zaglavlje, ilustracija aplikacije i sekcije za SPApp prikaze.
- views/: stvarni HTML sadržaj svake stranice.
- js/app.js: SPApp navigacija, zajednički raspored i demo izbor uloge.
- js/controllers/: JavaScript funkcionalnosti pojedinačnih stranica.
- js/demo-data.js: privremeni demonstracijski podaci.
- js/category-tree.js: zajednička funkcionalnost prikaza stabla majstorluka.
- js/lib/: jQuery i SPApp biblioteke.
- css/style.css: izgled i responzivni dizajn.
- css/spapp.css: stilovi SPApp biblioteke.
- assets/img/: mjesto za buduće statičke slike.

Stablo majstorluka:
- Privremeni podaci su u js/demo-data.js u nizu kategorijeM1.
- Stranica Pretraga majstora ima vlastito stablo s checkboxima.
- Stranica Moji majstorluci prikazuje cijelo stablo; odabrane stavke su unaprijed označene.
- Administracija > Kategorije prikazuje isto stablo.
- Podaci se još ne čuvaju u bazi. Kasnije će se niz kategorijeM1 zamijeniti podacima dobijenim preko PHP REST API-ja.

Uloge:
- U lijevom meniju postoji simulator uloge: Anonimni, Majstor i Admin.
- Simulator služi samo za pregled menija. Nije stvarna prijava ni sigurnosna kontrola.

API:
- Na stranici Gradovi koristi se vanjski Nominatim API za dohvat koordinata i OpenStreetMap za prikaz lokacije.

Napomena:
Obrasci i podaci su još demonstracijski. Frontend još nije povezan s postojećim PHP backendom i MySQL bazom.
