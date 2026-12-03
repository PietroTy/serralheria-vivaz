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
];

// ---------- faixa infinita de trabalhos
// A lista vai duas vezes no trilho e a posição dá a volta na largura de uma cópia, então nunca tem fim nem buraco.
// Anda sozinha devagar; arrastar (dedo ou mouse) e as setas mexem nela; depois de mexer, ela espera um pouco e volta a andar.
const faixa = document.getElementById('faixa');
const trilho = document.getElementById('trilho');
[0, 1].forEach(copia => FOTOS.forEach(([arq, alt], i) => {
  const b = document.createElement('button');
  b.className = 'faixa__item';
  b.setAttribute('aria-label', 'Ampliar: ' + alt);
  if (copia) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
  b.innerHTML = `<img src="assets/img/${arq}.jpg" alt="${copia ? '' : alt}" loading="eager" draggable="false">`;
  b.addEventListener('click', e => { if (arrastou) { e.preventDefault(); return; } abrir(i); });
  trilho.appendChild(b);
}));

const VELOCIDADE = calmo ? 0 : 35;  // px por segundo
let pos = 0;                        // quanto o trilho andou pra esquerda
let volta = 1;                      // largura de uma cópia da lista
let parado = 0;                     // até quando fica parado (ms)
let alvo = null;                    // animação das setas: { de, ate, t0 }
let toque = null, arrastou = false, emCima = false;

function medir() { volta = trilho.scrollWidth / 2 || 1; }
function passo() { const it = trilho.firstElementChild; return it ? it.getBoundingClientRect().width + 16 : 300; }
function segurar(ms) { parado = Math.max(parado, performance.now() + ms); }
function desenhar() {
  pos = ((pos % volta) + volta) % volta;
  trilho.style.transform = `translate3d(${-pos}px,0,0)`;
}

function seta(dir) {
  alvo = { de: pos, ate: pos + dir * passo(), t0: performance.now() };
}
document.getElementById('voltar').addEventListener('click', () => seta(-1));
document.getElementById('avancar').addEventListener('click', () => seta(1));

faixa.addEventListener('pointerdown', e => {
  toque = { x: e.clientX, pos, id: e.pointerId };
  arrastou = false;
  alvo = null;
});
faixa.addEventListener('pointermove', e => {
  if (!toque || e.pointerId !== toque.id) return;
  const dx = e.clientX - toque.x;
  if (Math.abs(dx) > 6) { arrastou = true; faixa.setPointerCapture(e.pointerId); }
  if (arrastou) { pos = toque.pos - dx; desenhar(); }
});
function soltar() {
  if (!toque) return;
  toque = null;
  segurar(3000);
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
  if (alvo) {
    const k = Math.min(1, (agora - alvo.t0) / 450);
    // a seta anda a partir de onde a faixa tá (ela não para de andar)
    alvo.de += VELOCIDADE * dt; alvo.ate += VELOCIDADE * dt;
    pos = alvo.de + (alvo.ate - alvo.de) * (1 - Math.pow(1 - k, 3));
    if (k >= 1) alvo = null;
    desenhar();
  } else if (!toque && !emCima && agora > parado && lb.hidden) {
    pos += VELOCIDADE * dt;
    desenhar();
  }
  requestAnimationFrame(quadro);
}
medir();
window.addEventListener('resize', () => { medir(); desenhar(); });
window.addEventListener('load', medir);

// ---------- lightbox
const lb = document.getElementById('lightbox');
const lbImg = lb.querySelector('img');
let idx = 0;
function abrir(i) {
  idx = (i + FOTOS.length) % FOTOS.length;
  const [arq, alt] = FOTOS[idx];
  lbImg.src = `assets/img/${arq}.jpg`;
  lbImg.alt = alt;
  lb.hidden = false;
}
function fechar() { lb.hidden = true; }
lb.querySelector('.lightbox__x').onclick = fechar;
lb.querySelector('.lightbox__seta--esq').onclick = e => { e.stopPropagation(); abrir(idx - 1); };
lb.querySelector('.lightbox__seta--dir').onclick = e => { e.stopPropagation(); abrir(idx + 1); };
lb.addEventListener('click', e => { if (e.target === lb) fechar(); });
document.addEventListener('keydown', e => {
  if (lb.hidden) return;
  if (e.key === 'Escape') fechar();
  if (e.key === 'ArrowLeft') abrir(idx - 1);
  if (e.key === 'ArrowRight') abrir(idx + 1);
});
// deslizar o dedo na foto ampliada troca de foto
let toqueX = null;
lb.addEventListener('touchstart', e => { toqueX = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', e => {
  if (toqueX === null) return;
  const dx = e.changedTouches[0].clientX - toqueX;
  if (Math.abs(dx) > 40) abrir(idx + (dx < 0 ? 1 : -1));
  toqueX = null;
});

// "Ver fotos" dos cards abre a foto daquele serviço em tela cheia
document.querySelectorAll('[data-ver]').forEach(b => b.addEventListener('click', () => {
  abrir(FOTOS.findIndex(([arq]) => arq === b.dataset.ver));
}));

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
