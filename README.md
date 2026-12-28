# atelierballin.de

Website von Atelier Ballin. Reines HTML, CSS und JavaScript, dazu ein kleines PHP-Skript für das Kontaktformular.
Kein Build-Schritt: Der Hauptordner dieses Repos **ist** die Website.

## Auf STRATO bringen (einmalig)

1. Per SSH auf dem Webspace anmelden.
2. Lesezugriff für das private Repo einrichten:

   ```bash
   ssh-keygen -t ed25519 -f ~/.ssh/atelierballin -N ""
   cat ~/.ssh/atelierballin.pub
   ```

   Die ausgegebene Zeile bei GitHub unter *Settings → Deploy keys → Add deploy key* einfügen, **ohne** Schreibrecht.

3. Repo klonen:

   ```bash
   GIT_SSH_COMMAND="ssh -i ~/.ssh/atelierballin" git clone git@github.com:bettyballin/atelierballin.git atelierballin
   cd atelierballin
   git config core.sshCommand "ssh -i ~/.ssh/atelierballin"
   ```

4. In der STRATO-Domainverwaltung `atelierballin.de` auf den Ordner `/atelierballin` zeigen lassen.
5. SSL für `atelierballin.de` und `www.atelierballin.de` einschalten, erst danach die Seite aufrufen. Die `.htaccess` leitet immer auf HTTPS um.
6. Bei STRATO das Postfach oder den Alias `website@atelierballin.de` anlegen. Das ist der Absender des Kontaktformulars.
7. Eine Testnachricht über das Formular schicken.

## Änderungen veröffentlichen

```bash
cd ~/atelierballin && git pull
```

## Was wo liegt

| Datei | Inhalt |
| --- | --- |
| `index.html`, `en/index.html` | Startseite auf Deutsch und Englisch |
| `impressum.html`, `en/legal.html` | Impressum und Datenschutz |
| `contact.php` | Kontaktformular, Empfänger und Absender stehen ganz oben |
| `assets/css/site.css` | Gestaltung, Farben oben in `:root` |
| `assets/js/site.js` | Seidenstoff, Animationen, Formular |
| `.htaccess` | HTTPS, Weiterleitungen, Sicherheits-Header |

Zugangsdaten gehören nicht in dieses Repo. `.vscode/` und `sftp.json` stehen deshalb in der `.gitignore`.

Schriften: Bodoni Moda und Figtree, beide unter der SIL Open Font License (Lizenztexte in `assets/fonts/`).
