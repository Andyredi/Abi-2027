// Countdown bis zur ersten schriftlichen Abiturprüfung in NRW:
// Dienstag, 13. April 2027, 9:00 Uhr

// Monate zählen in JavaScript ab 0, also ist 3 = April
const pruefungsBeginn = new Date(2027, 3, 13, 9, 0, 0);

// Schreibt eine Zahl zweistellig (z. B. 7 -> "07") in ein Feld
function zeigeZahl(id, zahl) {
  document.getElementById(id).textContent = String(zahl).padStart(2, "0");
}

function aktualisieren() {
  // Restzeit in Millisekunden, nie kleiner als 0
  let rest = Math.max(0, pruefungsBeginn - new Date());

  const tage = Math.floor(rest / (24 * 60 * 60 * 1000));
  rest = rest % (24 * 60 * 60 * 1000);

  const stunden = Math.floor(rest / (60 * 60 * 1000));
  rest = rest % (60 * 60 * 1000);

  const minuten = Math.floor(rest / (60 * 1000));
  rest = rest % (60 * 1000);

  const sekunden = Math.floor(rest / 1000);

  zeigeZahl("tage", tage);
  zeigeZahl("stunden", stunden);
  zeigeZahl("minuten", minuten);
  zeigeZahl("sekunden", sekunden);

  // "1 Tag", aber "2 Tage"
  document.getElementById("tage-text").textContent = tage === 1 ? "Tag" : "Tage";

  // Wenn die Zeit abgelaufen ist
  if (pruefungsBeginn - new Date() <= 0) {
    document.getElementById("uhr-text").textContent =
      "Die schriftlichen Prüfungen haben begonnen. Viel Erfolg!";
  }
}

aktualisieren();                   // sofort einmal anzeigen
setInterval(aktualisieren, 1000);  // dann jede Sekunde neu
