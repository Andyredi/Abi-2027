// =========================================================
// Terminliste mit Filter – benutzt von klausuren.html und abi-termine.html
// Aufruf: zeigeTermine(LISTE_AUS_DATA_JS, "name-zum-speichern", "Klausur")
// =========================================================

const WOCHENTAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const MONATE = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
const MS_PRO_TAG = 24 * 60 * 60 * 1000;


// "2027-04-16" -> Datum um 0:00 Uhr (Monate zählen in JavaScript ab 0)
function alsDatum(text) {
  const teile = text.split("-");
  return new Date(Number(teile[0]), Number(teile[1]) - 1, Number(teile[2]));
}

// Wie viele Tage bis zu diesem Datum? (0 = heute, negativ = vorbei)
function tageBis(datum) {
  const heute = new Date();
  heute.setHours(0, 0, 0, 0);
  return Math.round((datum - heute) / MS_PRO_TAG);   // round gleicht die Zeitumstellung aus
}

function abstandText(tage) {
  if (tage === 0) return "heute";
  if (tage === 1) return "morgen";
  return "in " + tage + " Tagen";
}


// Auswahl im Browser speichern. Das klappt nicht in jedem Browser,
// deshalb try/catch: Dann funktioniert die Seite trotzdem, nur ohne Speichern.
function ladeAuswahl(name) {
  try {
    return JSON.parse(localStorage.getItem(name)) || [];
  } catch (fehler) {
    return [];
  }
}

function speichereAuswahl(name, auswahl) {
  try {
    localStorage.setItem(name, JSON.stringify(auswahl));
  } catch (fehler) {
    // nicht schlimm, dann wird eben nichts gespeichert
  }
}


// Ein Kasten für einen Tag: links das Datum, in der Mitte die Kurse, rechts "in N Tagen"
function neueGruppe(datumText) {
  const datum = alsDatum(datumText);
  const tage = tageBis(datum);

  const gruppe = document.createElement("div");
  gruppe.className = "tag-gruppe";
  if (tage <= 7) {
    gruppe.classList.add("bald");   // Termine in der nächsten Woche hervorheben
  }

  gruppe.innerHTML =
    '<div class="datum">' +
      '<span class="wochentag">' + WOCHENTAGE[datum.getDay()] + '</span>' +
      '<span class="tag">' + datum.getDate() + '</span>' +
      '<span class="monat">' + MONATE[datum.getMonth()] + '</span>' +
    '</div>' +
    '<div class="eintraege"></div>' +
    '<span class="bis">' + abstandText(tage) + '</span>';
  return gruppe;
}

// Eine Zeile für einen Kurs, z. B. "Biologie  LK und GK"
function neuerEintrag(termin) {
  const zeile = document.createElement("p");
  zeile.className = "eintrag";

  const name = document.createElement("span");
  name.className = "kurs-name";
  name.textContent = termin.kurs;
  zeile.appendChild(name);

  if (termin.info) {
    const info = document.createElement("span");
    info.className = "info";
    info.textContent = termin.info;
    zeile.appendChild(info);
  }

  // Abi-Termine: Link zu den offiziellen Vorgaben (Themen) des Fachs
  if (termin.link) {
    const link = document.createElement("a");
    link.className = "vorgaben-link";
    link.href = termin.link;
    link.target = "_blank";        // in neuem Tab öffnen
    link.rel = "noopener";
    link.textContent = "Vorgaben 2027";
    zeile.appendChild(link);
  }
  return zeile;
}


// ---------- Kalender-Datei (.ics) ----------
// Das .ics-Format versteht jeder Kalender (iPhone, Android, Outlook).
// Die Datei wird hier im Browser gebaut und heruntergeladen, nichts geht an einen Server.

// Datum als Text im Kalenderformat: 2027-04-16 -> "20270416"
function icsDatum(datum) {
  return datum.getFullYear() +
    String(datum.getMonth() + 1).padStart(2, "0") +
    String(datum.getDate()).padStart(2, "0");
}

// Sonderzeichen im Text müssen im .ics-Format mit \ markiert werden
function icsText(text) {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

function erstelleIcs(termine, art) {
  // Zeitstempel der Erstellung, z. B. 20261206T210000Z
  const jetzt = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";

  const zeilen = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Abi 2027//Projektkurs Q2//DE",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  for (const termin of termine) {
    const tag = alsDatum(termin.datum);
    const naechsterTag = new Date(tag.getFullYear(), tag.getMonth(), tag.getDate() + 1);
    const titel = art + " " + termin.kurs;

    zeilen.push(
      "BEGIN:VEVENT",
      "UID:" + icsDatum(tag) + "-" + termin.kurs.replace(/[^A-Za-z0-9]/g, "") + "@abi-2027",
      "DTSTAMP:" + jetzt,
      "DTSTART;VALUE=DATE:" + icsDatum(tag),           // ganztägig
      "DTEND;VALUE=DATE:" + icsDatum(naechsterTag),
      "SUMMARY:" + icsText(titel)
    );
    if (termin.info) {
      zeilen.push("DESCRIPTION:" + icsText(termin.info));
    }
    // Erinnerung: 6 Stunden vor Tagesbeginn = am Vortag um 18:00 Uhr
    zeilen.push(
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "DESCRIPTION:" + icsText("Morgen: " + titel),
      "TRIGGER:-PT6H",
      "END:VALARM",
      "END:VEVENT"
    );
  }

  zeilen.push("END:VCALENDAR");
  return zeilen.join("\r\n") + "\r\n";   // das Format verlangt \r\n als Zeilenende
}

