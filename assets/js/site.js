/* Atelier Ballin – Stoff im Kopfbereich, kleine Animationen, Kontaktformular.
   Keine Bibliotheken, keine Cookies, keine Anfragen an fremde Server. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Seidenstoff (WebGL) ---------- */
  const STOFF = `precision highp float;
uniform vec2 r;uniform float t;uniform vec3 m;
float H(vec2 p){
vec2 q=p;
q.x+=.55*sin(q.y*.9+t*.7)+.18*sin(q.y*2.3-t*.5);
q.y+=.45*sin(q.x*.8-t*.55)+.12*sin(q.x*2.1+t*.4);
float a=q.x*1.25+q.y*.72;
float h=.62*sin(a*1.7+.9*sin(q.y*1.1+t*.35));
h+=.26*sin(a*3.7+1.6*sin(q.x*.9-t*.3)+1.);
h+=.095*sin(a*8.3+2.2*sin(q.y*1.7+t*.25));
vec2 d=p-m.xy;
return h+m.z*.42*exp(-dot(d,d)*3.);
}
void main(){
vec2 u=gl_FragCoord.xy/r;
vec2 p=(gl_FragCoord.xy-.5*r)/min(r.x,r.y*1.35)*2.6;
float e=.012,h=H(p);
vec3 n=normalize(vec3(-(H(p+vec2(e,0.))-h)/e*.42,-(H(p+vec2(0.,e))-h)/e*.42,1.));
vec3 L=normalize(vec3(.55,.62,.62)),V=vec3(0.,0.,1.);
float df=max(dot(n,L),0.);
float sp=pow(max(dot(n,normalize(L+V)),0.),30.);
float s2=pow(max(dot(n,normalize(vec3(-.8,.1,.5)+V)),0.),14.);
float wide=smoothstep(.8,1.3,r.x/r.y);
float ruhe=mix(smoothstep(.42,.8,u.y),smoothstep(.22,.78,u.x+(u.y-.35)*.5),wide);
ruhe=(.1+.9*ruhe)*mix(.22,1.,smoothstep(.05,.26,1.-u.y));
vec3 c=mix(vec3(.022,.082,.1),vec3(.07,.215,.25),smoothstep(.1,.95,df)*(.45+.55*ruhe));
c+=vec3(1.,.79,.68)*sp*.86*ruhe;
c+=vec3(.16,.38,.42)*s2*.3*ruhe;
c+=vec3(.09,.22,.25)*pow(1.-n.z,1.6)*.5*ruhe;
c*=.74+.26*smoothstep(-1.,.7,h);
c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;
gl_FragColor=vec4(c,1.);
}`;

  const stoff = (cv) => {
    const g = cv.getContext('webgl', { antialias: false });
    if (!g) return;                       // dann bleibt der petrolfarbene Grund stehen
    const P = g.createProgram();
    [[g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [g.FRAGMENT_SHADER, STOFF]].forEach(([art, code]) => {
      const s = g.createShader(art);
      g.shaderSource(s, code); g.compileShader(s); g.attachShader(P, s);
    });
    g.linkProgram(P);
    if (!g.getProgramParameter(P, g.LINK_STATUS)) return;
    g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const a = g.getAttribLocation(P, 'a');
    g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    const u = { r: g.getUniformLocation(P, 'r'), t: g.getUniformLocation(P, 't'), m: g.getUniformLocation(P, 'm') };
    const m = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0 };
    let zeit = 3, zuletzt = 0, raf = 0, sichtbar = true;

    const male = () => {
      if (!cv.clientWidth) return;
      const d = Math.min(devicePixelRatio || 1, 1.5, 1700 / cv.clientWidth);
      const w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; g.viewport(0, 0, w, h); }
      g.uniform2f(u.r, w, h); g.uniform1f(u.t, zeit); g.uniform3f(u.m, m.x, m.y, m.z);
      g.drawArrays(g.TRIANGLES, 0, 3);
    };
    const lauf = (jetzt) => {
      raf = requestAnimationFrame(lauf);
      const dt = Math.min(jetzt - zuletzt, 60); zuletzt = jetzt;
      if (!sichtbar) return;
      zeit += dt * 0.00032;
      const k = 1 - Math.pow(0.996, dt);
      m.x += (m.tx - m.x) * k; m.y += (m.ty - m.y) * k; m.z += (m.tz - m.z) * k * 0.5;
      male();
    };
    const start = () => { cancelAnimationFrame(raf); male(); if (!ruhig.matches) raf = requestAnimationFrame(lauf); };
    ruhig.addEventListener('change', start);
    new ResizeObserver(male).observe(cv);
    new IntersectionObserver((es) => { sichtbar = es[es.length - 1].isIntersecting; }).observe(cv);
    const buehne = cv.parentElement;
    buehne.addEventListener('pointermove', (e) => {
      const b = cv.getBoundingClientRect(), s = 2.6 / Math.min(b.width, b.height * 1.35);
      m.tx = (e.clientX - b.left - b.width / 2) * s; m.ty = -(e.clientY - b.top - b.height / 2) * s;
      if (m.z < 0.02) { m.x = m.tx; m.y = m.ty; }
      m.tz = 1;
    });
    buehne.addEventListener('pointerleave', () => { m.tz = 0; });
    start();
  };
  const cv = $('.stoff');
  if (cv) stoff(cv);

  /* ---------- Kleine Auftritte ---------- */
  const BEWEGUNG = {
    cut: [[{ opacity: 0 }, { opacity: 0, offset: 0.99 }, { opacity: 1 }], 900],
    auf: [[{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], 1100],
    hoch: [[{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 1200],
    quer: [[{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 1000],
    linie: [[{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 1300]
  };
  const zeige = (box) => {
    if (ruhig.matches) return;
    $$('[data-m]', box).forEach((el) => {
      const [bilder, dauer] = BEWEGUNG[el.dataset.m];
      el.getAnimations().forEach((x) => x.cancel());
      el.animate(bilder, { duration: dauer, delay: Number(el.dataset.d || 0), easing: el.dataset.m === 'cut' ? 'linear' : 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    });
  };
  const weich = 'cubic-bezier(.16,.9,.2,1)';
  if (!ruhig.matches && 'animate' in Element.prototype) {
    $$('[data-auf]').forEach((el, i) => el.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }], { duration: 1500, delay: 150 + i * 160, easing: weich, fill: 'backwards' }));
    const einmal = new IntersectionObserver((es) => es.forEach((x) => {
      if (!x.isIntersecting) return;
      einmal.unobserve(x.target);
      if (x.target.matches('[data-bild]')) x.target.animate([{ transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: 1900, easing: weich });
      else zeige(x.target);
    }), { threshold: 0.35 });
    $$('[data-bild], .vergleich, .schritte li').forEach((el) => einmal.observe(el));
    const knopf = $('.nochmal');
    if (knopf) { knopf.hidden = false; knopf.addEventListener('click', () => zeige($('.vergleich'))); }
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
