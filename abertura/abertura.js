// A abertura do site: a marca Porta em volume, sobre a água. A moeda entra pela porta; a rolagem enche o fio de luz.
// Cena nascida no portfólio do mesmo autor. Sem WebGL, ou com "reduzir movimento", fica a foto da própria cena.
(() => {
const T = window.THREE, filme = document.getElementById('filme'), cv = document.getElementById('cena'), raiz = document.documentElement;
if (!T || !T.Reflector) return;
let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: location.search.includes('foto') }); } catch { return; }
if (!R.capabilities.isWebGL2) return;
const { min, max, sin, cos, PI, exp } = Math, lim = x => min(1, max(0, x)), ss = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
const lin = h => new T.Color(h).convertSRGBToLinear(), V = (x, y, z) => new T.Vector3(x, y, z);
R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping;
const cena = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .1, 400);

/* dois estúdios: o que o metal reflete de noite e de manhã */
const estudio = dia => { const e = new T.Scene(), g = new T.BoxGeometry(1, 1, 1), p = new T.PMREMGenerator(R), add = (c, i, x, y, z, w, h, d) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(i) })); m.position.set(x, y, z); m.scale.set(w, h, d); e.add(m); };
  e.background = lin(dia ? '#8ea6e6' : '#0a1236'); if (dia) e.background.multiplyScalar(.75);
  add('#ffffff', dia ? 9 : 15, 0, 11, 0, 9, .2, 2.4); add(dia ? '#ffffff' : '#c8d6ff', dia ? 6 : 9, -9, 5, 4, .2, 6, 6); add('#ffb978', dia ? 5 : 7, 10, 1, 2, .2, 8, 2.2); add('#5f82ff', dia ? 1.5 : 5, 6, 2, -9, 8, 5, .2); add('#ffffff', 2.4, -5, 1, 11, .6, 9, .2); add(dia ? '#ffffff' : '#aebcff', dia ? .5 : .85, 2, 6, 13, 16, 7, .2); add(dia ? '#6f8ae0' : '#6f86e8', .55, -13, 0, 1, .2, 12, 12); add(dia ? '#dfe7ff' : '#2a48b8', 1.4, 0, -7, 0, 14, .2, 14);
  const t = p.fromScene(e, .015).texture; p.dispose(); return t; };
const luzes = [estudio(false), estudio(true)], chave = new T.DirectionalLight(0xffffff, 1.1); chave.position.set(-6, 10, 8); cena.add(chave);

