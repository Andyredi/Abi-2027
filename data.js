// =========================================================
// Daten für die Seiten "Klausuren" und "Abi-Termine"
// Jeder Termin: datum ("JJJJ-MM-TT"), kurs (wonach gefiltert wird), info (optional)
// =========================================================


// ---------- Klausuren unseres Jahrgangs ----------
// Quelle: Stundenplan in WebUntis (orange markierte Stunden = Klausur).
// Neue Klausur = neue Zeile. Kursnamen so, wie sie im Stundenplan der Q2 stehen.
const KLAUSUREN = [
  { datum: "2026-12-08", kurs: "Biologie LK", info: "10:20 bis 11:25, B213" },
  { datum: "2026-12-10", kurs: "Deutsch GK1", info: "8:50 bis 11:25, B215" },
  { datum: "2026-12-10", kurs: "Deutsch LK", info: "8:50 bis 12:35, B201" },
  { datum: "2026-12-18", kurs: "Mathematik GK1", info: "ab 8:50, B201" },
  { datum: "2026-12-18", kurs: "Mathematik LK", info: "8:50 bis 12:35, B215" },
  { datum: "2026-12-23", kurs: "Aurabattle LK", info: "10:20 bis 14:35, B201" },
];


// ---------- Schriftliche Abiturprüfungen 2027 in NRW ----------
// Quelle: Runderlass des Schulministeriums NRW vom 30.05.2025, Anlage A (Haupttermine)
// https://bass.schule.nrw/20189.htm – Beginn jeweils 9:00 Uhr.
// Fächer nur für Weiterbildungskollegs sind nicht aufgeführt.
const ABI_TERMINE = [
  // Dienstag, 13.04.2027 – nur Leistungskurse
  { datum: "2027-04-13", kurs: "Kunst", info: "LK" },
  { datum: "2027-04-13", kurs: "Musik", info: "LK" },
  { datum: "2027-04-13", kurs: "Erziehungswissenschaft", info: "LK" },
  { datum: "2027-04-13", kurs: "Geographie", info: "LK" },
  { datum: "2027-04-13", kurs: "Geschichte", info: "LK" },
  { datum: "2027-04-13", kurs: "Philosophie", info: "LK" },
  { datum: "2027-04-13", kurs: "Psychologie", info: "LK" },
  { datum: "2027-04-13", kurs: "Recht", info: "LK" },
  { datum: "2027-04-13", kurs: "Sozialwissenschaften", info: "LK" },
  { datum: "2027-04-13", kurs: "Ev. Religionslehre", info: "LK" },
  { datum: "2027-04-13", kurs: "Kath. Religionslehre", info: "LK" },
  { datum: "2027-04-13", kurs: "Sport", info: "LK" },

  // Donnerstag, 15.04.2027
  { datum: "2027-04-15", kurs: "Spanisch", info: "LK und GK" },
  { datum: "2027-04-15", kurs: "Portugiesisch", info: "LK und GK" },
  { datum: "2027-04-15", kurs: "Griechisch", info: "LK und GK" },
  { datum: "2027-04-15", kurs: "Neugriechisch", info: "LK und GK" },

  // Freitag, 16.04.2027
  { datum: "2027-04-16", kurs: "Biologie", info: "LK und GK" },
  { datum: "2027-04-16", kurs: "Ernährungslehre", info: "LK und GK" },
  { datum: "2027-04-16", kurs: "Informatik", info: "LK und GK" },
  { datum: "2027-04-16", kurs: "Technik", info: "LK und GK" },

  // Montag, 19.04.2027 – nur Grundkurse
  { datum: "2027-04-19", kurs: "Chinesisch", info: "GK" },
  { datum: "2027-04-19", kurs: "Japanisch", info: "GK" },
  { datum: "2027-04-19", kurs: "Hebräisch", info: "GK" },
  { datum: "2027-04-19", kurs: "Kunst", info: "GK" },
  { datum: "2027-04-19", kurs: "Musik", info: "GK" },
  { datum: "2027-04-19", kurs: "Erziehungswissenschaft", info: "GK" },
  { datum: "2027-04-19", kurs: "Geographie", info: "GK" },
  { datum: "2027-04-19", kurs: "Geschichte", info: "GK" },
  { datum: "2027-04-19", kurs: "Philosophie", info: "GK" },
  { datum: "2027-04-19", kurs: "Psychologie", info: "GK" },
  { datum: "2027-04-19", kurs: "Recht", info: "GK" },
  { datum: "2027-04-19", kurs: "Sozialwissenschaften", info: "GK" },
  { datum: "2027-04-19", kurs: "Ev. Religionslehre", info: "GK" },
  { datum: "2027-04-19", kurs: "Kath. Religionslehre", info: "GK" },
  { datum: "2027-04-19", kurs: "Jüdische Religionslehre", info: "GK" },
  { datum: "2027-04-19", kurs: "Orthodoxe Religionslehre", info: "GK" },
  { datum: "2027-04-19", kurs: "Islamischer Religionsunterricht", info: "GK" },

  // Dienstag, 20.04.2027 und Mittwoch, 21.04.2027
  { datum: "2027-04-20", kurs: "Physik", info: "LK und GK" },
  { datum: "2027-04-21", kurs: "Chemie", info: "LK und GK" },

  // Montag, 26.04.2027
  { datum: "2027-04-26", kurs: "Italienisch", info: "LK und GK" },
  { datum: "2027-04-26", kurs: "Latein", info: "LK und GK" },
  { datum: "2027-04-26", kurs: "Niederländisch", info: "LK und GK" },
  { datum: "2027-04-26", kurs: "Russisch", info: "LK und GK" },
  { datum: "2027-04-26", kurs: "Türkisch", info: "LK und GK" },

  // Deutsch, Englisch, Französisch, Mathematik
  { datum: "2027-04-27", kurs: "Deutsch", info: "LK und GK" },
  { datum: "2027-04-30", kurs: "Englisch", info: "LK und GK" },
  { datum: "2027-05-03", kurs: "Französisch", info: "LK und GK" },
  { datum: "2027-05-05", kurs: "Mathematik", info: "LK und GK" },
];