// Datei herunterladen lassen
function ladeHerunter(text, dateiname) {
  const datei = new Blob([text], { type: "text/calendar;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(datei);
  link.download = dateiname;
  document.body.appendChild(link);
  link.click();
  link.remove();
}


// Startseite: die nächste Klausur aus den Kursen, die auf der Klausuren-Seite gewählt wurden
function zeigeNaechsteKlausur(termine, speicherName) {
  const kasten = document.getElementById("naechste-inhalt");
  const auswahl = ladeAuswahl(speicherName);

  if (auswahl.length === 0) {
    kasten.innerHTML =
      '<p class="naechste-text">Wähle deine Kurse, dann siehst du hier deine nächste Klausur.</p>' +
      '<a class="knopf" href="klausuren.html">Kurse wählen</a>';
    return;
  }

  // nur gewählte Kurse, nur heute oder später, nach Datum sortiert
  const kommende = termine
    .filter(t => auswahl.includes(t.kurs) && tageBis(alsDatum(t.datum)) >= 0)
    .sort((a, b) => a.datum.localeCompare(b.datum));

  if (kommende.length === 0) {
    kasten.innerHTML = '<p class="naechste-text">Für deine Kurse sind gerade keine Klausuren eingetragen.</p>';
    return;
  }

  // Alle Klausuren am ersten Datum zeigen (es können zwei am selben Tag sein)
  const erstesDatum = kommende[0].datum;
  const gruppe = neueGruppe(erstesDatum);
  for (const termin of kommende) {
    if (termin.datum === erstesDatum) {
      gruppe.querySelector(".eintraege").appendChild(neuerEintrag(termin));
    }
  }
  kasten.innerHTML = "";
  kasten.appendChild(gruppe);
}


function zeigeTermine(termine, speicherName, art) {
  const filter = document.getElementById("filter");
  const liste = document.getElementById("liste");
  let auswahl = ladeAuswahl(speicherName);

  // 1. Für jeden Kurs einen Knopf (jeder Kurs nur einmal, alphabetisch)
  const kurse = [];
  for (const termin of termine) {
    if (!kurse.includes(termin.kurs)) {
      kurse.push(termin.kurs);
    }
  }
  kurse.sort((a, b) => a.localeCompare(b, "de"));

  for (const kurs of kurse) {
    const knopf = document.createElement("button");
    knopf.className = "chip";
    knopf.type = "button";
    knopf.textContent = kurs;
    knopf.dataset.kurs = kurs;

    knopf.addEventListener("click", function () {
      if (auswahl.includes(kurs)) {
        auswahl = auswahl.filter(k => k !== kurs);   // abwählen
      } else {
        auswahl.push(kurs);                          // auswählen
      }
      speichereAuswahl(speicherName, auswahl);
      hinweis.textContent = "";
      zeichnen();
    });

    filter.appendChild(knopf);
  }

  // 2. "Alle anzeigen" löscht die Auswahl
  document.getElementById("alle").addEventListener("click", function () {
    auswahl = [];
    speichereAuswahl(speicherName, auswahl);
    zeichnen();
  });

  // 3. "In Kalender eintragen": die kommenden Termine der gewählten Kurse als .ics-Datei
  const hinweis = document.getElementById("kalender-hinweis");
  document.getElementById("kalender").addEventListener("click", function () {
    if (auswahl.length === 0) {
      hinweis.textContent = "Wähle zuerst deine Kurse aus.";
      return;
    }
    const kommende = termine
      .filter(t => auswahl.includes(t.kurs) && tageBis(alsDatum(t.datum)) >= 0)
      .sort((a, b) => a.datum.localeCompare(b.datum));
    if (kommende.length === 0) {
      hinweis.textContent = "Für deine Auswahl gibt es keine kommenden Termine.";
      return;
    }
    ladeHerunter(erstelleIcs(kommende, art), art + "en.ics");
    hinweis.textContent = kommende.length + (kommende.length === 1 ? " Termin" : " Termine") +
      " mit Erinnerung am Vortag um 18 Uhr.";
  });

  // 4. Liste neu zeichnen (nach jedem Klick)
  function zeichnen() {
    // gewählte Knöpfe markieren
    for (const knopf of filter.querySelectorAll(".chip")) {
      knopf.setAttribute("aria-pressed", auswahl.includes(knopf.dataset.kurs));
    }

    // nur kommende Termine; wenn Kurse gewählt sind, nur diese; nach Datum sortiert
    const passend = termine
      .filter(t => tageBis(alsDatum(t.datum)) >= 0)
      .filter(t => auswahl.length === 0 || auswahl.includes(t.kurs))
      .sort((a, b) => a.datum.localeCompare(b.datum) || a.kurs.localeCompare(b.kurs, "de"));

    liste.innerHTML = "";

    if (passend.length === 0) {
      liste.innerHTML = '<p class="leer">Für deine Auswahl gibt es keine kommenden Termine.</p>';
      return;
    }

    // Termine am selben Tag kommen in denselben Kasten
    let gruppe = null;
    let letztesDatum = "";
    for (const termin of passend) {
      if (termin.datum !== letztesDatum) {
        gruppe = neueGruppe(termin.datum);
        liste.appendChild(gruppe);
        letztesDatum = termin.datum;
      }
      gruppe.querySelector(".eintraege").appendChild(neuerEintrag(termin));
    }
  }

  zeichnen();
}
