/* =====================================================================
   ESCOLHA DE CLASSE NO ESTILO DO ESBOÇO
   Passo 1: heróis em pedestais lado a lado, com as artes de imagens/herois/<id>.webp
            (sem a arte, usa um retrato 3D). No escolhido aparecem os dois
            heróis da classe para trocar, com brilho e brasas.
            Voltar → menu inicial. Selecionar → passo 2.
   Passo 2: a tela que já existia (visual + nome + Começar jornada).
            Voltar → passo 1.
   ===================================================================== */
(function(){
  const $=id=>document.getElementById(id);
  const sel=$('class-select'); if(!sel) return;
  const CAM={fov:27, pos:[0,1.6,5.6], alvo:1.08};
  const LEMA={ warrior:'Tanque e defensor. Protege seus aliados.', hunter:'Ataque à distância com precisão.', mage:'Fogo e poder arcano devastador.',
    barbarian:'Fúria e dano bruto corpo a corpo.', rogue:'Furtivo, rápido e letal.', paladin:'Luz sagrada: cura e proteção.', arcanist:'Mestre do raio que drena vida.' };

  const css=`
#class-select.passo1>*:not(#esc){display:none!important}
#class-select:not(.passo1)>#esc{display:none}
#class-select .class-grid{display:none}
#esc{position:fixed;inset:0;z-index:6;display:grid;grid-template-rows:auto minmax(0,1fr) auto;overflow:hidden;font-family:Cinzel,serif;color:#ead7a8;
  background:radial-gradient(ellipse at 50% 40%,rgba(60,30,18,.35),transparent 65%),linear-gradient(180deg,rgba(6,5,4,.25),rgba(6,5,4,.7));
  padding:max(8px,env(safe-area-inset-top,0px)) max(14px,env(safe-area-inset-right,0px)) max(8px,env(safe-area-inset-bottom,0px)) max(14px,env(safe-area-inset-left,0px));animation:escFade .35s ease-out}
/* atrás: o mapa do jogo girando, visto de cima e desfocado */
body.mapa-fundo #game{filter:blur(4px) brightness(.8) saturate(.95)}
body.mapa-fundo #title{background:radial-gradient(ellipse at 50% 45%,rgba(8,10,9,0),rgba(8,10,9,.55))}
body.mapa-fundo #class-select .hero-stage{background:linear-gradient(180deg,rgba(14,18,17,.55),rgba(8,10,10,.7))}
#esc .esc-top{position:relative;justify-self:center;margin:2px 0 clamp(4px,1.5vh,12px);padding:clamp(6px,1.6vh,11px) clamp(34px,6vw,70px);font:900 clamp(16px,4.4vh,28px) Cinzel,serif;letter-spacing:.08em;color:#f6dfa6;text-shadow:0 2px 6px #000;text-transform:uppercase;
  background:linear-gradient(180deg,#9c1d14,#5e0d08);clip-path:polygon(0 50%,16px 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,16px 100%);filter:drop-shadow(0 4px 10px rgba(0,0,0,.7))}
#esc .esc-top::before{content:"";position:absolute;inset:0;clip-path:inherit;padding:2px;background:linear-gradient(90deg,#8a6630,#ffe1a0 50%,#8a6630);-webkit-mask:linear-gradient(#000,#000) content-box exclude,linear-gradient(#000,#000);mask:linear-gradient(#000,#000) content-box exclude,linear-gradient(#000,#000)}
#esc .esc-fila{display:flex;gap:clamp(8px,1.4vw,16px);align-items:stretch;justify-content:safe center;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;padding:6px 6px 10px;scrollbar-width:none;min-height:0}
#esc .esc-fila::-webkit-scrollbar{display:none}
#esc .esc-c{position:relative;flex:1 1 0;min-width:clamp(104px,13vw,120px);max-width:180px;scroll-snap-align:center;display:grid;grid-template-rows:minmax(0,1fr) auto;border:0;padding:0;background:none;cursor:pointer;color:inherit;font:inherit;text-align:center;transition:transform .25s,filter .25s;filter:brightness(.62) saturate(.8)}
#esc .esc-c:hover{filter:brightness(.85)}
#esc .esc-c.sel{filter:none;transform:translateY(-4px)}
#esc .esc-fig{position:relative;min-height:0;overflow:hidden;border:1px solid #5b4630;border-bottom:0;background:radial-gradient(ellipse at 50% 70%,rgba(40,26,14,.35),rgba(8,6,4,.45));box-shadow:inset 0 0 0 1px rgba(0,0,0,.8)}
#esc .esc-fig img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 14%;display:block;transition:opacity .3s}
#esc .esc-fig img.r3d{object-fit:contain;object-position:50% 100%}
#esc .esc-fig::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,transparent 70%,rgba(10,7,5,.85));box-shadow:inset 0 0 22px rgba(0,0,0,.5)}
#esc .esc-c.sel .esc-fig{border-color:#d9a54a;box-shadow:0 0 18px 3px rgba(255,130,40,.45)}
#esc .esc-c.sel .esc-fig img{animation:escZoom 9s ease-in-out infinite alternate}
#esc .esc-troca{position:absolute;left:0;right:0;bottom:8px;z-index:2;display:none;justify-content:center;gap:8px}
#esc .esc-c.sel .esc-troca{display:flex}
#esc .esc-troca i{width:clamp(26px,7vh,38px);aspect-ratio:1;border-radius:50%;background:#000 50% 13%/320% no-repeat;box-shadow:0 0 0 2px #120b06,0 0 0 3px #7a5a28,0 3px 6px #000;filter:brightness(.6) grayscale(.4);cursor:pointer;transition:filter .2s,box-shadow .2s}
#esc .esc-troca i.on{filter:none;box-shadow:0 0 0 2px #120b06,0 0 0 3px #ffd27a,0 0 12px 2px rgba(255,170,60,.7)}
#esc .esc-v{margin-top:2px;font:600 clamp(9px,2vh,11px) Cinzel,serif;color:#e0b45c;letter-spacing:.03em}
#esc .esc-base{position:relative;margin-top:-6px;padding:clamp(16px,3.6vh,24px) 8px clamp(8px,1.8vh,12px);min-height:clamp(64px,19vh,118px);
  background:linear-gradient(180deg,#3a3129 0%,#221c17 25%,#15110e 100%);border:1px solid #5b4630;box-shadow:inset 0 2px 0 rgba(255,220,160,.15),inset 0 0 18px rgba(0,0,0,.8),0 8px 16px rgba(0,0,0,.6);
  clip-path:polygon(6% 0,94% 0,100% 12%,100% 100%,0 100%,0 12%)}
#esc .esc-c.sel .esc-base{border-color:#d9a54a;box-shadow:inset 0 2px 0 rgba(255,220,160,.3),inset 0 0 18px rgba(0,0,0,.6),0 0 22px 4px rgba(255,130,40,.45)}
#esc .esc-emb{position:absolute;left:50%;top:0;width:clamp(26px,6.5vh,38px);aspect-ratio:1;translate:-50% -55%;rotate:45deg;display:grid;place-items:center;background:radial-gradient(circle,#3a2716,#120b06);border:1px solid #c9a050;box-shadow:0 0 0 2px #120b06,0 4px 8px #000;z-index:2}
#esc .esc-emb svg{width:62%;height:62%;rotate:-45deg;color:#e9c57a}
#esc .esc-c.sel .esc-emb{border-color:#ffd27a;box-shadow:0 0 0 2px #120b06,0 0 14px 3px rgba(255,170,60,.8)}
#esc .esc-n{font:700 clamp(10px,2.6vh,14px) Cinzel,serif;letter-spacing:.06em;color:#f1dcaa;text-transform:uppercase;line-height:1.15}
#esc .esc-d{margin-top:4px;font:500 clamp(9px,2vh,11px)/1.3 Inter,system-ui,sans-serif;color:#c8b893}
#esc .esc-base small{display:block;margin-top:4px;font:600 clamp(8px,1.8vh,10px) Inter,system-ui,sans-serif;color:#9a8a6c;letter-spacing:.04em}
#esc .esc-pe{position:relative;display:flex;align-items:center;justify-content:center;gap:12px;padding-top:clamp(4px,1.4vh,10px)}
#esc .esc-voltar{position:absolute;left:0;display:flex;align-items:center;gap:8px;height:clamp(32px,8vh,42px);padding:0 22px 0 14px;border:0;cursor:pointer;color:#ead7a8;font:700 clamp(11px,2.5vh,14px) Cinzel,serif;letter-spacing:.08em;
  background:linear-gradient(90deg,rgba(26,18,12,.95),rgba(26,18,12,.8));clip-path:polygon(14px 0,100% 0,calc(100% - 10px) 50%,100% 100%,14px 100%,0 50%)}
#esc .esc-voltar svg{width:18px;height:18px}
#esc .esc-ok{position:relative;height:clamp(40px,10.5vh,58px);min-width:clamp(180px,26vw,300px);padding:0 30px;border:0;cursor:pointer;font:900 clamp(15px,4vh,24px) Cinzel,serif;letter-spacing:.1em;color:#fff1cf;text-shadow:0 2px 6px rgba(0,0,0,.8);
  background:linear-gradient(180deg,#b3261b,#7d1410 55%,#4e0a07);clip-path:polygon(0 50%,18px 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,18px 100%);filter:drop-shadow(0 0 12px rgba(255,90,20,.45))}
#esc .esc-ok::before,#esc .esc-voltar::before{content:"";position:absolute;inset:0;clip-path:inherit;padding:2px;background:linear-gradient(90deg,#8a6630,#ffe1a0 50%,#8a6630);-webkit-mask:linear-gradient(#000,#000) content-box exclude,linear-gradient(#000,#000);mask:linear-gradient(#000,#000) content-box exclude,linear-gradient(#000,#000);pointer-events:none}
#esc .esc-voltar::before{padding:1px}
#esc .esc-ok:active,#esc .esc-voltar:active{transform:scale(.97);filter:brightness(1.3)}
#esc canvas.esc-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}
#class-select:not(.passo1) h2{font-family:Cinzel,serif}
.hs-view .hs-arte{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 14%;display:none;animation:escZoom 12s ease-in-out infinite alternate}
.hs-view.com-arte{overflow:hidden}
.hs-view.com-arte .hs-arte{display:block}
.hs-view.com-arte canvas{visibility:hidden}
.hs-view.com-arte::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,transparent 70%,rgba(8,10,10,.85)),linear-gradient(180deg,transparent 70%,rgba(8,10,10,.7));box-shadow:inset 0 0 30px rgba(0,0,0,.7)}
.hs-model .sw.arte{width:30px;height:30px;transform:none;border-radius:50%;border:0;background-color:#000;background-position:50% 13%;background-size:320%;background-repeat:no-repeat;box-shadow:0 0 0 2px #120b06,0 0 0 3px #7a5a28}
.hs-model.sel .sw.arte{box-shadow:0 0 0 2px #120b06,0 0 0 3px #ffd27a,0 0 10px rgba(255,170,60,.6)}
@media (max-height:430px){ #esc .esc-d{display:none} #esc .esc-base{min-height:0;padding-top:16px} #esc .esc-base small{margin-top:2px} }
/* passo 2 cabendo inteiro na tela (celular deitado): herói inteiro à esquerda, nome e botões sempre visíveis */
#class-select:not([hidden]):not(.passo1){position:fixed;inset:0;z-index:6;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:clamp(6px,1.6vh,12px);margin:0;max-width:none;width:auto;overflow:hidden;
  padding:max(8px,env(safe-area-inset-top,0px)) max(14px,env(safe-area-inset-right,0px)) max(8px,env(safe-area-inset-bottom,0px)) max(14px,env(safe-area-inset-left,0px));
  background:linear-gradient(180deg,rgba(6,5,4,.35),rgba(6,5,4,.8));animation:escFade .3s ease-out}
#class-select:not(.passo1)>.eyebrow{display:none}
#class-select:not(.passo1) h2{margin:0;font-size:clamp(18px,5vh,30px);line-height:1.1;text-align:center}
#class-select:not(.passo1) .hero-stage{margin:0;min-height:0;height:100%;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr)}
#class-select:not(.passo1) .hs-view{min-height:0;height:100%}
#class-select:not(.passo1) .hs-info{min-height:0;overflow:auto;padding:clamp(8px,2vh,16px) 16px clamp(8px,2vh,16px) 0}
#class-select:not(.passo1) .name-row{margin:0;display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:nowrap}
#class-select:not(.passo1) .name-row input{min-width:0;flex:0 1 240px}
.hs-view .hs-arte{object-fit:contain;object-position:50% 50%;animation:none}
.hs-view.com-arte .hs-hint{display:none}
@media (max-height:500px){ #class-select:not(.passo1) .hs-sub{display:none} #class-select:not(.passo1) .hs-name{font-size:22px} #class-select:not(.passo1) .name-row .btn{min-height:38px;padding-top:6px;padding-bottom:6px} #class-select:not(.passo1) .name-row input{height:38px} }
@media (max-width:640px) and (orientation:portrait){ #class-select:not(.passo1) .hero-stage{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto} #class-select:not(.passo1) .name-row{flex-wrap:wrap} }
@keyframes escFade{from{opacity:0}}
@keyframes escLuz{0%,100%{opacity:.7}50%{opacity:1}}
@keyframes escZoom{from{transform:scale(1)}to{transform:scale(1.07)}}
`;
  const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

  const esc=document.createElement('div'); esc.id='esc';
  esc.innerHTML=`<div class="esc-top">Escolha sua classe</div><div class="esc-fila" id="esc-fila" role="listbox" aria-label="Classes"></div>
    <div class="esc-pe"><button type="button" class="esc-voltar" id="esc-voltar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>Voltar</button>
    <button type="button" class="esc-ok" id="esc-ok">Selecionar</button></div><canvas class="esc-fx" id="esc-fx"></canvas>`;
  sel.prepend(esc);
  const fila=$('esc-fila');
  const keys=()=>Object.keys(CLASSES);
  // artes originais dos heróis (vanguarda e gladiador vieram em .png)
  const ARTE=id=>'imagens/herois/'+id+'.webp'; // artes recortadas, sem o fundo
  fila.innerHTML=keys().map(k=>{ const C=CLASSES[k]; return `<button type="button" class="esc-c" data-k="${k}" role="option"><div class="esc-fig"><img alt=""><span class="esc-troca">${CLASS_MODELS[k].map((m,i)=>`<i data-v="${m.id}" role="button" aria-label="${m.name}" style="background-image:url(${ARTE(m.id)})"></i>`).join('')}</span></div>
    <div class="esc-base"><span class="esc-emb">${typeof svg==='function'?svg(C.icon):''}</span><div class="esc-n">${C.name}</div><div class="esc-v"></div><div class="esc-d">${LEMA[k]||''}</div><small>FOR ${C.attr.str} · AGI ${C.attr.agi} · INT ${C.attr.int}</small></div></button>`; }).join('');

  /* ---------- retratos (mesmo palco 3D da prévia) ---------- */
  function foto(k){
    try{
      if(!PREVIEW.init()) return null; const L=classLook(k, k===chosenClass?chosenModel:CLASS_MODELS[k][0].id); const rig=createHumanoid(L.look,1);
      if(PREVIEW.rig) PREVIEW.rig.group.visible=false; PREVIEW.scene.add(rig.group); rig.group.rotation.y=.45;
      try{ humanoidPose(rig,{phase:0,amp:0,dt:1/60,t:0}); }catch(e){}
      const cam=new THREE.PerspectiveCamera(CAM.fov,.8,.1,50); cam.position.set(...CAM.pos); cam.lookAt(0,CAM.alvo,0);
      PREVIEW.r.setSize(240,300,false); PREVIEW.r.render(PREVIEW.scene,cam); const url=PREVIEW.r.domElement.toDataURL('image/png');
      PREVIEW.scene.remove(rig.group); if(PREVIEW.rig) PREVIEW.rig.group.visible=true; return url;
    }catch(e){ console.warn('retrato',k,e); return null; }
  }
  // herói mostrado em cada cartão: o escolhido na classe atual, o primeiro nas outras
  const varDe=k=>k===chosenClass && CLASS_MODELS[k].find(m=>m.id===chosenModel) ? chosenModel : CLASS_MODELS[k][0].id;
  function fotos(){ for(const k of keys()){ const card=fila.querySelector(`[data-k="${k}"]`), im=card.querySelector('img'), v=varDe(k);
      const m=CLASS_MODELS[k].find(x=>x.id===v); card.querySelector('.esc-v').textContent=m?m.name:'';
      card.querySelectorAll('.esc-troca i').forEach(i=>i.classList.toggle('on',i.dataset.v===v));
      if(im.dataset.v===v) continue; im.dataset.v=v; im.className=''; im.alt=m?m.name:'';
      im.onerror=()=>{ im.onerror=null; const u=foto(k); if(u){ im.className='r3d'; im.src=u; } }; im.src=ARTE(v); } }

  const tela=$('cls-preview'), casa=tela&&tela.parentElement;

  /* ---------- passo 2: a arte no lugar do boneco 3D (se a arte faltar, fica o 3D) ---------- */
  const arte=document.createElement('img'); arte.className='hs-arte'; arte.alt='';
  if(casa){ casa.style.position=casa.style.position||'relative'; casa.prepend(arte); }
  arte.onload=()=>{ if(casa) casa.classList.add('com-arte'); try{ PREVIEW.stop(); }catch(e){} };
  arte.onerror=()=>{ if(casa) casa.classList.remove('com-arte'); try{ if(!sel.hidden && !sel.classList.contains('passo1')) PREVIEW.show(); }catch(e){} };
  try{ const show0=PREVIEW.show.bind(PREVIEW);
    PREVIEW.show=function(){ if(sel.classList.contains('passo1')) return;
      const r=show0(); const src=ARTE(chosenModel);
      if(arte.getAttribute('src')!==src) arte.src=src; else if(casa && casa.classList.contains('com-arte')) PREVIEW.stop();
      document.querySelectorAll('#hs-models [data-model] .sw').forEach(sw=>{ const b=sw.parentElement; sw.classList.add('arte'); sw.style.background="#000 50% 13%/320% no-repeat url("+ARTE(b.dataset.model)+")"; });
      return r; };
  }catch(e){ console.warn('arte',e); }
  // câmera dos pedestais (a prévia do passo 2 usa a dela: fov 32, de (0,1.75,5.6) olhando 1.2)
  function camPedestal(on){ try{ const c=PREVIEW.cam; if(!c) return; if(on){ c.fov=CAM.fov; c.position.set(...CAM.pos); c.lookAt(0,CAM.alvo,0); } else { c.fov=32; c.position.set(0,1.75,5.6); c.lookAt(0,1.2,0); } c.updateProjectionMatrix(); }catch(e){} }
  function marca(k, rolar){
    chosenClass=k; if(!CLASS_MODELS[k].find(m=>m.id===chosenModel)) chosenModel=CLASS_MODELS[k][0].id;
    fila.querySelectorAll('.esc-c').forEach(c=>{ const s=c.dataset.k===k; c.classList.toggle('sel',s); c.setAttribute('aria-selected',s); });
    const card=fila.querySelector(`[data-k="${k}"]`);
    document.querySelectorAll('#class-grid .class-card').forEach(x=>x.classList.toggle('sel',x.dataset.cls===k));
    fotos();
    if(rolar && card) card.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});
  }
  function troca(v){ chosenModel=v; fotos(); }
  function passo1(){
    sel.classList.add('passo1'); try{ PREVIEW.stop(); }catch(e){} fotos(); camPedestal(true); marca(chosenClass,true); ultimo=performance.now(); if(!rodando){ rodando=true; requestAnimationFrame(loop); }
  }
  function passo2(){
    sel.classList.remove('passo1'); camPedestal(false); if(tela && casa) casa.appendChild(tela);
    const h=sel.querySelector('h2'); if(h) h.textContent='Criar personagem';
    const ey=sel.querySelector('.eyebrow'); if(ey) ey.textContent=CLASSES[chosenClass].name;
    try{ PREVIEW.show(); }catch(e){}
  }
  const somUI=()=>{ try{ if(AUDIO.ok) AUDIO.uiS(); }catch(e){} };

  fila.addEventListener('click',e=>{ const c=e.target.closest('.esc-c'); if(!c) return; somUI();
    const t=e.target.closest('.esc-troca i'); if(t && c.classList.contains('sel')){ troca(t.dataset.v); return; } if(c.classList.contains('sel')){ passo2(); return; } marca(c.dataset.k,true); });
  $('esc-ok').addEventListener('click',()=>{ somUI(); passo2(); });
  // Voltar: no passo 2 volta para os pedestais; no passo 1 vai para o menu inicial
  const back=$('btn-back');
  if(back) back.addEventListener('click',e=>{
    if(!sel.classList.contains('passo1')){ e.stopImmediatePropagation(); passo1(); return; }
    camPedestal(false); if(tela && casa) casa.appendChild(tela);
  },true);
  $('esc-voltar').addEventListener('click',()=>{ somUI(); if(back) back.click(); });

  addEventListener('keydown',e=>{
    if(sel.hidden || !sel.classList.contains('passo1') || e.target.tagName==='INPUT') return;
    const ks=keys(), i=ks.indexOf(chosenClass);
    if(e.key==='ArrowRight'){ marca(ks[(i+1)%ks.length],true); e.preventDefault(); }
    if(e.key==='ArrowLeft'){ marca(ks[(i-1+ks.length)%ks.length],true); e.preventDefault(); }
    if(e.key==='Enter'){ passo2(); e.preventDefault(); }
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){ const L=CLASS_MODELS[chosenClass], j=L.findIndex(m=>m.id===chosenModel); troca(L[(j+1)%L.length].id); e.preventDefault(); }
    if(e.key==='Escape'){ $('esc-voltar').click(); }
  });

  // sempre que a escolha de classe abre, começa pelos pedestais
  new MutationObserver(()=>{ if(!sel.hidden) passo1(); }).observe(sel,{attributes:true,attributeFilter:['hidden']});

  /* ---------- fogo no cartão escolhido: brasas com rastro e brilho quente na base ----------
     As brasas guardam a posição relativa ao cartão, então acompanham o cartão quando a fila rola. */
  const cv=$('esc-fx'), g=cv.getContext('2d'); const PS=[]; let rodando=false, ultimo=0, cartaoAnt=null;
  const COR=[[255,244,200],[255,190,90],[255,110,35],[170,35,12]];
  const corDe=t=>{ const f=Math.min(2.999,t*3), i=f|0, k=f-i, a=COR[i], b=COR[i+1]; return [a[0]+(b[0]-a[0])*k|0, a[1]+(b[1]-a[1])*k|0, a[2]+(b[2]-a[2])*k|0]; };
  function loop(now){
    if(sel.hidden || !sel.classList.contains('passo1')){ rodando=false; g.clearRect(0,0,cv.width,cv.height); PS.length=0; return; }
    requestAnimationFrame(loop);
    const dt=Math.min(.05,(now-ultimo)/1000); ultimo=now; const t=now/1000;
    const dpr=Math.min(2,devicePixelRatio||1), w=Math.round(innerWidth*dpr), h=Math.round(innerHeight*dpr); if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; }
    const c=fila.querySelector('.esc-c.sel'); if(c!==cartaoAnt){ PS.length=0; cartaoAnt=c; }
    const fig=c&&c.querySelector('.esc-fig'); const r=fig&&fig.getBoundingClientRect();
    g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,innerWidth,innerHeight); if(!r) return;
    // nascem na base da figura, espalhadas pela largura (mais no meio)
    if(Math.random()<dt*20){ const u=(Math.random()+Math.random())/2; PS.push({u, dx:0, y:0, vy:-(28+Math.random()*46), vx:(Math.random()-.5)*10, l:0, m:1.4+Math.random()*1.8, s:.6+Math.random()*1.3, ph:Math.random()*6.283, fq:1.5+Math.random()*2.5}); }
    // brilho quente na base, pulsando devagar
    const fl=.55+.25*Math.sin(t*2.1)+.12*Math.sin(t*5.3+1)+.08*Math.sin(t*11.7);
    const bx=r.left+r.width/2, by=r.bottom;
    g.save(); g.translate(bx,by); g.scale(1,.42); const gr=g.createRadialGradient(0,0,0,0,0,r.width*.75);
    gr.addColorStop(0,`rgba(255,120,40,${.32*fl})`); gr.addColorStop(.45,`rgba(200,60,18,${.14*fl})`); gr.addColorStop(1,'rgba(120,20,5,0)');
    g.fillStyle=gr; g.beginPath(); g.arc(0,0,r.width*.75,0,6.283); g.fill(); g.restore();
    g.globalCompositeOperation='lighter'; g.lineCap='round';
    for(let i=PS.length-1;i>=0;i--){ const p=PS[i]; p.l+=dt; if(p.l>p.m){ PS.splice(i,1); continue; }
      const k=p.l/p.m; p.vy*=1-dt*.25; p.y+=p.vy*dt; p.dx+=(p.vx+Math.sin(t*p.fq+p.ph)*16*(.4+k))*dt; // sobe girando no calor
      const x=r.left+p.u*r.width+p.dx, y=by-6+p.y; if(y<r.top-20) { PS.splice(i,1); continue; }
      const a=Math.min(1,p.l*6)*(1-k)*(.65+.35*Math.sin(t*23+p.ph)); const [cr,cg,cb]=corDe(k);
      // rastro curto na direção do movimento
      const sx=Math.sin(t*p.fq+p.ph)*16*(.4+k)+p.vx, len=.055;
      g.strokeStyle=`rgba(${cr},${cg},${cb},${a*.55})`; g.lineWidth=p.s*1.1; g.beginPath(); g.moveTo(x,y); g.lineTo(x-sx*len,y-p.vy*len); g.stroke();
      g.fillStyle=`rgba(${cr},${cg},${cb},${a*.18})`; g.beginPath(); g.arc(x,y,p.s*3.2,0,6.283); g.fill();
      g.fillStyle=`rgba(255,${Math.min(255,cg+50)},${Math.min(255,cb+60)},${a})`; g.beginPath(); g.arc(x,y,p.s*.75,0,6.283); g.fill(); }
    g.globalCompositeOperation='source-over';
  }
})();