// ---------- Abitur-Vorgaben 2027: Welche Themen werden geprüft? ----------
// Offizielle Fachseiten des Schulministeriums NRW (Standardsicherung).
// Auf jeder Fachseite steht das PDF „Vorgaben Abitur 2027“ (immer die aktuelle Fassung).
const VORGABEN_BASIS = "https://www.standardsicherung.schulministerium.nrw.de/zentralabitur-gost/faecher/";
const VORGABEN_SEITEN = {
  "Biologie": "biologie-gost",
  "Chemie": "chemie-gost",
  "Chinesisch": "chinesisch-gost",
  "Deutsch": "deutsch-gost",
  "Englisch": "englisch-gost",
  "Ernährungslehre": "ernaehrungslehre-gost",
  "Erziehungswissenschaft": "erziehungswissenschaft-gost",
  "Ev. Religionslehre": "evangelische-religionslehre-gost",
  "Französisch": "franzoesisch-gost",
  "Geographie": "geographie-gost",
  "Geschichte": "geschichte-gost",
  "Griechisch": "griechisch-gost",
  "Hebräisch": "hebraeisch-gost",
  "Informatik": "informatik-gost",
  "Islamischer Religionsunterricht": "islamischer-religionsunterricht-gost",
  "Italienisch": "italienisch-gost",
  "Japanisch": "japanisch-gost",
  "Jüdische Religionslehre": "juedische-religionslehre-gost",
  "Kath. Religionslehre": "katholische-religionslehre-gost",
  "Kunst": "kunst-gost",
  "Latein": "latein-gost",
  "Mathematik": "mathematik-gost",
  "Musik": "musik-gost",
  "Neugriechisch": "neugriechisch-gost",
  "Niederländisch": "niederlaendisch-gost",
  "Orthodoxe Religionslehre": "orthodoxe-religionslehre-gost",
  "Philosophie": "philosophie-gost",
  "Physik": "physik-gost",
  "Portugiesisch": "portugiesisch-gost",
  "Psychologie": "psychologie-gost",
  "Recht": "recht-gost",
  "Russisch": "russisch-gost",
  "Sozialwissenschaften": "sozialwissenschaften-gost",
  "Spanisch": "spanisch-gost",
  "Sport": "sport-gost",
  "Technik": "technik-gost",
  "Türkisch": "tuerkisch-gost",
};

// An jeden Abi-Termin den Link zu den Vorgaben seines Fachs hängen
for (const termin of ABI_TERMINE) {
  termin.link = VORGABEN_BASIS + VORGABEN_SEITEN[termin.kurs];
}
