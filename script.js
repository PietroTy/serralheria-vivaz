// Carrossel de trabalhos (passa sozinho, para quando a pessoa mexe), lightbox, seções que surgem ao rolar
// e o formulário que abre o WhatsApp com a mensagem pronta.
const ZAP = '5511966474905';
const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Todas as fotos juntas, intercalando os serviços pra variar
const FOTOS = [
  ['portao-3', 'Portão de garagem preto com detalhe vazado'],
  ['movel-1', 'Mesas de centro redondas de madeira e ferro'],
  ['portao-6', 'Portão de grade horizontal preto'],
  ['estrutura-1', 'Estrutura metálica sobre base de madeira'],
  ['portao-1', 'Portão branco de lambris com portinhola'],
  ['movel-2', 'Aparador de madeira com base de ferro'],
  ['portao-2', 'Portão cinza com detalhes circulares'],
  ['portao-7', 'Portão de correr preto'],
  ['movel-3', 'Estante alta de ferro com prateleiras de madeira'],
  ['portao-8', 'Portão preto com faixas vazadas'],
  ['portao-4', 'Portão cinza de garagem e portão social'],
  ['portao-5', 'Portão preto em obra'],
  ['portao-9', 'Portão cinza de garagem com lambris e grade no alto'],
  ['portao-10', 'Portão cinza com grades horizontais e portão social'],
  ['portao-11', 'Portão cinza de correr com detalhe em arco'],
  ['portao-12', 'Portão e grade cinza em casa de esquina'],
  ['portao-13', 'Portão branco com grades e puxador vertical'],
  ['portao-14', 'Portão cinza de duas folhas com grade no alto'],
];

// ---------- faixa infinita de trabalhos
// Anda sozinha devagar. Pra ser infinita sem nunca dar salto grande (salto grande deixa trecho em branco em alguns
// navegadores), a foto que sai inteira por um lado é levada pro outro lado da fila; o trilho só desloca até uma foto.
// Arrastar (dedo ou mouse) e as setas mexem nela; a seta não para a faixa, o arraste segura 3 s.
const faixa = document.getElementById('faixa');
const trilho = document.getElementById('trilho');
[0, 1].forEach(copia => FOTOS.forEach(([arq, alt], i) => {  // duas voltas da lista pra cobrir telas bem largas
  const b = document.createElement('button');
  b.className = 'faixa__item';
  b.setAttribute('aria-label', 'Ampliar: ' + alt);
  if (copia) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
  b.innerHTML = `<img src="assets/img/${arq}.jpg" alt="${copia ? '' : alt}" draggable="false">`;
  b.addEventListener('click', e => { if (arrastou) { e.preventDefault(); return; } abrir(i); });
  trilho.appendChild(b);
}));

const VELOCIDADE = calmo ? 0 : 35;  // px por segundo
let pos = 0;                        // quanto o trilho tá deslocado pra esquerda (0 até uma foto)
let parado = 0;                     // até quando fica parado (ms)
let seta = null;                    // pulo das setas em andamento: { total, feito, t0 }
let toque = null, arrastou = false, emCima = false;

function passo() { const it = trilho.firstElementChild; return it ? it.getBoundingClientRect().width + 16 : 300; }
function segurar(ms) { parado = Math.max(parado, performance.now() + ms); }
function desenhar() {
  const p = passo();
  while (pos >= p) { trilho.appendChild(trilho.firstElementChild); pos -= p; }
  while (pos < 0) { trilho.insertBefore(trilho.lastElementChild, trilho.firstElementChild); pos += p; }
  trilho.style.transform = `translate3d(${-pos}px,0,0)`;
}

function pular(dir) {  // cliques seguidos somam: o que faltava do pulo anterior entra no novo
  const resto = seta ? seta.total - seta.feito : 0;
  seta = { total: resto + dir * passo(), feito: 0, t0: performance.now() };
}
document.getElementById('voltar').addEventListener('click', () => pular(-1));
document.getElementById('avancar').addEventListener('click', () => pular(1));

faixa.addEventListener('pointerdown', e => {
  toque = { x0: e.clientX, x: e.clientX, id: e.pointerId };
  arrastou = false;
  seta = null;
});
faixa.addEventListener('pointermove', e => {
  if (!toque || e.pointerId !== toque.id) return;
  if (!arrastou && Math.abs(e.clientX - toque.x0) > 6) { arrastou = true; faixa.setPointerCapture(e.pointerId); }
  if (arrastou) { pos -= e.clientX - toque.x; desenhar(); }
  toque.x = e.clientX;
});
function soltar() {
  if (!toque) return;
  toque = null;
  if (arrastou) segurar(3000);
  setTimeout(() => { arrastou = false; }, 0);
}
faixa.addEventListener('pointerup', soltar);
faixa.addEventListener('pointercancel', soltar);
// no computador, o mouse em cima segura a faixa pra pessoa olhar
if (window.matchMedia('(hover: hover)').matches) {
  faixa.addEventListener('mouseenter', () => { emCima = true; });
  faixa.addEventListener('mouseleave', () => { emCima = false; segurar(800); });
}

