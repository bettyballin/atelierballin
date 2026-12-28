# atelierballin.de

Website von Atelier Ballin. Reines HTML, CSS und JavaScript, dazu ein kleines PHP-Skript für das Kontaktformular.
Kein Build-Schritt: Der Hauptordner dieses Repos **ist** die Website.

## Auf STRATO bringen (einmalig)

1. Per SSH auf dem Webspace anmelden.
2. Repo klonen:

   ```bash
   git clone https://github.com/bettyballin/atelierballin.git atelierballin
   ```

3. In der STRATO-Domainverwaltung `atelierballin.de` auf den Ordner `/atelierballin` zeigen lassen.
4. SSL für `atelierballin.de` und `www.atelierballin.de` einschalten, erst danach die Seite aufrufen. Die `.htaccess` leitet immer auf HTTPS um.
5. Bei STRATO das Postfach oder den Alias `website@atelierballin.de` anlegen. Das ist der Absender des Kontaktformulars.
6. Eine Testnachricht über das Formular schicken.

## Änderungen veröffentlichen

```bash
cd ~/atelierballin && git pull
```

Nach einer Änderung an `site.css` oder `site.js` in den HTML-Dateien und in `contact.php` die Nummer hinter `?v=` ändern (egal worauf). Sonst zeigen Browser noch eine Weile die alte Datei aus dem Zwischenspeicher.

## Was wo liegt

| Datei | Inhalt |
| --- | --- |
| `index.html` | Startseite (Englisch) |
| `legal.html`, `impressum.html` | Impressum und Datenschutz, Englisch und Deutsch (die deutsche Fassung gilt) |
| `en/index.html` | leitet die frühere Adresse `/en/` auf die Startseite |
| `contact.php` | Kontaktformular, Empfänger und Absender stehen ganz oben |
| `assets/css/site.css` | Gestaltung, Farben oben in `:root` |
| `assets/js/site.js` | Seidenstoff, Gang an der Wand, Skizze zum Bild, Formular |
| `.htaccess` | HTTPS, Weiterleitungen, Sicherheits-Header |

Dieses Repo ist öffentlich, Zugangsdaten gehören nicht hinein. `.vscode/` und `sftp.json` stehen deshalb in der `.gitignore`.

Schriften: Libre Caslon Display und Hanken Grotesk, beide unter der SIL Open Font License (Lizenztexte in `assets/fonts/`).
