"""Tests für die Startseite. Start: python3 tests/test_startseite.py"""
import pathlib
from playwright.sync_api import sync_playwright

SEITE = (pathlib.Path(__file__).parent.parent / "index.html").resolve().as_uri()
IDS = ["tage", "stunden", "minuten", "sekunden"]

# (Zeitpunkt, erwartete Zahlen, erwartete Einheit für Tage)
FAELLE = [
    ("2026-12-06T16:47:23+01:00", ["127", "15", "12", "37"], "Tage"),
    ("2027-03-29T08:00:00+02:00", ["15", "01", "00", "00"], "Tage"),   # nach Zeitumstellung (28.03.)
    ("2027-04-12T09:00:00+02:00", ["01", "00", "00", "00"], "Tag"),
    ("2027-04-13T08:59:59+02:00", ["00", "00", "00", "01"], "Tage"),
    ("2027-04-13T09:00:01+02:00", ["00", "00", "00", "00"], "Tage"),
]


def neue_seite(browser, zeitpunkt=None, breite=1280, js=True):
    context = browser.new_context(timezone_id="Europe/Berlin", viewport={"width": breite, "height": 800},
                                  java_script_enabled=js)
    page = context.new_page()
    if zeitpunkt:
        page.clock.set_fixed_time(zeitpunkt)
    page.goto(SEITE)
    return context, page


def pruefe(name, ok, info=""):
    print(("PASS" if ok else "FAIL"), name, info)
    return 0 if ok else 1


def main():
    fehler = 0
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path="/usr/bin/google-chrome")

        for zeitpunkt, zahlen, einheit in FAELLE:
            context, page = neue_seite(browser, zeitpunkt)
            gelesen = [page.inner_text("#" + i) for i in IDS]
            tag_text = page.inner_text("#tage-text")
            fehler += pruefe(zeitpunkt, gelesen == zahlen and tag_text == einheit, f"{gelesen} {tag_text}")
            context.close()

        # Nach Prüfungsbeginn ändert sich der Text unter dem Countdown
        context, page = neue_seite(browser, "2027-04-13T09:00:01+02:00")
        fehler += pruefe("Text nach Beginn", "Viel Erfolg" in page.inner_text("#uhr-text"))
        context.close()

        # Handy: kein seitliches Scrollen
        context, page = neue_seite(browser, FAELLE[0][0], breite=360)
        breite = page.evaluate("document.documentElement.scrollWidth")
        fehler += pruefe("Handy 360px", breite <= 360, f"scrollWidth = {breite}")
        context.close()

        # Ohne JavaScript: Datum steht trotzdem da
        context, page = neue_seite(browser, js=False)
        fehler += pruefe("ohne JavaScript", "13. April 2027" in page.inner_text("#uhr-text"))
        context.close()

        # "Deine nächste Klausur"
        def naechste(zeitpunkt, kurse):
            context, page = neue_seite(browser, zeitpunkt)
            if kurse is not None:
                page.evaluate("k => localStorage.setItem('klausur-kurse', JSON.stringify(k))", kurse)
                page.reload()
            text = page.inner_text("#naechste-inhalt")
            context.close()
            return text

        text = naechste(FAELLE[0][0], [])
        fehler += pruefe("Nächste Klausur: ohne Auswahl Hinweis", "Wähle deine Kurse" in text, text)
        text = naechste(FAELLE[0][0], ["Mathematik LK"])
        fehler += pruefe("Nächste Klausur: Mathe LK in 12 Tagen",
                         "Mathematik LK" in text and "in 12 Tagen" in text and "18" in text, text.replace("\n", " | "))
        text = naechste("2026-12-10T07:30:00+01:00", ["Deutsch GK1", "Deutsch LK", "Mathematik LK"])
        fehler += pruefe("Nächste Klausur: zwei am selben Tag, heute",
                         "Deutsch GK1" in text and "Deutsch LK" in text and "heute" in text and "Mathematik" not in text,
                         text.replace("\n", " | "))
        text = naechste("2026-12-10T07:30:00+01:00", ["Biologie LK"])
        fehler += pruefe("Nächste Klausur: keine mehr", "keine Klausuren" in text, text)

        # Alle Bilder werden gefunden
        context, page = neue_seite(browser, FAELLE[0][0])
        kaputt = page.evaluate("[...document.images].filter(b => !b.complete || b.naturalWidth === 0).map(b => b.src)")
        fehler += pruefe("Bilder geladen", kaputt == [], str(kaputt))
        context.close()

        browser.close()
    raise SystemExit(1 if fehler else 0)


if __name__ == "__main__":
    main()
