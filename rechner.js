// =========================================================
// Abi-Rechner für NRW (vereinfachte Berechnung nach APO-GOSt § 29)
//
// Block I  = Kurse aus Q1 und Q2:  EI = P · 40 / S  (gerundet), höchstens 600
//            P = Summe der Punkte, LK zählen doppelt
//            S = Anzahl der Kurse,  LK zählen doppelt
// Block II = 4 Abiturprüfungen, jede Punktzahl mal 5, höchstens 300
// Note     = 5 2/3 − E / 180, auf eine Stelle abgeschnitten (E = EI + EII)
// =========================================================


// ---------- 1. Rechnen ----------

// kurse: [{ name: "Biologie", lk: true, punkte: [12, 13, null, 14] }, ...]
// null = dieses Halbjahr wird nicht eingebracht
function berechneBlock1(kurse) {
  let summe = 0;        // P
  let anzahl = 0;       // S
  let ergebnisse = 0;   // eingebrachte Halbjahre (LK einfach gezählt)
  let defizite = 0;     // unter 5 Punkten
  let defiziteLK = 0;

  for (const kurs of kurse) {
    const gewicht = kurs.lk ? 2 : 1;
    for (const punkte of kurs.punkte) {
      if (punkte === null) continue;
      summe += punkte * gewicht;
      anzahl += gewicht;
      ergebnisse += 1;
      if (punkte < 5) {
        defizite += 1;
        if (kurs.lk) defiziteLK += 1;
      }
    }
  }

  const ei = anzahl === 0 ? 0 : Math.round(summe * 40 / anzahl);
  return { ei: ei, ergebnisse: ergebnisse, defizite: defizite, defiziteLK: defiziteLK };
}

// pruefungen: [12, 10, null, 11]  (null = noch kein Ergebnis)
function berechneBlock2(pruefungen) {
  let summe = 0;
  let leer = 0;
  for (const punkte of pruefungen) {
    if (punkte === null) {
      leer += 1;
    } else {
      summe += punkte;
    }
  }
  return { summe: summe, eii: summe * 5, leer: leer };
}

// Gesamtpunkte -> Note mal 10 (z. B. 21 für 2,1), null = nicht bestanden.
// 5 2/3 − E/180 ist dasselbe wie (1020 − E) / 180. Mal 10 genommen: (1020 − E) / 18.
// So rechnen wir nur mit ganzen Zahlen und haben keine Rundungsfehler.
function noteAusPunkten(e) {
  if (e < 300) return null;
  const note10 = Math.floor((1020 - e) / 18);
  return Math.max(10, Math.min(40, note10));   // besser als 1,0 geht nicht
}

// 21 -> "2,1"
function noteText(note10) {
  return (note10 / 10).toFixed(1).replace(".", ",");
}

// Wie viele Gesamtpunkte braucht man mindestens für diese Note?
// (Umkehrung von noteAusPunkten, mindestens 300 zum Bestehen)
function mindestPunkte(note10) {
  return Math.max(300, 1003 - 18 * note10);
}

function zahlText(zahl) {
  return zahl.toLocaleString("de-DE", { maximumFractionDigits: 2 });
}


// ---------- 2. Eingaben lesen ----------

// Inhalt eines Punktefelds: Zahl von 0 bis 15 oder null (leer/ungültig)
function liesPunkte(feld) {
  const wert = Number(feld.value);
  const gueltig = feld.value !== "" && Number.isInteger(wert) && wert >= 0 && wert <= 15;
  feld.classList.toggle("fehler", feld.value !== "" && !gueltig);   // rot markieren
  return gueltig ? wert : null;
}

function liesKurse() {
  const kurse = [];
  for (const zeile of document.querySelectorAll("#kurse tr")) {
    const punkte = [];
    for (const feld of zeile.querySelectorAll("input.punkt")) {
      punkte.push(liesPunkte(feld));
    }
    kurse.push({
      name: zeile.querySelector("input.fach").value,
      lk: zeile.querySelector("input.lk").checked,
      punkte: punkte,
    });
  }
  return kurse;
}

function liesPruefungen() {
  const pruefungen = [];
  for (let i = 1; i <= 4; i++) {
    pruefungen.push(liesPunkte(document.getElementById("pruefung-" + i)));
  }
  return pruefungen;
}


// ---------- 3. Tabelle mit Kursen ----------

