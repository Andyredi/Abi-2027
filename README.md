# Abi 2027 – Klausuren, Termine und Abi-Rechner

Eine Website für unseren Abi-Jahrgang 2027 (Q2, NRW), entstanden im Projektkurs.
Sie beantwortet die drei Fragen, die im Abi-Jahr ständig auftauchen:

1. Wann ist meine nächste Klausur?
2. Wann schreibe ich meine Abiturprüfungen?
3. Welche Abiturnote bekomme ich, und wie viele Punkte brauche ich noch?

Die Seite läuft komplett im Browser. Es gibt keinen Server, keine Anmeldung und keine Datenbank.


## Funktionen

| Seite | Was sie kann |
|---|---|
| **Start** (`index.html`) | Live-Countdown bis zur ersten schriftlichen Abiturprüfung (13.04.2027, 9 Uhr). Darunter „Deine nächste Klausur“ für die eigenen Kurse. |
| **Klausuren** (`klausuren.html`) | Alle eingetragenen Klausuren. Man wählt seine Kurse und sieht nur noch die eigenen Termine mit „heute“, „morgen“ oder „in N Tagen“. Termine in den nächsten 7 Tagen sind lila markiert. Mit „In Kalender eintragen“ kommen die eigenen Klausuren in den Kalender des Handys, mit Erinnerung am Vortag um 18 Uhr. |
| **Abi-Termine** (`abi-termine.html`) | Alle schriftlichen Abiturprüfungen 2027 in NRW, mit demselben Filter nach Fächern und demselben Kalender-Knopf. Bei jedem Fach führt „Vorgaben 2027“ zur offiziellen Fachseite mit den Themen, die im Abitur geprüft werden. |
| **Abi-Rechner** (`rechner.html`) | Berechnet aus den Kurspunkten und den Prüfungen die Abiturnote. Fehlen Prüfungsergebnisse noch, zeigt er, wie viele Punkte man für seine Wunschnote braucht. |

Die Auswahl der Kurse und alle Eingaben im Rechner werden im Browser gespeichert
(`localStorage`). Sie bleiben auf dem eigenen Gerät und werden nirgendwohin geschickt.


## Aufbau

```
abi-site/
├── index.html          Startseite
├── klausuren.html      Seite „Klausuren“
├── abi-termine.html    Seite „Abi-Termine“
├── rechner.html        Seite „Abi-Rechner“
├── style.css           Gestaltung aller Seiten (Farben stehen oben an einer Stelle)
├── start.js            Countdown auf der Startseite
├── data.js             Daten: Klausuren, Abiturtermine, Links zu den Abitur-Vorgaben
├── termine.js          Terminliste mit Filter, Kalender-Datei, „Deine nächste Klausur“
├── rechner.js          Abi-Rechner
├── img/                Illustrationen
├── fonts/              Schriften Barlow und Barlow Condensed (liegen lokal, damit die Seite offline läuft)
├── tests/              automatische Tests
└── docs/               Planung (Englisch)
```

Jede Seite ist eine eigene HTML-Datei. Das Menü oben besteht aus normalen Links.
Für die beiden Terminlisten gibt es nur ein Skript (`termine.js`): Es bekommt eine Liste
aus `data.js` und baut daraus die Filterknöpfe und die Termine.


## So funktioniert es

**Countdown (`start.js`).** Jede Sekunde wird die Zeit bis zum 13.04.2027, 9:00 Uhr, berechnet
und in Tage, Stunden, Minuten und Sekunden zerlegt.

**Terminlisten (`termine.js`).**
1. Aus allen Terminen werden die Kursnamen gesammelt, jeder nur einmal, und als Knöpfe angezeigt.
2. Bei jedem Klick wird die Liste neu gezeichnet: nur Termine ab heute, nur die gewählten Kurse,
   sortiert nach Datum. Termine am selben Tag kommen in einen Kasten.
3. Die Auswahl wird gespeichert. Die Startseite liest dieselbe Auswahl und zeigt daraus die nächste Klausur.
4. „In Kalender eintragen“ baut im Browser eine Datei im Kalenderformat `.ics` (RFC 5545) mit den
   kommenden Terminen der gewählten Kurse. Jeder Termin ist ganztägig und hat eine Erinnerung
   (`TRIGGER:-PT6H` = 6 Stunden vor Tagesbeginn, also am Vortag um 18 Uhr). Die Erinnerung kommt
   später vom Kalender des Handys, nicht von der Website. Die Datei wird nur heruntergeladen,
   es werden keine Daten an einen Server oder an Google geschickt.

