/* Atelier Ballin – Fenster zum Meer, Gang an der Wand entlang,
   ein Bild, das beim Scrollen entsteht, Kontaktformular.
   Keine Bibliotheken, keine Cookies, keine Anfragen an fremde Server. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
  const klemme = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const weich = (v) => v * v * (3 - 2 * v);
  const wurzel = document.documentElement;

  /* ---------- Fenster zum Meer: Die Sonne geht beim Laden auf und beim Scrollen unter ---------- */
  const fenster = (buehne) => {
    let zeit = 0, sichtbar = true;
    new IntersectionObserver((es) => {
      sichtbar = es[es.length - 1].isIntersecting;
      buehne.classList.toggle('pause', !sichtbar);
    }).observe(buehne);
    return (dt) => {
      if (!sichtbar) return;
      zeit += dt;
      const auf = 1 - Math.pow(1 - klemme(zeit / 4200), 3), weg = klemme(scrollY / (buehne.offsetHeight || 1));
      const tief = 1 - auf + weg * 0.95;
      buehne.style.setProperty('--tief', tief.toFixed(4));
      buehne.style.setProperty('--abend', klemme(tief * 1.15).toFixed(3));
    };
  };

  /* ---------- Satz, der beim Scrollen gelesen wird ---------- */
  const lesen = (p) => {
    const worte = p.textContent.trim().split(/\s+/);
    p.textContent = '';
    const teile = worte.map((w, i) => {
      const s = document.createElement('span');
      s.textContent = w; p.append(s, i < worte.length - 1 ? ' ' : '');
      return s;
    });
    return () => {
      const k = p.getBoundingClientRect(), h = innerHeight;
      const v = klemme((h * 0.86 - k.top) / (h * 0.5 + k.height * 0.55)) * (teile.length + 3);
      teile.forEach((s, i) => { s.style.opacity = (0.16 + 0.84 * klemme((v - i) / 3)).toFixed(3); });
    };
  };

  /* ---------- An der Wand entlang ---------- */
  const gross = matchMedia('(min-width: 1000px) and (min-height: 560px)');
  const gang = (wand) => {
    const bahn = $('.bahn', wand), bilder = $$('.bild img', wand);
    let x = 0, strecke = 0;
    const messe = () => {
      if (!gross.matches) { wand.style.removeProperty('--weg'); bahn.style.transform = ''; bilder.forEach((b) => { b.style.transform = ''; }); strecke = 0; return; }
      strecke = Math.max(0, bahn.scrollWidth - innerWidth);
      wand.style.setProperty('--weg', `${strecke + innerHeight}px`);
    };
    const oben = () => wand.getBoundingClientRect().top + scrollY;
    messe();
    addEventListener('resize', messe); addEventListener('load', messe);
    document.fonts.ready.then(messe);
    // Tastatur: Wer mit Tab zu einem Werk springt, geht auch dorthin
    bahn.addEventListener('focusin', (e) => {
      if (!strecke || !e.target.matches(':focus-visible')) return;
      requestAnimationFrame(() => {
        $('.sicht', wand).scrollLeft = 0;
        const k = e.target.getBoundingClientRect();
        scrollTo({ top: oben() + klemme(k.left + x - innerWidth * 0.2, 0, strecke), behavior: 'instant' });
      });
    });
    return (dt) => {
      if (!strecke) return;
      const ziel = klemme(scrollY - oben(), 0, strecke);
      x += (ziel - x) * (1 - Math.pow(0.991, dt));
      if (Math.abs(ziel - x) < 0.1) x = ziel;
      bahn.style.transform = `translate3d(${-x.toFixed(2)}px,0,0)`;
      bilder.forEach((b) => {
        const k = b.parentElement.getBoundingClientRect();
        if (k.right < -200 || k.left > innerWidth + 200) return;
        const v = klemme((k.left + k.width / 2) / innerWidth, -0.4, 1.4) - 0.5;
        b.style.transform = `scale(1.07) translate3d(${(v * 5.4).toFixed(2)}%,0,0)`;
      });
    };
  };

  /* ---------- Aus der Skizze wird ein Bild ---------- */
  const werden = (tafel) => {
    const linien = $$('.skizze > *', tafel), farben = $$('.farben > *', tafel), rahmen = $('.rahmen', tafel), skizze = $('.skizze', tafel), liste = $('.schritte', tafel);
    linien.forEach((l) => { l.style.strokeDasharray = '1'; });
    let p = 0;
    return (dt) => {
      const k = liste.getBoundingClientRect(), h = innerHeight;
      if (k.bottom < -h || k.top > h * 1.5) return;
      const linie = h * (innerWidth < 760 ? 0.78 : 0.62), vorlauf = h * 0.2;   // Lesehöhe
      const ziel = klemme((linie + vorlauf - k.top) / (k.height + vorlauf));
      p += (ziel - p) * (1 - Math.pow(0.992, dt));
      const s = klemme(p / 0.3), f = klemme((p - 0.36) / 0.28), r = weich(klemme((p - 0.7) / 0.15));
      linien.forEach((l, i) => { l.style.strokeDashoffset = (1 - weich(klemme(s * 1.9 - (i / linien.length) * 0.9))).toFixed(4); });
      farben.forEach((c, i) => { c.style.opacity = weich(klemme(f * 2.2 - (i / farben.length) * 1.2)).toFixed(3); });
      skizze.style.opacity = (1 - klemme(f * 1.5 - 0.5)).toFixed(3);
      rahmen.style.opacity = r.toFixed(3);
      rahmen.style.transform = `scale(${(1.09 - 0.09 * r).toFixed(4)})`;
    };
  };

  /* ---------- Linien der Leistungen ---------- */
  const striche = (el) => () => {
    const v = klemme((innerHeight * 0.96 - el.getBoundingClientRect().top) / (innerHeight * 0.42));
    el.style.setProperty('--zug', weich(v).toFixed(4));
  };

  /* ---------- Taktgeber ---------- */
  const auftakt = $('.auftakt');
  let teile = [], raf = 0, zuletzt = 0;
  let vorher = scrollY;
  const marke = () => {
    document.body.style.setProperty('--marke', scrollY > auftakt.offsetHeight * 0.82 ? 1 : 0);
    // Kopfzeile: weicht beim Lesen nach unten aus, kommt beim Zurückscrollen wieder
    if (Math.abs(scrollY - vorher) > 6) { document.body.classList.toggle('runter', scrollY > vorher && scrollY > auftakt.offsetHeight * 0.1); vorher = scrollY; }
  };
  const lauf = (jetzt) => {
    raf = requestAnimationFrame(lauf);
    const dt = klemme(jetzt - zuletzt, 1, 60); zuletzt = jetzt;
    marke();
    teile.forEach((f) => f(dt));
  };
  if (!ruhig.matches && auftakt) {
    wurzel.classList.add('geht');
    teile.push(fenster(auftakt));
    $$('[data-lesen]').forEach((p) => teile.push(lesen(p)));
    $$('.wand').forEach((w) => teile.push(gang(w)));
    $$('.tafel').forEach((w) => teile.push(werden(w)));
    $$('.leistungen li').forEach((l) => teile.push(striche(l)));
    raf = requestAnimationFrame(lauf);
    ruhig.addEventListener('change', () => { if (ruhig.matches) { cancelAnimationFrame(raf); location.reload(); } });
  } else if (auftakt) {
    addEventListener('scroll', marke, { passive: true });
  }

  /* ---------- Kontaktformular ---------- */
  const form = $('form[action$="contact.php"]');
  if (form) {
    const felder = $$('[data-text]', form), meldung = $('.meldung', form), senden = $('button[type=submit]', form);
    const stempel = () => { form.elements.ts.value = Math.floor(Date.now() / 1000); };
    stempel();
    const pruefe = (f) => {
      const ok = f.validity.valid && f.value.trim().length >= (f.minLength > 0 ? f.minLength : 1);
      f.setAttribute('aria-invalid', String(!ok));
      document.getElementById(f.id + '-fehler').textContent = ok ? '' : f.dataset.text;
      return ok;
    };
    felder.forEach((f) => f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') pruefe(f); }));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const falsch = felder.filter((f) => !pruefe(f));
      if (falsch.length) { meldung.textContent = form.dataset.pruefen; falsch[0].focus(); return; }
      senden.disabled = true; meldung.textContent = form.dataset.senden;
      try {
        const antwort = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        const daten = await antwort.json();
        if (!daten.ok) throw new Error(daten.code);
        form.reset(); stempel();
        felder.forEach((f) => f.removeAttribute('aria-invalid'));
        meldung.textContent = form.dataset.ok;
      } catch (fehler) {
        meldung.textContent = form.dataset.fehler;
      } finally {
        senden.disabled = false;
      }
    });
  }
})();
