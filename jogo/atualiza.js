'use strict';
/* =====================================================================
   ATUALIZAÇÃO DENTRO DO APP
   Ao abrir, confere no GitHub se há uma montagem mais nova que a instalada
   (vN em Releases). Se houver, mostra um aviso na tela inicial; tocando em
   "Atualizar" o app baixa o APK novo e abre o instalador do Android.
   ===================================================================== */
const ATUALIZA = {
  REPO:'Vitor-Torres-da-Rosa/Projeto-jogo-', nova:0, url:'', el:null, baixando:false, msg:'',
  auto(){ try{ return localStorage.getItem('cdf_auto_atualiza')!=='0'; }catch(e){ return true; } },
  setAuto(v){ try{ localStorage.setItem('cdf_auto_atualiza', v?'1':'0'); }catch(e){} },
  versao(){ try{ return AppPacote.versao(); }catch(e){ return 0; } },
  estadoTxt(){ return this.msg || (this.nova? 'Versão '+this.nova+' disponível.' : 'Toque para conferir no GitHub.'); },
  diz(t){ this.msg=t; const el=document.getElementById('atu-estado'); if(el) el.textContent=t; },
  pode(){ return typeof window.AppPacote!=='undefined' && typeof AppPacote.versao==='function' && typeof AppPacote.atualizar==='function'; },
  async conferir(manual){
    if(!this.pode()) return;
    if(manual) this.diz('Procurando…');
    try{
      const r=await fetch(`https://api.github.com/repos/${this.REPO}/releases/latest`,{cache:'no-store'}); if(!r.ok){ if(manual) this.diz('GitHub respondeu '+r.status+'. Tente mais tarde.'); return; }
      const rel=await r.json(); const n=+(String(rel.tag_name||'').match(/^v(\d+)$/)||[])[1]||0;
      const apk=(rel.assets||[]).find(a=>/\.apk$/i.test(a.name)); const atual=AppPacote.versao();
      if(!apk || !n || n<=atual){ if(manual) this.diz('Você já está na versão mais nova ('+atual+').'); return; }
      this.nova=n; this.url=apk.browser_download_url; this.diz('Versão '+n+' disponível.');
      // atualizar sozinho: já começa a baixar; no fim o Android pede para confirmar a instalação
      if(this.auto() || manual) this.baixar(); else this.mostra(`Nova versão ${n} disponível`, 'Atualizar');
    }catch(e){ if(manual) this.diz('Sem internet para procurar atualização.'); }
  },
  mostra(txt, botao){
    if(!this.el){ const d=document.createElement('div'); d.id='atualiza';
      d.innerHTML='<span class="at-t"></span><i class="at-bar"></i><button type="button" class="at-b"></button><button type="button" class="at-x" aria-label="Fechar">×</button>';
      d.querySelector('.at-b').onclick=()=>this.baixar(); d.querySelector('.at-x').onclick=()=>{ d.hidden=true; };
      document.body.appendChild(d); this.el=d;
      setInterval(()=>{ const jogando=window.G && G.playing; if(jogando && !this.baixando) d.style.display='none'; else d.style.display=''; },1000); }
    this.el.hidden=false; this.el.querySelector('.at-t').textContent=txt;
    const b=this.el.querySelector('.at-b'); b.textContent=botao||''; b.hidden=!botao;
  },
  baixar(){
    if(this.baixando||!this.url) return;
    if(!AppPacote.atualizar(this.url)){ this.mostra('Não deu para baixar a atualização','Tentar de novo'); return; }
    this.baixando=true; this.mostra('Baixando a versão '+this.nova+'… 0%'); this.diz('Baixando a versão '+this.nova+'…');
  },
  // chamado pelo app Android durante o download
  evento(ev){
    const bar=this.el&&this.el.querySelector('.at-bar');
    if(ev.fase==='progresso'){ const p=ev.total>0?Math.round(ev.feito/ev.total*100):0; this.mostra('Baixando a versão '+this.nova+'… '+p+'%'); if(bar) bar.style.transform=`scaleX(${p/100})`; }
    else if(ev.fase==='ok'){ this.baixando=false; this.diz('Baixada. Confirme a instalação na tela do Android.'); if(bar) bar.style.transform='scaleX(1)'; this.mostra('Pronto: confirme a instalação na tela do Android','Instalar'); }
    else if(ev.fase==='erro'){ this.baixando=false; if(bar) bar.style.transform='scaleX(0)'; this.mostra('Erro ao baixar: '+(ev.msg||''),'Tentar de novo'); }
  },
  init(){
    const st=document.createElement('style'); st.textContent=`
#atualiza{position:fixed;left:50%;top:max(8px,env(safe-area-inset-top,0px));translate:-50% 0;z-index:900;display:flex;align-items:center;gap:10px;max-width:calc(100vw - 32px);
  padding:8px 8px 8px 14px;background:linear-gradient(180deg,#2a1d12,#140e09);border:1px solid #c9a050;box-shadow:0 6px 18px rgba(0,0,0,.6);color:#f1dcaa;font:600 13px Inter,system-ui,sans-serif;overflow:hidden}
#atualiza[hidden]{display:none!important}
#atualiza .at-t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#atualiza .at-b{border:0;padding:7px 14px;background:linear-gradient(180deg,#b3261b,#6e110c);color:#fff1cf;font:700 12px Cinzel,serif;letter-spacing:.08em;cursor:pointer;text-transform:uppercase}
#atualiza .at-b[hidden]{display:none}
#atualiza .at-x{border:0;background:none;color:#b9ab90;font-size:18px;cursor:pointer;padding:0 4px}
#atualiza .at-bar{position:absolute;left:0;right:0;bottom:0;height:3px;background:linear-gradient(90deg,#8a3b10,#f0a040);transform:scaleX(0);transform-origin:0 50%}`;
    document.head.appendChild(st);
    // "Instalar" depois de baixado: abre o instalador de novo (o arquivo já está no celular)
    const b0=this.baixar.bind(this); this.baixar=()=>{ if(this.el && /Instalar/.test(this.el.querySelector('.at-b').textContent)){ this.baixando=false; } b0(); };
    setTimeout(()=>this.conferir(), 2500);
    // botões em Configurações
    document.addEventListener('click',e=>{ const b=e.target.closest('[data-atu]'); if(!b) return;
      if(b.dataset.atu==='agora'){ if(this.nova && this.url && !this.baixando) this.baixar(); else if(!this.baixando) this.conferir(true); }
      if(b.dataset.atu==='auto'){ const v=b.dataset.val==='true'; this.setAuto(v); b.parentElement.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b)); } });
  }
};
window.ATUALIZA=ATUALIZA;
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', ()=>ATUALIZA.init()); else ATUALIZA.init();