/* céu */
const ceu = new T.Mesh(new T.SphereGeometry(180, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { alto: { value: new T.Color() }, meio: { value: new T.Color() }, hor: { value: new T.Color() }, foco: { value: V(.3, 0, -1) }, dia: { value: 0 } },
  vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 alto,meio,hor,foco;uniform float dia;void main(){vec3 n=normalize(d);float y=max(n.y,0.),l=max(0.,dot(normalize(vec3(n.x,0.,n.z)),normalize(foco)));l=l*l*l;vec3 c=mix(meio,alto,smoothstep(0.,.34,y+(1.-l)*.16));vec3 noite=c+hor*exp(-y*24.)*(.1+.6*l)+meio*exp(-y*4.5)*l*.6;c=mix(noite,mix(c,hor,exp(-y*7.)*(.45+.5*l)),dia);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.004;gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n}` })); ceu.renderOrder = -2; cena.add(ceu);
/* estrelas, e Órion entre elas */
const ponto = (lista, tam) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(lista.flat(), 3)); return new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: tam, sizeAttenuation: false, transparent: true, opacity: .8, depthWrite: false, fog: false })); };
let k = 7; const r01 = () => (k = k * 16807 % 2147483647) / 2147483647, estrelas = ponto([...Array(420)].map(() => { const a = (r01() - .5) * 2.6, y = .04 + r01() * .62; return [sin(a) * 150 * cos(y), 150 * sin(y), -150 * cos(a) * cos(y)]; }), 1.6); cena.add(estrelas);
const O = [[610, 70], [790, 96], [672, 250], [704, 238], [736, 226], [632, 412], [812, 388]].map(([x, y]) => [(x - 706) * .062, (240 - y) * .062, 0]), orion = new T.Group(), oP = ponto(O, 4), oL = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 2, 2, 5, 1, 4, 4, 6, 2, 3, 3, 4, 0, 1].flatMap(i => O[i]), 3)), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2, depthWrite: false })); orion.add(oP, oL); cena.add(orion); for (const o of [estrelas, oP, oL]) o.layers.set(1); cam.layers.enable(1); // a água não reflete estrelas

/* a marca, na medida exata do desenho */
const G = new T.Group(), E = new T.Group(); G.add(E); cena.add(G);
const K = .083, X = x => (x - 32) * K, Y = y => (32 - y) * K, pt = [], arco = (cx, cy, a, b) => { for (let i = 0; i <= 22; i++) { const t = mix(a, b, i / 22); pt.push(V(X(cx + 17 * cos(t)), Y(cy - 17 * sin(t)), 0)); } };
pt.push(V(X(56), Y(28), 0)); arco(39, 25, 0, PI / 2); arco(25, 25, PI / 2, PI); arco(25, 39, PI, PI * 1.5); pt.push(V(X(28), Y(56), 0));
const curva = new T.CatmullRomCurve3(pt, false, 'centripetal'), gr = 3.5 * K, malha = (g, m, x, y, z, p) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
const metal = new T.MeshPhysicalMaterial({ color: lin('#c4cdea'), metalness: .92, roughness: .14, clearcoat: 1, clearcoatRoughness: .05 }); malha(new T.TubeGeometry(curva, 240, gr, 48), metal, 0, 0, 0, E); for (const p of [pt[0], pt[pt.length - 1]]) malha(new T.SphereGeometry(gr, 48, 32), metal, p.x, p.y, 0, E);
const fioG = new T.TubeGeometry(curva, 240, .036, 10), fioM = new T.MeshBasicMaterial({ toneMapped: false }), trilho = new T.MeshBasicMaterial({ transparent: true, opacity: .55 }), fio = malha(fioG, fioM, 0, 0, gr * 1.0, E), cheio = fioG.index.count; malha(fioG.clone(), trilho, 0, 0, gr * .985, E);
const M = new T.Group(), RM = 10.5 * K; E.add(M);
const azul = new T.MeshPhysicalMaterial({ metalness: .78, roughness: .17, clearcoat: 1, clearcoatRoughness: .06, emissiveIntensity: .32 }), face = malha(new T.CylinderGeometry(RM, RM, .2, 128), azul, 0, 0, 0, M); face.rotation.x = PI / 2; const frisoM = new T.MeshBasicMaterial({ color: lin('#e4ebff'), toneMapped: false });
for (const z of [-1, 1]) { malha(new T.TorusGeometry(RM * .9, .035, 16, 128), azul, 0, 0, z * .1, M); malha(new T.TorusGeometry(RM * .62, .014, 8, 96), frisoM, 0, 0, z * .105, M); }
{ const s = new T.InstancedMesh(new T.BoxGeometry(.022, .03, .17), azul, 90), o = new T.Object3D(); for (let i = 0; i < 90; i++) { const a = i / 90 * PI * 2; o.position.set(cos(a) * RM, sin(a) * RM, 0); o.rotation.z = a + PI / 2; o.updateMatrix(); s.setMatrixAt(i, o.matrix); } s.frustumCulled = false; M.add(s); }
const fim = V(X(46), Y(46), 0), caminho = new T.CatmullRomCurve3([V(-3.2, 1.6, -9), V(-1.1, .5, -4.2), V(0, .05, 0), V(.95, -.15, 2.3), V(1.75, -.75, 1.9), fim]);
/* clarão suave atrás da marca */
const halo = new T.Mesh(new T.PlaneGeometry(16, 16), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { cor: { value: new T.Color() }, f: { value: 1 } }, vertexShader: 'varying vec2 u;varying float y;void main(){u=uv*2.-1.;y=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;varying float y;uniform vec3 cor;uniform float f;void main(){float a=pow(max(0.,1.-length(u)),2.2)*smoothstep(0.,3.2,y);gl_FragColor=vec4(cor*a*f,1.);\n#include <encodings_fragment>\n}' })); halo.position.z = -3; halo.renderOrder = -1; G.add(halo);

/* água */
const agua = new T.Reflector(new T.PlaneGeometry(360, 360), { textureWidth: 1024, textureHeight: 640, clipBias: .002, multisample: 2, shader: { uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, t: { value: 0 }, base: { value: new T.Color() }, longe: { value: new T.Color() }, forca: { value: .7 }, limpo: { value: 0 } },
  vertexShader: 'uniform mat4 textureMatrix;varying vec4 u4;varying vec3 w;void main(){u4=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float t,forca,limpo;uniform vec3 base,longe;varying vec4 u4;varying vec3 w;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.6+ns(p*2.1+3.)*.28+ns(p*4.3+7.)*.12;}
void main(){vec2 p=w.xz;float d=length(cameraPosition-w);vec2 n=vec2(fb(p*vec2(.9,2.4)+vec2(t*.1,t*.16)),fb(p*vec2(1.1,2.9)+vec2(7.-t*.09,t*.13)))-.5;vec4 k0=u4;k0.xy+=n*vec2(.4,1.4)*k0.w*.045;vec3 c=vec3(0.);for(int i=0;i<4;i++){vec4 k=k0;k.y+=float(i)*k0.w*.0055;c+=min(texture2DProj(tDiffuse,k).rgb,vec3(1.6));}c*=.25;c=mix(base*(1.+n.x*.5),c,forca*(1.-limpo*smoothstep(2.2,6.5,w.z)));c=mix(c,longe,1.-exp(-d*.006));gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n}` } }); agua.rotation.x = -PI / 2; cena.add(agua);