**Abi-Rechner (`rechner.js`).** Vereinfachte Berechnung nach APO-GOSt NRW, § 29:

- **Block I (Kurse aus Q1 und Q2), höchstens 600 Punkte**
  E<sub>I</sub> = P · 40 / S, gerundet.
  P ist die Summe der Punkte, S die Anzahl der Halbjahresergebnisse. Leistungskurse zählen bei P und S doppelt.
  Eingebracht werden 35 bis 40 Halbjahre. Erlaubt sind höchstens 7 Defizite (unter 5 Punkten),
  bei 38 bis 40 Halbjahren höchstens 8, davon höchstens 3 im LK. Mindestens 200 Punkte.
- **Block II (4 Abiturprüfungen), höchstens 300 Punkte**
  E<sub>II</sub> = Summe der vier Prüfungspunktzahlen · 5. Mindestens 100 Punkte.
- **Abiturnote**
  N = 5 2/3 − E / 180 mit E = E<sub>I</sub> + E<sub>II</sub>, auf eine Nachkommastelle abgeschnitten.
  Ab 823 Punkten gibt es eine 1,0, mit 300 Punkten eine 4,0, darunter ist das Abitur nicht bestanden.
  Damit keine Rundungsfehler entstehen, rechnet das Programm nur mit ganzen Zahlen:
  Note · 10 = (1020 − E) / 18, abgerundet.
- **Wunschnote**
  Umgekehrt: Für die Note N braucht man mindestens 1003 − 18 · (N · 10) Punkte, aber mindestens 300.
  Davon wird Block I abgezogen; der Rest muss aus den offenen Prüfungen kommen.

Nicht berücksichtigt: besondere Lernleistung, die Gewichtung von schriftlicher und mündlicher
Prüfung innerhalb eines Fachs und einige Zulassungsregeln (z. B. Pflichtbelegungen).


## Klausuren eintragen

Die Klausuren stehen in `data.js`. Eine neue Klausur ist eine neue Zeile:

```js
{ datum: "2027-01-19", kurs: "Mathematik LK", info: "8:50 bis 12:35, B215" },
```

- `datum` im Format Jahr-Monat-Tag,
- `kurs` genau so geschrieben wie im Stundenplan, danach wird gefiltert,
- `info` ist freiwillig (Uhrzeit, Raum).

Vergangene Termine verschwinden automatisch.


## Starten

- **Auf dem eigenen Rechner:** Ordner entpacken und `index.html` im Browser öffnen. Internet ist nicht nötig.
- **Online:** Den Ordner auf GitHub hochladen und GitHub Pages einschalten. Dann hat die Seite eine
  feste Adresse, die man im Jahrgang teilen kann.

**Tests** (für Entwickler, braucht Python und Playwright):

```
python3 tests/test_startseite.py
python3 tests/test_termine.py
python3 tests/test_rechner.py
```

Die Tests prüfen unter anderem den Countdown an Grenztagen und bei der Zeitumstellung, den Filter,
das Speichern, die Handy-Ansicht und die Notentabelle für alle Punktzahlen von 250 bis 900.


## Quellen

- Prüfungstermine: Runderlass des Schulministeriums NRW vom 30. Mai 2025, Anlage A –
  [bass.schule.nrw/20189.htm](https://bass.schule.nrw/20189.htm)
- Berechnung der Gesamtqualifikation: APO-GOSt NRW, § 29 –
  [recht.nrw.de](https://recht.nrw.de/lrgv/rechtsverordnung/01082025-verordnung-ueber-den-bildungsgang-und-die-abiturpruefung-der/)
- Notentabelle: [bass.schule.nrw/anlagen/20319-14.pdf](https://bass.schule.nrw/anlagen/20319-14.pdf)
- Abitur-Vorgaben 2027 je Fach: Fachseiten der Standardsicherung NRW –
  [standardsicherung.schulministerium.nrw.de](https://www.standardsicherung.schulministerium.nrw.de/zentralabitur-gost/faecher/)
- Klausurtermine: Stundenplan der Q2 in WebUntis
- Illustrationen: [unDraw](https://undraw.co) (frei nutzbar)
- Schriften: Barlow und Barlow Condensed, SIL Open Font License (`fonts/OFL-LICENSE.txt`)

Alle Angaben ohne Gewähr. Verbindlich sind die Termine und Angaben der Schule.

---

Projektkurs Q2, Schuljahr 2026/27