function neueZeile(kurs) {
  const zeile = document.createElement("tr");
  zeile.innerHTML =
    '<td><input class="fach" type="text" placeholder="Fach" aria-label="Fach"></td>' +
    '<td class="mitte"><input class="lk" type="checkbox" aria-label="Leistungskurs"></td>' +
    '<td><input class="punkt" type="number" min="0" max="15" inputmode="numeric" aria-label="Q1.1"></td>' +
    '<td><input class="punkt" type="number" min="0" max="15" inputmode="numeric" aria-label="Q1.2"></td>' +
    '<td><input class="punkt" type="number" min="0" max="15" inputmode="numeric" aria-label="Q2.1"></td>' +
    '<td><input class="punkt" type="number" min="0" max="15" inputmode="numeric" aria-label="Q2.2"></td>' +
    '<td><button class="entfernen" type="button" aria-label="Zeile entfernen">×</button></td>';

  if (kurs) {
    zeile.querySelector("input.fach").value = kurs.name;
    zeile.querySelector("input.lk").checked = kurs.lk;
    const felder = zeile.querySelectorAll("input.punkt");
    for (let i = 0; i < 4; i++) {
      felder[i].value = kurs.punkte[i] === null ? "" : kurs.punkte[i];
    }
  }

  zeile.querySelector("button.entfernen").addEventListener("click", function () {
    zeile.remove();
    aktualisieren();
  });

  document.getElementById("kurse").appendChild(zeile);
}


// ---------- 4. Ergebnis anzeigen ----------

function aktualisieren() {
  const kurse = liesKurse();
  const pruefungen = liesPruefungen();
  const wunsch = Number(document.getElementById("wunschnote").value);

  const b1 = berechneBlock1(kurse);
  const b2 = berechneBlock2(pruefungen);

  // Info unter der Tabelle
  const erlaubteDefizite = b1.ergebnisse >= 38 ? 8 : 7;
  let info = b1.ergebnisse + " Halbjahre eingebracht (erlaubt: 35 bis 40), " +
             b1.defizite + (b1.defizite === 1 ? " Defizit" : " Defizite") +
             " (erlaubt: höchstens " + erlaubteDefizite + ", davon höchstens 3 im LK)";
  document.getElementById("info-block1").textContent = info;

  // Hinweise sammeln
  const warnungen = [];
  if (b1.ergebnisse > 0 && (b1.ergebnisse < 35 || b1.ergebnisse > 40)) {
    warnungen.push("Du musst 35 bis 40 Halbjahre einbringen.");
  }
  if (b1.defizite > erlaubteDefizite || b1.defiziteLK > 3) {
    warnungen.push("Zu viele Defizite für die Zulassung.");
  }
  if (b1.ergebnisse > 0 && b1.ei < 200) {
    warnungen.push("Für die Zulassung brauchst du in Block I mindestens 200 Punkte.");
  }

  const ergebnis = document.getElementById("ergebnis");

  // Noch keine Kurse eingetragen
  if (b1.ergebnisse === 0) {
    ergebnis.innerHTML = '<p class="ergebnis-text">Trag oben deine Kurse ein oder lade das Beispiel.</p>';
    speichern();
    return;
  }

  let html = "";

  if (b2.leer === 0) {
    // Alle 4 Prüfungen eingetragen: Note ausrechnen
    const gesamt = b1.ei + b2.eii;
    const note10 = noteAusPunkten(gesamt);
    if (b2.eii < 100) {
      warnungen.push("In den Prüfungen brauchst du zusammen mindestens 100 Punkte (Block II).");
    }
    html += '<p class="ergebnis-titel">Deine Abiturnote</p>';
    html += '<p class="note" id="note">' + (note10 === null ? "–" : noteText(note10)) + '</p>';
    if (note10 === null) {
      html += '<p class="ergebnis-text">Mit weniger als 300 Punkten ist das Abitur nicht bestanden.</p>';
    }
    html += '<div class="bloecke">' +
      '<p><b>' + b1.ei + '</b> von 600<br>Block I: Kurse</p>' +
      '<p><b>' + b2.eii + '</b> von 300<br>Block II: Prüfungen</p>' +
      '<p><b>' + gesamt + '</b> von 900<br>Gesamt</p>' +
      '</div>';
  } else {
    // Prüfungen fehlen noch: Wie viele Punkte brauche ich für meine Wunschnote?
    const ziel = mindestPunkte(wunsch);
    const brauchtBlock2 = Math.max(100, ziel - b1.ei);
    const brauchtPunkte = Math.ceil(brauchtBlock2 / 5);   // Summe der 4 Prüfungen
    const rest = brauchtPunkte - b2.summe;                 // was in den offenen Prüfungen fehlt

    html += '<p class="ergebnis-titel">Für eine ' + noteText(wunsch) + '</p>';
    html += '<p class="ergebnis-text">Mit <b>' + b1.ei + ' von 600</b> Punkten in Block I brauchst du insgesamt ' +
            ziel + ' Punkte.</p>';

    if (rest <= 0) {
      html += '<p class="ziel gut">Das hast du mit deinen bisherigen Prüfungen schon geschafft.</p>';
    } else if (rest > 15 * b2.leer) {
      html += '<p class="ziel schlecht">Diese Note ist leider nicht erreichbar, selbst mit 15 Punkten überall.</p>';
    } else if (b2.leer === 1) {
      html += '<p class="ziel">In der offenen Prüfung brauchst du mindestens <b>' + rest + ' Punkte</b>.</p>';
    } else {
      html += '<p class="ziel">In den ' + b2.leer + ' offenen Prüfungen brauchst du zusammen mindestens <b>' +
              rest + ' Punkte</b>, also im Schnitt <b>' + zahlText(rest / b2.leer) + ' Punkte</b> pro Prüfung.</p>';
    }
  }

  if (warnungen.length > 0) {
    html += '<ul class="warnungen">';
    for (const w of warnungen) {
      html += "<li>" + w + "</li>";
    }
    html += "</ul>";
  }

  ergebnis.innerHTML = html;
  speichern();
}


