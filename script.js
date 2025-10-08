// Persistência via localStorage
const LS_MENSAGENS = 'nl_mensagens_v1';
const LS_GALERIA = 'nl_galeria_v1';
const LS_PRES = 'nl_pres_v1';
const LS_CANVAS = 'nl_canvas_v1';

// --- Mensagens ---
const nomeEl = document.getElementById('nome');
const textoEl = document.getElementById('texto');
const postBtn = document.getElementById('postBtn');
const mural = document.getElementById('mural');
const limparMensagens = document.getElementById('limparMensagens');

function carregarMensagens(){
  const raw = localStorage.getItem(LS_MENSAGENS);
  const arr = raw ? JSON.parse(raw) : [];
  mural.innerHTML = arr.map(m => `
    <li>
      <div class="meta">${escapeHtml(m.nome)} • ${new Date(m.when).toLocaleString()}</div>
      <div>${escapeHtml(m.text)}</div>
    </li>`).join('');
}
function salvarMensagem(nome, text){
  const raw = localStorage.getItem(LS_MENSAGENS);
  const arr = raw ? JSON.parse(raw) : [];
  arr.unshift({nome, text, when: Date.now()});
  localStorage.setItem(LS_MENSAGENS, JSON.stringify(arr.slice(0,100)));
  carregarMensagens();
}
postBtn.addEventListener('click', ()=>{
  const n = (nomeEl.value || 'Anônimo').trim();
  const t = (textoEl.value || '').trim();
  if(!t) return alert('Escreva algo.');
  salvarMensagem(n,t);
  textoEl.value='';
});
limparMensagens.addEventListener('click', ()=>{ if(confirm('Limpar todas as mensagens?')){ localStorage.removeItem(LS_MENSAGENS); carregarMensagens(); } });

// --- Galeria ---
const fileInput = document.getElementById('fileInput');
const galeria = document.getElementById('galeria');
const limparGaleria = document.getElementById('limparGaleria');

function carregarGaleria(){
  const raw = localStorage.getItem(LS_GALERIA);
  const arr = raw ? JSON.parse(raw) : [];
  galeria.innerHTML = arr.map((d,i)=>`<img src="${d}" data-i="${i}" />`).join('');
}
fileInput.addEventListener('change', (e)=>{
  const f = e.target.files[0];
  if(!f) return;
  const reader = new FileReader();
  reader.onload = ev => {
    const raw = localStorage.getItem(LS_GALERIA);
    const arr = raw ? JSON.parse(raw) : [];
    arr.unshift(ev.target.result);
    localStorage.setItem(LS_GALERIA, JSON.stringify(arr.slice(0,50)));
    carregarGaleria();
  };
  reader.readAsDataURL(f);
});
limparGaleria.addEventListener('click', ()=>{ if(confirm('Limpar galeria?')){ localStorage.removeItem(LS_GALERIA); carregarGaleria(); } });
galeria.addEventListener('click', e=>{
  if(e.target.tagName==='IMG'){ // abrir em nova aba
    const src = e.target.src;
    const w = window.open('');
    w.document.write(`<img src="${src}" style="max-width:100%;height:auto">`);
  }
});

// --- Canvas de desenho ---
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
function ajustarCanvas(){
  const ratio = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = Math.floor(w * ratio);
  canvas.height = Math.floor(h * ratio);
  ctx.scale(ratio, ratio);
  // redraw salvo
  const saved = localStorage.getItem(LS_CANVAS);
  if(saved){
    const img = new Image();
    img.onload = ()=> ctx.drawImage(img,0,0, canvas.clientWidth, canvas.clientHeight);
    img.src = saved;
  } else {
    ctx.clearRect(0,0,canvas.clientWidth,canvas.clientHeight);
  }
}
window.addEventListener('resize', ajustarCanvas);
ajustarCanvas();

let drawing = false;
let last = null;
const corEl = document.getElementById('cor');
const grossoEl = document.getElementById('grosso');

function startDraw(e){
  drawing = true;
  last = getPos(e);
}
function endDraw(){
  drawing = false;
  last = null;
  salvarCanvasStorage();
}
function getPos(e){
  const rect = canvas.getBoundingClientRect();
  const touch = e.touches ? e.touches[0] : e;
  return {x: (touch.clientX - rect.left), y: (touch.clientY - rect.top)};
}
function draw(e){
  if(!drawing) return;
  e.preventDefault();
  const p = getPos(e);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = corEl.value;
  ctx.lineWidth = grossoEl.value;
  ctx.beginPath();
  ctx.moveTo(last.x, last.y);
  ctx.lineTo(p.x, p.y);
  ctx.stroke();
  last = p;
}
canvas.addEventListener('mousedown', startDraw);
canvas.addEventListener('touchstart', startDraw);
canvas.addEventListener('mousemove', draw);
canvas.addEventListener('touchmove', draw, {passive:false});
canvas.addEventListener('mouseup', endDraw);
canvas.addEventListener('mouseout', endDraw);
canvas.addEventListener('touchend', endDraw);

document.getElementById('limparCanvas').addEventListener('click', ()=>{
  if(confirm('Limpar desenho?')){
    ctx.clearRect(0,0,canvas.clientWidth,canvas.clientHeight);
    localStorage.removeItem(LS_CANVAS);
  }
});
document.getElementById('salvarCanvas').addEventListener('click', ()=>{
  const data = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = data; a.download = 'nosso_desenho.png';
  a.click();
});
function salvarCanvasStorage(){
  try{
    const data = canvas.toDataURL('image/png');
    localStorage.setItem(LS_CANVAS, data);
  }catch(e){ console.warn('Não foi possível salvar o desenho (limite do navegador).'); }
}

// --- Presença (efeito de juntar) ---
const presEu = document.getElementById('presEu');
const presEla = document.getElementById('presEla');
const coraçãoArea = document.getElementById('coraçãoArea');
const resetPres = document.getElementById('resetPres');

function carregarPres(){
  const raw = localStorage.getItem(LS_PRES);
  return raw ? JSON.parse(raw) : {eu:false, ela:false};
}
function salvarPres(obj){ localStorage.setItem(LS_PRES, JSON.stringify(obj)); }
function atualizarPresUI(){
  const p = carregarPres();
  presEu.classList.toggle('active', p.eu);
  presEla.classList.toggle('active', p.ela);
  if(p.eu && p.ela) mostrarCoração();
  else esconderCoração();
}
presEu.addEventListener('click', ()=>{
  const p = carregarPres(); p.eu = !p.eu; salvarPres(p); atualizarPresUI();
});
presEla.addEventListener('click', ()=>{
  const p = carregarPres(); p.ela = !p.ela; salvarPres(p); atualizarPresUI();
});
resetPres.addEventListener('click', ()=>{ localStorage.removeItem(LS_PRES); atualizarPresUI(); });

function mostrarCoração(){
  coraçãoArea.innerHTML = '<div class="heart show">❤️</div>';
}
function esconderCoração(){ coraçãoArea.innerHTML = ''; }

// --- Utilidades e boot ---
function escapeHtml(s){ return (s+'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

function boot(){
  carregarMensagens();
  carregarGaleria();
  ajustarCanvas();
  atualizarPresUI();
}
boot();

// Observe: localStorage é específico do navegador/perfil.
// Se quiser que ambos interajam em dispositivos diferentes, publique no GitHub Pages e use um back-end simples ou serviço como Firebase para sincronizar.
