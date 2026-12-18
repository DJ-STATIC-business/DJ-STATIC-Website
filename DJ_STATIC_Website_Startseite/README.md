# DJ STATIC – Website für GitHub Pages

Die Website ist statisch. Ihr könnt sie direkt lokal öffnen oder ohne Build auf GitHub Pages veröffentlichen. Die Webdateien liegen unter `public/`.

## Vor der Veröffentlichung

- Prüft, dass **Daniel Stehle und Finn Stadler** an der im Impressum angegebenen Rheingutstraße 36 in 78462 Konstanz tatsächlich postalisch erreichbar sind und beide Namen mit der Anschrift öffentlich stehen dürfen.
- Impressum und Datenschutzerklärung orientieren sich an der beschriebenen Konstellation. Prüft sie bei Änderungen von Hosting, Versandweg oder Betreibern erneut und setzt die darin beschriebenen Abläufe zum Umgang mit Anfragen um.
- Prüft, dass ihr das Logo und das KI-bearbeitete Bildmotiv veröffentlichen dürft. Ergänzt nur bestätigte Termine und tatsächliche Profil-Links in `public/config.js`. Die bisherigen Beispieltermine sind aus der öffentlichen Fassung entfernt.

## Auf GitHub Pages veröffentlichen

1. ZIP entpacken und im Repository `modernfinds/stehle-stadler` den Ordner `public`, die README und die Dateien unter `.github` übernehmen. Die Struktur muss im Hauptordner des Repositorys liegen. Beim Upload im Browser die beiden versteckten Pfade bei Bedarf über **Add file → Create new file** einzeln anlegen: `.github/workflows/pages.yml` und `.github/scripts/check_site.py`.
2. Im Repository unter **Settings → Pages → Build and deployment → Source** die Option **GitHub Actions** wählen.
3. Die Änderungen nach `main` übernehmen. Bei Bedarf unter **Actions → Website auf GitHub Pages veröffentlichen → Run workflow** den Workflow manuell starten.
4. Auf den grünen Haken warten. Die Produktionsadresse steht unter **Settings → Pages**. Diese Fassung ist für `https://modernfinds.github.io/stehle-stadler/` eingerichtet. Wenn ihr ein anderes Repository nutzt, passt die absoluten URLs in `public/index.html`, `public/sitemap.xml` und `public/404.html` an.

Wer Git verwendet, kann nach dem Kopieren der Dateien in den bestehenden Checkout dessen Änderungen prüfen und veröffentlichen:

    git status
    git add public .github/workflows/pages.yml .github/scripts/check_site.py README.md
    git commit -m "DJ STATIC für GitHub Pages vorbereiten"
    git push origin main

Der Workflow prüft JavaScript, lokale Dateien, Sprungmarken und Sitemap vor dem Deployment. Nur `public/` wird öffentlich ausgeliefert. Im öffentlichen Repository sind trotzdem alle eingecheckten Dateien einsehbar, daher dort keine Zugangsdaten speichern.

## Kontaktformular

FormSubmit ist im Paket für die HTTPS-Seite eingeschaltet und verwendet **st.business.commercial@gmail.com**. Nach dem ersten Deployment auf der GitHub-Pages-Adresse eine Testanfrage absenden, die Aktivierungs-Mail im Gmail-Postfach bestätigen und danach eine zweite Testanfrage zur Kontrolle senden. Falls die Mail fehlt, auch den Spam-Ordner prüfen.

Beim lokalen Öffnen erstellt das Formular einen E-Mail-Entwurf, der sich kopieren oder im eigenen E-Mail-Programm öffnen lässt. Die angezeigte E-Mail-Adresse ist unabhängig vom Direktversand erreichbar.

## In Google einreichen

1. In der Google Search Console eine **URL-Präfix**-Property für die tatsächliche GitHub-Pages-Adresse hinzufügen.
2. Die Google-Bestätigungsdatei in `public/` neben `index.html` ablegen, erneut veröffentlichen und die Inhaberschaft bestätigen.
3. `sitemap.xml` einreichen und die Startseite über **URL-Prüfung → Live-URL testen → Indexierung beantragen** einreichen. Die Bestätigungsdatei im Projekt lassen.

## Lokal prüfen

`public/index.html` lässt sich direkt öffnen. Für einen lokalen Webserver aus dem Projektordner:

    python -m http.server 8000 --directory public

Dann im Browser `http://localhost:8000/` aufrufen. Mailentwürfe funktionieren auch dort. Der optionale Direktversand wird nur auf HTTPS aktiviert.
