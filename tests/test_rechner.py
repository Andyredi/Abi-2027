"""Tests für den Abi-Rechner. Start: python3 tests/test_rechner.py"""
import math
import pathlib
from playwright.sync_api import sync_playwright

SEITE = (pathlib.Path(__file__).parent.parent / "rechner.html").resolve().as_uri()
fehler = 0


def pruefe(name, ok, info=""):
    global fehler
    print(("PASS" if ok else "FAIL"), name, info)
    fehler += 0 if ok else 1


def tabelle_note(e):
    """Unabhängige Kontrolle: KMK-Formel N = 17/3 - E/180, abgeschnitten auf eine Stelle."""
    if e < 300:
        return None
    n10 = math.floor((17 / 3 - e / 180) * 10 + 1e-9)
    return max(10, min(40, n10))


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    context = browser.new_context(viewport={"width": 1280, "height": 900})
    page = context.new_page()
    page.goto(SEITE)
    js = page.evaluate

    # ---------- Notentabelle (Stützpunkte aus der amtlichen Tabelle) ----------
    for e, n in [(900, 10), (823, 10), (822, 11), (805, 11), (804, 12), (660, 20), (643, 20),
                 (642, 21), (481, 29), (480, 30), (301, 39), (300, 40), (299, None)]:
        pruefe(f"noteAusPunkten({e})", js(f"noteAusPunkten({e})") == n, str(js(f"noteAusPunkten({e})")))
    alle_gleich = all(js(f"noteAusPunkten({e})") == tabelle_note(e) for e in range(250, 901))
    pruefe("noteAusPunkten 250..900 = Formel", alle_gleich)
    pruefe("noteText(21)", js("noteText(21)") == "2,1")

    # ---------- Mindestpunkte für eine Wunschnote ----------
    for n, e in [(10, 823), (20, 643), (21, 625), (39, 301), (40, 300)]:
        pruefe(f"mindestPunkte({n})", js(f"mindestPunkte({n})") == e, str(js(f"mindestPunkte({n})")))
    passt = all(js(f"noteAusPunkten(mindestPunkte({n}))") <= n and
                (js(f"mindestPunkte({n})") == 300 or js(f"noteAusPunkten(mindestPunkte({n}) - 1)") > n)
                for n in range(10, 41))
    pruefe("mindestPunkte ist jeweils die Grenze", passt)

    # ---------- Block I ----------
    b1 = js("""berechneBlock1([
        { name: "Bio", lk: true,  punkte: [12, 13, 14, 13] },
        { name: "Mathe", lk: true, punkte: [10, 11, 12, 11] },
        { name: "Deutsch", lk: false, punkte: [9, 10, 10, 11] },
        { name: "Kunst", lk: false, punkte: [4, null, null, null] }
    ])""")
    # P = 2*(52+44) + 40 + 4 = 236, S = 16 + 4 + 1 = 21, EI = round(236*40/21) = 450
    pruefe("Block I Punkte", b1["ei"] == 450, str(b1))
    pruefe("Block I Ergebnisse", b1["ergebnisse"] == 13, str(b1["ergebnisse"]))
    pruefe("Block I Defizite", b1["defizite"] == 1 and b1["defiziteLK"] == 0)
    pruefe("Block I leer", js("berechneBlock1([]).ei") == 0)

    # ---------- Block II ----------
    b2 = js("berechneBlock2([12, 10, 9, null])")
    pruefe("Block II Summe und Leere", b2["summe"] == 31 and b2["leer"] == 1 and b2["eii"] == 155, str(b2))

    # ---------- Oberfläche: Beispiel laden -> Ergebnis ----------
    page.click("#beispiel")
    text = page.inner_text("#ergebnis")
    pruefe("Beispiel: Note 2,0", page.inner_text("#note") == "2,0", page.inner_text("#note"))
    pruefe("Beispiel: Block I 439, Gesamt 649", "439" in text and "649" in text, text.replace("\n", " | "))
    pruefe("Beispiel: 1 Defizit angezeigt", "1 Defizit" in page.inner_text("#info-block1"), page.inner_text("#info-block1"))

    # ---------- Wunschnote, wenn Prüfungen fehlen ----------
    page.fill("#pruefung-4", "")
    page.select_option("#wunschnote", "20")
    text = page.inner_text("#ergebnis")
    pruefe("Ziel 2,0 mit 3 Prüfungen: 10 Punkte im 4. Fach", "10 Punkte" in text, text.replace("\n", " | "))

    for i in range(1, 5):
        page.fill(f"#pruefung-{i}", "")
    page.select_option("#wunschnote", "15")
    text = page.inner_text("#ergebnis")
    pruefe("Ziel 1,5: 59 Punkte, Schnitt 14,75", "59" in text and "14,75" in text, text.replace("\n", " | "))

    page.select_option("#wunschnote", "14")
    pruefe("Ziel 1,4: nicht erreichbar", "nicht erreichbar" in page.inner_text("#ergebnis"))

    # ---------- Ungültige Eingaben werden markiert und nicht gezählt ----------
    feld = page.locator("#kurse tr").first.locator("input.punkt").first
    feld.fill("17")
    pruefe("Ungültiger Wert markiert", "fehler" in (feld.get_attribute("class") or ""))
    feld.fill("12")

    # ---------- Eingaben bleiben nach Neuladen ----------
    page.reload()
    pruefe("Gespeichert: Wunschnote", page.input_value("#wunschnote") == "14")
    pruefe("Gespeichert: Kurse", page.locator("#kurse tr").count() == 10, str(page.locator("#kurse tr").count()))

    # ---------- Zeile hinzufügen / entfernen / alles löschen ----------
    page.click("#neue-zeile")
    pruefe("Zeile hinzugefügt", page.locator("#kurse tr").count() == 11)
    page.locator("#kurse tr").last.locator("button.entfernen").click()
    pruefe("Zeile entfernt", page.locator("#kurse tr").count() == 10)
    page.click("#loeschen")
    pruefe("Erster Klick fragt nach", page.inner_text("#loeschen") == "Wirklich löschen?" and page.locator("#kurse tr").count() == 10)
    page.click("#loeschen")
    pruefe("Alles gelöscht", "Trag" in page.inner_text("#ergebnis"), page.inner_text("#ergebnis"))
    context.close()

    # ---------- Handy: Seite scrollt nicht seitlich ----------
    context = browser.new_context(viewport={"width": 360, "height": 800})
    page = context.new_page()
    page.goto(SEITE)
    page.click("#beispiel")
    breite = page.evaluate("document.documentElement.scrollWidth")
    pruefe("Handy 360px", breite <= 360, f"scrollWidth = {breite}")
    context.close()

    browser.close()

raise SystemExit(1 if fehler else 0)