/* noite e manhã */
const CORES = [{ alto: '#050919', meio: '#24368f', hor: '#8ea4f0', base: '#070d26', longe: '#1a2866', forca: .62, halo: '#7f93ea', f: .2, fio: '#b9cbff', trilho: '#1b2a66', azul: '#7f9dff', em: '#2f55e8', e: .34, env: 1.75, est: .8, exp: 1.05 },
  { alto: '#7f9ef6', meio: '#b9cbff', hor: '#fdeee0', base: '#a9bcf6', longe: '#d6e0ff', forca: .55, halo: '#ffffff', f: 0, fio: '#2343d6', trilho: '#8c9bd0', azul: '#2f55ee', em: '#1b3fd6', e: .3, env: 1.15, est: 0, exp: .95 }];
let dia = -1; function pintar() { const d = getComputedStyle(raiz).getPropertyValue('--dia').trim() === '1' ? 1 : 0; if (d === dia) return; dia = d; const c = CORES[d], u = ceu.material.uniforms, a = agua.material.uniforms; for (const n of ['alto', 'meio', 'hor']) u[n].value.copy(lin(c[n])); a.base.value.copy(lin(c.base)); a.longe.value.copy(lin(c.longe)); a.forca.value = c.forca;
  halo.material.uniforms.cor.value.copy(lin(c.halo)); halo.material.uniforms.f.value = c.f; fioM.color.copy(lin(c.fio)); trilho.color.copy(lin(c.trilho)); azul.color.copy(lin(c.azul)); azul.emissive.copy(lin(c.em)); azul.emissiveIntensity = c.e; cena.environment = luzes[d]; metal.envMapIntensity = c.env; azul.envMapIntensity = d ? .9 : .8; u.dia.value = d; estrelas.material.opacity = c.est; oP.material.opacity = d ? .95 : .9; oL.material.opacity = d ? .5 : .22; R.toneMappingExposure = c.exp; acorda(); }

