/* =====================================================================
   MENU INICIAL (layout do esboço: tela deitada, botões à esquerda)
   Arte: imagens/tela_inicial.jpg (768 x 1376). Aqui aparece só o trecho do
   dragão e do cavaleiro, à direita; o título dourado (imagens/titulo.png)
   fica no canto de cima, e os botões são feitos em código.
   Efeitos: brasas, raios com clarão e trovão, fogo e olho do dragão,
   rugido com tremor, brilho no título e no JOGAR, fumaça, entrada suave.
   ===================================================================== */
(function(){
  const W=768, H=1376;
  const CORTE={y0:318, y1:915};            // trecho da arte mostrado (pixels da arte)
  const BOCA={x:271,y:402}, OLHO={x:285,y:360};
  const RAIOS=[[205,318,190,520],[640,350,705,690],[60,430,30,640],[700,300,745,470],[560,330,600,520]];
  const byId=id=>document.getElementById(id);
  const pc=(v,t)=>(v/t*100).toFixed(3)+'%';
  const box=(x,y,w,h)=>`left:${pc(x,W)};top:${pc(y,H)};width:${pc(w,W)};height:${pc(h,H)}`;
  const APP=()=>typeof window.AppAndroid!=='undefined';

  const IC={
    jogar:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="24" cy="24" r="15" fill="none" stroke="currentColor" stroke-width="1" opacity=".6"/><path d="M24 3l4 17 17 4-17 4-4 17-4-17-17-4 17-4z" fill="currentColor"/><path d="M24 11l2 11 11 2-11 2-2 11-2-11-11-2 11-2z" fill="#5a0e09"/></svg>',
    novo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6M16 16l4 4M19 21l2-2"/></svg>',
    coop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.2c2.9.3 5 2.6 5 5.8"/></svg>',
    ajustes:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    extras:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16v13H4z"/><path d="M4 7l2-4h12l2 4M10 11h4"/></svg>',
    creditos:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 10H5z"/><path d="M5 21h14"/></svg>',
    sair:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h5v16h-5"/><path d="M10 8l-4 4 4 4M6 12h10"/></svg>'
  };

  const css=`
#capa{position:fixed;inset:0;z-index:5;overflow:hidden;background:#060505;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;font-family:Cinzel,serif}
#capa[hidden]{display:none}
#capa .cp-fundo{position:absolute;inset:-40px;background:url(imagens/tela_inicial.jpg) 60% 40%/cover;filter:blur(18px) brightness(.38) saturate(1.1)}
#capa .cp-cena{position:absolute;transform-origin:60% 40%}
#capa .cp-cena-in{position:absolute;inset:0;clip-path:inset(${(CORTE.y0/H*100).toFixed(2)}% 0 ${(100-CORTE.y1/H*100).toFixed(2)}% 0);animation:cpRespira 16s ease-in-out infinite alternate}
#capa.entra .cp-cena-in{animation:cpEntra 2.4s cubic-bezier(.2,.7,.2,1) both,cpRespira 16s ease-in-out 2.4s infinite alternate}
#capa .cp-img{position:absolute;inset:0;background:url(imagens/tela_inicial.jpg) center/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent 0,#000 24%,#000 94%,transparent 100%);mask:linear-gradient(90deg,transparent 0,#000 24%,#000 94%,transparent 100%)}
#capa .fx{position:absolute;pointer-events:none}
#capa .cp-boca{border-radius:50%;mix-blend-mode:screen;background:radial-gradient(circle,rgba(255,226,140,.9) 0,rgba(255,140,40,.55) 30%,rgba(255,70,10,.18) 55%,transparent 70%);animation:cpFogo 1.9s infinite}
#capa .cp-olho{border-radius:50%;mix-blend-mode:screen;background:radial-gradient(circle,rgba(255,240,170,1) 0,rgba(255,150,40,.7) 30%,transparent 70%);animation:cpOlho 3.3s ease-in-out infinite}
#capa.ruge .cp-boca,#capa.ruge .cp-olho{animation:cpRuge 1.6s ease-out}
#capa .cp-sombra{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(6,5,4,.94) 0,rgba(6,5,4,.78) 30%,rgba(6,5,4,.25) 52%,transparent 66%),linear-gradient(0deg,rgba(6,5,4,.75),transparent 30%),radial-gradient(ellipse at 70% 45%,transparent 40%,rgba(0,0,0,.45))}
#capa .cp-nevoa{position:absolute;left:-10%;right:-10%;top:55%;bottom:-6%;pointer-events:none;opacity:.5;background:radial-gradient(ellipse at 20% 60%,rgba(70,58,50,.55),transparent 60%),radial-gradient(ellipse at 70% 40%,rgba(60,50,45,.45),transparent 55%),radial-gradient(ellipse at 45% 85%,rgba(90,60,40,.35),transparent 60%);background-size:70% 100%,60% 90%,80% 100%;background-repeat:repeat-x;animation:cpNevoa 38s linear infinite}
#capa .cp-nevoa.n2{top:66%;opacity:.35;animation-duration:61s;animation-direction:reverse;filter:blur(6px)}
#capa canvas.cp-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#capa .cp-flash{position:absolute;inset:0;pointer-events:none;opacity:0;mix-blend-mode:screen}
#capa.treme .cp-cena{animation:cpTreme .9s linear}

#capa .cp-menu{position:absolute;left:max(22px,env(safe-area-inset-left,0px) + 12px);top:max(12px,env(safe-area-inset-top,0px));bottom:max(10px,env(safe-area-inset-bottom,0px));width:min(380px,44vw);display:flex;flex-direction:column;gap:clamp(4px,1.3vh,10px);z-index:2}
#capa .cp-titulo{position:relative;width:min(100%,calc(25vh*680/265));aspect-ratio:680/265;margin:0 0 clamp(4px,2vh,16px) -6px;filter:drop-shadow(0 4px 14px rgba(0,0,0,.8));animation:cpTitulo 1.6s ease-out both}
#capa .cp-titulo img{width:100%;height:100%;display:block}
#capa .cp-titulo i{position:absolute;inset:0;-webkit-mask:url(imagens/titulo.png) center/100% 100% no-repeat;mask:url(imagens/titulo.png) center/100% 100% no-repeat;background:linear-gradient(100deg,transparent 0 40%,rgba(255,248,215,.95) 48%,rgba(255,220,140,.8) 50%,transparent 58% 100%) 0 0/300% 100% no-repeat;mix-blend-mode:screen;animation:cpBrilho 6.5s ease-in-out 1.5s infinite}
#capa .cp-bt{position:relative;display:flex;align-items:center;gap:12px;width:min(100%,300px);height:clamp(32px,7.4vh,48px);padding:0 22px 0 6px;border:0;cursor:pointer;color:#ead7a8;font:700 clamp(12px,2.6vh,16px) Cinzel,serif;letter-spacing:.07em;text-align:left;text-transform:uppercase;
  background:linear-gradient(90deg,rgba(26,18,12,.94),rgba(26,18,12,.78));clip-path:polygon(0 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,0 100%);opacity:0;animation:cpBotao .5s ease-out forwards;transition:filter .15s,transform .12s}
#capa .cp-bt::before{content:"";position:absolute;inset:0;clip-path:inherit;pointer-events:none;background:linear-gradient(90deg,#8a6630,#d9b469 50%,#8a6630);-webkit-mask:linear-gradient(#000,#000) content-box exclude,linear-gradient(#000,#000);mask:linear-gradient(#000,#000) content-box exclude,linear-gradient(#000,#000);padding:1px}
#capa .cp-bt .ic{flex:none;width:calc(clamp(32px,7.4vh,48px) - 10px);aspect-ratio:1;display:grid;place-items:center;color:#e8c77a;transform:rotate(45deg) scale(.78);border:1px solid #b88d45;background:radial-gradient(circle,#2e2014,#120c07)}
#capa .cp-bt .ic svg{width:70%;height:70%;transform:rotate(-45deg)}
#capa .cp-bt small{display:block;font:500 clamp(9px,1.8vh,11px) Inter,system-ui,sans-serif;letter-spacing:.02em;text-transform:none;color:#cdb98e;margin-top:1px}
#capa .cp-bt:hover,#capa .cp-bt:focus-visible{filter:brightness(1.25);outline:none}
#capa .cp-bt:active{transform:scale(.97);filter:brightness(1.45)}
#capa .cp-bt.jogar{height:clamp(44px,11.5vh,70px);width:min(100%,340px);padding-left:8px;font-size:clamp(18px,4.6vh,28px);letter-spacing:.1em;color:#fff1cf;text-shadow:0 2px 6px rgba(0,0,0,.8);margin-bottom:clamp(2px,1vh,8px);
  background:linear-gradient(180deg,#b3261b 0%,#7d1410 55%,#4e0a07 100%)}
#capa .cp-bt.jogar::before{padding:2px;background:linear-gradient(90deg,#a77b34,#ffe1a0 40%,#c99a48 70%,#7a5424)}
#capa .cp-bt.jogar .ic{width:calc(clamp(44px,11.5vh,70px) - 8px);transform:none;border:0;background:none;color:#f3d08a;filter:drop-shadow(0 0 6px rgba(255,170,60,.7));animation:cpGira 18s linear infinite}
#capa .cp-bt.jogar .ic svg{transform:none;width:100%;height:100%}
#capa .cp-bt.jogar small{font-size:clamp(9px,1.9vh,12px);color:#f6d9a6;letter-spacing:.06em;text-transform:uppercase}
#capa .cp-bt.jogar .brilho{position:absolute;inset:0;clip-path:inherit;pointer-events:none;background:linear-gradient(100deg,transparent 0 42%,rgba(255,240,200,.55) 50%,transparent 58% 100%) 0 0/300% 100% no-repeat;mix-blend-mode:overlay;animation:cpBrilho 4.2s ease-in-out 1s infinite}
#capa .cp-aura{position:absolute;inset:-6px -4px;pointer-events:none;border-radius:12px;box-shadow:0 0 24px 6px rgba(255,100,20,.45);opacity:.6;animation:cpAura 2.6s ease-in-out infinite;z-index:-1}
#capa .cp-bt[hidden]{display:none}
#capa .cp-bt.off{filter:grayscale(.7) brightness(.6);pointer-events:none}
#capa .cp-bt .lb{position:absolute;left:58px;right:24px;bottom:5px;height:3px;border-radius:3px;background:rgba(0,0,0,.6);overflow:hidden;display:none}
#capa .cp-bt .lb i{display:block;height:100%;width:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#f0a040,#ffe0a0);transition:transform .3s}
#capa.carregando .cp-bt.jogar .lb{display:block}
#capa.carregando .cp-bt.precisa{filter:grayscale(.6) brightness(.55);pointer-events:none}
#capa .cp-lema{position:absolute;right:max(22px,env(safe-area-inset-right,0px) + 12px);top:max(14px,env(safe-area-inset-top,0px));font:500 italic clamp(12px,2.8vh,17px) Cinzel,serif;color:#e8d3a0;letter-spacing:.06em;text-shadow:0 2px 6px #000;padding-bottom:6px;z-index:2;animation:cpFade 2s ease-out 1s both}
#capa .cp-lema::after{content:"";position:absolute;left:10%;right:0;bottom:0;height:1px;background:linear-gradient(90deg,transparent,#c9a050)}
#capa .cp-versao{position:absolute;left:max(22px,env(safe-area-inset-left,0px) + 12px);bottom:max(8px,env(safe-area-inset-bottom,0px));font:500 11px Inter,system-ui,sans-serif;color:#a8977a;z-index:2}
#capa .cp-aviso{position:absolute;left:50%;bottom:8%;transform:translate(-50%,10px);opacity:0;padding:10px 18px;border-radius:10px;background:rgba(12,9,7,.9);border:1px solid rgba(220,180,100,.55);color:#f3dfb0;font-size:15px;white-space:nowrap;transition:opacity .25s,transform .25s;pointer-events:none;z-index:5}
#capa .cp-aviso.on{opacity:1;transform:translate(-50%,0)}
#capa .capa-painel{position:absolute;inset:0;z-index:6;display:grid;place-items:center;padding:16px;background:rgba(4,4,4,.62);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);animation:cpFade .25s ease-out}
#capa .capa-painel[hidden]{display:none}
#capa .capa-card{width:min(480px,100%);max-height:calc(100% - 10px);overflow:auto;padding:20px 20px 16px;border-radius:12px;background:linear-gradient(180deg,rgba(38,26,18,.97),rgba(16,12,9,.97));border:1px solid rgba(225,185,110,.6);box-shadow:0 0 0 4px rgba(0,0,0,.5),0 0 40px rgba(255,120,30,.25),inset 0 0 30px rgba(0,0,0,.6);color:#e9dcc0;font:14px/1.55 Inter,system-ui,sans-serif;animation:cpCard .3s cubic-bezier(.2,.8,.3,1.2)}
#capa .capa-card h2{margin:0 0 12px;font:900 22px Cinzel,serif;letter-spacing:.06em;text-align:center;color:#f0cf86;text-shadow:0 2px 10px rgba(0,0,0,.8)}
#capa .capa-card p{margin:0 0 10px}
#capa .capa-card b{color:#f0cf86;font-weight:600}
#capa .capa-lista{display:grid;gap:10px;margin:6px 0 4px}
#capa .capa-op{display:flex;gap:12px;align-items:center;text-align:left;width:100%;padding:11px 14px;border-radius:10px;border:1px solid rgba(225,185,110,.45);background:rgba(0,0,0,.35);color:#f3e2bd;font:600 15px Cinzel,serif;letter-spacing:.04em;cursor:pointer}
#capa .capa-op small{display:block;font:400 12px Inter,system-ui,sans-serif;letter-spacing:0;color:#b9ab90;margin-top:2px}
#capa .capa-op:active{background:rgba(255,160,60,.18)}
#capa .capa-fechar{display:block;margin:14px auto 0;padding:9px 26px;border-radius:999px;border:1px solid rgba(225,185,110,.6);background:transparent;color:#f0cf86;font:700 14px Cinzel,serif;letter-spacing:.08em;cursor:pointer}
#capa .capa-ctrl{font-size:13px}
@media (orientation:portrait){
  #capa .cp-menu{top:auto;width:auto;right:16px;left:16px;align-items:center;bottom:max(16px,env(safe-area-inset-bottom,0px))}
  #capa .cp-titulo{position:fixed;left:50%;top:max(16px,env(safe-area-inset-top,0px));translate:-50% 0;width:min(86vw,440px);margin:0}
  #capa .cp-sombra{background:linear-gradient(0deg,rgba(6,5,4,.95) 0,rgba(6,5,4,.7) 40%,transparent 65%),linear-gradient(180deg,rgba(6,5,4,.6),transparent 25%)}
  #capa .cp-lema{display:none}
}
@keyframes cpRespira{0%{transform:scale(1)}100%{transform:scale(1.03) translateY(-.4%)}}
@keyframes cpEntra{0%{transform:scale(1.12);filter:brightness(0) blur(6px)}35%{filter:brightness(.6) blur(2px)}100%{transform:scale(1);filter:none}}
@keyframes cpTreme{0%,100%{translate:0 0}10%{translate:-4px 2px}20%{translate:4px -3px}30%{translate:-3px 3px}45%{translate:3px -1px}60%{translate:-2px 1px}80%{translate:1px 0}}
@keyframes cpFogo{0%{opacity:.75;transform:scale(1)}13%{opacity:.95;transform:scale(1.08)}27%{opacity:.7;transform:scale(.96)}41%{opacity:1;transform:scale(1.12)}58%{opacity:.8;transform:scale(1)}72%{opacity:.92;transform:scale(1.06)}86%{opacity:.68;transform:scale(.95)}100%{opacity:.75;transform:scale(1)}}
@keyframes cpOlho{0%,100%{opacity:.55;transform:scale(.9)}50%{opacity:1;transform:scale(1.15)}}
@keyframes cpRuge{0%{opacity:.8;transform:scale(1)}20%{opacity:1;transform:scale(1.9)}60%{opacity:1;transform:scale(1.6)}100%{opacity:.75;transform:scale(1)}}
@keyframes cpBrilho{0%{background-position:100% 0}55%,100%{background-position:0 0}}
@keyframes cpNevoa{from{background-position:0 0,0 0,0 0}to{background-position:100% 0,-120% 0,80% 0}}
@keyframes cpAura{0%,100%{opacity:.35}50%{opacity:.85}}
@keyframes cpGira{to{transform:rotate(360deg)}}
@keyframes cpBotao{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:none}}
@keyframes cpTitulo{from{opacity:0;transform:translateY(-10px) scale(.96)}to{opacity:1;transform:none}}
@keyframes cpFade{from{opacity:0}}
@keyframes cpCard{from{transform:scale(.9);opacity:0}}
@media (prefers-reduced-motion:reduce){#capa .cp-cena-in,#capa.entra .cp-cena-in,#capa .cp-nevoa,#capa .cp-bt.jogar .ic{animation:none}}
`;
  const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

  const BOTOES=[
    ['jogar','Jogar','Iniciar jornada'],
    ['novo','Novo jogo',''],
    ['coop','Multijogador',''],
    ['ajustes','Configurações',''],
    ['extras','Extras',''],
    ['creditos','Créditos',''],
    ['sair','Sair','']
  ];
  const fx=(cls,x,y,w,h)=>`<div class="fx ${cls}" style="${box(x,y,w,h)}"></div>`;
  const root=document.createElement('div'); root.id='capa'; root.className='entra carregando';
  root.innerHTML=`<div class="cp-fundo"></div>
  <div class="cp-cena" id="cp-cena"><div class="cp-cena-in">
    <div class="cp-img" role="img" aria-label="Cavaleiro diante de um dragão"></div>
    ${fx('cp-boca',BOCA.x-75,BOCA.y-70,150,150)}${fx('cp-olho',OLHO.x-17,OLHO.y-15,34,30)}
  </div></div>
  <div class="cp-sombra"></div><div class="cp-nevoa"></div><div class="cp-nevoa n2"></div>
  <canvas class="cp-fx" id="cp-fx"></canvas><div class="cp-flash" id="cp-flash"></div>
  <div class="cp-lema">Honra. Força. Vitória.</div>
  <nav class="cp-menu" aria-label="Menu principal">
    <div class="cp-titulo"><img src="imagens/titulo.png" alt="Vanguarda de Aço, fantasia medieval"><i></i></div>
    ${BOTOES.map(([a,t,s],i)=>`<button type="button" class="cp-bt ${a}${a==='jogar'||a==='novo'?' precisa':''}" data-acao="${a}" style="animation-delay:${.5+i*.08}s">
      ${a==='jogar'?'<span class="cp-aura"></span>':''}<span class="ic">${IC[a]}</span><span><span class="tx">${t}</span>${a==='jogar'?`<small id="cp-sub">${s}</small>`:''}</span>
      ${a==='jogar'?'<span class="brilho"></span><span class="lb"><i id="cp-carga"></i></span>':''}</button>`).join('')}
  </nav>
  <div class="cp-versao">Versão 1.0</div>
  <div class="cp-aviso" id="cp-aviso"></div>
  <div class="capa-painel" id="capa-painel" hidden><div class="capa-card" id="capa-card"></div></div>`;
  const title=byId('title'); title.prepend(root);
  const cena=byId('cp-cena'), cv=byId('cp-fx'), g=cv.getContext('2d'), flash=byId('cp-flash');
  const btn=a=>root.querySelector(`.cp-bt[data-acao="${a}"]`);
  setTimeout(()=>root.classList.remove('entra'),2500);
  if(!APP() || !(window.AppAndroid && AppAndroid.sair)) btn('sair').hidden=true;

  /* ---------- posição da arte: dragão e cavaleiro à direita ---------- */
  function posiciona(){
    const vw=innerWidth, vh=innerHeight; let s, left, top;
    if(vw>=vh){ s=vh/(CORTE.y1-CORTE.y0); const w=W*s; left=Math.max(vw*.30, vw-w*.97); top=-CORTE.y0*s; }
    else { s=vw/W*1.15; const w=W*s; left=(vw-w)/2; top=Math.min(vw*.86,440)*265/680+10-CORTE.y0*s; }
    Object.assign(cena.style,{left:left+'px', top:top+'px', width:W*s+'px', height:H*s+'px'});
  }
  addEventListener('resize',posiciona); posiciona();

  /* ---------- sons ---------- */
  const audio=()=>typeof AUDIO!=='undefined'?AUDIO:null;
  const somUI=()=>{ const a=audio(); if(a&&a.ok) try{ a.uiS(); }catch(e){} };
  const ligaSom=()=>{ const a=audio(); if(a&&!a.ok) try{ a.init(); }catch(e){} };

  let avisoT=0;
  function aviso(txt){ const el=byId('cp-aviso'); el.textContent=txt; el.classList.add('on'); clearTimeout(avisoT); avisoT=setTimeout(()=>el.classList.remove('on'),2200); }

  /* ---------- painéis ---------- */
  function painel(html){ byId('capa-card').innerHTML=html+'<button type="button" class="capa-fechar" data-fecha>Fechar</button>'; byId('capa-painel').hidden=false; }
  function fecha(){ byId('capa-painel').hidden=true; }
  const CREDITOS=`<h2>Créditos</h2>
    <p><b>Criação, história e direção:</b> Vitor</p>
    <p><b>Arte e modelos 3D:</b> Vitor, com Meshy e Tripo</p>
    <p><b>Programação:</b> Vitor, com ajuda do Claude</p>
    <p><b>Feito com:</b> three.js (3D), Tone.js (som), PeerJS (multijogador), fontes Cinzel e Inter</p>
    <p style="text-align:center;margin-top:14px;color:#b9ab90">Obrigado por jogar.</p>`;
  const EXTRAS=`<h2>Extras</h2><div class="capa-lista">
    <button type="button" class="capa-op" data-extra="pacotes"><span>Pacotes extras<small>Baixar modelos em alta qualidade</small></span></button>
    <button type="button" class="capa-op" data-extra="modelos"><span>Modelos 3D<small>Importar e ver os seus arquivos .glb</small></span></button>
    <button type="button" class="capa-op" data-extra="controles"><span>Controles<small>Teclado, mouse e toque</small></span></button>
  </div>`;
  function controles(){ let h=''; try{ h=typeof controlsHTML==='function'?controlsHTML():''; }catch(e){} painel(`<h2>Controles</h2><div class="capa-ctrl">${h||'<p>Use os botões na tela para andar, olhar e atacar.</p>'}</div>`); }

  /* ---------- ações ---------- */
  const clica=id=>{ const b=byId(id); if(b) b.click(); };
  const temSave=()=>{ const b=byId('btn-continue'); return !!b && !b.hidden; };
  function acao(a){
    if(a==='jogar') temSave()?clica('btn-continue'):clica('btn-new');
    else if(a==='novo') clica('btn-new');
    else if(a==='coop') clica('btn-coop');
    else if(a==='ajustes') clica('btn-settings');
    else if(a==='creditos') painel(CREDITOS);
    else if(a==='extras') painel(EXTRAS);
    else if(a==='sair'){ try{ AppAndroid.sair(); }catch(e){} }
  }
  root.addEventListener('click',e=>{
    if(e.target.closest('[data-fecha]')||e.target.id==='capa-painel'){ somUI(); fecha(); return; }
    const ex=e.target.closest('[data-extra]');
    if(ex){ somUI(); const k=ex.dataset.extra;
      if(k==='controles'){ controles(); return; }
      if(k==='pacotes'){ painel(`<h2>Pacotes extras</h2>${typeof PACOTE!=='undefined'?PACOTE.html():''}`); return; }
      fecha(); clica('btn-settings'); return; }
    const b=e.target.closest('.cp-bt'); if(!b) return;
    somUI(); const r=b.getBoundingClientRect(); explode(r.left+r.height/2, r.top+r.height/2, b.dataset.acao==='jogar'?50:16);
    setTimeout(()=>acao(b.dataset.acao), b.dataset.acao==='jogar'?240:120);
  });
  root.addEventListener('pointerdown',e=>{ ligaSom(); if(!e.target.closest('.cp-bt,.capa-painel')) explode(e.clientX,e.clientY,10); },{passive:true});

  function atualizaSave(){ const s=temSave(); btn('novo').hidden=!s; byId('cp-sub').textContent=s?'Continuar jornada':'Iniciar jornada'; }

  /* ---------- só aparece na tela inicial; celular sempre deitado ---------- */
  let visivel=null;
  function atualiza(){
    const tm=byId('title-main'); const v=!title.hidden && !(tm && tm.hidden);
    if(v===visivel) return; visivel=v; root.hidden=!v;
    try{ if(window.AppAndroid && AppAndroid.orientacao) AppAndroid.orientacao('paisagem'); }catch(e){}
    if(v){ fecha(); atualizaSave(); posiciona(); ultimo=performance.now(); requestAnimationFrame(loop); }
  }
  const obs=new MutationObserver(atualiza);
  obs.observe(title,{attributes:true,attributeFilter:['hidden']});
  if(byId('title-main')) obs.observe(byId('title-main'),{attributes:true,attributeFilter:['hidden']});

  /* ---------- partículas (coordenadas da arte) ---------- */
  const PS=[]; let raio=null, proxRaio=1.3, proxRugido=7, t=0, ultimo=performance.now();
  let view={x:0,y:0,s:1,dpr:1,w:0,h:0};
  const rnd=(a,b)=>a+Math.random()*(b-a);
  const vis=()=>({x0:-view.x/view.s, x1:(view.w-view.x)/view.s, y0:-view.y/view.s, y1:(view.h-view.y)/view.s});
  function brasa(inicio){ const v=vis();
    PS.push({x:rnd(v.x0,v.x1), y:inicio?rnd(v.y0,v.y1*1.02):rnd(v.y1-(v.y1-v.y0)*.15,v.y1+20), vx:rnd(-8,8), vy:-rnd(18,62), l:0, m:rnd(3.5,8), s:rnd(.7,2.4), h:rnd(16,42), w:rnd(0,6.3), f:rnd(1,4)}); }
  function faisca(x,y,forca){ const a=rnd(0,6.283), v=rnd(15,70)*forca;
    PS.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-15,l:0,m:rnd(.5,1.4),s:rnd(.6,1.8),h:rnd(18,48),w:rnd(0,6.3),f:rnd(3,8),g:1}); }
  function explode(cx,cy,n){ if(!view.s) return; const x=(cx-view.x)/view.s, y=(cy-view.y)/view.s; for(let i=0;i<n;i++) faisca(x,y,1.3); }
  function chamaJogar(){ const b=btn('jogar'); if(!b) return; const r=b.getBoundingClientRect(); if(!r.width) return;
    const p=Math.random(); let x,y;
    if(p<.5){ x=r.left+rnd(10,r.width-20); y=r.top+2; } else if(p<.75){ x=r.left+rnd(10,r.width-20); y=r.bottom-2; } else { x=r.right-rnd(0,14); y=r.top+rnd(4,r.height-4); }
    PS.push({x:(x-view.x)/view.s,y:(y-view.y)/view.s,vx:rnd(-10,10),vy:-rnd(20,55),l:0,m:rnd(.6,1.5),s:rnd(.6,1.5),h:rnd(20,45),w:rnd(0,6.3),f:rnd(3,7)}); }
  function bocaFogo(forca){ PS.push({x:BOCA.x+rnd(-14,14),y:BOCA.y+rnd(-10,18),vx:rnd(-45,30)*forca,vy:rnd(-25,45)*forca,l:0,m:rnd(.4,1.1),s:rnd(.8,2.4),h:rnd(15,45),w:rnd(0,6.3),f:rnd(4,9),g:.6}); }
  function fazRaio(){
    const [x0,y0,x1,y1]=RAIOS[(Math.random()*RAIOS.length)|0];
    const linha=(ax,ay,bx,by,d,amp)=>{ let pts=[[ax,ay],[bx,by]]; for(let k=0;k<d;k++){ const n=[pts[0]]; for(let i=1;i<pts.length;i++){ const [px,py]=pts[i-1],[qx,qy]=pts[i]; n.push([(px+qx)/2+rnd(-amp,amp),(py+qy)/2+rnd(-amp*.4,amp*.4)],[qx,qy]); } pts=n; amp*=.55; } return pts; };
    const tronco=linha(x0,y0,x1,y1,6,46), galhos=[];
    for(let i=0;i<3;i++){ const p=tronco[(rnd(.2,.75)*tronco.length)|0]; galhos.push(linha(p[0],p[1],p[0]+rnd(-80,80),p[1]+rnd(50,130),4,20)); }
    raio={tronco,galhos,t:0,x:(x0+x1)/2,y:(y0+y1)/2};
    const a=audio(); if(a&&a.ok) setTimeout(()=>{ try{ a.thunderS(true); }catch(e){} }, rnd(250,900));
  }
  function ruge(){
    root.classList.add('ruge'); root.classList.remove('treme'); void root.offsetWidth; root.classList.add('treme');
    for(let i=0;i<70;i++) bocaFogo(1.8);
    const a=audio(); if(a&&a.ok) try{ a.roarS(true); }catch(e){}
    setTimeout(()=>root.classList.remove('ruge','treme'),1650);
  }
  function medir(){
    const r=cena.getBoundingClientRect(), dpr=Math.min(2,window.devicePixelRatio||1);
    const w=Math.round(innerWidth*dpr), h=Math.round(innerHeight*dpr);
    if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; }
    view={x:r.left, y:r.top, s:r.width/W||1, dpr, w:innerWidth, h:innerHeight};
  }
  function loop(now){
    if(!visivel) return;
    requestAnimationFrame(loop);
    const dt=Math.min(.05,(now-ultimo)/1000); ultimo=now; t+=dt;
    medir();
    if(root.classList.contains('carregando')){
      const bar=byId('load-bar'); if(bar){ const m=/scaleX\(([\d.]+)\)/.exec(bar.style.transform||''); const p=m?+m[1]:0; byId('cp-carga').style.transform=`scaleX(${p})`; byId('cp-sub').textContent=`Preparando o mundo ${Math.round(p*100)}%`; }
      if(window.__ready || (byId('title-btns') && !byId('title-btns').hidden)){ root.classList.remove('carregando'); atualizaSave(); }
    }
    const alvo=Math.min(170,Math.round(view.w*view.h/5200));
    let brasas=0; for(const p of PS) if(!p.g) brasas++;
    if(t<.1) for(let i=0;i<alvo;i++) brasa(true);
    else for(let i=brasas;i<alvo && i<brasas+3;i++) brasa(false);
    if(Math.random()<dt*9) bocaFogo(1);
    if(Math.random()<dt*12) chamaJogar();
    proxRaio-=dt; if(proxRaio<=0){ fazRaio(); proxRaio=rnd(3.5,9); }
    proxRugido-=dt; if(proxRugido<=0){ ruge(); proxRugido=rnd(16,26); }

    g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,cv.width,cv.height);
    const k=view.s*view.dpr; g.setTransform(k,0,0,k,view.x*view.dpr,view.y*view.dpr);
    g.globalCompositeOperation='lighter';
    for(let i=PS.length-1;i>=0;i--){
      const p=PS[i]; p.l+=dt; if(p.l>=p.m){ PS.splice(i,1); continue; }
      p.w+=dt*p.f*.5; p.x+=(p.vx+Math.sin(p.w)*10)*dt; p.y+=p.vy*dt; if(p.g){ p.vx*=1-dt*1.2; p.vy+=-20*dt; }
      const a=Math.sin(Math.PI*p.l/p.m)*(.65+.35*Math.sin(p.w*3)); if(a<=.01) continue;
      g.fillStyle=`hsla(${p.h},100%,55%,${a*.28})`; g.beginPath(); g.arc(p.x,p.y,p.s*3.2,0,6.283); g.fill();
      g.fillStyle=`hsla(${p.h+12},100%,${72+p.s*6}%,${a})`; g.beginPath(); g.arc(p.x,p.y,p.s,0,6.283); g.fill();
    }
    if(raio){
      raio.t+=dt; const T=raio.t;
      const on=T<.08||(T>.13&&T<.2)||(T>.27&&T<.42);
      const fl=T<.08?.5:T<.13?.1:T<.2?.35:T<.27?.05:T<.42?.25*(1-(T-.27)/.15):0;
      flash.style.opacity=fl.toFixed(3);
      flash.style.background=`radial-gradient(ellipse at ${view.x+raio.x*view.s}px ${view.y+raio.y*view.s}px,rgba(200,215,255,.9),rgba(140,160,220,.35) 40%,rgba(90,100,160,.12) 75%)`;
      if(on){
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
