/* Atelier Ballin – Seidenstoff mit gedrucktem Namen, Gang an der Wand entlang,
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

  /* ---------- Seidenstoff ---------- */
  const STOFF = `precision highp float;
uniform vec2 r;uniform float t,auf,weg;uniform vec3 m;uniform sampler2D druck;
float H(vec2 p){
vec2 q=p;
q.x+=.55*sin(q.y*.9+t*.7)+.18*sin(q.y*2.3-t*.5);
q.y+=.45*sin(q.x*.8-t*.55)+.12*sin(q.x*2.1+t*.4);
float a=q.x*1.25+q.y*.72;
float h=.62*sin(a*1.7+.9*sin(q.y*1.1+t*.35));
h+=.26*sin(a*3.7+1.6*sin(q.x*.9-t*.3)+1.);
h+=.1*sin(a*8.3+2.2*sin(q.y*1.7+t*.25));
vec2 d=p-m.xy;
return h+m.z*.46*exp(-dot(d,d)*3.);
}
void main(){
vec2 u=gl_FragCoord.xy/r;
float kurz=min(r.x,r.y*1.35);
vec2 p=(gl_FragCoord.xy-.5*r)/kurz*2.6;
float e=.012,h=H(p);
vec3 n=normalize(vec3(-(H(p+vec2(e,0.))-h)/e*.42,-(H(p+vec2(0.,e))-h)/e*.42,1.));
vec3 L=normalize(vec3(.5,.64,.6)),V=vec3(0.,0.,1.);
float df=max(dot(n,L),0.);
float sp=pow(max(dot(n,normalize(L+V)),0.),34.);
float s2=pow(max(dot(n,normalize(vec3(-.8,.1,.5)+V)),0.),16.);
vec3 c=mix(vec3(.012,.062,.076),vec3(.055,.205,.24),smoothstep(.1,.96,df));
c+=vec3(.36,.60,.63)*sp*.62;
c+=vec3(.10,.30,.34)*s2*.32;
c+=vec3(.06,.18,.21)*pow(1.-n.z,1.6)*.6;
c*=.72+.28*smoothstep(-1.,.7,h);
c*=1.-.42*smoothstep(.62,0.,length((u-vec2(.0,.0))*vec2(1.,1.25)));
c*=mix(.62,1.,smoothstep(0.,.13,1.-u.y));
vec2 z=u+n.xy*(.016+.10*weg)*vec2(kurz/r.x,kurz/r.y);
float mk=texture2D(druck,z).a;
float licht=smoothstep(0.,.32,auf*1.5-u.x*.85-(1.-u.y)*.25+h*.09);
vec3 farbe=vec3(.955,.865,.81)*(.50+.52*smoothstep(.12,.95,df))+vec3(1.,.96,.92)*sp*.34;
c=mix(c,farbe,mk*licht*(1.-.75*weg));
c*=1.-.45*weg;
c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;
gl_FragColor=vec4(c,1.);
}`;

  const stoff = (buehne) => {
    const cv = $('canvas', buehne), worte = $$('h1 span', buehne);
    const g = cv.getContext('webgl', { antialias: false });
    if (!g) return null;                  // dann steht der Name als normaler Text auf Petrol
    const P = g.createProgram();
    [[g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [g.FRAGMENT_SHADER, STOFF]].forEach(([art, code]) => {
      const s = g.createShader(art);
      g.shaderSource(s, code); g.compileShader(s); g.attachShader(P, s);
    });
    g.linkProgram(P);
    if (!g.getProgramParameter(P, g.LINK_STATUS)) return null;
    g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const a = g.getAttribLocation(P, 'a');
    g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    const u = {};
    ['r', 't', 'm', 'auf', 'weg', 'druck'].forEach((n) => { u[n] = g.getUniformLocation(P, n); });
    g.bindTexture(g.TEXTURE_2D, g.createTexture());
    [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(([k, v]) => g.texParameteri(g.TEXTURE_2D, k, v));
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
    const blatt = document.createElement('canvas'), b = blatt.getContext('2d');

    let guete = 1, schnitt = 16, takte = 0;   // Auflösung, sinkt auf langsamen Geräten
    // Die Wörter der Überschrift an genau ihrer Stelle auf den Stoff drucken
    const drucke = () => {
      const w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h) return;
      const d = Math.min(devicePixelRatio || 1, 2, 2200 / w) * guete;
      cv.width = blatt.width = Math.round(w * d); cv.height = blatt.height = Math.round(h * d);
      g.viewport(0, 0, cv.width, cv.height);
      const o = cv.getBoundingClientRect();
      b.setTransform(d, 0, 0, d, 0, 0); b.clearRect(0, 0, w, h);
      b.fillStyle = '#fff'; b.textBaseline = 'alphabetic';
      worte.forEach((s) => {
        const k = s.getBoundingClientRect(), stil = getComputedStyle(s);
        b.font = `${stil.fontSize} "Libre Caslon Display"`;
        const mass = b.measureText(s.textContent);
        const oben = mass.fontBoundingBoxAscent || parseFloat(stil.fontSize) * 0.95, unten = mass.fontBoundingBoxDescent || parseFloat(stil.fontSize) * 0.28;
        b.fillText(s.textContent, k.left - o.left, k.top - o.top + (k.height - oben - unten) / 2 + oben);
      });
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, blatt);
      male();
    };
    const m = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0 };
    const z = { zeit: 3, auf: ruhig.matches ? 1.6 : 0, weg: 0, sichtbar: true };
    const male = () => {
      g.uniform2f(u.r, cv.width, cv.height); g.uniform1f(u.t, z.zeit); g.uniform1f(u.auf, z.auf); g.uniform1f(u.weg, z.weg);
      g.uniform3f(u.m, m.x, m.y, m.z); g.uniform1i(u.druck, 0);
      g.drawArrays(g.TRIANGLES, 0, 3);
    };
    buehne.addEventListener('pointermove', (e) => {
      const k = cv.getBoundingClientRect(), s = 2.6 / Math.min(k.width, k.height * 1.35);
      m.tx = (e.clientX - k.left - k.width / 2) * s; m.ty = -(e.clientY - k.top - k.height / 2) * s;
      if (m.z < 0.02) { m.x = m.tx; m.y = m.ty; }
      m.tz = 1;
    });
    buehne.addEventListener('pointerleave', () => { m.tz = 0; });
    new IntersectionObserver((es) => { z.sichtbar = es[es.length - 1].isIntersecting; }).observe(cv);
    buehne.classList.add('gedruckt');
    let breite = 0, hoehe = 0;
    new ResizeObserver(() => { if (cv.clientWidth !== breite || Math.abs(cv.clientHeight - hoehe) > 1) { breite = cv.clientWidth; hoehe = cv.clientHeight; drucke(); } }).observe(cv);
    document.fonts.load('80px "Libre Caslon Display"', 'Atelier Ballin').then(drucke, drucke);
    return (dt) => {
      z.weg = klemme(scrollY / (buehne.offsetHeight || 1));
      if (!z.sichtbar) return;
      schnitt += (dt - schnitt) * 0.05;
      if (++takte > 70 && schnitt > 27 && guete > 0.5) { guete *= 0.72; takte = 0; schnitt = 16; drucke(); }
      z.zeit += dt * 0.0003;
      z.auf = Math.min(1.6, z.auf + dt * 0.00062);
      const k = 1 - Math.pow(0.996, dt);
      m.x += (m.tx - m.x) * k; m.y += (m.ty - m.y) * k; m.z += (m.tz - m.z) * k * 0.5;
      male();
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
  const seide = auftakt && stoff(auftakt);
  let teile = [], raf = 0, zuletzt = 0;
  let vorher = scrollY;
  const marke = () => {
    document.body.style.setProperty('--marke', scrollY > auftakt.offsetHeight * 0.82 ? 1 : 0);
    // Kopfzeile: weicht beim Lesen nach unten aus, kommt beim Zurückscrollen wieder
    if (Math.abs(scrollY - vorher) > 6) { document.body.classList.toggle('runter', scrollY > vorher && scrollY > auftakt.offsetHeight * 0.5); vorher = scrollY; }
  };
  const lauf = (jetzt) => {
    raf = requestAnimationFrame(lauf);
    const dt = klemme(jetzt - zuletzt, 1, 60); zuletzt = jetzt;
    marke();
    teile.forEach((f) => f(dt));
  };
  if (!ruhig.matches && auftakt) {
    wurzel.classList.add('geht');
    if (seide) teile.push(seide);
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
