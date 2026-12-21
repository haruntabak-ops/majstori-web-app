// Ovaj fajl sadrži zajedničke probne podatke koji glume podatke iz buduće baze. const znači da varijablu ne možemo ponovo dodijeliti, ali možemo
// mijenjati sadržaj niza ili objekta.
// Svaki element niza kategorijeM1 je objekt: id je jedinstveni broj kategorije, naziv je tekst za prikaz, a roditelj_id je id njene direktno nadređene
// kategorije.
// Sva majstorstva je korijen stabla (roditelj_id je null). Npr. Električar ima roditelj_id 1, a Niska struja ima roditelj_id 10, pa pripada
// Električaru.
const kategorijeM1 = [
    { id: 1, naziv: "Sva majstorstva", roditelj_id: null },
    { id: 10, naziv: "Električar", roditelj_id: 1 },
    { id: 12, naziv: "Niska struja", roditelj_id: 10 },
    { id: 18, naziv: "Video-nadzor", roditelj_id: 12 },
    { id: 27, naziv: "IP kamere", roditelj_id: 18 },
    { id: 29, naziv: "Analogni sistemi", roditelj_id: 18 },
    { id: 15, naziv: "Alarmni sistemi", roditelj_id: 12 },
    { id: 20, naziv: "Mrežne instalacije", roditelj_id: 10 },
    { id: 21, naziv: "LAN kabliranje", roditelj_id: 20 },
    { id: 22, naziv: "Mrežni ormari", roditelj_id: 20 },
    { id: 30, naziv: "Visoka struja", roditelj_id: 10 },
    { id: 40, naziv: "Vodoinstalater", roditelj_id: 1 },
    { id: 42, naziv: "Vodovodne instalacije", roditelj_id: 40 },
    { id: 43, naziv: "Ugradnja cijevi", roditelj_id: 42 },
    { id: 44, naziv: "Popravka curenja", roditelj_id: 42 },
    { id: 45, naziv: "Grijanje", roditelj_id: 1 },
    { id: 46, naziv: "Radijatori", roditelj_id: 45 },
    { id: 47, naziv: "Podno grijanje", roditelj_id: 45 },
    { id: 60, naziv: "Zidar", roditelj_id: 1 }
];

// Set je kolekcija koja ne dopušta duplikate. Ovdje pamtimo ID-eve grana stabla koje su otvorene. Pri kliku na granu dodajemo/uklanjamo njen ID iz ovog
// skupa.
const otvoreneKategorijeM1 = new Set([1, 10, 12, 18, 40, 42, 45]);

// Niz ID-eva probno odabranih majstorluka za majstora. Koristi se da privremeno označimo odgovarajuće checkboxe na stranici Moji majstorluci.
const odabraniMajstorluciM1 = [10, 27, 20, 45];

// Niz objekata za gradove: naziv, geografska širina i dužina. Koristi se za listu gradova, padajuće menije u formama i probne statistike.
const demoGradoviM1 = [
    { naziv: "Sarajevo", sirina: 43.8563, duzina: 18.4131 },
    { naziv: "Zenica", sirina: 44.2034, duzina: 17.9077 },
    { naziv: "Mostar", sirina: 43.3438, duzina: 17.8078 },
    { naziv: "Tuzla", sirina: 44.5384, duzina: 18.6671 },
    { naziv: "Bihać", sirina: 44.8167, duzina: 15.8708 }
];

// Niz probnih profila majstora. Svaki ima id za povezivanje s korisničkim računom, kontakt, sažetak, opis i niz naziva kategorija. Koristi se pri
// prikazu pretrage i profila.
const demoMajstoriM1 = [
    {
        id: "amir",
        ime: "Amir Hadžić",
        email: "amir.hadzic@primjer.ba",
        grad: "Sarajevo",
        telefon: "061 000 111",
        sazetak: "Električarske usluge i manje popravke u domaćinstvu.",
        opis: "Električarske usluge i manje popravke u domaćinstvu.",
        kategorije: ["Električar", "Popravke"]
    },
    {
        id: "adnan",
        ime: "Adnan Kovač",
        email: "adnan.kovac@primjer.ba",
        grad: "Zenica",
        telefon: "061 000 222",
        sazetak: "Vodoinstalaterski radovi u domaćinstvu.",
        opis: "Vodoinstalaterski radovi u domaćinstvu.",
        kategorije: ["Vodoinstalater", "Održavanje"]
    }
];

// Niz probnih korisničkih računa. uloga je artisan (majstor) ili admin (administrator). ID majstora odgovara ID-u njegovog profila u demoMajstoriM1,
// ali admin nema profil majstora.
const demoKorisniciM1 = [
    {
        id: "amir",
        email: "amir.hadzic@primjer.ba",
        uloga: "artisan",
        ime: "Amir Hadžić",
        grad: "Sarajevo",
        telefon: "061 000 111"
    },
    { id: "admin", email: "admin@primjer.ba", uloga: "admin", ime: "", grad: "", telefon: "" }
];

// Probne statističke vrijednosti za početnu stranicu. Broj majstora je unaprijed zadana vrijednost 12, a početna u praksi koristi stvarne dužine demo
// nizova za kategorije i gradove, ne upit bazi.
const demoStatistikaM1 = { majstori: 12, kategorije: 19, gradovi: 5 };
