/* =====================================================================
   TELA INICIAL ANIMADA
   Arte: imagens/tela_inicial.jpg (768 x 1376, em pé). Os botões fazem parte
   da arte; aqui ficam áreas de toque por cima de cada um, mais os efeitos:
   brasas subindo, raios com clarão e trovão, fogo na boca e olho do dragão,
   rugido com tremor, brilho correndo no título, fumaça e a "respiração" da cena.
   Para trocar a arte, mantenha os botões nos mesmos lugares (coordenadas abaixo).
   ===================================================================== */
(function(){
  const W=768, H=1376;
  const byId=id=>document.getElementById(id);
  const pc=(v,t)=>(v/t*100).toFixed(3)+'%';
  const box=(x,y,w,h)=>`left:${pc(x,W)};top:${pc(y,H)};width:${pc(w,W)};height:${pc(h,H)}`;

  // [ação, rótulo, x, y, largura, altura] em pixels da arte
  const BOTOES=[
    ['novo','Novo jogo',4,910,186,122],
    ['continuar','Continuar',585,910,179,122],
    ['classes','Classes',4,1045,166,123],
    ['ajustes','Ajustes',598,1050,166,118],
    ['creditos','Créditos',4,1178,161,120],
    ['extras','Extras',605,1180,159,118],
    ['jogar','Jogar: iniciar jornada',210,1034,346,128],
  ];
  const CLASSES_ARTE=[['warrior','Guerreiro',252,311],['hunter','Caçador',311,360],['mage','Mago',360,407],['barbarian','Bárbaro',407,456],['paladin','Paladino',456,516]];
  const CLS_Y=1190, CLS_H=88;
  const JOGAR={x:210,y:1034,w:346,h:128};
  const BOCA={x:271,y:402}, OLHO={x:285,y:360};
  const RAIOS=[[205,318,190,520],[640,350,705,690],[60,430,30,640],[700,300,745,470],[560,330,600,520]];

  const css=`
#capa{position:fixed;inset:0;z-index:5;overflow:hidden;background:#07090a;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
#capa[hidden]{display:none}
#capa .capa-fundo{position:absolute;inset:-40px;background:url(imagens/tela_inicial.jpg) center/cover;filter:blur(22px) brightness(.45) saturate(1.1);transform:scale(1.15)}
#capa .capa-vinheta{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,transparent 45%,rgba(0,0,0,.55));pointer-events:none}
#capa .capa-arte{position:absolute;left:50%;top:50%;width:min(100vw,calc(100vh*${W}/${H}));aspect-ratio:${W}/${H};transform:translate(-50%,-50%);container-type:inline-size}
#capa .capa-arte.treme{animation:capaTreme .9s linear}
#capa .capa-cena{position:absolute;inset:0;transform-origin:50% 42%;animation:capaRespira 16s ease-in-out infinite alternate;box-shadow:0 0 60px 20px rgba(0,0,0,.6)}
#capa.entra .capa-cena{animation:capaEntra 2.4s cubic-bezier(.2,.7,.2,1) both,capaRespira 16s ease-in-out 2.4s infinite alternate}
#capa .capa-img{position:absolute;inset:0;background:url(imagens/tela_inicial.jpg) center/100% 100% no-repeat}
#capa .fx{position:absolute;pointer-events:none}
#capa .capa-boca{border-radius:50%;mix-blend-mode:screen;background:radial-gradient(circle,rgba(255,226,140,.9) 0,rgba(255,140,40,.55) 30%,rgba(255,70,10,.18) 55%,transparent 70%);animation:capaFogo 1.9s infinite;transform-origin:50% 50%}
#capa .capa-olho{border-radius:50%;mix-blend-mode:screen;background:radial-gradient(circle,rgba(255,240,170,1) 0,rgba(255,150,40,.7) 30%,transparent 70%);animation:capaOlho 3.3s ease-in-out infinite}
#capa.ruge .capa-boca{animation:capaRuge 1.6s ease-out}
#capa.ruge .capa-olho{animation:capaRuge 1.6s ease-out}
#capa .capa-titulo{-webkit-mask:url(imagens/tela_inicial_titulo.png) center/100% 100% no-repeat;mask:url(imagens/tela_inicial_titulo.png) center/100% 100% no-repeat;background:linear-gradient(100deg,transparent 0 40%,rgba(255,248,215,.95) 48%,rgba(255,220,140,.8) 50%,transparent 58% 100%) 0 0/300% 100% no-repeat;mix-blend-mode:screen;opacity:.85;animation:capaBrilho 6.5s ease-in-out infinite}
#capa .capa-titulo2{-webkit-mask:url(imagens/tela_inicial_titulo.png) center/100% 100% no-repeat;mask:url(imagens/tela_inicial_titulo.png) center/100% 100% no-repeat;background:rgba(255,190,90,.35);mix-blend-mode:screen;animation:capaPulso 4s ease-in-out infinite}
#capa .capa-nevoa{left:-10%;right:-10%;top:52%;bottom:-4%;opacity:.55;background:radial-gradient(ellipse at 20% 60%,rgba(70,58,50,.55),transparent 60%),radial-gradient(ellipse at 70% 40%,rgba(60,50,45,.45),transparent 55%),radial-gradient(ellipse at 45% 85%,rgba(90,60,40,.35),transparent 60%);background-size:70% 100%,60% 90%,80% 100%;background-repeat:repeat-x;animation:capaNevoa 38s linear infinite}
#capa .capa-nevoa.n2{top:62%;opacity:.4;animation-duration:61s;animation-direction:reverse;filter:blur(6px)}
#capa .capa-aura{border-radius:26px;box-shadow:0 0 26px 8px rgba(255,110,25,.55),inset 0 0 22px 4px rgba(255,150,50,.35);mix-blend-mode:screen;animation:capaAura 2.6s ease-in-out infinite}
#capa .capa-jbrilho{border-radius:22px;overflow:hidden;mix-blend-mode:overlay;background:linear-gradient(100deg,transparent 0 42%,rgba(255,240,200,.9) 50%,transparent 58% 100%) 0 0/300% 100% no-repeat;animation:capaBrilho 4.2s ease-in-out 1s infinite}
#capa canvas.capa-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#capa .capa-flash{position:absolute;inset:0;pointer-events:none;opacity:0;mix-blend-mode:screen}
#capa .capa-bt{position:absolute;padding:0;margin:0;border:0;background:transparent;border-radius:12px;cursor:pointer;color:transparent;font-size:0;outline:none;-webkit-mask-image:radial-gradient(closest-side,#000 72%,transparent);mask-image:radial-gradient(closest-side,#000 72%,transparent);transition:backdrop-filter .18s,-webkit-backdrop-filter .18s,transform .12s}
#capa .capa-bt::after{content:"";position:absolute;inset:0;border-radius:inherit;background:radial-gradient(ellipse at 50% 50%,rgba(255,200,110,.45),transparent 70%);mix-blend-mode:screen;opacity:0;transition:opacity .18s}
#capa .capa-bt:hover,#capa .capa-bt:focus-visible{-webkit-backdrop-filter:brightness(1.25) saturate(1.15);backdrop-filter:brightness(1.25) saturate(1.15)}
#capa .capa-bt:active,#capa .capa-bt.toque{-webkit-backdrop-filter:brightness(1.5) saturate(1.3);backdrop-filter:brightness(1.5) saturate(1.3);transform:scale(.97)}
#capa .capa-bt:active::after,#capa .capa-bt.toque::after,#capa .capa-bt:focus-visible::after{opacity:1}
#capa .capa-bt[data-acao=jogar]{border-radius:24px}
#capa .capa-bt.off{-webkit-backdrop-filter:grayscale(.9) brightness(.55);backdrop-filter:grayscale(.9) brightness(.55)}
#capa .capa-bt.cls{border-radius:8px;-webkit-mask-image:none;mask-image:none}
#capa .capa-bt.cls.sel{-webkit-backdrop-filter:brightness(1.35) saturate(1.2);backdrop-filter:brightness(1.35) saturate(1.2);box-shadow:inset 0 -2px 0 rgba(240,200,120,.9),0 6px 12px -6px rgba(255,170,60,.8)}
#capa.carregando .capa-bt.precisa{pointer-events:none;-webkit-backdrop-filter:grayscale(.6) brightness(.5);backdrop-filter:grayscale(.6) brightness(.5)}
#capa .capa-carga{position:absolute;display:none;flex-direction:column;align-items:center;justify-content:center;gap:1.6cqw;font-family:Cinzel,serif;font-weight:700;color:#f3d79a;font-size:3.4cqw;letter-spacing:.06em;text-shadow:0 2px 8px #000,0 0 14px rgba(0,0,0,.9);pointer-events:none}
#capa.carregando .capa-carga{display:flex}
#capa .capa-carga .lb{width:70%;height:1.1cqw;min-height:4px;border-radius:9px;background:rgba(0,0,0,.65);box-shadow:0 0 0 1px rgba(240,200,120,.45);overflow:hidden}
#capa .capa-carga .lb i{display:block;height:100%;width:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#8a3b10,#f0a040,#ffe0a0);transition:transform .3s}
#capa .capa-aviso{position:absolute;left:50%;bottom:7%;transform:translate(-50%,10px);opacity:0;padding:10px 18px;border-radius:10px;background:rgba(12,9,7,.88);border:1px solid rgba(220,180,100,.55);color:#f3dfb0;font-family:Cinzel,serif;font-size:15px;white-space:nowrap;transition:opacity .25s,transform .25s;pointer-events:none;z-index:3}
#capa .capa-aviso.on{opacity:1;transform:translate(-50%,0)}
#capa .capa-painel{position:absolute;inset:0;z-index:4;display:grid;place-items:center;padding:20px;background:rgba(4,4,4,.6);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);animation:capaFade .25s ease-out}
#capa .capa-painel[hidden]{display:none}
#capa .capa-card{width:min(440px,100%);max-height:calc(100% - 20px);overflow:auto;padding:22px 22px 18px;border-radius:14px;background:linear-gradient(180deg,rgba(38,26,18,.97),rgba(16,12,9,.97));border:1px solid rgba(225,185,110,.6);box-shadow:0 0 0 4px rgba(0,0,0,.5),0 0 40px rgba(255,120,30,.25),inset 0 0 30px rgba(0,0,0,.6);color:#e9dcc0;font-family:Inter,system-ui,sans-serif;font-size:14px;line-height:1.55;animation:capaCard .3s cubic-bezier(.2,.8,.3,1.2)}
#capa .capa-card h2{margin:0 0 12px;font-family:Cinzel,serif;font-weight:900;font-size:24px;letter-spacing:.06em;text-align:center;color:#f0cf86;text-shadow:0 2px 10px rgba(0,0,0,.8)}
#capa .capa-card p{margin:0 0 10px}
#capa .capa-card b{color:#f0cf86;font-weight:600}
#capa .capa-lista{display:grid;gap:10px;margin:6px 0 4px}
#capa .capa-op{display:flex;gap:12px;align-items:center;text-align:left;width:100%;padding:12px 14px;border-radius:10px;border:1px solid rgba(225,185,110,.45);background:rgba(0,0,0,.35);color:#f3e2bd;font:600 15px Cinzel,serif;letter-spacing:.04em;cursor:pointer}
#capa .capa-op small{display:block;font:400 12px Inter,system-ui,sans-serif;letter-spacing:0;color:#b9ab90;margin-top:2px}
#capa .capa-op:active{background:rgba(255,160,60,.18)}
#capa .capa-fechar{display:block;margin:16px auto 0;padding:9px 26px;border-radius:999px;border:1px solid rgba(225,185,110,.6);background:transparent;color:#f0cf86;font:700 14px Cinzel,serif;letter-spacing:.08em;cursor:pointer}
#capa .capa-ctrl{font-size:13px}
#capa .capa-ctrl kbd{font:600 11px Inter,sans-serif;padding:1px 5px;border-radius:4px;border:1px solid rgba(225,185,110,.4)}
@keyframes capaRespira{0%{transform:scale(1) translateY(0)}100%{transform:scale(1.025) translateY(-.5%)}}
@keyframes capaEntra{0%{transform:scale(1.14);filter:brightness(0) blur(6px)}35%{filter:brightness(.6) blur(2px)}100%{transform:scale(1);filter:none}}
@keyframes capaTreme{0%,100%{transform:translate(-50%,-50%)}10%{transform:translate(calc(-50% - 4px),calc(-50% + 2px))}20%{transform:translate(calc(-50% + 4px),calc(-50% - 3px))}30%{transform:translate(calc(-50% - 3px),calc(-50% + 3px))}45%{transform:translate(calc(-50% + 3px),calc(-50% - 1px))}60%{transform:translate(calc(-50% - 2px),calc(-50% + 1px))}80%{transform:translate(calc(-50% + 1px),-50%)}}
@keyframes capaFogo{0%{opacity:.75;transform:scale(1)}13%{opacity:.95;transform:scale(1.08)}27%{opacity:.7;transform:scale(.96)}41%{opacity:1;transform:scale(1.12)}58%{opacity:.8;transform:scale(1)}72%{opacity:.92;transform:scale(1.06)}86%{opacity:.68;transform:scale(.95)}100%{opacity:.75;transform:scale(1)}}
@keyframes capaOlho{0%,100%{opacity:.55;transform:scale(.9)}50%{opacity:1;transform:scale(1.15)}}
@keyframes capaRuge{0%{opacity:.8;transform:scale(1)}20%{opacity:1;transform:scale(1.9)}60%{opacity:1;transform:scale(1.6)}100%{opacity:.75;transform:scale(1)}}
@keyframes capaBrilho{0%{background-position:100% 0}55%,100%{background-position:0 0}}
@keyframes capaPulso{0%,100%{opacity:0}50%{opacity:.55}}
@keyframes capaNevoa{from{background-position:0 0,0 0,0 0}to{background-position:100% 0,-120% 0,80% 0}}
@keyframes capaAura{0%,100%{opacity:.55}50%{opacity:1}}
@keyframes capaFade{from{opacity:0}}
@keyframes capaCard{from{transform:scale(.9);opacity:0}}
@media (prefers-reduced-motion:reduce){#capa .capa-cena,#capa.entra .capa-cena{animation:none}#capa .capa-nevoa{animation:none}}
`;
  const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

  const fx=(cls,x,y,w,h,extra='')=>`<div class="fx ${cls}" style="${box(x,y,w,h)};${extra}"></div>`;
  const root=document.createElement('div'); root.id='capa'; root.className='entra carregando';
  root.innerHTML=`<div class="capa-fundo"></div><div class="capa-vinheta"></div>
  <div class="capa-arte" id="capa-arte"><div class="capa-cena" id="capa-cena">
    <div class="capa-img" role="img" aria-label="Cavaleiro diante de um dragão"></div>
    ${fx('capa-nevoa',0,0,0,0,'left:-10%;right:-10%;width:auto;height:auto;top:52%')}
    ${fx('capa-nevoa n2',0,0,0,0,'left:-10%;right:-10%;width:auto;height:auto;top:64%')}
    ${fx('capa-boca',BOCA.x-75,BOCA.y-70,150,150)}
    ${fx('capa-olho',OLHO.x-17,OLHO.y-15,34,30)}
    ${fx('capa-titulo2',60,55,680,265)}
    ${fx('capa-titulo',60,55,680,265)}
    ${fx('capa-aura',JOGAR.x+6,JOGAR.y+6,JOGAR.w-12,JOGAR.h-12)}
    ${fx('capa-jbrilho',JOGAR.x+10,JOGAR.y+10,JOGAR.w-20,JOGAR.h-20)}
    ${BOTOES.map(([a,t,x,y,w,h])=>`<button type="button" class="capa-bt${['novo','continuar','classes','jogar'].includes(a)?' precisa':''}" data-acao="${a}" aria-label="${t}" style="${box(x,y,w,h)}">${t}</button>`).join('')}
    ${CLASSES_ARTE.map(([k,t,x0,x1])=>`<button type="button" class="capa-bt cls precisa" data-cls="${k}" aria-label="Classe ${t}" style="${box(x0,CLS_Y,x1-x0,CLS_H)}">${t}</button>`).join('')}
    <div class="capa-carga" style="${box(JOGAR.x+20,JOGAR.y+14,JOGAR.w-40,JOGAR.h-28)}"><span id="capa-carga-t">Preparando o mundo</span><div class="lb"><i id="capa-carga-b"></i></div></div>
  </div></div>
  <canvas class="capa-fx" id="capa-fx"></canvas>
  <div class="capa-flash" id="capa-flash"></div>
  <div class="capa-aviso" id="capa-aviso"></div>
  <div class="capa-painel" id="capa-painel" hidden><div class="capa-card" id="capa-card"></div></div>`;
  const title=byId('title'); title.prepend(root);

  const cena=byId('capa-cena'), arte=byId('capa-arte'), cv=byId('capa-fx'), g=cv.getContext('2d'), flash=byId('capa-flash');
  setTimeout(()=>root.classList.remove('entra'),2500);

  /* ---------------- sons ---------------- */
  const audio=()=>typeof AUDIO!=='undefined'?AUDIO:null;
  const somUI=()=>{ const a=audio(); if(a&&a.ok) try{ a.uiS(); }catch(e){} };
  const ligaSom=()=>{ const a=audio(); if(a&&!a.ok) try{ a.init(); }catch(e){} };

  /* ---------------- aviso curto ---------------- */
  let avisoT=0;
  function aviso(txt){ const el=byId('capa-aviso'); el.textContent=txt; el.classList.add('on'); clearTimeout(avisoT); avisoT=setTimeout(()=>el.classList.remove('on'),2200); }

  /* ---------------- painéis (créditos / extras / controles) ---------------- */
  function painel(html){ byId('capa-card').innerHTML=html+'<button type="button" class="capa-fechar" data-fecha>Fechar</button>'; byId('capa-painel').hidden=false; }
  function fecha(){ byId('capa-painel').hidden=true; }
  const CREDITOS=`<h2>Créditos</h2>
    <p><b>Criação, história e direção:</b> Vitor</p>
    <p><b>Arte e modelos 3D:</b> Vitor, com Meshy e Tripo</p>
    <p><b>Programação:</b> Vitor, com ajuda do Claude</p>
    <p><b>Feito com:</b> three.js (3D), Tone.js (som), PeerJS (multijogador), fontes Cinzel e Inter</p>
    <p style="text-align:center;margin-top:14px;color:#b9ab90">Obrigado por jogar.</p>`;
  const EXTRAS=`<h2>Extras</h2><div class="capa-lista">
    <button type="button" class="capa-op" data-extra="coop"><span>Multijogador<small>Jogue com até 4 amigos pelo código da sala</small></span></button>
    <button type="button" class="capa-op" data-extra="pacotes"><span>Pacotes extras<small>Baixar modelos em alta qualidade</small></span></button>
    <button type="button" class="capa-op" data-extra="modelos"><span>Modelos 3D<small>Importar e ver os seus arquivos .glb</small></span></button>
    <button type="button" class="capa-op" data-extra="controles"><span>Controles<small>Teclado, mouse e toque</small></span></button>
  </div>`;
  function controles(){ let h=''; try{ h=typeof controlsHTML==='function'?controlsHTML():''; }catch(e){} painel(`<h2>Controles</h2><div class="capa-ctrl">${h||'<p>Use os botões na tela para andar, olhar e atacar.</p>'}</div>`); }

  /* ---------------- ações dos botões ---------------- */
  const clica=id=>{ const b=byId(id); if(b) b.click(); };
  const temSave=()=>{ const b=byId('btn-continue'); return !!b && !b.hidden; };
  function acao(a){
    if(a==='jogar'){ temSave()?clica('btn-continue'):clica('btn-new'); }
    else if(a==='novo'||a==='classes') clica('btn-new');
    else if(a==='continuar'){ if(temSave()) clica('btn-continue'); else aviso('Nenhum jogo salvo ainda'); }
    else if(a==='ajustes') clica('btn-settings');
    else if(a==='creditos') painel(CREDITOS);
    else if(a==='extras') painel(EXTRAS);
  }
  function classe(k){
    clica('btn-new');
    const card=document.querySelector(`#class-grid [data-cls="${k}"]`); if(card) card.click();
  }
  root.addEventListener('click',e=>{
    if(e.target.closest('[data-fecha]')||e.target.id==='capa-painel'){ somUI(); fecha(); return; }
    const ex=e.target.closest('[data-extra]');
    if(ex){ somUI(); const k=ex.dataset.extra; if(k==='controles'){ controles(); return; } if(k==='pacotes'){ painel(`<h2>Pacotes extras</h2>${typeof PACOTE!=='undefined'?PACOTE.html():''}`); return; } fecha(); if(k==='coop') clica('btn-coop'); else clica('btn-settings'); return; }
    const b=e.target.closest('.capa-bt'); if(!b) return;
    somUI(); b.classList.add('toque'); setTimeout(()=>b.classList.remove('toque'),220);
    const r=b.getBoundingClientRect(); explode(r.left+r.width/2, r.top+r.height/2, b.dataset.acao==='jogar'?60:22);
    if(b.dataset.cls){ marcaClasse(b.dataset.cls); setTimeout(()=>classe(b.dataset.cls),160); return; }
    if(b.dataset.acao==='continuar' && !temSave()){ acao('continuar'); return; }
    setTimeout(()=>acao(b.dataset.acao), b.dataset.acao==='jogar'?260:140);
  });
  root.addEventListener('pointerdown',e=>{ ligaSom(); if(!e.target.closest('.capa-bt,.capa-painel')) explode(e.clientX,e.clientY,10); },{passive:true});
  function marcaClasse(k){ root.querySelectorAll('.capa-bt.cls').forEach(x=>x.classList.toggle('sel',x.dataset.cls===k)); }
  marcaClasse('warrior');

  /* ---------------- visível só na tela inicial; celular em pé ---------------- */
  let visivel=null;
  function orienta(modo){ try{ if(window.AppAndroid && AppAndroid.orientacao) AppAndroid.orientacao(modo); }catch(e){} }
  function atualiza(){
    const tm=byId('title-main'); const v=!title.hidden && !(tm && tm.hidden);
    if(v===visivel) return; visivel=v; root.hidden=!v; orienta(v?'retrato':'paisagem');
    if(v){ fecha(); if(typeof chosenClass!=='undefined') marcaClasse(chosenClass); ultimo=performance.now(); requestAnimationFrame(loop); }
  }
  const obs=new MutationObserver(atualiza);
  obs.observe(title,{attributes:true,attributeFilter:['hidden']});
  if(byId('title-main')) obs.observe(byId('title-main'),{attributes:true,attributeFilter:['hidden']});

  /* ---------------- partículas (coordenadas da arte) ---------------- */
  const PS=[]; let raio=null, proxRaio=1.3, proxRugido=7, t=0, ultimo=performance.now();
  let view={x:0,y:0,s:1,dpr:1,w:0,h:0};
  const rnd=(a,b)=>a+Math.random()*(b-a);
  function brasa(inicio){
    const ext=view.s?view.x/view.s:0; // área fora da arte (laterais), em pixels da arte
    PS.push({x:rnd(-ext,W+ext), y:inicio?rnd(H*.2,H*1.05):rnd(H*.85,H*1.08), vx:rnd(-8,8), vy:-rnd(18,62), l:0, m:rnd(3.5,8), s:rnd(.7,2.4), h:rnd(16,42), w:rnd(0,6.3), f:rnd(1,4)});
  }
  function faisca(x,y,forca){
    const a=rnd(0,6.283), v=rnd(15,70)*forca;
    PS.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-15,l:0,m:rnd(.5,1.4),s:rnd(.6,1.8),h:rnd(18,48),w:rnd(0,6.3),f:rnd(3,8),g:1});
  }
  function explode(cx,cy,n){ if(!view.s) return; const x=(cx-view.x)/view.s, y=(cy-view.y)/view.s; for(let i=0;i<n;i++) faisca(x,y,1.3); }
  function chamaJogar(){ // faíscas saindo da moldura do JOGAR
    const p=Math.random(), J=JOGAR; let x,y;
    if(p<.35){ x=J.x+rnd(10,J.w-10); y=J.y+4; } else if(p<.55){ x=J.x+rnd(10,J.w-10); y=J.y+J.h-4; } else if(p<.78){ x=J.x+rnd(0,14); y=J.y+rnd(10,J.h-10); } else { x=J.x+J.w-rnd(0,14); y=J.y+rnd(10,J.h-10); }
    PS.push({x,y,vx:rnd(-10,10),vy:-rnd(20,55),l:0,m:rnd(.6,1.6),s:rnd(.6,1.6),h:rnd(20,45),w:rnd(0,6.3),f:rnd(3,7)});
  }
  function bocaFogo(forca){
    PS.push({x:BOCA.x+rnd(-14,14),y:BOCA.y+rnd(-10,18),vx:rnd(-45,30)*forca,vy:rnd(-25,45)*forca,l:0,m:rnd(.4,1.1),s:rnd(.8,2.4),h:rnd(15,45),w:rnd(0,6.3),f:rnd(4,9),g:.6});
  }
  function fazRaio(){
    const [x0,y0,x1,y1]=RAIOS[(Math.random()*RAIOS.length)|0];
    const linha=(ax,ay,bx,by,d,amp)=>{ let pts=[[ax,ay],[bx,by]]; for(let k=0;k<d;k++){ const n=[pts[0]]; for(let i=1;i<pts.length;i++){ const [px,py]=pts[i-1],[qx,qy]=pts[i]; n.push([(px+qx)/2+rnd(-amp,amp),(py+qy)/2+rnd(-amp*.4,amp*.4)],[qx,qy]); } pts=n; amp*=.55; } return pts; };
    const tronco=linha(x0,y0,x1,y1,6,46), galhos=[];
    for(let i=0;i<3;i++){ const p=tronco[(rnd(.2,.75)*tronco.length)|0]; galhos.push(linha(p[0],p[1],p[0]+rnd(-80,80),p[1]+rnd(50,130),4,20)); }
    raio={tronco,galhos,t:0,x:(x0+x1)/2,y:(y0+y1)/2};
    const a=audio(); if(a&&a.ok) setTimeout(()=>{ try{ a.thunderS(); }catch(e){} }, rnd(250,900));
  }
  function ruge(){
    root.classList.add('ruge'); arte.classList.remove('treme'); void arte.offsetWidth; arte.classList.add('treme');
    for(let i=0;i<70;i++) bocaFogo(1.8);
    const a=audio(); if(a&&a.ok) try{ a.roarS(); }catch(e){}
    setTimeout(()=>root.classList.remove('ruge'),1650);
  }

  function medir(){
    const r=cena.getBoundingClientRect(), dpr=Math.min(2,window.devicePixelRatio||1);
    const w=Math.round(innerWidth*dpr), h=Math.round(innerHeight*dpr);
    if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; }
    view={x:r.left, y:r.top, s:r.width/W, dpr, w:innerWidth, h:innerHeight};
  }

  function loop(now){
    if(!visivel) return;
    requestAnimationFrame(loop);
    const dt=Math.min(.05,(now-ultimo)/1000); ultimo=now; t+=dt;
    medir();
    // carregamento do mundo
    if(root.classList.contains('carregando')){
      const bar=byId('load-bar'), lbl=byId('loading');
      if(bar){ const m=/scaleX\(([\d.]+)\)/.exec(bar.style.transform||''); const p=m?+m[1]:0; byId('capa-carga-b').style.transform=`scaleX(${p})`; byId('capa-carga-t').textContent=`Preparando o mundo ${Math.round(p*100)}%`; }
      if(window.__ready || (byId('title-btns') && !byId('title-btns').hidden)){ root.classList.remove('carregando'); const c=root.querySelector('[data-acao=continuar]'); c.classList.toggle('off',!temSave()); }
    }
    // gera partículas
    const alvo=Math.min(180,Math.round(90*Math.max(1,view.w/Math.max(1,W*view.s))*.8)+20);
    let brasas=0; for(const p of PS) if(!p.g) brasas++;
    if(t<.1) for(let i=0;i<alvo;i++) brasa(true);
    else for(let i=brasas;i<alvo && i<brasas+3;i++) brasa(false);
    if(Math.random()<dt*9) bocaFogo(1);
    if(Math.random()<dt*14) chamaJogar();
    proxRaio-=dt; if(proxRaio<=0){ fazRaio(); proxRaio=rnd(3.5,9); }
    proxRugido-=dt; if(proxRugido<=0){ ruge(); proxRugido=rnd(16,26); }

    // desenha
    g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,cv.width,cv.height);
    const k=view.s*view.dpr; g.setTransform(k,0,0,k,view.x*view.dpr,view.y*view.dpr);
    g.globalCompositeOperation='lighter';
    for(let i=PS.length-1;i>=0;i--){
      const p=PS[i]; p.l+=dt; if(p.l>=p.m){ PS.splice(i,1); continue; }
      p.w+=dt*p.f*.5; p.x+=(p.vx+Math.sin(p.w)*10)*dt; p.y+=p.vy*dt; if(p.g){ p.vx*=1-dt*1.2; p.vy+= -20*dt; }
      const a=Math.sin(Math.PI*p.l/p.m)*(.65+.35*Math.sin(p.w*3));
      if(a<=.01) continue;
      g.fillStyle=`hsla(${p.h},100%,55%,${a*.28})`; g.beginPath(); g.arc(p.x,p.y,p.s*3.2,0,6.283); g.fill();
      g.fillStyle=`hsla(${p.h+12},100%,${72+p.s*6}%,${a})`; g.beginPath(); g.arc(p.x,p.y,p.s,0,6.283); g.fill();
    }
    if(raio){
      raio.t+=dt; const T=raio.t;
      const vis=T<.08||(T>.13&&T<.2)||(T>.27&&T<.42);
      const fl=T<.08?.55:T<.13?.1:T<.2?.4:T<.27?.05:T<.42?.3*(1-(T-.27)/.15):0;
      flash.style.opacity=fl.toFixed(3);
      flash.style.background=`radial-gradient(ellipse at ${view.x+raio.x*view.s}px ${view.y+raio.y*view.s}px,rgba(200,215,255,.9),rgba(140,160,220,.35) 40%,rgba(90,100,160,.15) 75%)`;
      if(vis){
        const traca=(pts,lw,c)=>{ g.strokeStyle=c; g.lineWidth=lw; g.beginPath(); g.moveTo(pts[0][0],pts[0][1]); for(const q of pts) g.lineTo(q[0],q[1]); g.stroke(); };
        g.lineJoin='round'; g.lineCap='round';
        traca(raio.tronco,9,'rgba(120,150,255,.18)'); traca(raio.tronco,4,'rgba(180,200,255,.45)'); traca(raio.tronco,1.6,'rgba(255,255,255,.95)');
        for(const b of raio.galhos){ traca(b,3,'rgba(170,190,255,.3)'); traca(b,1,'rgba(240,245,255,.8)'); }
      }
      if(T>.5){ raio=null; flash.style.opacity=0; }
    }
    g.globalCompositeOperation='source-over';
  }

  atualiza();
})();