let antes = performance.now();
function quadro(agora) {
  const dt = Math.min(0.05, (agora - antes) / 1000); // aba escondida não acumula salto
  antes = agora;
  let mexeu = false;
  if (!toque && !emCima && agora > parado && lb.hidden) { pos += VELOCIDADE * dt; mexeu = true; }
  if (seta) {
    const k = Math.min(1, (agora - seta.t0) / 450);
    const agoraFeito = seta.total * (1 - Math.pow(1 - k, 3));
    pos += agoraFeito - seta.feito;
    seta.feito = agoraFeito;
    if (k >= 1) seta = null;
    mexeu = true;
  }
  if (mexeu) desenhar();
  requestAnimationFrame(quadro);
}
window.addEventListener('resize', desenhar);

// ---------- lightbox
const lb = document.getElementById('lightbox');
const lbImg = lb.querySelector('img');
let idx = 0;
let lista = FOTOS; // fotos que as setas percorrem: todas (faixa) ou só as de um serviço (botão "Ver projetos")
function abrir(i, fotos = FOTOS) {
  lista = fotos;
  idx = (i + lista.length) % lista.length;
  const [arq, alt] = lista[idx];
  lbImg.src = `assets/img/${arq}.jpg`;
  lbImg.alt = alt;
  lb.hidden = false;
}
function fechar() { lb.hidden = true; }
lb.querySelector('.lightbox__x').onclick = fechar;
lb.querySelector('.lightbox__seta--esq').onclick = e => { e.stopPropagation(); abrir(idx - 1, lista); };
lb.querySelector('.lightbox__seta--dir').onclick = e => { e.stopPropagation(); abrir(idx + 1, lista); };
lb.addEventListener('click', e => { if (e.target === lb) fechar(); });
document.addEventListener('keydown', e => {
  if (lb.hidden) return;
  if (e.key === 'Escape') fechar();
  if (e.key === 'ArrowLeft') abrir(idx - 1, lista);
  if (e.key === 'ArrowRight') abrir(idx + 1, lista);
});
// deslizar o dedo na foto ampliada troca de foto
let toqueX = null;
lb.addEventListener('touchstart', e => { toqueX = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', e => {
  if (toqueX === null) return;
  const dx = e.changedTouches[0].clientX - toqueX;
  if (Math.abs(dx) > 40) abrir(idx + (dx < 0 ? 1 : -1), lista);
  toqueX = null;
});

// "Ver projetos" dos cards abre em tela cheia só as fotos daquele serviço (pelo começo do nome: portao-, movel-, estrutura-)
document.querySelectorAll('[data-ver]').forEach(b => b.addEventListener('click', () => {
  abrir(0, FOTOS.filter(([arq]) => arq.startsWith(b.dataset.ver + '-')));
}));

// "Fazer orçamento" dos cards desce pro formulário já com o serviço escolhido
document.querySelectorAll('[data-servico]').forEach(a => a.addEventListener('click', () => {
  const f = document.getElementById('form');
  f.servico.value = a.dataset.servico;
  setTimeout(() => f.nome.focus({ preventScroll: true }), 600);
}));

// ---------- cards de serviço: no computador abrem com o mouse em cima (CSS); no toque, abrem e fecham com um toque
document.querySelectorAll('.card').forEach(c => c.addEventListener('click', e => {
  if (e.target.closest('a, button')) return;
  if (window.matchMedia('(hover: hover)').matches) return;
  const abrir = !c.classList.contains('aberto');
  document.querySelectorAll('.card.aberto').forEach(o => o.classList.remove('aberto'));
  if (abrir) c.classList.add('aberto');
}));

// ---------- cabeçalho: azul enquanto está em cima do topo da página, claro depois; menu de 3 linhas no celular
const topo = document.querySelector('.topo');
const hero = document.getElementById('inicio');
const menu = document.getElementById('menu');
const gaveta = document.getElementById('gaveta');
const zap = document.querySelector('.zap');
function tom() {
  const noTopo = window.scrollY < hero.offsetHeight - topo.offsetHeight;
  topo.classList.toggle('topo--escuro', noTopo && gaveta.hidden);
  zap.classList.toggle('zap--so-icone', !noTopo); // o rótulo "Fale conosco no WhatsApp" só aparece no topo da página
}
window.addEventListener('scroll', tom, { passive: true });
window.addEventListener('resize', tom);
tom();
function menuAberto(sim) {
  gaveta.hidden = !sim;
  menu.setAttribute('aria-expanded', sim);
  menu.setAttribute('aria-label', sim ? 'Fechar menu' : 'Abrir menu');
  tom();
}
menu.addEventListener('click', () => menuAberto(gaveta.hidden));
gaveta.addEventListener('click', e => { if (e.target.closest('a')) menuAberto(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !gaveta.hidden) { menuAberto(false); menu.focus(); } });

// ---------- seções que surgem ao rolar
const secoes = document.querySelectorAll('[data-surge]');
if (!calmo && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(entradas => entradas.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('surgiu'); io.unobserve(en.target); }
  }), { threshold: 0.12 });
  secoes.forEach(s => { s.classList.add('surge'); io.observe(s); });
}

// ---------- formulário → WhatsApp
document.getElementById('form').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const linhas = [
    `Olá! Meu nome é ${f.get('nome').trim()}.`,
    `Quero um orçamento: ${f.get('servico')}.`,
  ];
  const msg = f.get('msg').trim();
  if (msg) linhas.push(msg);
  window.open(`https://wa.me/${ZAP}?text=${encodeURIComponent(linhas.join('\n'))}`, '_blank', 'noopener');
});

requestAnimationFrame(quadro);
