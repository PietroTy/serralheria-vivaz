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

// ---------- faixa infinita: a lista vai duas vezes e a animação do CSS anda metade, emendando o fim no começo
const faixa = document.getElementById('faixa');
const trilho = document.getElementById('trilho');
[0, 1].forEach(copia => FOTOS.forEach(([arq, alt], i) => {
  const b = document.createElement('button');
  b.className = 'faixa__item';
  b.setAttribute('aria-label', 'Ampliar: ' + alt);
  if (copia) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
  b.innerHTML = `<img src="assets/img/${arq}.jpg" alt="${copia ? '' : alt}" loading="lazy" draggable="false">`;
  b.addEventListener('click', () => abrir(i));
  trilho.appendChild(b);
}));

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
  faixa.classList.add('parada');
}
function fechar() { lb.hidden = true; faixa.classList.remove('parada'); }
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