/* quadro */
let W = 0, H = 0, dpr = 0, alto = false, teto = min(devicePixelRatio || 1, 1.5), lado = 1;
function medir() { const w = cv.clientWidth, h = cv.clientHeight, p = min(devicePixelRatio || 1, teto); lado = raiz.dir === 'rtl' ? -1 : 1; if (w === W && h === H && p === dpr) return; W = w; H = h; dpr = p; R.setPixelRatio(p); R.setSize(w, h, false); cam.aspect = w / h; alto = w / h < 1; cam.updateProjectionMatrix(); }
const foto = new URLSearchParams(location.search).get('foto'); // só para tirar as fotos da própria cena
let s = 0, mx = 0, my = 0, ax = 0, ay = 0, t = foto ? 9 : 0;
addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
const rolagem = () => lim((scrollY - filme.offsetTop) / max(1, filme.offsetHeight - innerHeight));
function passo(dt) {
  t += dt; s += (rolagem() - s) * (1 - exp(-dt * 7)); ax += (mx - ax) * min(1, dt * 3); ay += (my - ay) * min(1, dt * 3);
  const ent = lim((t - .25) / 3.1), q = ent * ent * (3 - 2 * ent), perto = ss(.12, .95, s); caminho.getPoint(q, M.position); M.rotation.set(0, (1 - ss(1.3, 3.5, t)) * 9 + perto * PI * 2, 0); M.scale.setScalar(max(.001, ss(.1, .8, t)));
  fio.geometry.setDrawRange(0, Math.floor(cheio * max(.0, ss(3.2, 4.6, t) * .16 + ss(.1, .8, s) * .84) / 6) * 6);
  const dist = (alto ? mix(17.5, 16.2, perto) / min(1, max(.8, W / H / .46)) : mix(12.6, 10.2, perto) * max(1, 1.45 / (W / H))), ox = alto ? 0 : lado * mix(2.75, 2.45, perto) * min(1.15, max(.8, W / H / 1.6));
  G.position.set(ox, 2.62 + sin(t * .7) * .05, 0); E.rotation.set(sin(t * .37) * .03 + ay * .1, mix(-.36, .26, perto) + sin(t * .31) * .07 + ax * .3, 0);
  cam.position.set(ax * .5, alto ? 3.3 : 2.5 - ay * .3, dist); cam.lookAt(0, alto ? .55 : 2.05, 0);
  orion.position.set(alto ? 0 : -lado * 25, alto ? 47 : 22, -118); orion.scale.setScalar(alto ? .5 : .78); orion.visible = !alto; ceu.material.uniforms.foco.value.set(ox * .11, 0, -1); agua.material.uniforms.t.value = t; agua.material.uniforms.limpo.value = alto ? .9 : 0;
}
let raf = 0, antes = 0, visivel = true, soma = 0, conta = 0;
function volta(z) { raf = 0; if (!visivel || document.hidden) return; const bruto = antes ? (z - antes) / 1000 : .016; antes = z; medir(); passo(min(.05, bruto)); R.render(cena, cam);
  if (bruto < .2 && ++conta) { soma += bruto; if (conta === 45) { if (soma / 45 > .0195 && teto > 1) teto = max(1, teto - .35); soma = conta = 0; } } window.QUADRO = bruto; if (!foto) raf = requestAnimationFrame(volta); }
function acorda() { if (!raf && visivel && !document.hidden && filme.classList.contains('vivo')) { antes = 0; raf = requestAnimationFrame(volta); } }
new IntersectionObserver(e => { visivel = e[0].isIntersecting; acorda(); }).observe(filme); document.addEventListener('visibilitychange', acorda);
new MutationObserver(pintar).observe(raiz, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme:light)').addEventListener?.('change', pintar);
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visivel = false; filme.classList.remove('vivo'); });
if (foto) { const e = document.createElement('style'); e.textContent = '*{transition:none!important;scroll-behavior:auto!important}'; document.head.append(e); }
if (foto) window.MEDIR = () => { const g = R.getContext(), b = new Uint8Array(4), q = () => { passo(.016); R.render(cena, cam); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); }; q(); const a = performance.now(); for (let i = 0; i < 40; i++) q(); return [cv.width, cv.height, (performance.now() - a) / 40].join(' '); };
if (foto) window.FOTO = () => { pintar(); medir(); for (let i = 0; i < 40; i++) passo(.05); R.render(cena, cam); return cv.toDataURL('image/jpeg', .86); };
try { pintar(); medir(); passo(.001); R.render(cena, cam); filme.classList.add('vivo'); acorda(); } catch { filme.classList.remove('vivo'); }
})();