// ---------- 5. Speichern im Browser ----------

function speichern() {
  const daten = {
    kurse: liesKurse(),
    pruefungen: [1, 2, 3, 4].map(i => document.getElementById("pruefung-" + i).value),
    wunschnote: document.getElementById("wunschnote").value,
  };
  try {
    localStorage.setItem("abi-rechner", JSON.stringify(daten));
  } catch (fehler) {
    // nicht schlimm, dann wird eben nichts gespeichert
  }
}

function laden() {
  try {
    return JSON.parse(localStorage.getItem("abi-rechner"));
  } catch (fehler) {
    return null;
  }
}


// ---------- 6. Beispiel und Start ----------

const BEISPIEL = {
  kurse: [
    { name: "Biologie", lk: true, punkte: [12, 13, 13, 14] },
    { name: "Mathematik", lk: true, punkte: [11, 10, 12, 12] },
    { name: "Deutsch", lk: false, punkte: [10, 9, 11, 10] },
    { name: "Englisch", lk: false, punkte: [9, 10, 10, 11] },
    { name: "Chemie", lk: false, punkte: [11, 12, 11, 12] },
    { name: "Geschichte", lk: false, punkte: [4, 9, 10, 9] },
    { name: "Sozialwissenschaften", lk: false, punkte: [10, 10, 11, 11] },
    { name: "Technik", lk: false, punkte: [12, 12, 13, 13] },
    { name: "Philosophie", lk: false, punkte: [10, 11, 10, 11] },
    { name: "Kunst", lk: false, punkte: [9, 10, null, null] },
  ],
  pruefungen: ["12", "10", "9", "11"],
  wunschnote: "20",
};

function fuelleSeite(daten) {
  document.getElementById("kurse").innerHTML = "";
  for (const kurs of daten.kurse) {
    neueZeile(kurs);
  }
  for (let i = 1; i <= 4; i++) {
    document.getElementById("pruefung-" + i).value = daten.pruefungen[i - 1];
  }
  document.getElementById("wunschnote").value = daten.wunschnote;
  aktualisieren();
}

function leereDaten() {
  const kurse = [];
  for (let i = 0; i < 8; i++) {
    kurse.push({ name: "", lk: false, punkte: [null, null, null, null] });
  }
  return { kurse: kurse, pruefungen: ["", "", "", ""], wunschnote: "20" };
}

function starteRechner() {
  // Auswahlliste der Wunschnoten 1,0 bis 4,0
  const auswahl = document.getElementById("wunschnote");
  for (let n = 10; n <= 40; n++) {
    const option = document.createElement("option");
    option.value = n;
    option.textContent = noteText(n);
    auswahl.appendChild(option);
  }

  // Bei jeder Eingabe neu rechnen
  document.querySelector(".rechner").addEventListener("input", aktualisieren);

  document.getElementById("neue-zeile").addEventListener("click", function () {
    neueZeile(null);
    aktualisieren();
  });
  document.getElementById("beispiel").addEventListener("click", function () {
    fuelleSeite(BEISPIEL);
  });
  // "Alles löschen" fragt nach: erst der zweite Klick (innerhalb von 3 Sekunden) löscht
  const loeschKnopf = document.getElementById("loeschen");
  let nachgefragt = false;
  loeschKnopf.addEventListener("click", function () {
    if (!nachgefragt) {
      nachgefragt = true;
      loeschKnopf.textContent = "Wirklich löschen?";
      setTimeout(function () {
        nachgefragt = false;
        loeschKnopf.textContent = "Alles löschen";
      }, 3000);
      return;
    }
    nachgefragt = false;
    loeschKnopf.textContent = "Alles löschen";
    fuelleSeite(leereDaten());
  });

  fuelleSeite(laden() || leereDaten());
}

starteRechner();
