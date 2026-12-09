"""Tests für Abi-Termine und Klausuren. Start: python3 tests/test_termine.py"""
import pathlib
from playwright.sync_api import sync_playwright

ORDNER = pathlib.Path(__file__).parent.parent
ABI = (ORDNER / "abi-termine.html").resolve().as_uri()
KLAUSUREN = (ORDNER / "klausuren.html").resolve().as_uri()
HEUTE = "2026-12-06T16:47:23+01:00"

fehler = 0


def pruefe(name, ok, info=""):
    global fehler
    print(("PASS" if ok else "FAIL"), name, info)
    fehler += 0 if ok else 1


def oeffne(browser, url, zeitpunkt=HEUTE, breite=1280, context=None):
    if context is None:
        context = browser.new_context(timezone_id="Europe/Berlin", viewport={"width": breite, "height": 900}, accept_downloads=True)
    page = context.new_page()
    page.clock.set_fixed_time(zeitpunkt)
    page.goto(url)
    return context, page


def gruppen(page):
    return page.locator("#liste .tag-gruppe").count()


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/google-chrome")

    # --- Abi-Termine ohne Auswahl: alle 11 Prüfungstage ---
    context, page = oeffne(browser, ABI)
    pruefe("Abi: 11 Prüfungstage ohne Auswahl", gruppen(page) == 11, str(gruppen(page)))
    pruefe("Abi: WbK-Fächer fehlen", page.locator('#filter .chip[data-kurs="Soziologie"]').count() == 0)
    pruefe("Abi: Technik vorhanden", page.locator('#filter .chip[data-kurs="Technik"]').count() == 1)

    # --- Biologie wählen: nur 16.04., in 131 Tagen ---
    page.click('#filter .chip[data-kurs="Biologie"]')
    pruefe("Abi: Biologie -> 1 Tag", gruppen(page) == 1, str(gruppen(page)))
    text = page.inner_text("#liste")
    pruefe("Abi: Biologie am 16. April", "16" in text and "Apr" in text and "in 131 Tagen" in text, text.replace("\n", " | "))
    pruefe("Abi: Chip ist aktiv", page.get_attribute('#filter .chip[data-kurs="Biologie"]', "aria-pressed") == "true")

    # --- Geschichte dazu: LK 13.04. und GK 19.04. ---
    page.click('#filter .chip[data-kurs="Geschichte"]')
    pruefe("Abi: Biologie + Geschichte -> 3 Tage", gruppen(page) == 3, str(gruppen(page)))

    # --- Auswahl bleibt nach Neuladen erhalten ---
    page.reload()
    pruefe("Abi: Auswahl gespeichert", gruppen(page) == 3, str(gruppen(page)))

    # --- "Alle anzeigen" setzt zurück ---
    page.click("#alle")
    pruefe("Abi: Alle anzeigen", gruppen(page) == 11, str(gruppen(page)))
    context.close()

    # --- Vergangene Termine verschwinden; leere Auswahl zeigt Hinweis ---
    context, page = oeffne(browser, ABI, "2027-04-17T10:00:00+02:00")
    pruefe("Abi: nach 16.04. nur noch 8 Tage", gruppen(page) == 8, str(gruppen(page)))
    page.click('#filter .chip[data-kurs="Biologie"]')
    pruefe("Abi: Biologie vorbei -> Hinweis", gruppen(page) == 0 and page.locator("#liste .leer").count() == 1)
    context.close()

    # --- Am Prüfungstag selbst: "heute" ---
    context, page = oeffne(browser, ABI, "2027-04-16T07:00:00+02:00")
    page.click('#filter .chip[data-kurs="Biologie"]')
    pruefe("Abi: am Tag selbst 'heute'", "heute" in page.inner_text("#liste"))
    context.close()

    # --- Klausuren: Beispiel-Hinweis und Filter ---
    context, page = oeffne(browser, KLAUSUREN)
    pruefe("Klausuren: Hinweis unvollständig", page.locator(".beispiel-hinweis").count() == 1)
    alle = gruppen(page)
    pruefe("Klausuren: Liste nicht leer", alle > 0, str(alle))
    erster_chip = page.locator("#filter .chip").first
    erster_chip.click()
    pruefe("Klausuren: Filter wirkt", 0 < gruppen(page) < alle, f"{gruppen(page)} von {alle}")
    context.close()

    # --- Klausuren und Abi-Termine speichern getrennt ---
    context = browser.new_context(timezone_id="Europe/Berlin")
    _, page = oeffne(browser, ABI, context=context)
    page.click('#filter .chip[data-kurs="Biologie"]')
    _, page2 = oeffne(browser, KLAUSUREN, context=context)
    pruefe("Getrennte Speicherung", page2.locator('#filter .chip[aria-pressed="true"]').count() == 0)
    context.close()

    # --- Handy: kein seitliches Scrollen ---
    for url in (ABI, KLAUSUREN):
        context, page = oeffne(browser, url, breite=360)
        breite = page.evaluate("document.documentElement.scrollWidth")
        pruefe("Handy 360px " + url.rsplit("/", 1)[-1], breite <= 360, f"scrollWidth = {breite}")
        context.close()

    # --- Links zu den Abitur-Vorgaben 2027 ---
    context, page = oeffne(browser, ABI)
    links = page.evaluate("ABI_TERMINE.map(t => t.link)")
    basis = "https://www.standardsicherung.schulministerium.nrw.de/zentralabitur-gost/faecher/"
    pruefe("Vorgaben: jedes Fach hat einen Link",
           all(l and l.startswith(basis) and l.endswith("-gost") and "undefined" not in l for l in links),
           str([l for l in links if not l or "undefined" in l]))
    page.click('#filter .chip[data-kurs="Biologie"]')
    link = page.locator("#liste a.vorgaben-link")
    pruefe("Vorgaben: Link bei Biologie", link.count() == 1 and link.get_attribute("href") == basis + "biologie-gost",
           str(link.count()))
    pruefe("Vorgaben: öffnet neuen Tab", link.get_attribute("target") == "_blank" and "noopener" in (link.get_attribute("rel") or ""))
    pruefe("Vorgaben: Linktext", link.inner_text() == "Vorgaben 2027")
    context.close()

    context, page = oeffne(browser, KLAUSUREN)
    pruefe("Vorgaben: kein Link bei Klausuren", page.locator("#liste a.vorgaben-link").count() == 0)
    context.close()

    # --- Kalender-Export (.ics) ---
    def lade_ics(page):
        with page.expect_download() as info:
            page.click("#kalender")
        download = info.value
        return download.suggested_filename, pathlib.Path(download.path()).read_bytes().decode("utf-8")

    context, page = oeffne(browser, KLAUSUREN)
    page.click("#kalender")
    pruefe("ICS: ohne Auswahl Hinweis", "Wähle zuerst" in page.inner_text("#kalender-hinweis"))
    page.click('#filter .chip[data-kurs="Mathematik LK"]')
    name, ics = lade_ics(page)
    pruefe("ICS: Dateiname", name.endswith(".ics"), name)
    pruefe("ICS: Zeilenende CRLF", "\r\n" in ics and "\n" not in ics.replace("\r\n", ""))
    pruefe("ICS: ein Termin", ics.count("BEGIN:VEVENT") == 1, str(ics.count("BEGIN:VEVENT")))
    for zeile in ["BEGIN:VCALENDAR", "VERSION:2.0", "SUMMARY:Klausur Mathematik LK",
                  "DTSTART;VALUE=DATE:20261218", "DTEND;VALUE=DATE:20261219",
                  "DESCRIPTION:8:50 bis 12:35\\, B215", "TRIGGER:-PT6H",
                  "DESCRIPTION:Morgen: Klausur Mathematik LK", "END:VCALENDAR"]:
        pruefe("ICS enthält " + zeile, zeile in ics.split("\r\n"))
    context.close()

    context, page = oeffne(browser, ABI)
    for kurs in ("Biologie", "Geschichte", "Englisch"):
        page.click(f'#filter .chip[data-kurs="{kurs}"]')
    _, ics = lade_ics(page)
    pruefe("ICS Abi: vier Termine", ics.count("BEGIN:VEVENT") == 4, str(ics.count("BEGIN:VEVENT")))
    pruefe("ICS Abi: Titel", "SUMMARY:Abiprüfung Biologie" in ics)
    pruefe("ICS Abi: Monatswechsel 30.04. -> 01.05.", "DTSTART;VALUE=DATE:20270430\r\nDTEND;VALUE=DATE:20270501" in ics)
    context.close()

    context, page = oeffne(browser, ABI, "2027-04-17T10:00:00+02:00")
    for kurs in ("Biologie", "Geschichte"):
        page.click(f'#filter .chip[data-kurs="{kurs}"]')
    _, ics = lade_ics(page)
    pruefe("ICS: vergangene Termine fehlen", ics.count("BEGIN:VEVENT") == 1 and "20270419" in ics, str(ics.count("BEGIN:VEVENT")))
    context.close()

    # --- Alle internen Links zeigen auf vorhandene Dateien ---
    for datei in ("index.html", "klausuren.html", "abi-termine.html", "rechner.html"):
        context, page = oeffne(browser, (ORDNER / datei).resolve().as_uri())
        links = page.evaluate("[...document.querySelectorAll('a')].map(a => a.getAttribute('href'))")
        intern = [l for l in links if not l.startswith("http")]
        fehlend = [l for l in intern if not (ORDNER / l).exists()]
        pruefe("Links in " + datei, fehlend == [], str(fehlend))
        context.close()

    browser.close()

raise SystemExit(1 if fehler else 0)
