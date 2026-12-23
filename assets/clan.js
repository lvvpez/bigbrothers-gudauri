/* BigBrothersTeam : le drapeau du clan. Aucune librairie. Sans ce fichier, ou en « animations réduites », les pages restent complètes. */
(function () {
  var D = document, R = D.documentElement; if (!R.classList.contains('pret')) return;
  var $ = function (s, c) { return (c || D).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || D).querySelectorAll(s)); };
  var lim = function (v, a, b) { return v < a ? a : v > b ? b : v; }, pas = function (a, b, v) { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, mix = function (a, b, t) { return a + (b - a) * t; };
  var ici = (D.currentScript && D.currentScript.src || '').replace(/assets\/clan\.js.*$/, ''), IMG = ici + 'img/', petit = innerWidth < 700;
  var image = function (n) { var i = new Image(); i.decoding = 'async'; i.src = IMG + n; return i; };
  var prete = function (i) { return i.decode ? i.decode().catch(function () {}) : new Promise(function (f) { i.complete ? f() : i.onload = i.onerror = f; }); };

  /* une boucle par scène, arrêtée hors écran et onglet caché */
  function scene(el, tour, marge) {
    var vu = false, marche = false, avant = 0;
    function b(n) { if (!vu || D.hidden) { marche = false; return; } var dt = Math.min(.05, (n - avant) / 1000 || .016); avant = n; if (tour(n, dt) === false) { marche = false; vu = false; return; } requestAnimationFrame(b); }
    function va() { if (!marche && vu) { marche = true; avant = performance.now(); requestAnimationFrame(b); } }
    new IntersectionObserver(function (l) { vu = l[l.length - 1].isIntersecting; va(); }, { rootMargin: marge || '0px' }).observe(el); D.addEventListener('visibilitychange', va);
  }
  /* souris et doigt */
  var tx = 0, ty = 0, mx = 0, my = 0, vent = 0, px = null;
  addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; if (px !== null) vent = lim(vent + (e.clientX - px) * .02, -4, 4); px = e.clientX; }, { passive: true });
  addEventListener('pointerup', function () { px = null; }, { passive: true });
  function amorti() { mx += (tx - mx) * .06; my += (ty - my) * .06; vent *= .96; }

  /* ---------- poudre : bouffées, grains, croix du drapeau ---------- */
  var S = {};
  function sprite(n) {
    if (S[n]) return S[n]; var c = D.createElement('canvas'), k = c.width = c.height = 128, g = c.getContext('2d'), i, a, r;
    if (n === 'bouffee' || n === 'fumee') for (i = 0; i < 26; i++) { a = i * 2.4; r = Math.sqrt(i / 26) * 34; var x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r, q = 25 - i * .35, d = g.createRadialGradient(x - 4, y - 6, 0, x, y, q), t = n === 'fumee' ? .10 : .20; d.addColorStop(0, 'rgba(255,255,255,' + t * 1.6 + ')'); d.addColorStop(.6, y > 74 ? 'rgba(214,227,240,' + t * .8 + ')' : 'rgba(250,252,255,' + t * .8 + ')'); d.addColorStop(1, 'rgba(235,243,250,0)'); g.fillStyle = d; g.fillRect(0, 0, k, k); }
    else if (n === 'grain') { d = g.createRadialGradient(58, 54, 6, 64, 64, 58); d.addColorStop(0, '#fff'); d.addColorStop(.55, 'rgba(255,255,255,.95)'); d.addColorStop(.8, 'rgba(214,226,238,.6)'); d.addColorStop(1, 'rgba(200,216,232,0)'); g.fillStyle = d; g.fillRect(0, 0, k, k); }
    else { g.translate(64, 64); g.fillStyle = '#fff'; for (i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(-4, -9); g.bezierCurveTo(20, -7, 24, -22, 42, -22); g.bezierCurveTo(60, -21, 62, 12, 50, 17); g.bezierCurveTo(38, 24, 24, 8, -4, 9); g.fill(); } }
    return S[n] = c;
  }
  function Poudre(cv, dprmax) {
    var o = this; o.c = cv; o.g = cv.getContext('2d'); o.l = [];
    o.taille = function () { var r = cv.getBoundingClientRect(), w = cv.offsetWidth || r.width, h = cv.offsetHeight || r.height; o.d = Math.min(devicePixelRatio || 1, dprmax || 1.25); o.w = w; o.h = h; cv.width = Math.round(w * o.d); cv.height = Math.round(h * o.d); };
    o.taille(); addEventListener('resize', o.taille);
  }
  Poudre.prototype.jette = function (t, x, y, vx, vy, r, v) { if (this.l.length < (petit ? 150 : 300)) this.l.push({ t: t, x: x, y: y, vx: vx, vy: vy, r: r, v: v, a: 0, rot: Math.random() * 6.3, w: (Math.random() - .5) * 7 }); };
  Poudre.prototype.trace = function (dt, sol) {
    var g = this.g, l = this.l, i, p, k, o, r; g.setTransform(this.d, 0, 0, this.d, 0, 0);
    for (i = l.length - 1; i >= 0; i--) {
      p = l[i]; p.a += dt; if (p.a > p.v) { l.splice(i, 1); continue; } k = p.a / p.v;
      if (p.t === 'bouffee' || p.t === 'fumee') { p.vx *= 1 - 2.2 * dt; p.vy = p.vy * (1 - 2.2 * dt) + 60 * dt; r = p.r * (.45 + 1.1 * Math.sqrt(k)); o = (1 - k) * Math.min(1, k * 9); }
      else { p.vy += (p.t === 'croix' ? 520 : 780) * dt; p.vx *= 1 - .8 * dt; r = p.r; o = Math.min(1, (1 - k) * 4); if (sol && p.vy > 0 && p.y > sol) { p.vy = 0; p.vx *= .5; p.w = 0; p.y = sol; } }
      p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = o;
      if (p.t === 'croix') { p.rot += p.w * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.scale(1, .35 + .65 * Math.abs(Math.cos(p.rot * 1.7))); g.drawImage(sprite('croix'), -r, -r, 2 * r, 2 * r); g.restore(); } else g.drawImage(sprite(p.t), p.x - r, p.y - r, 2 * r, 2 * r);
    }
    g.globalAlpha = 1;
  };
  function gerbe(P, x, y, ang, ouv, n, f, taille) { while (n--) { var a = ang + (Math.random() - .5) * ouv, v = f * (.25 + Math.random()), t = Math.random(); P.jette(t < .55 ? 'bouffee' : 'grain', x + (Math.random() - .5) * taille, y + (Math.random() - .5) * taille * .4, Math.cos(a) * v, Math.sin(a) * v, t < .55 ? taille * (.35 + Math.random() * .7) : 1.4 + Math.random() * Math.random() * taille * .09, t < .55 ? .7 + Math.random() * .9 : .8 + Math.random() * .8); } }

  /* ---------- le tissu : simulation (points liés) et rendu WebGL ---------- */
  var VS = 'attribute vec3 p,n;attribute vec2 u;uniform mat3 M;uniform vec3 T;uniform vec4 E;varying vec3 vn;varying vec2 vu;varying float vz;void main(){vec3 q=M*p*E.z+T;vn=M*n;vu=u;vz=p.z;float w=1.-q.z/E.w;gl_Position=vec4(q.x*2./E.x,q.y*2./E.y,-q.z/(E.w*9.),w);}';
  var FS = 'precision mediump float;varying vec3 vn;varying vec2 vu;varying float vz;uniform sampler2D t;uniform float o;void main(){vec4 c=texture2D(t,vu);if(o>0.){gl_FragColor=vec4(.05,.09,.16,1.)*o*c.a;return;}if(c.a<.04)discard;vec3 n=normalize(vn);if(!gl_FrontFacing)n=-n;float d=dot(n,normalize(vec3(-.55,.48,.62)));float l=mix(.42,1.12,smoothstep(-.14,.90,d));float s=pow(max(0.,dot(n,normalize(vec3(-.30,.36,1.)))),26.);float b=pow(1.-abs(n.z),2.5);vec3 k=c.rgb/max(c.a,.01);float bl=min(k.g,k.b);l+=(1.-min(l,1.))*.46*bl;k=mix(k,k*mix(vec3(.90,.94,1.03),vec3(1.),l),bl);vec3 r=k*l+k*vec3(.55,.03,.08)*b*.35+vec3(1.,.94,.95)*s*.13;r*=.982+.036*sin(vu.x*1900.)*sin(vu.y*1400.);gl_FragColor=vec4(r*c.a,c.a);}';
  function Tissu(cv, nx, ny) {
    var g = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }) ; if (!g) return null;
    var o = this, N = nx * ny, L = 1.35, i, j, k = 0, P = o.P = new Float32Array(N * 3), Q = o.Q = new Float32Array(N * 3), n = o.n = new Float32Array(N * 3), U = new Float32Array(N * 2), I = new Uint16Array((nx - 1) * (ny - 1) * 6), C = [];
    o.g = g; o.nx = nx; o.ny = ny; o.fixe = new Uint8Array(N); o.L = L; o.t = 0; o.pris = null;
    var lie = function (a, b, f) { var dx = P[a * 3] - P[b * 3], dy = P[a * 3 + 1] - P[b * 3 + 1]; C.push([a, b, Math.sqrt(dx * dx + dy * dy), f]); };
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { k = j * nx + i; P[k * 3] = Q[k * 3] = i / (nx - 1) * L; P[k * 3 + 1] = Q[k * 3 + 1] = .5 - j / (ny - 1); n[k * 3 + 2] = 1; U[k * 2] = i / (nx - 1); U[k * 2 + 1] = j / (ny - 1); if (!i) o.fixe[k] = 1; }
    for (j = 0, k = 0; j < ny - 1; j++) for (i = 0; i < nx - 1; i++) { var a = j * nx + i; I.set([a, a + nx, a + 1, a + 1, a + nx, a + nx + 1], k); k += 6; }
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { k = j * nx + i; if (i < nx - 1) lie(k, k + 1, 1); if (j < ny - 1) lie(k, k + nx, 1); if (i < nx - 1 && j < ny - 1) { lie(k, k + nx + 1, .5); lie(k + 1, k + nx, .5); } if (i < nx - 2) lie(k, k + 2, .34); if (j < ny - 2) lie(k, k + 2 * nx, .34); if (i < nx - 4) lie(k, k + 4, .14); if (j < ny - 4) lie(k, k + 4 * nx, .14); }
    o.normales = function () {
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { k = (j * nx + i) * 3; var a = (j * nx + (i ? i - 1 : 0)) * 3, b = (j * nx + (i < nx - 1 ? i + 1 : i)) * 3, c = ((j ? j - 1 : 0) * nx + i) * 3, d = ((j < ny - 1 ? j + 1 : j) * nx + i) * 3, x1 = P[b] - P[a], y1 = P[b + 1] - P[a + 1], z1 = P[b + 2] - P[a + 2], x2 = P[c] - P[d], y2 = P[c + 1] - P[d + 1], z2 = P[c + 2] - P[d + 2], x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2, m = Math.sqrt(x * x + y * y + z * z) || 1; n[k] = x / m; n[k + 1] = y / m; n[k + 2] = z / m; }
    };
    /* normales adoucies pour le rendu : des plis de tissu, pas de papier */
    o.douces = function () { o.normales(); var s, a; for (var f = 0; f < 2; f++) { s = n.slice(); for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { k = (j * nx + i) * 3; for (a = 0; a < 3; a++) n[k + a] = s[k + a] * 2 + s[k + a - (i ? 3 : 0)] + s[k + a + (i < nx - 1 ? 3 : 0)] + s[k + a - (j ? 3 * nx : 0)] + s[k + a + (j < ny - 1 ? 3 * nx : 0)]; } }
    };
    /* v(x,y,t) → vent [x,y,z] ; onde = force de vague ; g = poids */
    o.pas = function (h, v, onde, poids, frein) {
      o.t += h; o.normales(); var h2 = h * h, w, f, q, c, a, b, dx, dy, dz, e, t, fr = frein || .992;
      for (k = 0; k < N; k++) {
        if (o.fixe[k]) continue; q = k * 3; var x = P[q], y = P[q + 1], z = P[q + 2], vx = (x - Q[q]), vy = (y - Q[q + 1]), vz = (z - Q[q + 2]); w = v(x, y, o.t);
        f = (n[q] * (w[0] - vx / h) + n[q + 1] * (w[1] - vy / h) + n[q + 2] * (w[2] - vz / h)) * 2.6;
        Q[q] = x; Q[q + 1] = y; Q[q + 2] = z; P[q] = x + vx * fr + (n[q] * f + w[0] * .35) * h2; P[q + 1] = y + vy * fr + (n[q + 1] * f + w[1] * .35 - poids) * h2; P[q + 2] = z + vz * fr + (n[q + 2] * f + onde(x, y, o.t)) * h2;
      }
      if (o.pris) for (k = 0; k < N; k++) { if (o.fixe[k]) continue; q = k * 3; dx = o.pris.r[k]; if (dx > 0) { P[q] = mix(P[q], o.pris.x + o.pris.o[q], dx); P[q + 1] = mix(P[q + 1], o.pris.y + o.pris.o[q + 1], dx); P[q + 2] = mix(P[q + 2], .10, dx * .5); } }
      for (e = 0; e < 5; e++) for (c = 0; c < C.length; c++) { t = C[c]; a = t[0] * 3; b = t[1] * 3; dx = P[b] - P[a]; dy = P[b + 1] - P[a + 1]; dz = P[b + 2] - P[a + 2]; f = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; f = (f - t[2]) / f * t[3]; w = o.fixe[t[0]]; q = o.fixe[t[1]]; if (w && q) continue; if (w) { P[b] -= dx * f; P[b + 1] -= dy * f; P[b + 2] -= dz * f; } else if (q) { P[a] += dx * f; P[a + 1] += dy * f; P[a + 2] += dz * f; } else { f *= .5; P[a] += dx * f; P[a + 1] += dy * f; P[a + 2] += dz * f; P[b] -= dx * f; P[b + 1] -= dy * f; P[b + 2] -= dz * f; } }
    };
    o.recentre = function () { var s = [0, 0, 0], v = [0, 0, 0]; for (k = 0; k < N * 3; k++) { s[k % 3] += P[k]; v[k % 3] += P[k] - Q[k]; } for (k = 0; k < N * 3; k++) { var d = s[k % 3] / N - (k % 3 ? 0 : L / 2); P[k] -= d; Q[k] -= d - v[k % 3] / N; } };
    function sh(t, s) { var x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); return x; }
    var pr = g.createProgram(); g.attachShader(pr, sh(35633, VS)); g.attachShader(pr, sh(35632, FS)); g.linkProgram(pr); if (!g.getProgramParameter(pr, 35714)) return null; g.useProgram(pr);
    var bP = g.createBuffer(), bN = g.createBuffer(), bU = g.createBuffer(), bI = g.createBuffer(), att = function (nom, b, k) { var l = g.getAttribLocation(pr, nom); g.bindBuffer(34962, b); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, k, 5126, false, 0, 0); };
    g.bindBuffer(34962, bU); g.bufferData(34962, U, 35044); att('u', bU, 2); g.bindBuffer(34962, bP); g.bufferData(34962, P, 35048); att('p', bP, 3); g.bindBuffer(34962, bN); g.bufferData(34962, n, 35048); att('n', bN, 3); g.bindBuffer(34963, bI); g.bufferData(34963, I, 35044);
    var u = {}; ['M', 'T', 'E', 'o', 't'].forEach(function (m) { u[m] = g.getUniformLocation(pr, m); });
    o.etoffe = function (im) { var c = D.createElement('canvas'), k = petit ? 1024 : 2048, a; c.width = c.height = k; c.getContext('2d').drawImage(im, 0, 0, k, k); g.bindTexture(3553, g.createTexture()); g.pixelStorei(37441, true); g.texImage2D(3553, 0, 6408, 6408, 5121, c); g.generateMipmap(3553); g.texParameteri(3553, 10241, 9987); g.texParameteri(3553, 10240, 9729); g.texParameteri(3553, 10242, 33071); g.texParameteri(3553, 10243, 33071); if ((a = g.getExtension('EXT_texture_filter_anisotropic'))) g.texParameterf(3553, a.TEXTURE_MAX_ANISOTROPY_EXT, 4); };
    /* e = {s: hauteur du drapeau en px, x, y, z : place du centre (px, depuis le milieu), rx, ry, rz, ombre:[dx,dy,force]} */
    o.dessine = function (e) {
      var W = o.w, H = o.h, cx = Math.cos(e.rx || 0), sx = Math.sin(e.rx || 0), cy = Math.cos(e.ry || 0), sy = Math.sin(e.ry || 0), cz = Math.cos(e.rz || 0), sz = Math.sin(e.rz || 0);
      var m = [cz * cy, sz * cy, -sy, cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx, cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx]; o.m = m; o.e = e;
      var c = L / 2 * e.s, X = e.x - m[0] * c, Y = e.y - m[1] * c, Z = (e.z || 0) - m[2] * c, Dd = e.d || Math.max(W, H) * 1.7; o.o = [X, Y, Z, Dd];
      g.viewport(0, 0, cv.width, cv.height); g.clearColor(0, 0, 0, 0); g.clear(16640); g.enable(3042); g.blendFunc(1, 771);
      g.bindBuffer(34962, bP); g.bufferSubData(34962, 0, P); g.bindBuffer(34962, bN); g.bufferSubData(34962, 0, n);
      g.uniformMatrix3fv(u.M, false, m); g.uniform4f(u.E, W, H, e.s, Dd); g.uniform1i(u.t, 0);
      if (e.ombre) { g.disable(2929); for (i = 0; i < 5; i++) { g.uniform3f(u.T, X + e.ombre[0] * (1 + i * .22), Y - e.ombre[1] * (1 + i * .22), Z - 40); g.uniform1f(u.o, e.ombre[2]); g.drawElements(4, I.length, 5123, 0); } }
      g.enable(2929); g.depthFunc(515); g.uniform3f(u.T, X, Y, Z); g.uniform1f(u.o, 0); g.drawElements(4, I.length, 5123, 0);
    };
    o.ecran = function (k) { var q = k * 3, m = o.m, s = o.e.s, x = P[q] * s, y = P[q + 1] * s, z = P[q + 2] * s, X = m[0] * x + m[3] * y + m[6] * z + o.o[0], Y = m[1] * x + m[4] * y + m[7] * z + o.o[1], Z = m[2] * x + m[5] * y + m[8] * z + o.o[2], w = 1 - Z / o.o[3]; return [o.w / 2 + X / w, o.h / 2 - Y / w]; };
    o.taille = function (w, h, dm) { o.w = w; o.h = h; var d = Math.min(devicePixelRatio || 1, dm || 1.5); cv.width = Math.round(w * d); cv.height = Math.round(h * d); };
    o.ok = true;
  }
  var etoffe = null; function drap() { return etoffe || (etoffe = image('drapeau.svg')); }

  /* ---------- 1. l'ouverture : le drapeau claque, une rafale l'arrache, le rider jaillit ---------- */
  var hero = $('.hero');
  if (hero) (function () {
    var ouv = $('.ouv'), cv = $('canvas', ouv), riders = $$('.rider', hero), rider = riders[0], ri = $('img', rider), g = $('.g', hero), reste = $('.r', hero), bas = $('.bas', hero), P = new Poudre($('.neige:not(.ar)', hero)), PA = new Poudre($('.ar', hero)), mot = g.textContent, dr = drap(), T = null, t0 = 0, vole = true, FL = [], jet = 0, W, H, cumul = 0;
    g.setAttribute('role', 'img'); g.setAttribute('aria-label', mot); g.innerHTML = mot.split('').map(function (l) { return '<i aria-hidden="true">' + l + '</i>'; }).join(''); var LT = $$('i', g);
    for (var i = 0; i < (petit ? 46 : 100); i++) FL.push({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * Math.random() * 1.2, p: Math.random() * 6 });
    function mesure() { W = innerWidth; H = innerHeight; if (T) T.taille(ouv.offsetWidth, ouv.offsetHeight, petit ? 1.5 : 1.25); }
    function fini() { vole = false; ouv.remove(); if (T) { var x = T.g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); T = null; } }
    mesure(); addEventListener('resize', mesure);
    /* taille du drapeau à plat : la même que le fond CSS de .ouv, pour que rien ne saute */
    function plat() { var w = ouv.offsetWidth, h = ouv.offsetHeight, fw = Math.max(2.08 * w, 1.80 * h); return { s: fw / 1.35, x: fw / 2 - .05 * fw - w / 2, y: 0 }; }
    Promise.race([Promise.all([prete(dr), prete(ri)]), new Promise(function (f) { setTimeout(f, 2500); })]).then(function () {
      try { if (dr.naturalWidth) { T = new Tissu(cv, petit ? 34 : 46, petit ? 26 : 34); if (!T.ok) T = null; else { T.etoffe(dr); mesure(); T.douces(); T.dessine(plat()); ouv.classList.add('gl'); } } } catch (e) { T = null; }
      if (!T) ouv.classList.add('simple'); t0 = performance.now(); setTimeout(function () { if (vole) fini(); }, 4200);
    });
    var DECH = .80;
    function drapeau(t, dt) {
      var arr = t > DECH, u = t - DECH, e = lim(u / 1.15, 0, 1.3), b = plat(), w = ouv.offsetWidth, h = ouv.offsetHeight, k; cumul += dt; var nx = T.nx, n = 0;
      if (arr) for (k = 0; k < T.ny; k++) T.fixe[k * nx] = u < .05 + .10 * (1 - k / T.ny) ? 1 : 0;
      else for (k = 0; k < T.ny; k++) { T.P[k * nx * 3 + 2] = .035 * Math.sin(t * 11 + k * .22) * Math.min(1, t * 4); }
      var force = arr ? 1 : Math.min(1, t * 3.2);
      while (cumul > 1 / 120 && n++ < 5) { cumul -= 1 / 120; T.pas(1 / 120, function (x, y, s) { return [arr ? 2.2 : 5.5, .5 * Math.sin(s * 5 + x * 4), (arr ? 2.2 : 2.6) * Math.sin(s * 8.5 - x * 5 + y * 2.2)]; }, function (x, y, s) { return force * ((arr ? 20 : 40) * Math.sin(x * 5.6 - s * 15 + 1.1 * Math.sin(y * 2.6 + s * 3)) + (arr ? 6 : 12) * Math.sin(y * 4.6 + x * 2.4 - s * 10)); }, .6); if (arr && u > .15) T.recentre(); }
      T.douces(); var z = 5.6 * Math.pow(e, 1.65), D0 = Math.max(w, h) * 1.7;
      T.dessine({ s: b.s, x: b.x * (1 - pas(0, .8, e)) + w * (petit ? .9 : 1.55) * Math.pow(e, 1.5) * (1 + z * .52), y: h * (.12 * e + .33 * Math.pow(e, 2.1)) * (1 + z), z: -D0 * z, d: D0, rx: -.55 * Math.sin(e * 3.0), ry: -.85 * Math.sin(e * 3.4), rz: .30 * Math.sin(e * 2.6), ombre: arr ? [w * .03, h * .05, .055 * (1 - pas(.2, .7, e))] : null });
      if (e >= 1.28) fini();
    }
    /* le drapeau a sa propre boucle : il s'envole même si on descend tout de suite */
    scene(ouv, function (n, dt) { if (!vole) return false; if (t0) { if (scrollY > 60 && n - t0 < DECH * 1000) t0 = n - DECH * 1000; if (T) drapeau((n - t0) / 1000, dt); else if (n - t0 > 1500) fini(); } });
    scene(hero, function (n, dt) {
      var t = t0 ? (n - t0) / 1000 : 0, p = lim(scrollY / (hero.offsetHeight * .9), 0, 1), k; amorti();
      /* le rider : accroché au bord haut (la frise), il grandit vers nous */
      var r = lim((t - DECH + .05) / 1.25, 0, 1), c = 1.9, back = 1 + (c + 1) * Math.pow(r - 1, 3) + c * Math.pow(r - 1, 2), fl = t > 1.7 ? 1 : 0;
      var s = .40 + .60 * back + fl * .010 * Math.sin((t - 1.7) * .9) + p * (petit ? .30 : .12), x = -mx * (petit ? 8 : 20) - (1 - r) * W * .05 + p * W * (petit ? -.04 : .02);
      var TF = 'translate3d(' + x.toFixed(1) + 'px,0,0) rotate(' + (-11 * Math.pow(1 - r, 2) + mx * 1.1 + fl * .5 * Math.sin((t - 1.7) * .7) - p * 3).toFixed(2) + 'deg) scale(' + s.toFixed(4) + ')'; riders[0].style.transform = riders[1].style.transform = TF;
      /* le mot sort de la neige, lettre après lettre, et s'y enfonce quand on descend */
      for (k = 0; k < LT.length; k++) { var q = lim((t - DECH - .12 - k * .05) / .55, 0, 1), o = 1 - Math.pow(1 - q, 3), ov = Math.sin(q * Math.PI) * .10; LT[k].style.transform = 'translate3d(' + (mx * (petit ? 3 : 7)).toFixed(1) + 'px,' + ((1 - o) * 78 - ov * 60 + p * 42).toFixed(2) + '%,0)'; }
      var a = pas(DECH + .35, DECH + .85, t); reste.style.opacity = bas.style.opacity = a.toFixed(3); reste.style.transform = bas.style.transform = 'translate3d(0,' + ((1 - a) * 26).toFixed(1) + 'px,0)';
      /* la gerbe : là où sont la planche et l'ourlet du manteau */
      P.g.setTransform(1, 0, 0, 1, 0, 0); P.g.clearRect(0, 0, P.c.width, P.c.height); if (PA.l.length || !PA.net) { PA.g.setTransform(1, 0, 0, 1, 0, 0); PA.g.clearRect(0, 0, PA.c.width, PA.c.height); PA.net = !PA.l.length; }
      var bx = rider.offsetLeft + rider.offsetWidth * .36, by = rider.offsetHeight * .56, u = rider.offsetWidth / 1000;
      if (t0 && t > DECH - .08 && jet < 5 && t > DECH - .08 + jet * .09) { jet++; PA.net = 0; gerbe(PA, bx + 60 * u, by - 40 * u, -Math.PI / 2, 2.9, petit ? 16 : 30, 1250 * u, 210 * u); gerbe(P, bx, by + 30 * u, -Math.PI / 2, 2.7, petit ? 6 : 11, 900 * u, 90 * u); }
      if (t > 1.5 && Math.random() < .20 + Math.abs(vent) * .08) P.jette('fumee', bx + (Math.random() - .3) * 300 * u, by - 20 * u * Math.random() + 20 * u, (40 + vent * 60) * (.5 + Math.random()), -20 - Math.random() * 50, (60 + Math.random() * 90) * u, 2.2);
      PA.trace(dt); P.trace(dt); var c2 = P.g; c2.fillStyle = '#fff';
      for (k = 0; k < FL.length; k++) { var f = FL[k]; f.y += dt * (.07 + .10 * f.z) * (1 + (1 - r) * 3); f.x += dt * (.018 + vent * .10 + .02 * Math.sin(t * .7 + f.p)) * f.z; if (f.y > 1.03) { f.y = -.03; f.x = Math.random(); } if (f.x > 1.02) f.x = -.02; if (f.x < -.02) f.x = 1.02; c2.globalAlpha = Math.min(1, .45 + f.z * .35) * a; var d = 1.1 + f.z * (petit ? 2 : 2.8); c2.drawImage(sprite('grain'), f.x * P.w - d, f.y * P.h - d, d * 2, d * 2); }
      c2.globalAlpha = 1;
    });
  })();

  /* ---------- 2. la ligne : le petit rider trace, le doigt mène ---------- */
  var ligne = $('.ligne');
  if (ligne) (function () {
    var cadre = $('.cadre', ligne), cv = $('canvas', ligne), X = cv.getContext('2d'), TR = JSON.parse($('.chemin', ligne).textContent), F = $$('.dit>span', ligne), nom, O, pente, trace, rid = null, d, W, H, z0, z1, L, s = -1, dern = 0, P = { l: [], g: X }, sens = 1, pench = 0, charge = false;
    P.jette = Poudre.prototype.jette; P.trace = Poudre.prototype.trace; F.forEach(function (f) { f.innerHTML = f.innerHTML.replace(/[^\s<>]+(?![^<]*>)/g, '<b>$&</b>'); });
    function taille() {
      W = cadre.clientWidth; H = cadre.clientHeight; var n = W / H < .95 ? 's' : 'l'; d = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      if (n !== nom) { nom = n; O = TR[n]; if (charge) images(); L = [0]; for (var i = 1; i < O.p.length; i++) L[i] = L[i - 1] + Math.hypot(O.p[i][0] - O.p[i - 1][0], O.p[i][1] - O.p[i - 1][1]); }
      z0 = Math.max(W / O.w, H / 1325) * (nom === 's' ? 1.02 : 1); z1 = nom === 's' ? Math.max(W / 560, H / 1500) : Math.max(W / 1560, H / 1150);
    }
    function images() { pente = image('pente-' + nom + '.jpg'); trace = image('trace-' + nom + '.webp'); if (!rid) rid = image('petit.webp'); }
    taille(); addEventListener('resize', taille);
    new IntersectionObserver(function (l, o) { if (l[0].isIntersecting) { charge = true; images(); o.disconnect(); } }, { rootMargin: '1200px 0px' }).observe(ligne);
    function point(q) { q = lim(q, 0, 1) * L[L.length - 1]; var a = 0, b = L.length - 1, m; while (b - a > 1) { m = a + b >> 1; L[m] > q ? b = m : a = m; } var t = (q - L[a]) / (L[b] - L[a] || 1), A = O.p[a], B = O.p[b]; return [mix(A[0], B[0], t), mix(A[1], B[1], t), B[0] - A[0], B[1] - A[1]]; }
    /* où sont posées les phrases (monde) : dans le creux de chaque virage */
    var LIEU = { l: [[.05, 330], [.17, 1215], [.42, 1700]], s: [[.48, 640], [.35, 1530], [.18, 1995]] };
    scene(ligne, function (n, dt) {
      var r = ligne.getBoundingClientRect(), p = lim((H * .55 - r.top) / (r.height - H * .45), 0, 1.0), but = p * (.72 + .28 * p), dv; if (s < 0) s = but; s += (but - s) * (1 - Math.pow(.86, dt * 60)); amorti(); if (!pente || !pente.complete || !pente.naturalWidth) return;
      var qs = s + Math.max(0, s - .80) * .54, c = point(qs), hors = Math.max(0, qs - 1) * L[L.length - 1]; c[1] += hors; var z = mix(z0, z1, pas(.10, .34, s)), k = c[1] < 560 ? mix(.55, 1, c[1] / 560) : mix(1, 1.75, lim((c[1] - 560) / 1900, 0, 1)), vw = W / z, vh = H / z;
      var cy = lim(c[1] - vh * mix(.36, .50, pas(.2, .5, s)) + 0, 0, O.h - vh), cx = lim(mix(O.w * (nom === 's' ? .43 : .5), c[0], nom === 's' ? mix(.75, .32, pas(.12, .3, s)) : .22) + (s > .9 ? (c[0] - mix(O.w * (nom === 's' ? .43 : .5), c[0], nom === 's' ? .32 : .22)) * pas(.9, 1, s) : 0) - vw / 2 + mx * 14, 0, O.w - vw), kp = pente.naturalWidth / O.w;
      if (vw > O.w) cx = (O.w - vw) / 2;
      X.setTransform(d, 0, 0, d, 0, 0); X.globalAlpha = 1; X.drawImage(pente, cx * kp, cy * kp, vw * kp, vh * kp, 0, 0, W, H);
      var ht = s > .95 ? vh : lim(c[1] - 6 - cy, 0, vh); if (ht > 1 && trace.complete && trace.naturalWidth) { var kt = trace.naturalWidth / O.w; X.drawImage(trace, cx * kt, cy * kt, vw * kt, ht * kt, 0, 0, W, ht * z); }
      dv = (s - dern) * L[L.length - 1] / dt; dern = s; var bx = (c[0] - cx) * z, by = (c[1] - cy) * z, va = Math.abs(dv), h = 78 * k * z, dir = c[2] > 0 ? 1 : -1, q = Math.min(1, va / 900);
      sens += (dir - sens) * Math.min(1, dt * 7); pench += (lim(c[2] / (Math.abs(c[3]) + 4), -1.4, 1.4) * 9 - pench) * Math.min(1, dt * 6);
      /* ombre longue (soleil à droite), rider, poudre */
      if (rid.complete && rid.naturalWidth && by > -h && by < H + h * 2) {
        var rw = h * rid.naturalWidth / rid.naturalHeight, f = Math.abs(sens) < .25 ? .25 * (sens < 0 ? -1 : 1) : sens;
        X.save(); X.globalAlpha = .34; X.transform(.35, .42, 2.0, -.40, bx - h * .06, by - h * .03); X.fillStyle = '#54779f'; X.beginPath(); X.ellipse(0, -h * .46, h * .20, h * .50, 0, 0, 7); X.fill(); X.restore();
        var tot = va * dt * .020 + (va > 60 ? .5 : 0), a = Math.atan2(-c[3], -c[2]); while (tot > Math.random()) { tot--; var g = Math.random() < .5, v = 40 + va * .14; P.jette(g ? 'bouffee' : 'grain', bx + (Math.random() - .5) * h * .3, by - h * .04, Math.cos(a - .5 * dir + (Math.random() - .5)) * v * z, Math.sin(a - .5 * dir) * v * z * .6 - (30 + Math.random() * 90) * k * z, g ? h * (.12 + Math.random() * .26) : 1 + Math.random() * 2.4 * k, .5 + Math.random() * .7); }
        X.save(); X.translate(bx, by); X.rotate((pench * .017) + Math.sin(n / 260) * .012); X.scale(-f, 1); X.drawImage(rid, -rw * .56, -h * .97, rw, h); X.restore();
        X.globalAlpha = .9; X.drawImage(sprite('bouffee'), bx - h * .42, by - h * .30, h * .84, h * .52);
      }
      P.d = d; P.trace(dt); X.globalAlpha = 1;
      F.forEach(function (e, i) { var l = LIEU[nom][i], y = (l[1] - cy) * z, on = i ? c[1] > l[1] - 420 : r.top < H * .56, bd = nom === 's' ? 20 : 48; e.style.transform = 'translate3d(' + lim((l[0] * O.w - cx) * z, bd, Math.max(bd, W - bd - e.offsetWidth)).toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translateY(-50%)'; if (e.on !== on) { e.on = on; e.classList.toggle('la', on); } });
    }, '10% 0px');
    $$('b', ligne).forEach(function (b) { b.style.setProperty('--k', [].indexOf.call($$('b', b.closest('span')), b)); });
  })();

  /* le rider jaune sort de la pente et vient se poser sur le drapeau, porte « занятия » */
  var jaune = $('.door .jaune');
  if (jaune) (function () { var pic = jaune.parentElement, v = 0, ce = $('.ombre', pic);
    scene(pic, function () { var r = pic.getBoundingClientRect(), b = lim((innerHeight * 1.5 - r.top) / (innerHeight * 1.08), 0, 1); v += (b - v) * .16; var q = 1 - v, e = q * q * (petit ? .8 : 1);
      jaune.style.transform = 'translate3d(' + (e * innerWidth * .98 - mx * 6).toFixed(1) + 'px,' + (-e * innerHeight * .62 - Math.sin(q * 3.14) * 30).toFixed(1) + 'px,0) rotate(' + (e * 26).toFixed(2) + 'deg) scale(' + (1 + e * .7).toFixed(3) + ')'; ce.style.opacity = (v * v * v).toFixed(3); ce.style.transform = 'translate3d(' + (e * 260).toFixed(0) + 'px,' + (-e * 120).toFixed(0) + 'px,0)'; }, '60% 0px');
  })();

  /* ---------- 3. la fin : le drapeau planté, on l'attrape, on appelle l'équipe ---------- */
  var mat = $('.mat');
  if (mat) (function () {
    var pied = $('footer'), cv = $('canvas', mat), sn = $('.poudre', pied), T = null, dr = drap(), P = null, cumul = 0, W, H, pose = { s: 1 }, pris = null, dep = null, elan = 0, t = 0, eq = $('.equipe', pied), im = $('img', eq), pass = 0, cote = 1, passe = false, plante = 0, dit = $('.secoue', pied), btn = $('.call .btn', pied), secousse = 0, survol = null;
    function mesure() { W = cv.clientWidth || cv.offsetWidth; H = cv.offsetHeight; if (T) T.taille(W, H, petit ? 1.5 : 1.5); pose = { s: H * (petit ? .60 : .60), x: 0, y: H * .06, z: 0, ry: .16, d: H * 3.2 }; pose.x = -W / 2 + W * (petit ? .10 : .10) + pose.s * 1.35 / 2; }
    function monte() { if (T || !dr.naturalWidth) return; try { T = new Tissu(cv, petit ? 28 : 34, petit ? 20 : 25); } catch (e) { T = null; } if (!T || !T.ok) { T = null; dr = {}; mat.classList.add('fixe'); return; } T.etoffe(dr); mesure(); mat.classList.add('gl'); P = new Poudre(sn); }
    addEventListener('resize', mesure); mesure();
    new IntersectionObserver(function (l, o) { if (l[0].isIntersecting) { prete(dr).then(monte); o.disconnect(); } }, { rootMargin: '500px 0px' }).observe(pied);
    var loc = function (e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    function vers(x, y) { return [(x - W / 2 - (pose.x - pose.s * 1.35 / 2)) / pose.s / Math.cos(pose.ry), -(y - H / 2 + pose.y) / pose.s]; }
    cv.addEventListener('pointerdown', function (e) {
      if (!T) return; var q = loc(e), m = 1e9, k, b = 0, s; for (k = 0; k < T.nx * T.ny; k++) { s = T.ecran(k); var dd = Math.hypot(s[0] - q[0], s[1] - q[1]); if (dd < m) { m = dd; b = k; } } if (m > pose.s * .28) return;
      var N = T.nx * T.ny, r = new Float32Array(N), o = new Float32Array(N * 3), bx = T.P[b * 3], by = T.P[b * 3 + 1], v = vers(q[0], q[1]); for (k = 0; k < N; k++) { var i = k % T.nx - b % T.nx, j = (k / T.nx | 0) - (b / T.nx | 0), f = 1 - Math.hypot(i, j) / 3.4; if (f > 0) { r[k] = Math.min(1, f * 1.5) * .85; o[k * 3] = T.P[k * 3] - bx; o[k * 3 + 1] = T.P[k * 3 + 1] - by; } }
      T.pris = pris = { x: v[0], y: v[1], r: r, o: o }; dep = q; elan = 0; mat.classList.add('tenu'); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    });
    cv.addEventListener('pointermove', function (e) { var q = loc(e); if (pris) { var v = vers(q[0], q[1]), a = Math.hypot(v[0], v[1] - .3), mxl = 1.42; if (a > mxl) { v[0] *= mxl / a; v[1] = .3 + (v[1] - .3) * mxl / a; } pris.x = v[0]; pris.y = v[1]; elan += Math.hypot(q[0] - dep[0], q[1] - dep[1]) / pose.s; dep = q; } else { survol = vers(q[0], q[1]); survol[2] = lim(e.movementX || 0, -30, 30); survol[3] = 1; } }, { passive: true });
    /* au doigt : un balayage vertical vif fait défiler la page ; tenir le tissu ou le tirer de côté le garde en main */
    var d0 = null; cv.addEventListener('touchstart', function (e) { d0 = [e.touches[0].clientX, e.touches[0].clientY, e.timeStamp, 0]; }, { passive: true });
    cv.addEventListener('touchmove', function (e) { if (!pris || !d0 || !e.cancelable) return; if (!d0[3]) { var dx = Math.abs(e.touches[0].clientX - d0[0]), dy = Math.abs(e.touches[0].clientY - d0[1]); d0[3] = dx > dy * .6 || e.timeStamp - d0[2] > 140 ? 1 : 2; } if (d0[3] === 1) e.preventDefault(); }, { passive: false });
    var lache = function () { if (T) T.pris = null; pris = null; mat.classList.remove('tenu'); }; ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, lache); });
    function appelle() { if (passe) return; passe = true; pass = 0; cote = -cote; secousse = 1; dit.classList.add('oui'); btn.classList.add('appel'); setTimeout(function () { btn.classList.remove('appel'); }, 2600);
      for (var k = 0; k < (petit ? 14 : 26); k++) { var s = T.ecran(Math.random() * T.nx * T.ny | 0), r = cv.getBoundingClientRect(), f = pied.getBoundingClientRect(); P.jette('croix', s[0] + r.left - f.left, s[1] + r.top - f.top, (Math.random() - .35) * 620, -160 - Math.random() * 420, pose.s * (.022 + Math.random() * .03), 2.4 + Math.random()); } }
    /* la porte pour les tests et le clavier : l'appel est aussi un vrai bouton */
    dit.addEventListener('click', function () { if (T) { secousse = 1.4; appelle(); } });
    scene($('.fin', pied), function (n, dt) {
      if (!T) return; t += dt; amorti(); cumul += dt; var i = 0, r = mat.getBoundingClientRect(), f = pied.getBoundingClientRect();
      if (!plante && f.top < innerHeight * .55) { plante = n; } var a = plante ? lim((n - plante) / 520, 0, 1) : 0, ch = 1 - a * a, y = plante ? -ch * innerHeight * .9 + (a >= 1 ? Math.sin((n - plante - 520) / 45) * 7 * Math.exp(-(n - plante - 520) / 160) : 0) : -innerHeight * .9; mat.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0) rotate(' + (a >= 1 ? Math.sin((n - plante - 520) / 70) * 2.2 * Math.exp(-(n - plante - 520) / 320) : ch * -7).toFixed(2) + 'deg)';
      var px0 = r.left - f.left + W * .10, py0 = r.top - f.top - y + H * .97; if (a >= 1 && !mat.pl) { mat.pl = 1; secousse = 1; gerbe(P, px0, py0, -Math.PI / 2, 2.4, petit ? 26 : 50, pose.s * 1.7, pose.s * .24); }
      var raf = .72 + .28 * Math.sin(t * .8) + .2 * Math.sin(t * 2.1); secousse *= .985;
      while (cumul > 1 / 120 && i++ < 5) { cumul -= 1 / 120; T.pas(1 / 120, function (x, y, s) { var w = [3.6 * raf + 2.4 * secousse, .25 * Math.sin(s * 2 + x * 3), 1.5 * raf * Math.sin(s * 4.6 - x * 5 + y * 2)]; if (survol && survol[3] > .05) { var dd = Math.hypot(x - survol[0], y - survol[1]); if (dd < .3) { w[0] += survol[2] * .5 * survol[3]; w[2] += 9 * survol[3] * (1 - dd / .3); } } return w; }, function (x, y, s) { return (13 * raf + 22 * secousse) * Math.sin(x * 6.4 - s * 9.5 + 1.2 * Math.sin(y * 3 + s * 1.7)) * Math.min(1, x * 2.4); }, 1.5, .990); }
      if (survol) survol[3] *= .9; T.douces(); T.dessine(pose);
      if (pris && elan > 1.5) appelle(); if (pris && Math.random() < .3 && elan > .4) { var q = T.ecran(Math.random() * T.nx * T.ny | 0); P.jette('grain', q[0] + r.left - f.left, q[1] + r.top - f.top, (Math.random() - .5) * 200, -80 * Math.random(), 1.5 + Math.random() * 3, 1.2); }
      /* l'équipe arrive : le rider jaune traverse la crête, derrière le drapeau */
      if (passe) { pass += dt / (petit ? 1.75 : 1.5); var u = pass, ew = eq.clientWidth, h = im.offsetHeight, x, yy; if (petit) { x = cote > 0 ? mix(-h, ew + h, u) : mix(ew + h, -h, u); yy = h * .06 * Math.sin(u * 9.4); } else { var uu = cote > 0 ? 1 - u : u; x = mix(ew + h * .6, ew * .43, uu); yy = h * (.10 + .04 * Math.sin(u * 12)) + pas(.50, .96, uu) * h * 1.15; } im.style.opacity = 1; im.style.transform = 'translate3d(' + (x - im.offsetWidth / 2).toFixed(1) + 'px,' + yy.toFixed(1) + 'px,0) scaleX(' + (cote > 0 ? -1 : 1) + ') rotate(' + (-8 + 16 * u).toFixed(1) + 'deg)'; var er = eq.getBoundingClientRect(); gerbe(P, x + er.left - f.left, er.bottom - f.top + yy - h * .12, cote > 0 ? -2.5 : -.6, 1.1, petit ? 2 : 4, h * 1.5, h * .24); if (pass >= 1) { passe = false; im.style.opacity = 0; elan = 0; } }
      P.g.setTransform(1, 0, 0, 1, 0, 0); P.g.clearRect(0, 0, P.c.width, P.c.height); P.trace(dt, 0);
    }, '20% 0px');
  })();

  /* ---------- cours : le drapeau se tisse, puis s'ouvre sur la photo ---------- */
  var tis = $('.tisse');
  if (tis) (function () {
    var c = tis.getContext('2d'), sec = tis.parentElement, ph = $('.ph', sec), W, H, d, t0 = 0, B, nx, ny, ku = 1, TU = [];
    function taille() { W = tis.clientWidth; H = tis.clientHeight; d = Math.min(devicePixelRatio || 1, 1.5); tis.width = W * d; tis.height = H * d; B = petit ? 30 : 44; ku = B / 74; tuiles(); nx = Math.ceil(W / B); ny = Math.ceil(H / B); }
    taille(); addEventListener('resize', function () { taille(); if (!t0 || performance.now() - t0 > 2600) dessine(9); });
    /* une maille = un ruban de fils ; deux sens, peints une fois */
    function tuiles() { TU = [1, 0].map(function (v) { var q = D.createElement('canvas'), x = q.getContext('2d'), n = q.width = q.height = Math.round(B * d), k; x.fillStyle = '#d60033'; x.fillRect(0, 0, n, n); if (!v) { x.translate(0, n); x.rotate(-Math.PI / 2); } for (k = 0; k < n; k += 3 * d) { x.fillStyle = 'rgba(70,0,18,' + (.16 + .18 * Math.random()).toFixed(2) + ')'; x.fillRect(k, 0, 1.1 * d, n); x.fillStyle = 'rgba(255,150,170,' + (.10 + .12 * Math.random()).toFixed(2) + ')'; x.fillRect(k + 1.6 * d, 0, .9 * d, n); } var g = x.createLinearGradient(0, 0, n, 0); g.addColorStop(0, 'rgba(70,0,16,.20)'); g.addColorStop(.3, 'rgba(255,110,140,.12)'); g.addColorStop(.6, 'rgba(255,90,120,.06)'); g.addColorStop(1, 'rgba(60,0,14,.24)'); x.fillStyle = g; x.fillRect(0, 0, n, n); return q; }); }
    function bande(x, y, w, h, vert) { if (w <= 0 || h <= 0) return; var q = TU[vert ? 0 : 1]; c.drawImage(q, 0, 0, vert ? q.width : Math.max(1, Math.min(q.width, w * d)), vert ? q.height : q.height, x, y, w, h); }
    function plis(t) { c.globalCompositeOperation = 'source-atop'; var g = c.createLinearGradient(0, 0, W, W * .22), k, n = petit ? 7 : 14; for (k = 0; k <= n; k++) { var u = k / n, v = Math.sin(u * 17 + 1.2 * Math.sin(u * 5) + t * .5); g.addColorStop(u, v > 0 ? 'rgba(255,190,200,' + (v * .17).toFixed(3) + ')' : 'rgba(50,0,14,' + (-v * .30).toFixed(3) + ')'); } c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }
    function dessine(t) {
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); var i, j, r = ph.getBoundingClientRect(), s = sec.getBoundingClientRect(), X = r.left - s.left, Y = r.top - s.top, XX = X + r.width, YY = Y + r.height, cote = X > 20;
      var V = [], Z = []; for (i = 0; i < nx; i++) V[i] = 1 - Math.pow(1 - lim((t - i * .022 * ku) / .62, 0, 1), 3); for (j = 0; j < ny; j++) Z[j] = 1 - Math.pow(1 - lim((t - .10 - j * .035 * ku) / .66, 0, 1), 3);
      for (i = 0; i < nx; i++) bande(i * B, 0, B, V[i] * H, true);
      for (j = 0; j < ny; j++) { var l = Z[j] * W; for (i = 0; i < nx && i * B < l; i++) if ((i + j) % 2) bande(i * B, j * B, Math.min(B, l - i * B) + .5, B, false); }
      /* la photo : les fils se retirent un à un */
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var x = i * B, y = j * B; if (x + B <= X + 1 || x >= XX || y + B <= Y + 1 || y >= YY) continue; var q = pas(0, 1, (t - .95 - (cote ? (nx - i) * .035 : i * .03) * ku - j * .03 * ku - ((i + j) % 2) * .12) / .34); if (q <= 0) continue; var x0 = Math.max(x, X), y0 = Math.max(y, Y), x1 = Math.min(x + B, XX), y1 = Math.min(y + B, YY); if ((i + j) % 2) c.clearRect(x0, y0, (x1 - x0) * q + .6, y1 - y0 + .6); else c.clearRect(x0, y0, x1 - x0 + .6, (y1 - y0) * q + .6); }
      plis(t);
      /* les croix se brodent dans le rouge, en bordure */
      var m = 0; for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var xx = i * B + B / 2, yy = j * B + B / 2, bord = cote && ((xx > X - B * 2.1 && xx < X - B && j % 3 === 1) || (j === 1 || j === ny - 2) && xx < X - B && i % 3 === 1 && yy + B < H); if (!bord) continue; q = lim((t - 1.05 - (m++ % 9) * .06 - j * .03 * ku) / .4, 0, 1); q = q < 1 ? q * (1 + 1.4 * (1 - q)) : 1; if (q <= 0) continue; c.save(); c.translate(xx, yy); c.rotate((i * 7 + j * 3) % 5 * .26 + (1 - q) * 1.2); var k = B * .58 * q; c.drawImage(sprite('croix'), -k, -k, 2 * k, 2 * k); c.restore(); }
    }
    var im = $('img', ph); Promise.race([prete(im), new Promise(function (f) { setTimeout(f, 1200); })]).then(function () { t0 = performance.now(); (function tour(n) { var t = (n - t0) / 1000; dessine(t); if (t < 2.8) requestAnimationFrame(tour); })(t0); });
  })();

  /* ---------- freeride : il descend la crête et passe derrière le titre ---------- */
  var crete = $('.crete');
  if (crete) (function () {
    var plan = $('.plan', crete), sk = $('.sk', plan), fond = $('.fond', plan), P = new Poudre($('.neige', crete)), t0 = 0, dist = 0, avant = 0, pt = $('.tx', crete), soleil = $('.soleil', plan);
    Promise.race([Promise.all([prete(sk), prete(fond)]), new Promise(function (f) { setTimeout(f, 2500); })]).then(function () { t0 = performance.now(); crete.classList.add('go'); });
    scene(crete, function (n, dt) {
      var t = t0 ? (n - t0) / 1000 : 0, p = lim(scrollY / crete.offsetHeight, 0, 1), a = lim((t - .15) / 1.9, 0, 1), e = 1 - Math.pow(1 - a, 3), w = plan.offsetWidth, h = plan.offsetHeight; amorti();
      dist = -(1 - e) * .50 + p * p * .62 + .0025 * Math.sin(t * 1.1) * a; var v = Math.abs(dist - avant) / dt; avant = dist; var ox = -mx * 10, oy = -my * 5 + p * h * .10;
      plan.style.transform = 'translate3d(' + ox.toFixed(1) + 'px,' + oy.toFixed(1) + 'px,0) scale(' + (1.07 - .04 * e).toFixed(4) + ')';
      sk.style.transform = 'translate3d(' + (dist * w - mx * 5).toFixed(1) + 'px,' + (dist * w * .655).toFixed(1) + 'px,0) rotate(' + ((1 - e) * -5 + Math.sin(t * 1.7) * .35).toFixed(2) + 'deg)'; soleil.style.opacity = (.75 + .25 * Math.sin(t * .9)).toFixed(3);
      var r = plan.getBoundingClientRect(), s = crete.getBoundingClientRect(), fx = r.left - s.left + r.width * (.45 + dist), fy = r.top - s.top + r.width * (.398 + dist * .655), q = w / 1440, k = Math.min(petit ? 5 : 9, v * 9 + .25 + Math.random() * .3);
      while (k > Math.random()) { k--; var g = Math.random(), V = (120 + 900 * Math.min(1, v)) * q; P.jette(g < .6 ? 'fumee' : g < .7 ? 'bouffee' : 'grain', fx + (Math.random() - .8) * 90 * q, fy - (Math.random() * .6) * 40 * q, -V * (.3 + Math.random() * .8), -V * (.35 + Math.random() * .55), g < .7 ? (24 + Math.random() * 60) * q : 1 + Math.random() * 2.6, .8 + Math.random() * 1.1); }
      if (Math.random() < .45) { var c = Math.random() * .42; P.jette('fumee', r.left - s.left + r.width * c, r.top - s.top + r.width * (.092 + c * .70), -20 + 130 * Math.random(), -50 - 60 * Math.random(), (30 + Math.random() * 60) * q, 2); }
      P.g.setTransform(1, 0, 0, 1, 0, 0); P.g.clearRect(0, 0, P.c.width, P.c.height); P.trace(dt);
    });
  })();

  /* corniche : on avance vers elle en descendant */
  var co = $('.field.relief'); if (co) { co.relief = { avance: 0, x: .80, y: .42 }; var pc = 0; scene(co, function () { var r = co.getBoundingClientRect(), b = lim((innerHeight - r.top) / (innerHeight + r.height), 0, 1); pc += (b - pc) * .14; co.relief.avance = pc * .42; }); }

  /* ---------- arrivées : seulement ce qui est encore sous l'écran ---------- */
  var arr = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('la'); arr.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  $$('main h2,.door>p,.door>.txt,.door.b .pic,.wtx,.summer>*,.prices li,.duo .pic,.duo article p,.lvl,.prog li,.tours li,.ttx,.stay dl>div,.big,.foot dl>div').forEach(function (e) {
    if (e.closest('.hero,.crete,.split') || e.getBoundingClientRect().top < innerHeight) return; var i = [].indexOf.call(e.parentElement.children, e); if (/^(LI|ARTICLE|DIV)$/.test(e.tagName)) e.style.setProperty('--d', Math.min(i, 5) * .07 + 's'); e.classList.add('av'); arr.observe(e);
  });
})();
