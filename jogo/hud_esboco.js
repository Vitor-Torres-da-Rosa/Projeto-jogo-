/* =====================================================================
   HUD NO ESTILO DO ESBOÇO (complemento de hud_esboco.css)
   - nível no retrato, nome do herói, rótulos HP/MP
   - nome da região acima do minimapa e pontos cardeais (N, L, S, O)
   - barra de habilidades no centro (computador)
   - chat com abas: Geral (tudo), Grupo (jogadores) e Sistema (avisos do jogo).
     As mensagens de jogador vão para a sala do multijogador.
   ===================================================================== */
(function(){
  const $=id=>document.getElementById(id);
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const hud=$('hud'); if(!hud) return;

  /* ---- retrato: nível e nome ---- */
  const port=hud.querySelector('.hc-portrait'), lvl=$('hc-lvl');
  const badge=document.createElement('div'); badge.className='hc-badge'; port.parentNode.insertBefore(badge,port.nextSibling);
  const nome=document.createElement('span'); nome.className='hc-nome'; lvl.parentNode.appendChild(nome);
  const syncLvl=()=>{ const n=(lvl.textContent.match(/\d+/)||[''])[0]; badge.textContent=n; badge.hidden=!n;
    try{ if(typeof P!=='undefined' && P && P.name) nome.textContent=P.name; }catch(e){} };
  new MutationObserver(syncLvl).observe(lvl,{childList:true,characterData:true,subtree:true});
  for(const [sel,t] of [['.hc-bar.hp','HP'],['.hc-bar.mp','MP']]){ const b=hud.querySelector(sel); if(b){ const s=document.createElement('b'); s.className='hc-tag'; s.textContent=t; b.appendChild(s); } }

  /* ---- região acima do minimapa e pontos cardeais ---- */
  const mm=$('minimap'), reg=$('region');
  if(mm){
    const r=document.createElement('div'); r.className='mm-reg'; mm.parentNode.insertBefore(r,mm);
    const sync=()=>{ r.textContent=reg?reg.textContent:''; };
    if(reg) new MutationObserver(sync).observe(reg,{childList:true,characterData:true,subtree:true}); sync();
    for(const [c,t] of [['s','S'],['l','L'],['o','O']]){ const e=document.createElement('span'); e.className='mm-c '+c; e.textContent=t; mm.appendChild(e); }
  }

  /* ---- barra de habilidades no centro ---- */
  const quick=hud.querySelector('.vitals .quick');
  if(quick){ const bar=document.createElement('div'); bar.id='skillbar'; hud.appendChild(bar); bar.appendChild(quick);
    const nums={'q-weapon':'1','q-off':'2','q-ammo':'3'};
    for(const id in nums){ const s=$(id); if(s && !s.querySelector('kbd')){ const n=document.createElement('span'); n.className='num'; n.textContent=nums[id]; s.appendChild(n); } } }

  /* ---- chat ---- */
  const chat=document.createElement('div'); chat.id='chat';
  chat.innerHTML=`<div class="ch-tabs"><button type="button" data-ch="geral" class="on">Geral</button><button type="button" data-ch="grupo">Grupo</button><button type="button" data-ch="sistema">Sistema</button><button type="button" class="x" data-ch="fechar" aria-label="Fechar chat">×</button></div>
    <div class="ch-log" id="ch-log" aria-live="polite"></div>
    <form class="ch-in" id="ch-form" autocomplete="off"><input id="ch-input" maxlength="140" placeholder="Digite sua mensagem..." enterkeyhint="send"><button type="submit">Enviar</button></form>`;
  hud.appendChild(chat);
  const log=$('ch-log'), inp=$('ch-input');
  const MSGS=[]; let aba='geral';
  const toque=()=>document.body.classList.contains('touch');
  let aberto=!toque() && (function(){ try{ return localStorage.getItem('cdf_chat')!=='0'; }catch(e){ return true; } })();

  // botão de chat junto aos outros botões do HUD
  const row=hud.querySelector('.menu-row');
  const bt=document.createElement('button'); bt.type='button'; bt.className='chip mbtn'; bt.id='b-chat'; bt.setAttribute('aria-label','Chat');
  bt.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/></svg><kbd>Enter</kbd><span class="dot chat" hidden></span>';
  if(row) row.insertBefore(bt,row.firstChild);
  const dot=bt.querySelector('.dot');

  const CH={
    digitando:false,
    add(tipo,quem,texto){ MSGS.push({tipo,quem,texto,t:Date.now()}); if(MSGS.length>120) MSGS.shift(); this.render(); if(!aberto && tipo==='out') dot.hidden=false; },
    sistema(texto){ if(texto) this.add('sis','Sistema',texto); },
    render(){
      const vis=MSGS.filter(m=>aba==='geral'||(aba==='grupo'&&m.tipo!=='sis')||(aba==='sistema'&&m.tipo==='sis')).slice(-60);
      log.innerHTML=vis.map(m=>`<div class="ch-${m.tipo}"><b>${m.tipo==='sis'?'[Sistema]':esc(m.quem)+':'}</b> ${esc(m.texto)}</div>`).join('');
      log.scrollTop=log.scrollHeight;
    },
    mostra(v){ aberto=v; chat.hidden=!v; if(v) dot.hidden=true; if(!toque()) try{ localStorage.setItem('cdf_chat',v?'1':'0'); }catch(e){} },
    foca(){
      this.mostra(true); this.digitando=true;
      try{ if(typeof INPUT!=='undefined') for(const k in INPUT.keys) INPUT.keys[k]=false; }catch(e){}
      try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(e){}
      setTimeout(()=>inp.focus(),0);
    },
    solta(){ this.digitando=false; inp.blur(); try{ if(typeof UI!=='undefined' && !UI.isOpen() && UI.relock) UI.relock(); }catch(e){} },
    envia(){
      const t=inp.value.trim().slice(0,140); inp.value='';
      if(t){
        let eu='Você'; try{ if(P&&P.name) eu=P.name; }catch(e){}
        this.add('eu',eu,t);
        try{ if(typeof NET!=='undefined' && NET.live()) NET.send({t:'cht', n:eu, x:t}); else this.sistema('Você está sozinho. Crie ou entre numa sala (Multijogador) para conversar.'); }catch(e){}
      }
      this.solta();
    }
  };
  window.CHAT=CH;
  chat.hidden=!aberto;
  // no celular o chat começa fechado (a classe "touch" só aparece quando o jogo começa)
  let decidiu=false;
  new MutationObserver(()=>{ if(hud.hidden || decidiu) return; decidiu=true; if(toque()) CH.mostra(false); }).observe(hud,{attributes:true,attributeFilter:['hidden']});

  chat.querySelector('.ch-tabs').addEventListener('click',e=>{ const b=e.target.closest('[data-ch]'); if(!b) return;
    if(b.dataset.ch==='fechar'){ CH.mostra(false); CH.solta(); return; }
    aba=b.dataset.ch; chat.querySelectorAll('.ch-tabs [data-ch]').forEach(x=>x.classList.toggle('on',x===b)); CH.render(); });
  $('ch-form').addEventListener('submit',e=>{ e.preventDefault(); CH.envia(); });
  inp.addEventListener('keydown',e=>{ e.stopPropagation(); if(e.key==='Escape'){ e.preventDefault(); inp.value=''; CH.solta(); } });
  inp.addEventListener('focus',()=>{ CH.digitando=true; });
  inp.addEventListener('blur',()=>{ CH.digitando=false; });
  bt.addEventListener('click',()=>{ if(aberto && !CH.digitando) { CH.mostra(false); } else CH.foca(); });
  // Enter abre o chat no computador
  addEventListener('keydown',e=>{
    if(e.key!=='Enter' || e.target.tagName==='INPUT' || e.target.tagName==='TEXTAREA') return;
    try{ if(!G.playing || UI.isOpen()) return; }catch(err){ return; }
    e.preventDefault(); CH.foca();
  });
  // enquanto digita, o jogo não abre o menu ao soltar o mouse
  try{ const io=UI.isOpen.bind(UI); UI.isOpen=()=>io()||CH.digitando; }catch(e){}

  // mensagens dos outros jogadores (multijogador)
  try{
    const vistos=new Set(), orig=NET.onMsg.bind(NET);
    NET.onMsg=function(msg,via){
      if(msg && msg.t==='cht' && msg.r===NET.code && msg.s!==NET.id){
        const k=msg.s+':'+msg.q; if(!vistos.has(k)){ vistos.add(k); if(NET.isHost() && via) NET.relay(msg,via); CH.add('out', String(msg.n||'Jogador').slice(0,18), String(msg.x||'').slice(0,140)); }
        return;
      }
      return orig(msg,via);
    };
  }catch(e){ console.warn('chat',e); }

  // avisos do jogo vão para a aba Sistema
  try{ const t0=window.toast; window.toast=function(item,detail){ try{ CH.sistema((item&&item.name||'')+(detail?' '+String(detail).replace(/<[^>]+>/g,''):'')); }catch(e){} return t0.apply(this,arguments); }; }catch(e){}
  try{ const j0=window.journal; window.journal=function(text){ try{ CH.sistema(text); }catch(e){} return j0.apply(this,arguments); }; }catch(e){}

  CH.sistema('Bem-vindo! Toque em Enter (ou no balão) para conversar com o grupo.');
})();
