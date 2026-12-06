'use strict';
/* =====================================================================
   PACOTES EXTRAS
   O APK vem só com o básico. Os modelos e texturas novos ficam fora dele:
   Releases → "pacote-extra": os arquivos que o Vitor envia, usados como estão
   (sem nenhuma redução automática). Modelos acima de 600 mil triângulos são
   recusados para o celular não fechar.
   Os arquivos ficam guardados no celular (pasta interna do app).
   ===================================================================== */
const PACOTE = {
  REPO:'Vitor-Torres-da-Rosa/Projeto-jogo-', TAG:'pacote-extra',
  LIMITE:15*1048576, // arquivos maiores que isso (os originais ultra pesados) são ignorados: não aparecem, não baixam e não abrem
  lista:[],        // [{nome:'pinheiro.glb', chave:'pinheiro', url, bytes}]
  baixados:{},     // nome → bytes já no celular
  estado:{},       // nome → {fase:'fila'|'baixando'|'erro', feito, total, msg}
  carregou:false, erro:'', mudou:false, _render:0,

  app(){ return typeof window.AppPacote!=='undefined'; },
  mb(b){ return (b/1048576).toFixed(b>=1048576*10?0:1)+' MB'; },
  catalogo(){ if(this._cat) return this._cat; const s=new Set(); for(const [,l] of ASSETS.CATALOG) for(const n of l.split(' ')) s.add(n); return this._cat=s; },
  // nome do arquivo no GitHub → nome usado no jogo
  // (o GitHub troca acentos e espaços por pontos: "carroça.glb" vira "carro.a.glb")
  chaveDe(arquivo){
    const base=String(arquivo).replace(/\.[^.]+$/,''), limpo=ASSETS.clean(arquivo), cat=this.catalogo();
    if(cat.has(limpo)) return limpo;
    const rx=new RegExp('^'+base.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').split('').map(c=>/[a-z0-9]/.test(c)?c:'.{0,2}').join('')+'$');
    const achou=[...cat].filter(n=>rx.test(n));
    if(achou.length===1) return achou[0];
    // letra acentuada apagada: "baú.glb" pode virar "ba.glb"
    const falta1=[...cat].filter(n=>n.length===limpo.length+1 && [...n].some((_,i)=>n.slice(0,i)+n.slice(i+1)===limpo));
    if(falta1.length===1) return falta1[0];
    // nome com complemento: "carvalho_3d_modelo.glb" vira "carvalho" (o maior nome do jogo que for o começo dele)
    if(/_lo$/.test(limpo)) return limpo; // versão de longe é nome próprio
    const pre=[...cat].filter(n=>limpo.startsWith(n+'_')).sort((a,b)=>b.length-a.length);
    return pre.length?pre[0]:limpo;
  },
  extOk(n){ return /\.(glb|jpg|jpeg|png|mp3)$/i.test(n); },

  lerBaixados(){
    this.baixados={};
    if(!this.app()) return;
    try{ for(const f of JSON.parse(AppPacote.lista())){
      if(f.bytes>this.LIMITE){ try{ AppPacote.apagar(f.nome); }catch(e){} continue; } // tira do celular os pesados baixados antes
      this.baixados[f.nome]=f.bytes; } }catch(e){ console.warn('pacote',e); }
  },
  async carregar(){
    this.lerBaixados();
    try{
      const r=await fetch(`https://api.github.com/repos/${this.REPO}/releases/tags/${this.TAG}`,{cache:'no-store'});
      if(r.status===404) throw new Error('A página do pacote ainda não tem arquivos');
      if(!r.ok) throw new Error('GitHub respondeu '+r.status);
      const rel=await r.json();
      this.lista=(rel.assets||[]).filter(a=>this.extOk(a.name) && a.size<=this.LIMITE).map(a=>{ const ext=a.name.split('.').pop().toLowerCase().replace('jpeg','jpg'); const chave=this.chaveDe(a.name);
        return {nome:chave+'.'+ext, chave, url:a.browser_download_url, bytes:a.size}; }).sort((a,b)=>a.chave.localeCompare(b.chave));
      store.set('cdf_pacote_lista', this.lista); this.erro='';
    }catch(e){
      const salvo=store.get('cdf_pacote_lista',null);
      if(salvo){ this.lista=salvo; this.erro='Sem internet: mostrando a última lista vista.'; }
      else this.erro=(e && e.message && !/fetch/i.test(e.message))?e.message:'Sem internet para ver os pacotes.';
    }
    this.carregou=true; this.render();
  },

  situacao(it){
    const e=this.estado[it.nome]; if(e) return e.fase;
    const b=this.baixados[it.nome]; if(b===undefined) return 'falta';
    return b===it.bytes?'ok':'velho';
  },
  baixar(nome){
    const it=this.lista.find(x=>x.nome===nome); if(!it) return;
    if(!this.app()){ this.erro='Baixar pacotes funciona no app Android.'; this.render(); return; }
    if(this.estado[nome]) return;
    if(AppPacote.baixar(it.url, it.nome)){ this.estado[nome]={fase:'fila', feito:0, total:it.bytes}; this.vigia(); }
    else this.estado[nome]={fase:'erro', msg:'nome inválido'};
    this.render();
  },
  baixarTudo(){ for(const it of this.lista){ const s=this.situacao(it); if(s==='falta'||s==='velho'||s==='erro'){ delete this.estado[it.nome]; this.baixar(it.nome); } } },
  cancelar(){ if(this.app()) AppPacote.cancelar(); for(const n in this.estado) if(this.estado[n].fase!=='erro') delete this.estado[n]; this.render(); },
  // garantia: confere a pasta do celular enquanto houver download, mesmo se o aviso do app se perder
  vigia(){ if(this._vig) return; this._vig=setInterval(()=>{
      const ativos=Object.keys(this.estado).filter(n=>/fila|baixando/.test(this.estado[n].fase));
      if(!ativos.length){ clearInterval(this._vig); this._vig=0; return; }
      this.lerBaixados(); let mudou=false;
      for(const n of ativos){ const it=this.lista.find(x=>x.nome===n); if(it && this.baixados[n]===it.bytes){ delete this.estado[n]; this.mudou=mudou=true; } }
      if(mudou) this.render(); },1500); },
  apagar(nome){ if(this.app() && AppPacote.apagar(nome)){ delete this.baixados[nome]; this.mudou=true; } this.render(); },
  apagarTudo(){ for(const n of Object.keys(this.baixados)) this.apagar(n); },
  // chamado pelo app Android durante o download
  evento(ev){
    const n=ev.nome;
    if(ev.fase==='progresso') this.estado[n]={fase:'baixando', feito:ev.feito, total:ev.total>0?ev.total:(this.estado[n]&&this.estado[n].total)||0};
    else if(ev.fase==='ok'){ delete this.estado[n]; this.baixados[n]=ev.bytes; this.mudou=true; }
    else if(ev.fase==='erro'){ if(ev.msg==='cancelado') delete this.estado[n]; else this.estado[n]={fase:'erro', msg:ev.msg}; }
    if(this._render) return; this._render=requestAnimationFrame(()=>{ this._render=0; this.render(); });
  },

  /* ---------- tela ---------- */
  texMax(){ return +store.get('cdf_tex_max',2048); },
  html(){ if(!this.carregou && !this._pedido){ this._pedido=true; this.carregar(); } return `<div class="pac-box">${this.inner()}</div>`; },
  inner(){
    const L=this.lista; let falta=0, faltaB=0, ok=0, ativo=0;
    for(const it of L){ const s=this.situacao(it); if(s==='ok') ok++; else if(s==='fila'||s==='baixando') ativo++; else { falta++; faltaB+=it.bytes; } }
    const livre=this.app()?AppPacote.livre():0;
    const tex=this.texMax();
    const linhas=L.map(it=>{ const s=this.situacao(it), e=this.estado[it.nome]||{};
      const p=s==='baixando'&&e.total?Math.round(e.feito/e.total*100):0;
      const txt={ok:'Baixado', velho:'Versão nova', falta:'', fila:'Na fila', baixando:p+'%', erro:'Erro: '+(e.msg||'')}[s];
      const bt=s==='ok'?`<button type="button" class="pac-x" data-pac="apagar" data-nome="${it.nome}" aria-label="Apagar ${it.chave}">×</button>`
        :(s==='falta'||s==='velho'||s==='erro')?`<button type="button" class="btn sm ghost pac-b" data-pac="baixar" data-nome="${it.nome}">Baixar</button>`:'';
      return `<div class="pac-row pac-${s}"><span class="pac-n">${it.chave}</span><span class="pac-t">${this.mb(it.bytes)}</span><span class="pac-s">${txt}</span>${bt}
        ${s==='baixando'?`<i class="pac-bar" style="transform:scaleX(${p/100})"></i>`:''}</div>`; }).join('');
    return `<div class="pac-head"><span>Modelos em alta qualidade baixados da internet. Ficam guardados no celular e entram no lugar dos básicos.</span></div>
      ${this.erro?`<div class="pac-aviso">${this.erro}</div>`:''}
      ${!this.carregou?'<div class="pac-aviso">Procurando pacotes…</div>':''}
      ${this.carregou&&!L.length&&!this.erro?'<div class="pac-aviso">Nenhum arquivo no pacote ainda.</div>':''}
      ${L.length?`<div class="pac-sum">${ok} de ${L.length} baixados${livre?` · ${this.mb(livre)} livres no celular`:''}</div>`:''}
      <div class="pac-acoes">
        ${falta&&this.app()?`<button type="button" class="btn sm" data-pac="tudo">Baixar tudo (${this.mb(faltaB)})</button>`:''}
        ${ativo?`<button type="button" class="btn sm ghost" data-pac="cancelar">Cancelar</button>`:''}
        ${this.mudou&&!ativo?`<button type="button" class="btn sm" data-asset="reload">Reiniciar para aplicar</button>`:''}
        ${ok&&!ativo?`<button type="button" class="btn sm danger" data-pac="limpar">Apagar baixados</button>`:''}
        <button type="button" class="btn sm ghost" data-pac="atualizar">Atualizar lista</button>
      </div>
      ${falta>0&&faltaB>200*1048576?'<div class="pac-dica">Arquivos grandes: use Wi-Fi.</div>':''}
      <div class="pac-tex"><span>Tamanho máximo das texturas</span><div class="pac-seg">${[[1024,'1K'],[2048,'2K'],[4096,'4K'],[0,'Original']].map(([v,t])=>`<button type="button" class="${tex===v?'on':''}" data-pac="tex" data-v="${v}">${t}</button>`).join('')}</div>
        <small>Texturas grandes deixam o jogo pesado e podem fechar o app. 2K é o recomendado no celular. Vale ao reiniciar.</small></div>
      ${L.length?`<div class="pac-list">${linhas}</div>`:''}`;
  },
  render(){ document.querySelectorAll('.pac-box').forEach(el=>{ el.innerHTML=this.inner(); }); },

  init(){
    document.addEventListener('click', e=>{
      const b=e.target.closest('[data-pac]'); if(!b) return; const k=b.dataset.pac;
      if(k==='baixar') this.baixar(b.dataset.nome);
      if(k==='tudo') this.baixarTudo();
      if(k==='cancelar') this.cancelar();
      if(k==='apagar') this.apagar(b.dataset.nome);
      if(k==='limpar'){ if(!b.dataset.confirm){ b.dataset.confirm=1; b.textContent='Toque de novo para confirmar'; return; } this.apagarTudo(); }
      if(k==='atualizar'){ this.carregou=false; this.render(); this.carregar(); }
      if(k==='tex'){ store.set('cdf_tex_max', +b.dataset.v); this.mudou=true; this.render(); }
    });
    const st=document.createElement('style'); st.textContent=`
.pac-box{display:grid;gap:10px;padding:14px;border:1px solid var(--line,rgba(225,185,110,.35));background:rgba(0,0,0,.28);font-size:13px;line-height:1.45;color:var(--text,#e9dcc0);text-align:left}
.pac-head{display:grid;gap:3px}.pac-head b{font-size:15px;color:var(--gold-soft,#f0cf86)}.pac-head span{color:var(--muted,#b9ab90);font-size:12px}
.pac-aviso{color:var(--warn,#e8b04a);font-size:12px}.pac-dica{color:var(--muted,#b9ab90);font-size:11px}
.pac-sum{font-size:11px;color:var(--muted,#b9ab90);letter-spacing:.06em}
.pac-acoes{display:flex;flex-wrap:wrap;gap:8px}
.pac-tex{display:grid;gap:6px}.pac-tex small{color:var(--muted,#b9ab90);font-size:11px}
.pac-seg{display:flex;border:1px solid var(--line-strong,rgba(225,185,110,.5))}
.pac-seg button{flex:1;padding:7px 4px;border:0;background:transparent;color:var(--muted,#b9ab90);font:600 12px Inter,system-ui,sans-serif;cursor:pointer}
.pac-seg button.on{background:rgba(225,185,110,.22);color:var(--gold-soft,#f0cf86)}
.pac-list{display:grid;border:1px solid var(--line,rgba(225,185,110,.3));max-height:320px;overflow:auto}
.pac-row{position:relative;display:flex;align-items:center;gap:8px;padding:6px 10px;border-top:1px solid var(--line,rgba(225,185,110,.2));font-size:12px;min-height:40px}
.pac-row:first-child{border-top:0}
.pac-n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}
.pac-t{color:var(--muted,#b9ab90);font-variant-numeric:tabular-nums;white-space:nowrap}
.pac-s{white-space:nowrap;font-variant-numeric:tabular-nums}
.pac-ok .pac-s{color:var(--good,#7fd07a)}.pac-velho .pac-s{color:var(--warn,#e8b04a)}.pac-erro .pac-s{color:var(--bad,#e06050);white-space:normal}.pac-baixando .pac-s,.pac-fila .pac-s{color:var(--gold-soft,#f0cf86)}
.pac-b{padding:4px 10px !important;min-height:0 !important}
.pac-x{width:28px;height:28px;border:1px solid var(--line-strong,rgba(225,185,110,.5));background:transparent;color:var(--muted,#b9ab90);cursor:pointer;font-size:15px}
.pac-bar{position:absolute;left:0;right:0;bottom:0;height:3px;background:linear-gradient(90deg,#8a3b10,#f0a040);transform-origin:0 50%}`;
    document.head.appendChild(st);
  }
};
window.PACOTE=PACOTE; // o app Android chama window.PACOTE.evento (const sozinho não fica em window)
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', ()=>PACOTE.init()); else PACOTE.init();
