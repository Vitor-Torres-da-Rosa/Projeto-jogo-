"use strict";
/* ---- 01_core.js ---- */
'use strict';
/* ============================================================
   CAMINHO DA FORTALEZA — núcleo: utilidades, ícones, ruído, áudio
   ============================================================ */
const $ = id => document.getElementById(id);
const clamp = (v,a,b) => v<a?a:v>b?b:v;
const lerp = (a,b,t) => a+(b-a)*t;
const smooth = (a,b,x) => { const t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
const TAU = Math.PI*2;
const angDiff = (a,b) => { let d=(b-a)%TAU; if(d>Math.PI) d-=TAU; if(d<-Math.PI) d+=TAU; return d; };
const fmt = n => Math.round(n).toLocaleString('pt-BR');
function rng(seed){ return function(){ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const R = rng(20261204);
const pick = (arr, r=Math.random) => arr[Math.floor(r()*arr.length)];
const store = {
  get(k, d){ try{ const v=localStorage.getItem(k); return v==null?d:JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } },
  del(k){ try{ localStorage.removeItem(k); }catch(e){} }
};
const IS_TOUCH = matchMedia('(hover: none) and (pointer: coarse)').matches || ('ontouchstart' in window && navigator.maxTouchPoints>0 && innerWidth<1000);

/* ---------- ruído 2D (value noise com fbm) ---------- */
const NOISE = (function(){
  const p=new Uint8Array(512); const r=rng(77); const perm=[...Array(256).keys()];
  for(let i=255;i>0;i--){ const j=Math.floor(r()*(i+1)); [perm[i],perm[j]]=[perm[j],perm[i]]; }
  for(let i=0;i<512;i++) p[i]=perm[i&255];
  const grad=(h,x,y)=>{ const g=h&7; const u=g<4?x:y, v=g<4?y:x; return ((g&1)?-u:u)+((g&2)?-2*v:2*v); };
  function n2(x,y){
    const X=Math.floor(x)&255, Y=Math.floor(y)&255; x-=Math.floor(x); y-=Math.floor(y);
    const u=x*x*x*(x*(x*6-15)+10), v=y*y*y*(y*(y*6-15)+10);
    const a=p[X]+Y, b=p[X+1]+Y;
    return lerp(lerp(grad(p[a],x,y),grad(p[b],x-1,y),u), lerp(grad(p[a+1],x,y-1),grad(p[b+1],x-1,y-1),u), v)*0.35;
  }
  function fbm(x,y,o=4){ let s=0,a=1,f=1,n=0; for(let i=0;i<o;i++){ s+=n2(x*f,y*f)*a; n+=a; a*=.5; f*=2.03; } return s/n; }
  return {n2,fbm};
})();

/* ---------- ícones (traço 24px) ---------- */
const ICONS = {
  sword:'<path d="M19 4h1v1L9.5 15.5l-1-1z" fill="currentColor" opacity=".35"/><path d="M20 4 9 15M5.5 12.5l6 6M7.5 16.5 4 20"/>',
  dagger:'<path d="M17 5h2v2l-7 7-2-2z" fill="currentColor" opacity=".35"/><path d="M19 5 10.5 13.5M7 11l6 6M8.5 15.5 5 19"/>',
  greatsword:'<path d="M20 3v2L9 16l-1-1L19 3z" fill="currentColor" opacity=".4"/><path d="M20 3 8.5 14.5M4.5 11.5l8 8M7 17l-3 3"/>',
  axe:'<path d="M14 3c4 1 7 4 7 8-2-1-4-1-6 0l-2-2c1-2 1-4 1-6z" fill="currentColor" fill-opacity=".3"/><path d="M14 3c4 1 7 4 7 8-2-1-4-1-6 0M13 9 3 21"/>',
  spear:'<path d="M20 4l-1 4-3-3z" fill="currentColor" fill-opacity=".5"/><path d="M20 4 4 20M15.5 6.5l2 2"/>',
  bow:'<path d="M6 3c8 2 13 7 15 15"/><path d="M6 3 21 18"/><path d="M4 20l9-9M11 9.5l3 3"/>',
  crossbow:'<path d="M4 8c4-4 12-4 16 0"/><path d="M4 8l8 5 8-5M12 4v17M9 18h6"/>',
  staff:'<circle cx="17" cy="6" r="3" fill="currentColor" fill-opacity=".35"/><path d="M15 8 4 21M19.5 3.5l1-1M21 7h1.5"/>',
  shield:'<path d="M12 3 19 6v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" fill="currentColor" fill-opacity=".18"/><path d="M12 3 19 6v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM12 7v10M8.5 11h7"/>',
  helm:'<path d="M5 13a7 7 0 0 1 14 0v6h-4v-4H9v4H5z" fill="currentColor" fill-opacity=".18"/><path d="M5 13a7 7 0 0 1 14 0v6h-4v-4H9v4H5zM12 6v7M8.5 13h7"/>',
  armor:'<path d="M8 4h8l4 3-2 5v8H6v-8L4 7z" fill="currentColor" fill-opacity=".18"/><path d="M8 4h8l4 3-2 5v8H6v-8L4 7zM12 5v15M7.5 10h9M7.5 14h9"/>',
  boots:'<path d="M7 3h5v10l6 3v4H6z" fill="currentColor" fill-opacity=".18"/><path d="M7 3h5v10l6 3v4H6zM6 17h12"/>',
  ring:'<circle cx="12" cy="14.5" r="5.5"/><path d="M9.5 7 12 3.5 14.5 7 12 9z" fill="currentColor" fill-opacity=".4"/>',
  amulet:'<path d="M5 3c0 6 3 9 7 9s7-3 7-9"/><circle cx="12" cy="16" r="4" fill="currentColor" fill-opacity=".3"/>',
  potion:'<path d="M9.5 3h5M10.5 3v5L6 15a4 4 0 0 0 3.5 6h5A4 4 0 0 0 18 15l-4.5-7V3"/><path d="M7 15.5h10L15 19.5H9z" fill="currentColor" fill-opacity=".55" stroke="none"/>',
  elixir:'<path d="M9 3h6M10 3v4a6 6 0 1 0 4 0V3"/><circle cx="12" cy="14.5" r="3.5" fill="currentColor" fill-opacity=".5" stroke="none"/>',
  food:'<path d="M5 13c0-4 3-7 7-7s7 3 7 7H5z" fill="currentColor" fill-opacity=".25"/><path d="M4 13h16M5 13c0-4 3-7 7-7s7 3 7 7M7 17h10"/>',
  meat:'<path d="M14 4c4 0 6 3 6 6 0 5-6 9-10 9-3 0-5-2-5-4 0-3 4-3 5-6s1-5 4-5z" fill="currentColor" fill-opacity=".3"/><path d="M8 16 4 20M3.5 18.5l2 2"/>',
  fish:'<path d="M3 12c3-4 8-5 12-3l5-3v12l-5-3c-4 2-9 1-12-3z" fill="currentColor" fill-opacity=".25"/><circle cx="8" cy="11" r=".8" fill="currentColor"/>',
  bread:'<path d="M4 14c0-5 4-8 8-8s8 3 8 8v4H4z" fill="currentColor" fill-opacity=".25"/><path d="M9 9l1 3M13 8l1 3"/>',
  apple:'<path d="M12 7c-4-2-8 0-8 5s3 9 6 9c1 0 1.5-.5 2-.5s1 .5 2 .5c3 0 6-4 6-9s-4-7-8-5z" fill="currentColor" fill-opacity=".3"/><path d="M12 7c0-2 1-4 3-4"/>',
  drop:'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z" fill="currentColor" fill-opacity=".25"/>',
  flask:'<path d="M10 3h4M9 6h6l1 3v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V9z" fill="currentColor" fill-opacity=".18"/><path d="M8 13h8"/>',
  wood:'<path d="M3 15 15 3l6 6L9 21z" fill="currentColor" fill-opacity=".2"/><circle cx="18" cy="6" r="2"/><path d="M6 12l6 6"/>',
  ore:'<path d="M4 17 8 7l6-3 6 7-3 9H7z" fill="currentColor" fill-opacity=".2"/><circle cx="10" cy="12" r="1.3" fill="currentColor"/><circle cx="14" cy="9" r="1" fill="currentColor"/><circle cx="14" cy="15" r="1.2" fill="currentColor"/>',
  herb:'<path d="M12 21V9M12 13c-4 0-6-3-6-6 4 0 6 2 6 6zM12 11c0-4 2-7 6-7 0 4-2 7-6 7z" fill="currentColor" fill-opacity=".25"/>',
  mushroom:'<path d="M4 12a8 7 0 0 1 16 0z" fill="currentColor" fill-opacity=".3"/><path d="M9 12v6a3 3 0 0 0 6 0v-6"/>',
  hide:'<path d="M6 4l3 2h6l3-2 2 6-2 2 1 8-4-2-3 2-3-2-4 2 1-8-2-2z" fill="currentColor" fill-opacity=".2"/>',
  key:'<circle cx="8" cy="8" r="4"/><path d="M11 11l9 9M17 17l2-2M15 15l2-2"/>',
  scroll:'<path d="M7 4h11v13a3 3 0 0 1-3 3H6a3 3 0 0 1 3-3V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2h4"/><path d="M11 9h4M11 13h4"/>',
  gem:'<path d="M6 4h12l3 5-9 11L3 9z" fill="currentColor" fill-opacity=".25"/><path d="M3 9h18M9 4l3 16M15 4l-3 16"/>',
  seal:'<circle cx="12" cy="12" r="8" fill="currentColor" fill-opacity=".2"/><path d="M12 6l2 4 4 .5-3 3 .8 4L12 15.5 8.2 17.5 9 13.5l-3-3 4-.5z"/>',
  coin:'<circle cx="12" cy="12" r="8" fill="currentColor" fill-opacity=".25"/><path d="M12 7v10M9 9.5c0-1 1-2 3-2s3 1 3 2-1 1.5-3 2-3 1-3 2 1 2 3 2 3-1 3-2"/>',
  arrow:'<path d="M4 20 18 6M14 4h6v6M4 20l1-4M4 20l4-1"/>',
  bolt:'<path d="M13 3 5 14h6l-1 7 8-11h-6z" fill="currentColor" fill-opacity=".3"/>',
  fire:'<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 0 2 1 3 2 3 0-3-1-5.5.5-8z" fill="currentColor" fill-opacity=".3"/>',
  heal:'<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z" fill="currentColor" fill-opacity=".25"/><path d="M12 9v6M9 12h6"/>',
  spark:'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="currentColor" fill-opacity=".3"/>',
  aura:'<circle cx="12" cy="12" r="3.5" fill="currentColor" fill-opacity=".4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
  skull:'<path d="M12 3a7 7 0 0 0-7 7c0 2.5 1.2 4 2.5 5v3.5h9V15c1.3-1 2.5-2.5 2.5-5a7 7 0 0 0-7-7z"/><circle cx="9.3" cy="10.5" r="1.3" fill="currentColor"/><circle cx="14.7" cy="10.5" r="1.3" fill="currentColor"/><path d="M10.5 18.5v2M13.5 18.5v2"/>',
  dash:'<path d="M3 12h8M5 8h6M5 16h6"/><path d="M13 6l6 6-6 6"/>',
  jump:'<path d="M12 20V6M7 11l5-5 5 5M5 20h14"/>',
  crouch:'<circle cx="12" cy="5" r="2"/><path d="M12 8l-3 5h5l2 6M9 13l-3 6"/>',
  run:'<circle cx="14" cy="4.5" r="2"/><path d="M8 21l3-6 3 2v4M11 15l1-6-4 1-2 3M12 9l3 3h4"/>',
  hand:'<path d="M8 13V6a1.5 1.5 0 0 1 3 0v5M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6 7-3 0-4.5-1.8-6-4.5L3.2 12.3a1.5 1.5 0 0 1 2.6-1.4L8 13"/>',
  bag:'<path d="M6 8h12l1 12H5z" fill="currentColor" fill-opacity=".15"/><path d="M6 8h12l1 12H5zM9 8V6a3 3 0 0 1 6 0v2"/>',
  map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="currentColor" fill-opacity=".12"/><path d="M9 4v14M15 6v14"/>',
  book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" fill="currentColor" fill-opacity=".12"/><path d="M4 5v16M8 7h7M8 11h7"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  sun:'<circle cx="12" cy="12" r="4" fill="currentColor" fill-opacity=".3"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z" fill="currentColor" fill-opacity=".25"/>',
  rain:'<path d="M6 14a4 4 0 0 1 .5-8A5 5 0 0 1 16 5a4 4 0 0 1 2 8z" fill="currentColor" fill-opacity=".2"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/>',
  storm:'<path d="M6 13a4 4 0 0 1 .5-8A5 5 0 0 1 16 4a4 4 0 0 1 2 8z" fill="currentColor" fill-opacity=".2"/><path d="M12 13l-2 4h4l-2 4"/>',
  cloud:'<path d="M6 17a4 4 0 0 1 .5-8A5 5 0 0 1 16 8a4 4 0 0 1 2 9z" fill="currentColor" fill-opacity=".2"/>',
  weight:'<path d="M7 8h10l3 12H4z" fill="currentColor" fill-opacity=".18"/><circle cx="12" cy="5.5" r="2.5"/>',
  anvil:'<path d="M3 7h13c2 0 4 1 5 3h-6v3l3 4H7l3-4v-3H5z" fill="currentColor" fill-opacity=".18"/>',
  cauldron:'<path d="M4 9h16v4a8 6 0 0 1-16 0z" fill="currentColor" fill-opacity=".2"/><path d="M8 5c0 1 1 1 1 2M12 4c0 1 1 1 1 2M16 5c0 1 1 1 1 2M6 19l-1 2M18 19l1 2"/>',
  camp:'<path d="M5 20l7-12 7 12z" fill="currentColor" fill-opacity=".15"/><path d="M12 8 9 3M12 8l3-5M4 20h16"/>',
  bed:'<path d="M3 18V8M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-8v5"/><circle cx="6.5" cy="11.5" r="1.5"/>',
  chest:'<path d="M3 10h18v9H3zM3 10a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4" fill="currentColor" fill-opacity=".15"/><path d="M11 12h2v3h-2z"/>',
  pick:'<path d="M4 9c4-5 12-5 16 0" /><path d="M12 6 7 21"/>',
  rod:'<path d="M4 20 18 4M18 4v10"/><circle cx="18" cy="16" r="1.5"/>',
  hatchet:'<path d="M11 4c3 0 6 2 6 5h-6z" fill="currentColor" fill-opacity=".3"/><path d="M11 4v5M12 9 5 20"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  star:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z" fill="currentColor" fill-opacity=".25"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  wolf:'<path d="M4 6l4 3h8l4-3-1 7-3 3-4 4-4-4-3-3z" fill="currentColor" fill-opacity=".2"/><circle cx="9.5" cy="12" r=".8" fill="currentColor"/><circle cx="14.5" cy="12" r=".8" fill="currentColor"/>',
  quest:'<path d="M12 3v12"/><circle cx="12" cy="19" r="1.4" fill="currentColor"/>',
  save:'<path d="M5 3h11l3 3v15H5z" fill="currentColor" fill-opacity=".15"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
  door:'<path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M3 21h18"/><circle cx="15" cy="12" r="1" fill="currentColor"/>',
  crown:'<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z" fill="currentColor" fill-opacity=".25"/>'
};
function svg(name, cls=''){ return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]||ICONS.spark}</svg>`; }
function hydrateIcons(root=document){
  root.querySelectorAll('svg[data-ic]').forEach(el=>{
    el.setAttribute('viewBox','0 0 24 24'); el.setAttribute('fill','none'); el.setAttribute('stroke','currentColor');
    el.setAttribute('stroke-width','1.6'); el.setAttribute('stroke-linecap','round'); el.setAttribute('stroke-linejoin','round');
    el.innerHTML=ICONS[el.getAttribute('data-ic')]||''; el.removeAttribute('data-ic');
  });
}
function setIcon(el, name){ if(el) el.innerHTML = ICONS[name]||''; }
const esc = s => String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ============================================================
   ÁUDIO (Tone.js sintetizado — sem arquivos externos)
   ============================================================ */
const AUDIO = {
  ok:false, master:null, vol:0.8, musicVol:0.6, mode:'none', _last:{},
  async init(){
    if(this.ok || typeof Tone==='undefined') return;
    try{
      await Tone.start();
      const T=Tone;
      this.master = new T.Volume(this._db(this.vol)).toDestination();
      const lim = new T.Limiter(-2).connect(this.master);
      const rev = new T.Reverb({decay:3.2, wet:.28}).connect(lim);
      this.out = lim; this.rev = rev;
      // efeitos
      this.swing = new T.NoiseSynth({noise:{type:'pink'},envelope:{attack:.004,decay:.12,sustain:0}}).connect(lim); this.swing.volume.value=-18;
      this.hit = new T.MembraneSynth({pitchDecay:.03,octaves:4,envelope:{attack:.002,decay:.22,sustain:0}}).connect(lim); this.hit.volume.value=-8;
      this.metal = new T.MetalSynth({envelope:{attack:.001,decay:.3,release:.1},harmonicity:5.1,modulationIndex:22,resonance:2600,octaves:1.3}).connect(lim); this.metal.volume.value=-24;
      this.chime = new T.PolySynth(T.Synth,{oscillator:{type:'triangle'},envelope:{attack:.01,decay:.3,sustain:.05,release:.6}}).connect(rev); this.chime.volume.value=-14;
      this.magic = new T.FMSynth({harmonicity:2.5,modulationIndex:9,envelope:{attack:.02,decay:.35,sustain:0}}).connect(rev); this.magic.volume.value=-18;
      this.step = new T.NoiseSynth({noise:{type:'brown'},envelope:{attack:.002,decay:.06,sustain:0}}).connect(lim); this.step.volume.value=-24;
      this.stepF = new T.Filter(900,'lowpass'); this.step.disconnect(); this.step.chain(this.stepF, lim);
      this.ui = new T.Synth({oscillator:{type:'sine'},envelope:{attack:.002,decay:.06,sustain:0}}).connect(lim); this.ui.volume.value=-24;
      this.growl = new T.FMSynth({harmonicity:.5,modulationIndex:14,envelope:{attack:.05,decay:.5,sustain:.1,release:.3}}).connect(rev); this.growl.volume.value=-16;
      this.bird = new T.Synth({oscillator:{type:'sine'},envelope:{attack:.005,decay:.08,sustain:0}}).connect(rev); this.bird.volume.value=-26;
      this.cricket = new T.Synth({oscillator:{type:'square'},envelope:{attack:.001,decay:.02,sustain:0}}).connect(lim); this.cricket.volume.value=-36;
      this.thunder = new T.NoiseSynth({noise:{type:'brown'},envelope:{attack:.05,decay:2.6,sustain:0}}).connect(rev); this.thunder.volume.value=-4;
      // ambiente contínuo
      this.windN = new T.Noise('pink').start(); this.windF = new T.AutoFilter({frequency:.08,baseFrequency:220,octaves:2.5}).start(); this.windG=new T.Gain(0);
      this.windN.chain(this.windF,this.windG,lim);
      this.rainN = new T.Noise('white').start(); this.rainF=new T.Filter(2400,'bandpass'); this.rainG=new T.Gain(0); this.rainN.chain(this.rainF,this.rainG,lim);
      this.fireN = new T.Noise('brown').start(); this.fireF=new T.Filter(500,'lowpass'); this.fireG=new T.Gain(0); this.fireN.chain(this.fireF,this.fireG,lim);
      this.waterN = new T.Noise('pink').start(); this.waterF=new T.AutoFilter({frequency:.3,baseFrequency:500,octaves:1.5}).start(); this.waterG=new T.Gain(0); this.waterN.chain(this.waterF,this.waterG,lim);
      // música
      this.musicBus = new T.Volume(this._db(this.musicVol)).connect(rev);
      this.pad = new T.PolySynth(T.AMSynth,{envelope:{attack:1.6,decay:.5,sustain:.8,release:3},oscillator:{type:'sine'}}).connect(this.musicBus); this.pad.volume.value=-20;
      this.lute = new T.PluckSynth({attackNoise:1.2,dampening:3200,resonance:.92}).connect(this.musicBus); this.lute.volume.value=-8;
      this.drum = new T.MembraneSynth({pitchDecay:.08,octaves:3,envelope:{attack:.001,decay:.4,sustain:0}}).connect(this.musicBus); this.drum.volume.value=-10;
      this.low = new T.MonoSynth({oscillator:{type:'sawtooth'},filter:{Q:1,type:'lowpass'},filterEnvelope:{attack:.05,decay:.3,sustain:.4,baseFrequency:120,octaves:2},envelope:{attack:.05,decay:.3,sustain:.6,release:.6}}).connect(this.musicBus); this.low.volume.value=-22;
      this._buildMusic();
      T.Transport.bpm.value=72; T.Transport.start();
      this.ok = true;
    }catch(e){ console.warn('Áudio indisponível', e); this.ok=false; }
  },
  _db(v){ return v<=0.001 ? -80 : 20*Math.log10(v); },
  setVolume(v){ this.vol=v; if(this.master) this.master.volume.rampTo(this._db(v),.1); },
  setMusic(v){ this.musicVol=v; if(this.musicBus) this.musicBus.volume.rampTo(this._db(v),.3); if(typeof TRACKS!=='undefined') TRACKS.setVolume(); },
  _buildMusic(){
    const T=Tone; const self=this;
    const peace=[['D3','A3','F4'],['C3','G3','E4'],['Bb2','F3','D4'],['A2','E3','C#4']];
    const night=[['D3','F3','A3'],['G2','D3','Bb3'],['A2','E3','G3'],['D3','F3','C4']];
    const luteNotes=['D4','F4','A4','G4','E4','F4','D4','C4','A3','D4','E4','F4','A4','C5','A4','G4'];
    let bar=0, n=0;
    this.loopPad = new T.Loop(time=>{
      if(self.mode==='peace'||self.mode==='night'||self.mode==='dungeon'){
        const set = self.mode==='peace'? peace : night;
        self.pad.triggerAttackRelease(set[bar%4], '2m', time, self.mode==='dungeon'?.25:.4);
      }
      if(self.mode==='combat'||self.mode==='boss') self.low.triggerAttackRelease(bar%2?'D2':'A1','2n',time,.6);
      bar++;
    }, '2m').start(0);
    this.loopLute = new T.Loop(time=>{
      if(self.mode==='peace' && Math.random()<.72){ self.lute.triggerAttack(luteNotes[n%luteNotes.length], time); }
      if(self.mode==='night' && Math.random()<.3){ self.lute.triggerAttack(luteNotes[(n*3)%luteNotes.length].replace('4','3').replace('5','4'), time); }
      n++;
    }, '4n').start(0);
    this.loopDrum = new T.Loop(time=>{
      if(self.mode==='combat'||self.mode==='boss'){
        self.drum.triggerAttackRelease('C1','8n',time,.9);
        self.drum.triggerAttackRelease('C1','16n',time+T.Time('8n').toSeconds()*1.5,.5);
        if(self.mode==='boss') self.drum.triggerAttackRelease('G1','16n',time+T.Time('4n').toSeconds(),.7);
      }
    }, '2n').start(0);
  },
  music(mode){
    if(typeof TRACKS!=='undefined' && TRACKS.momento(mode)){ this.mode='mp3'; return; } // tocando as trilhas do pacote: a sintetizada fica quieta
    if(!this.ok || mode===this.mode) return;
    this.mode=mode;
    Tone.Transport.bpm.rampTo(mode==='boss'?118: mode==='combat'?104: mode==='night'?60:72, 2);
  },
  ambient(o){
    if(!this.ok) return;
    const r=(g,v)=>g.gain.rampTo(v,.8);
    r(this.windG, o.wind||0); r(this.rainG, o.rain||0); r(this.fireG, o.fire||0); r(this.waterG, o.water||0);
  },
  _p(key, minGap, fn){ if(!this.ok) return; const t=Tone.now(); if(this._last[key] && t-this._last[key]<minGap) return; this._last[key]=t; try{ fn(t); }catch(e){} },
  swingS(heavy){ this._p('swing',.05,t=>this.swing.triggerAttackRelease(heavy?'8n':'16n',t)); },
  hitS(crit){ this._p('hit',.03,t=>this.hit.triggerAttackRelease(crit?'A1':'D2','16n',t)); },
  hurtS(){ this._p('hurt',.08,t=>this.hit.triggerAttackRelease('C1','8n',t)); },
  blockS(){ this._p('block',.05,t=>this.metal.triggerAttackRelease('C4','32n',t)); },
  parryS(){ this._p('parry',.05,t=>{ this.metal.triggerAttackRelease('G4','16n',t); this.chime.triggerAttackRelease(['E5','B5'],'16n',t+.02); }); },
  bowS(){ this._p('bow',.05,t=>this.swing.triggerAttackRelease('32n',t)); },
  magicS(){ this._p('magic',.05,t=>this.magic.triggerAttackRelease('E3','8n',t)); },
  healS(){ this._p('heal',.1,t=>this.chime.triggerAttackRelease(['C5','E5','G5'],'8n',t)); },
  lootS(r){ this._p('loot',.06,t=>{ const c = r==='legend'?['C5','E5','G5','C6']:r==='epic'?['C5','E5','G5','B5']:r==='rare'?['A4','C#5','E5']:['G4','B4']; this.chime.triggerAttackRelease(c,'8n',t); }); },
  levelS(){ this._p('lvl',.5,t=>this.chime.triggerAttackRelease(['D5','F#5','A5','D6'],'4n',t)); },
  questS(){ this._p('quest',.4,t=>this.chime.triggerAttackRelease(['G4','D5','G5'],'4n',t)); },
  uiS(){ this._p('ui',.03,t=>this.ui.triggerAttackRelease('A5','32n',t)); },
  coinS(){ this._p('coin',.05,t=>this.chime.triggerAttackRelease(['E6','B6'],'32n',t)); },
  stepS(surface){ this._p('step',.18,t=>{ this.stepF.frequency.value = surface==='stone'?1800: surface==='water'?600: surface==='wood'?1200:850; this.step.triggerAttackRelease('32n',t); }); },
  growlS(pitch){ this._p('growl',.6,t=>this.growl.triggerAttackRelease(pitch||'C2','4n',t)); },
  roarS(baixo){ this._p('roar',1.5,t=>{ this._baixo(baixo); this.growl.triggerAttackRelease('A1','1n',t); this.thunder.triggerAttackRelease('2n',t); }); },
  thunderS(baixo){ this._p('thunder',2,t=>{ this._baixo(baixo); this.thunder.triggerAttackRelease('1n',t); }); },
  // tela inicial: trovão e rugido bem baixinhos, para não abafar a música
  _baixo(on){ clearTimeout(this._bT); this.thunder.volume.value=on?-24:-4; this.growl.volume.value=on?-34:-16; if(on) this._bT=setTimeout(()=>{ this.thunder.volume.value=-4; this.growl.volume.value=-16; },3200); },
  birdS(){ this._p('bird',.4,t=>{ const f=2400+Math.random()*1600; this.bird.triggerAttackRelease(f,'32n',t); this.bird.triggerAttackRelease(f*1.2,'32n',t+.09); }); },
  cricketS(){ this._p('cricket',.3,t=>{ for(let i=0;i<4;i++) this.cricket.triggerAttackRelease(4200,'64n',t+i*.045); }); },
  howlS(){ this._p('howl',6,t=>{ this.magic.triggerAttackRelease('A3','2n',t); }); }
};

/* ---- 01b_music.js ---- */
/* ==========================================================================
   Trilhas sonoras em mp3 (pasta musica/, arquivo <nome>.mp3).
   inicio: tela de título. Outras (exploracao, combate, chefe) entram depois.
   ========================================================================== */
const TRACKS = {
  el:{}, cur:null, fadeT:null,
  url(name){ return ASSETS.url('musica_'+name); },
  get(name){ if(this.el[name]!==undefined) return this.el[name]; const u=this.url(name); if(!u) return this.el[name]=null;
    const a=new Audio(u); a.loop=true; a.preload='auto'; a.volume=0; return this.el[name]=a; },
  target(){ return Math.min(1, (SET.music??.55) * (SET.vol??.8) * 1.15); },
  play(name, fade=2){ const a=this.get(name); if(!a) return; if(this.cur && this.cur!==a) this.fadeOut(this.cur, fade);
    this.cur=a; a._want=true; const p=a.play(); if(p&&p.catch) p.catch(()=>{ a._want=false; }); this.ramp(a, this.target(), fade); },
  stop(fade=2.5){ if(this.cur){ this.fadeOut(this.cur, fade); this.cur=null; } },
  fadeOut(a, fade){ a._want=false; this.ramp(a, 0, fade, ()=>{ if(!a._want) a.pause(); }); },
  ramp(a, to, sec, done){ clearInterval(a._iv); const from=a.volume, t0=performance.now();
    a._iv=setInterval(()=>{ const k=Math.min(1,(performance.now()-t0)/(sec*1000)); a.volume=Math.max(0,Math.min(1,from+(to-from)*k)); if(k>=1){ clearInterval(a._iv); done&&done(); } }, 50); },
  setVolume(){ if(this.cur && this.cur._want){ clearInterval(this.cur._iv); this.cur.volume=this.target(); } },
  // tela de título: tenta tocar já; se o navegador bloquear, começa no primeiro toque/clique
  title(){
    if(!this.get('inicio')) return;
    const tryPlay=()=>{ if(G.playing) return; if(this.cur && !this.cur.paused) return; this.play('inicio', 3); };
    tryPlay();
    const first=()=>{ tryPlay(); }; ['pointerdown','touchstart','keydown'].forEach(ev=>document.addEventListener(ev, first, {passive:true}));
    this._unbind=()=>['pointerdown','touchstart','keydown'].forEach(ev=>document.removeEventListener(ev, first));
  },
  gameStarted(){ if(this._unbind) this._unbind(); this.stop(3); this.jogo=true; },
  /* ---- trilhas do jogo (pacote extra): musica/<momento>_<n>.mp3
     dia, noite, vila, perigo, combate, chefe, masmorra. Sem os arquivos fica a música sintetizada. */
  CAT:{ peace:['dia'], night:['noite','dia'], vila:['vila','dia'], perigo:['perigo','noite'], combat:['combate'], boss:['chefe','combate'], dungeon:['masmorra','perigo','noite'] },
  lista(cat){ if(!this._l) this._l={}; if(this._l[cat]) return this._l[cat];
    const r=[]; for(let i=1;i<=20;i++){ if(this.url(cat+'_'+i)) r.push(cat+'_'+i); } if(this.url(cat)) r.push(cat); return this._l[cat]=r; },
  temTrilhas(){ return this.lista('dia').length>0; },
  escolhe(modo){ for(const c of (this.CAT[modo]||['dia'])){ const l=this.lista(c); if(l.length) return {c,l}; } return null; },
  // troca de momento: luta entra rápido, a volta para a exploração espera um pouco (não fica pulando)
  momento(modo){
    if(!this.jogo) return false; const e=this.escolhe(modo); if(!e) return false;
    const agora=performance.now();
    if(this.cat===e.c) return true;
    const luta=e.c==='combate'||e.c==='chefe', eraLuta=this.cat==='combate'||this.cat==='chefe';
    if(eraLuta && !luta && agora-(this._lutaT||0)<7000) return true;
    if(!luta && this.cat && agora-(this._trocaT||0)<12000 && !eraLuta) return true; // dia/noite/vila: sem trocar toda hora
    if(luta) this._lutaT=agora;
    this.cat=e.c; this._trocaT=agora;
    // cada momento lembra em que música e em que ponto parou (a exploração volta de onde estava)
    if(!this._pos) this._pos={}; const nome=this._pos[e.c] || e.l[Math.floor(Math.random()*e.l.length)]; this._pos[e.c]=nome;
    this.toca(nome, luta?1.2:4);
    return true;
  },
  toca(nome, fade){ const a=this.get(nome); if(!a) return; a.loop=this.lista(this.cat).length<2;
    a.onended=()=>{ if(this.cur!==a) return; const l=this.lista(this.cat); const i=l.indexOf(nome); const prox=l[(i+1)%l.length]; this._pos[this.cat]=prox; const b=this.get(prox); if(b) b.currentTime=0; this.toca(prox, 1); };
    this.play(nome, fade); },
};
// minimizou: pausa o jogo, cala a música e os efeitos; ao voltar fica no menu de pausa
function aoMinimizar(sumiu){
  const a=TRACKS.cur; if(a){ if(sumiu) a.pause(); else if(a._want) a.play().catch(()=>{}); }
  try{ const ctx=Tone.getContext().rawContext; if(sumiu){ if(ctx.state==='running') ctx.suspend(); } else if(ctx.state==='suspended' && AUDIO.ok) ctx.resume(); }catch(e){}
  if(sumiu){ try{ if(G.playing && !P.dead && !UI.isOpen()) UI.openMenu(); INPUT.keys={}; }catch(e){} }
}
document.addEventListener('visibilitychange',()=>aoMinimizar(document.hidden));
window.addEventListener('pagehide',()=>aoMinimizar(true));
window.aoMinimizar=aoMinimizar;

/* ---- 02_data.js ---- */
/* ============================================================
   DADOS: raridade, itens, classes, habilidades, inimigos, locais, NPCs, receitas, lojas
   ============================================================ */
const RAR = {
  common:  {label:'Comum',    css:'var(--common)',   hex:0xb4b8b2},
  uncommon:{label:'Incomum',  css:'var(--uncommon)', hex:0x7fc77a},
  rare:    {label:'Raro',     css:'var(--rare)',     hex:0x4ea3dc},
  epic:    {label:'Épico',    css:'var(--epic)',     hex:0xab7ae8},
  legend:  {label:'Lendário', css:'var(--legend)',   hex:0xe9a23b}
};
const SLOT_LABEL = {weapon:'Arma', weapon2:'Arma secundária', offhand:'Escudo', helm:'Elmo', armor:'Armadura', boots:'Botas', ring:'Anel', amulet:'Amuleto'};
const TYPE_LABEL = {weapon:'Arma', offhand:'Escudo', helm:'Elmo', armor:'Armadura', boots:'Botas', ring:'Anel', amulet:'Amuleto', ammo:'Munição', consumable:'Consumível', material:'Material', tool:'Ferramenta', key:'Chave', quest:'Item de missão', misc:'Tesouro'};
const EQUIP_SLOTS = ['weapon','weapon2','offhand','helm','armor','boots','ring','amulet'];
const WCLASS = {
  sword:    {label:'Espada',   cd:.52, reach:3.2, st:12, mult:1,    icon:'sword',     prof:'blades'},
  dagger:   {label:'Adaga',    cd:.34, reach:2.5, st:8,  mult:.8,   icon:'dagger',    prof:'blades', crit:12},
  axe:      {label:'Machado',  cd:.66, reach:3.0, st:15, mult:1.15, icon:'axe',       prof:'blades', pierce:.3},
  spear:    {label:'Lança',    cd:.6,  reach:4.4, st:13, mult:.95,  icon:'spear',     prof:'blades'},
  great:    {label:'Duas mãos',cd:.92, reach:3.7, st:22, mult:1.55, icon:'greatsword',prof:'blades', two:true},
  bow:      {label:'Arco',     cd:.55, reach:0,   st:8,  mult:1,    icon:'bow',       prof:'archery', ranged:'arrow', two:true},
  crossbow: {label:'Besta',    cd:1.25,reach:0,   st:6,  mult:1,    icon:'crossbow',  prof:'archery', ranged:'bolt', two:true},
  staff:    {label:'Cajado',   cd:.6,  reach:0,   st:4,  mult:1,    icon:'staff',     prof:'magic', ranged:'magic', two:true}
};
// item: id → definição. stack=true para empilháveis. value em moedas. w = peso
const ITEMS = {
  // ----- espadas
  w_rusty:   {name:'Espada Enferrujada', type:'weapon', wc:'sword', r:'common', dmg:9,  w:3, v:8,  lore:'Serve até aparecer coisa melhor.'},
  w_short:   {name:'Espada Curta', type:'weapon', wc:'sword', r:'common', dmg:12, w:3, v:35, lore:'Lâmina simples de guarda de estrada.'},
  w_long:    {name:'Espada Longa', type:'weapon', wc:'sword', r:'common', dmg:16, w:4, v:80, lore:'Equilibrada, de aço comum, bem cuidada.'},
  w_iron:    {name:'Espada de Ferro Forjada', type:'weapon', wc:'sword', r:'uncommon', dmg:21, w:4, v:140, lore:'Batida na bigorna de Borin, de Ponte Velha.'},
  w_silver:  {name:'Lâmina de Prata', type:'weapon', wc:'sword', r:'rare', dmg:24, w:3.5, v:280, undead:.6, perk:'+60% de dano contra mortos-vivos.', lore:'A prata queima o que deveria estar morto.'},
  w_knight:  {name:'Espada do Cavaleiro Negro', type:'weapon', wc:'sword', r:'rare', dmg:30, crit:5, w:5, v:420, lore:'O aço está frio mesmo ao sol.'},
  w_kingblade:{name:'Espada do Rei Morto', type:'weapon', wc:'sword', r:'epic', dmg:38, crit:8, undead:.4, w:5, v:900, perk:'+40% contra mortos-vivos.', lore:'Malvorn jurou proteger Valdren. Falhou duas vezes.'},
  w_valdren: {name:'Lâmina de Valdren', type:'weapon', wc:'sword', r:'legend', dmg:48, crit:12, life:6, w:4, v:2400, perk:'Cada golpe recupera 6% do dano causado.', lore:'Forjada para o primeiro rei do vale e escondida quando ele caiu.'},
  // ----- adagas
  w_dagger:  {name:'Adaga de Caça', type:'weapon', wc:'dagger', r:'common', dmg:9, crit:8, w:1, v:30, lore:'Fina e rápida. Esfola um cervo em minutos.'},
  w_shadow:  {name:'Adaga das Sombras', type:'weapon', wc:'dagger', r:'rare', dmg:17, crit:20, w:1, v:360, perk:'Ataques furtivos causam o triplo de dano.', sneak:3, lore:'Leve e cruel. Encontra frestas em qualquer armadura.'},
  // ----- machados
  w_axe:     {name:'Machado de Guerra', type:'weapon', wc:'axe', r:'common', dmg:19, w:5, v:95, lore:'Corta escudo, elmo e o que vier.'},
  w_orcaxe:  {name:'Machado Orc', type:'weapon', wc:'axe', r:'uncommon', dmg:25, w:6, v:160, lore:'Pesado, mal balanceado, perigoso.'},
  // ----- duas mãos
  w_clan:    {name:'Machado do Clã', type:'weapon', wc:'great', r:'common', dmg:25, w:8, v:120, lore:'Passou de pai para filho por cinco invernos.'},
  w_great:   {name:'Montante de Aço', type:'weapon', wc:'great', r:'rare', dmg:36, w:10, v:380, lore:'Uma espada que pede as duas mãos e um pouco de coragem.'},
  w_trollclub:{name:'Clava do Troll', type:'weapon', wc:'great', r:'uncommon', dmg:40, w:14, v:210, stun:true, perk:'Golpes pesados atordoam.', lore:'Um tronco com pregos. Funciona.'},
  w_fang:    {name:'Presa de Vorthrax', type:'weapon', wc:'great', r:'legend', dmg:58, crit:10, fire:.3, w:9, v:3000, perk:'Golpes queimam: +30% de dano em fogo.', lore:'Arrancada da boca do dragão. Ainda está quente.'},
  // ----- lanças
  w_spear:   {name:'Lança de Soldado', type:'weapon', wc:'spear', r:'common', dmg:17, w:5, v:85, lore:'Mantém o perigo a dois passos de distância.'},
  w_pike:    {name:'Lança de Ferro', type:'weapon', wc:'spear', r:'uncommon', dmg:23, w:6, v:150, lore:'Ponta larga, haste de freixo.'},
  // ----- arcos e bestas
  w_shortbow:{name:'Arco Curto', type:'weapon', wc:'bow', r:'common', dmg:14, w:2, v:60, lore:'Rápido de puxar, bom para caça.'},
  w_longbow: {name:'Arco Longo', type:'weapon', wc:'bow', r:'uncommon', dmg:22, w:3, v:180, lore:'Alcança o que os olhos alcançam.'},
  w_yew:     {name:'Arco de Teixo Antigo', type:'weapon', wc:'bow', r:'rare', dmg:30, crit:8, w:2.5, v:480, lore:'Madeira que já era velha quando Valdren caiu.'},
  w_xbow:    {name:'Besta Leve', type:'weapon', wc:'crossbow', r:'uncommon', dmg:32, w:6, v:240, lore:'Lenta para recarregar, cruel ao acertar.'},
  w_hxbow:   {name:'Besta Pesada', type:'weapon', wc:'crossbow', r:'rare', dmg:46, w:9, v:520, lore:'Atravessa placas de aço.'},
  // ----- cajados
  w_appr:    {name:'Cajado de Aprendiz', type:'weapon', wc:'staff', r:'common', dmg:8, spell:.1, w:3, v:50, perk:'+10% de poder mágico.', lore:'Carvalho e um cristal rachado.'},
  w_ember:   {name:'Cajado da Brasa', type:'weapon', wc:'staff', r:'uncommon', dmg:12, spell:.25, w:3, v:260, perk:'+25% de poder mágico.', lore:'O cristal guarda uma chama que não apaga.'},
  w_archmage:{name:'Cajado do Arquimago', type:'weapon', wc:'staff', r:'epic', dmg:18, spell:.5, mana:40, w:3, v:1100, perk:'+50% de poder mágico, +40 de mana.', lore:'O último mago da corte de Valdren morreu segurando isto.'},
  // ----- escudos
  s_wood:    {name:'Escudo de Madeira', type:'offhand', r:'common', def:4, block:.55, w:4, v:30, lore:'Tábuas de carvalho e cintas de ferro.'},
  s_iron:    {name:'Escudo de Ferro', type:'offhand', r:'uncommon', def:8, block:.7, w:7, v:150, lore:'Pesado e confiável.'},
  s_knight:  {name:'Escudo do Cavaleiro', type:'offhand', r:'rare', def:12, block:.82, w:8, v:420, lore:'O brasão foi raspado, mas o aço continua firme.'},
  // ----- armaduras
  a_cloth:   {name:'Túnica de Viajante', type:'armor', r:'common', def:2, w:2, v:10, lore:'Lã grossa e remendos.'},
  a_robe:    {name:'Manto de Aprendiz', type:'armor', r:'common', def:3, mana:20, w:2, v:60, lore:'Bordado com runas que você ainda não entende.'},
  a_leather: {name:'Gibão de Couro', type:'armor', r:'common', def:6, w:5, v:70, lore:'Couro curtido em camadas.'},
  a_hide:    {name:'Peles do Clã', type:'armor', r:'common', def:7, hp:15, w:6, v:80, lore:'Pele de urso sobre couro grosso.'},
  a_chain:   {name:'Cota de Malha', type:'armor', r:'uncommon', def:13, w:12, v:220, lore:'Elos rebitados à mão.'},
  a_plate:   {name:'Armadura de Placas', type:'armor', r:'rare', def:21, w:20, v:640, lore:'Peças de três armaduras diferentes, bem ajustadas.'},
  a_mage:    {name:'Vestes do Arquimago', type:'armor', r:'epic', def:9, mana:60, spell:.15, w:3, v:900, perk:'+15% de poder mágico.', lore:'Tecido que não molha e não queima.'},
  a_shadow:  {name:'Couraça Sombria', type:'armor', r:'epic', def:27, hp:30, w:16, v:1300, lore:'Forjada na Fortaleza para o capitão do dragão.'},
  // ----- elmos
  h_cap:     {name:'Capuz de Couro', type:'helm', r:'common', def:2, w:1, v:15, lore:'Protege mais da chuva que de lâminas.'},
  h_iron:    {name:'Elmo de Ferro', type:'helm', r:'uncommon', def:5, w:3, v:110, lore:'Viseira simples, rebites grossos.'},
  h_knight:  {name:'Elmo do Cavaleiro', type:'helm', r:'rare', def:8, w:4, v:320, lore:'Viseira estreita, nervos de aço.'},
  h_crown:   {name:'Coroa do Rei Morto', type:'helm', r:'epic', def:7, mana:30, spell:.1, w:2, v:1000, perk:'+10% de poder mágico.', lore:'Pesa mais do que parece.'},
  // ----- botas
  b_leather: {name:'Botas de Couro', type:'boots', r:'common', def:2, w:2, v:25, lore:'Gastas e confortáveis.'},
  b_iron:    {name:'Grevas de Ferro', type:'boots', r:'uncommon', def:4, w:4, v:100, lore:'Barulhentas, mas seguram um golpe.'},
  b_swift:   {name:'Botas do Andarilho', type:'boots', r:'rare', def:3, speed:.1, w:1, v:380, perk:'+10% de velocidade.', lore:'Dizem que já deram a volta no reino três vezes.'},
  // ----- anéis e amuletos
  r_copper:  {name:'Anel de Cobre', type:'ring', r:'common', crit:3, w:0, v:40, lore:'Traz sorte. Talvez.'},
  r_vigor:   {name:'Anel do Vigor', type:'ring', r:'uncommon', st:30, w:0, v:200, lore:'Pulsa no ritmo do coração.'},
  r_life:    {name:'Anel da Vida', type:'ring', r:'rare', hp:30, w:0, v:400, lore:'Presente de uma mãe agradecida.'},
  r_ember:   {name:'Anel da Brasa', type:'ring', r:'rare', spell:.15, crit:4, w:0, v:420, perk:'+15% de poder mágico.', lore:'Uma brasa presa em vidro.'},
  am_wolf:   {name:'Amuleto do Lobo', type:'amulet', r:'uncommon', crit:5, st:15, w:0, v:180, lore:'Dente do Alfa preso num cordão de couro.'},
  am_valdren:{name:'Amuleto de Valdren', type:'amulet', r:'legend', hp:40, st:30, mana:30, crit:6, def:4, w:0, v:2000, lore:'O sol de Valdren, gravado em ouro velho.'},
  // ----- munição
  arrow:     {name:'Flechas', type:'ammo', r:'common', stack:true, w:.05, v:1, icon:'arrow', lore:'Pena de ganso, ponta de ferro.'},
  bolt:      {name:'Virotes', type:'ammo', r:'common', stack:true, w:.08, v:2, icon:'arrow', lore:'Curtos e pesados, para bestas.'},
  // ----- consumíveis
  p_hp:      {name:'Poção de Vida', type:'consumable', r:'common', stack:true, heal:55, w:.3, v:30, icon:'potion', lore:'Restaura 55 de vida.'},
  p_hp2:     {name:'Poção de Vida Maior', type:'consumable', r:'uncommon', stack:true, heal:130, w:.3, v:80, icon:'potion', lore:'Restaura 130 de vida.'},
  p_mp:      {name:'Poção de Mana', type:'consumable', r:'common', stack:true, mana:60, w:.3, v:35, icon:'elixir', lore:'Restaura 60 de mana.'},
  p_st:      {name:'Poção de Vigor', type:'consumable', r:'common', stack:true, buff:{key:'vigor', name:'Vigor', icon:'run', stRegen:1, dur:60, color:'var(--st2)'}, w:.3, v:40, icon:'potion', lore:'Vigor se recupera o dobro por 60s.'},
  p_anti:    {name:'Antídoto', type:'consumable', r:'common', stack:true, cure:true, heal:10, w:.2, v:25, icon:'flask', lore:'Cura envenenamento.'},
  p_str:     {name:'Elixir do Touro', type:'consumable', r:'rare', stack:true, buff:{key:'bull', name:'Força do Touro', icon:'aura', atk:.25, dur:90, color:'var(--legend)'}, w:.3, v:120, icon:'elixir', lore:'+25% de dano por 90s.'},
  bread:     {name:'Pão Preto', type:'consumable', r:'common', stack:true, food:25, w:.3, v:4, icon:'bread', lore:'Duro, mas sustenta.'},
  apple:     {name:'Maçã', type:'consumable', r:'common', stack:true, food:10, water:6, w:.2, v:2, icon:'apple', lore:'Do pomar da fazenda do moinho.'},
  meat_raw:  {name:'Carne Crua', type:'consumable', r:'common', stack:true, food:8, sick:.35, w:.5, v:3, icon:'meat', lore:'Melhor assar numa fogueira.'},
  meat:      {name:'Carne Assada', type:'consumable', r:'common', stack:true, food:38, heal:12, w:.5, v:10, icon:'meat', lore:'Cheira a fumaça e alecrim.'},
  fish_raw:  {name:'Peixe Cru', type:'consumable', r:'common', stack:true, food:6, sick:.25, w:.4, v:3, icon:'fish', lore:'Ainda se mexe um pouco.'},
  fish:      {name:'Peixe Assado', type:'consumable', r:'common', stack:true, food:30, heal:10, w:.4, v:9, icon:'fish', lore:'Crocante por fora.'},
  stew:      {name:'Ensopado do Javali', type:'consumable', r:'uncommon', stack:true, food:55, water:20, heal:25, buff:{key:'warm', name:'Barriga Cheia', icon:'heal', regen:1.2, dur:120, color:'var(--good)'}, w:.6, v:22, icon:'food', lore:'Receita da Mirela. Recupera vida aos poucos.'},
  ale:       {name:'Cerveja Escura', type:'consumable', r:'common', stack:true, water:18, buff:{key:'ale', name:'Coragem Líquida', icon:'aura', atk:.1, dur:60, color:'var(--warn)'}, w:.5, v:6, icon:'flask', lore:'+10% de dano por 60s.'},
  water:     {name:'Cantil de Água', type:'consumable', r:'common', stack:true, water:40, w:.5, v:2, icon:'drop', lore:'Encha em poços, rios e lagos.'},
  // ----- materiais
  wood:      {name:'Madeira', type:'material', r:'common', stack:true, w:1, v:3, icon:'wood', lore:'Lenha seca. Serve para fogueiras e forja.'},
  iron_ore:  {name:'Minério de Ferro', type:'material', r:'common', stack:true, w:1.5, v:8, icon:'ore', lore:'Dos Picos de Ferro.'},
  silver_ore:{name:'Minério de Prata', type:'material', r:'uncommon', stack:true, w:1.5, v:22, icon:'ore', lore:'Brilha mesmo na sombra.'},
  leather:   {name:'Couro', type:'material', r:'common', stack:true, w:1, v:7, icon:'hide', lore:'Couro cru de animal.'},
  herb_red:  {name:'Erva-sangue', type:'material', r:'common', stack:true, w:.1, v:5, icon:'herb', lore:'Base de toda poção de vida.'},
  mush_blue: {name:'Cogumelo-azul', type:'material', r:'common', stack:true, w:.1, v:6, icon:'mushroom', lore:'Cresce na sombra das árvores velhas.'},
  shadowflower:{name:'Flor-de-sombra', type:'material', r:'rare', stack:true, w:.1, v:40, icon:'herb', lore:'Só abre à noite.'},
  bone:      {name:'Ossos', type:'material', r:'common', stack:true, w:.5, v:2, icon:'skull', lore:'Restos de um morto inquieto.'},
  silk:      {name:'Seda de Aranha', type:'material', r:'uncommon', stack:true, w:.1, v:14, icon:'herb', lore:'Forte como corda, leve como pena.'},
  scale:     {name:'Escama de Dragão', type:'material', r:'epic', stack:true, w:1, v:250, icon:'gem', lore:'Dura como aço, quente ao toque.'},
  // ----- ferramentas
  t_hatchet: {name:'Machadinha', type:'tool', r:'common', w:1.5, v:15, icon:'hatchet', lore:'Para cortar lenha em árvores secas.'},
  t_pick:    {name:'Picareta', type:'tool', r:'common', w:3, v:45, icon:'pick', lore:'Para minerar veios de ferro e prata.'},
  t_rod:     {name:'Vara de Pesca', type:'tool', r:'common', w:1, v:25, icon:'rod', lore:'Linha de crina de cavalo e anzol de osso.'},
  // ----- chaves e missão
  k_rusty:   {name:'Chave Enferrujada', type:'key', r:'uncommon', w:0, v:0, icon:'key', lore:'Abre a porta de ferro das Catacumbas.'},
  k_fort:    {name:'Chave do Portão Sombrio', type:'key', r:'epic', w:0, v:0, icon:'key', lore:'Ferro negro, quente ao toque. Abre o portão da Fortaleza Sombria.'},
  k_garrek:  {name:'Chave do Garrek', type:'key', r:'uncommon', w:0, v:0, icon:'key', lore:'Abre o baú do chefe dos bandidos.'},
  q_journal: {name:'Diário do Soldado', type:'quest', r:'uncommon', w:.2, v:0, icon:'scroll', lore:'"O selo de Valdren repousa com o rei morto. Sem ele, o portão não abre."'},
  q_seal:    {name:'Selo de Valdren', type:'quest', r:'epic', w:.5, v:0, icon:'seal', lore:'Abre o Portão da Fortaleza Sombria.'},
  q_heart:   {name:'Coração Sombrio', type:'quest', r:'legend', w:1, v:0, icon:'gem', lore:'Pulsa. Sussurra. Promete.'},
  q_ledger:  {name:'Livro de Contas', type:'quest', r:'common', w:.3, v:0, icon:'book', lore:'Entregas da taverna, com várias páginas arrancadas.'},
  q_boot:    {name:'Bota Rasgada', type:'quest', r:'common', w:.5, v:0, icon:'boots', lore:'Tem farinha presa na sola. E um nome bordado: J.'},
  q_crate:   {name:'Tampa de Caixa Marcada', type:'quest', r:'common', w:1, v:0, icon:'chest', lore:'A marca do Javali Dourado, raspada com faca.'},
  q_map1:    {name:'Fragmento de Mapa (1/3)', type:'quest', r:'rare', w:0, v:0, icon:'scroll', lore:'Um lago e uma ilha. Uma árvore torta.'},
  q_map2:    {name:'Fragmento de Mapa (2/3)', type:'quest', r:'rare', w:0, v:0, icon:'scroll', lore:'"Onde a torre partida olha para o oeste."'},
  q_map3:    {name:'Fragmento de Mapa (3/3)', type:'quest', r:'rare', w:0, v:0, icon:'scroll', lore:'Um X ao lado de três pedras em círculo.'},
  // ----- tesouros
  horn_mino: {name:'Chifre de Minotauro', type:'misc', r:'rare', stack:true, w:1, v:120, icon:'gem', lore:'Pesado e retorcido. Colecionadores pagam bem.'},
  eye_cyclops:{name:'Olho de Ciclope', type:'misc', r:'rare', stack:true, w:.5, v:140, icon:'eye', lore:'Ainda parece olhar para você.'},
  scale_gorgon:{name:'Escama de Górgona', type:'misc', r:'rare', stack:true, w:.2, v:110, icon:'gem', lore:'Verde como pedra molhada.'},
  fang_cerb: {name:'Presa de Cérbero', type:'misc', r:'rare', stack:true, w:.3, v:130, icon:'skull', lore:'Morna, mesmo longe do fogo.'},
  heart_hydra:{name:'Coração da Hidra', type:'misc', r:'epic', stack:true, w:1, v:400, icon:'gem', lore:'Bate devagar, como se esperasse voltar.'},
  gem_ruby:  {name:'Rubi Bruto', type:'misc', r:'rare', stack:true, w:.1, v:150, icon:'gem', lore:'Vale bem num comerciante.'},
  gem_amber: {name:'Âmbar com Inseto', type:'misc', r:'uncommon', stack:true, w:.1, v:60, icon:'gem', lore:'Uma mosca presa há mil anos.'},
  goldcup:   {name:'Cálice Dourado', type:'misc', r:'rare', stack:true, w:1, v:220, icon:'amulet', lore:'Da capela antiga de Valdren.'}
};
for(const [k,it] of Object.entries(ITEMS)){
  it.id=k;
  if(!it.icon) it.icon = it.type==='weapon'? WCLASS[it.wc].icon : it.type==='offhand'?'shield': it.type;
}

/* ---------- classes ---------- */
const CLASSES = {
  warrior:{name:'Guerreiro', icon:'shield', desc:'Linha de frente. Muita vida, escudo e espada. Bloqueia bem e aguenta golpes pesados.',
    attr:{str:7,agi:4,int:2,end:7}, ability:'warcry', skills:['c1'],
    gear:{weapon:'w_long', offhand:'s_wood', armor:'a_leather', helm:'h_cap', boots:'b_leather'},
    bag:[['p_hp',3],['bread',3],['water',3],['meat',2],['t_hatchet',1]], gold:40},
  hunter:{name:'Caçador', icon:'bow', desc:'Ágil e certeiro. Arco à distância, adaga de perto. Caça, rastreia e se esconde.',
    attr:{str:4,agi:8,int:3,end:5}, ability:'volley', skills:['s1'],
    gear:{weapon:'w_shortbow', weapon2:'w_dagger', armor:'a_leather', boots:'b_leather'},
    bag:[['arrow',70],['p_hp',2],['meat',3],['water',3],['t_hatchet',1],['t_rod',1]], gold:35},
  mage:{name:'Mago', icon:'staff', desc:'Frágil de perto, devastador de longe. Bola de Fogo desde o início e muita mana.',
    attr:{str:2,agi:4,int:9,end:5}, ability:'fireball', skills:['m1'],
    gear:{weapon:'w_appr', weapon2:'w_dagger', armor:'a_robe', boots:'b_leather'},
    bag:[['p_mp',3],['p_hp',2],['bread',3],['water',3],['herb_red',2],['t_hatchet',1]], gold:50},
  barbarian:{name:'Bárbaro', icon:'axe', desc:'Força bruta. Machado de duas mãos e a Fúria, que cura a cada golpe.',
    attr:{str:9,agi:5,int:1,end:7}, ability:'rage', skills:['c1'],
    gear:{weapon:'w_clan', armor:'a_hide', boots:'b_leather'},
    bag:[['p_hp',2],['meat',4],['ale',2],['water',2],['t_hatchet',1]], gold:25},
  rogue:{name:'Assassino', icon:'dagger', desc:'Furtivo e letal. Adaga rápida, críticos altos e o Passo Sombrio, que some da vista dos inimigos.',
    attr:{str:4,agi:9,int:3,end:4}, ability:'shadow', skills:[], passive:'+8% de crítico e ataque furtivo triplo.',
    gear:{weapon:'w_dagger', weapon2:'w_short', armor:'a_leather', helm:'h_cap', boots:'b_leather', ring:'r_copper'},
    bag:[['p_hp',3],['bread',2],['water',3],['meat',2],['t_hatchet',1]], gold:45},
  paladin:{name:'Paladino', icon:'shield', desc:'Muralha sagrada. Cota de malha, escudo de ferro e a Luz Sagrada, que cura e fere mortos-vivos.',
    attr:{str:6,agi:3,int:5,end:8}, ability:'holy', skills:['c1'], passive:'+25% de dano contra mortos-vivos.',
    gear:{weapon:'w_long', offhand:'s_iron', armor:'a_chain', boots:'b_iron'},
    bag:[['p_hp',2],['p_mp',1],['bread',3],['water',3],['t_hatchet',1]], gold:30},
  arcanist:{name:'Arcanista', icon:'spark', desc:'Mestre do raio. Começa com o Raio em Cadeia e drena vida com seus feitiços.',
    attr:{str:3,agi:4,int:8,end:5}, ability:'chain', skills:[], passive:'Feitiços devolvem 8% do dano em vida.',
    gear:{weapon:'w_appr', weapon2:'w_dagger', armor:'a_robe', boots:'b_leather', ring:'r_copper'},
    bag:[['p_mp',4],['p_hp',2],['bread',3],['water',3],['t_hatchet',1]], gold:50}
};
/* ---------- visuais de personagem (2 por classe): usados na prévia 3D e no multiplayer ---------- */
const CLASS_MODELS = {
  warrior:[
    {id:'vanguard', name:'Vanguarda de Aço', sub:'Elmo fechado · manto carmesim', look:{body:0x24292e, head:0xd8b08c, armor:0x7c858e, cape:0x7f1d1d, helm:true, plate:true, weapon:'sword', shield:true, eyes:0x1a1a1a}},
    {id:'gladiator', name:'Gladiador do Vale', sub:'Peitoral de bronze · barba', look:{body:0x38281c, head:0xc89b74, armor:0x9c6b27, cape:0x92400e, hair:0x3a2414, beard:0x3a2414, weapon:'sword', shield:true}}
  ],
  hunter:[
    {id:'ranger', name:'Patrulheiro do Vale', sub:'Couro silvestre · capuz musgo', look:{body:0x1b2b21, head:0xd5ae8a, armor:0x3f6212, cape:0x14532d, hood:true, weapon:'bow'}},
    {id:'marksman', name:'Caçador do Crepúsculo', sub:'Couro escuro · capa dourada', look:{body:0x24201c, head:0xc59b76, armor:0x78350f, cape:0x713f12, hair:0x1c1410, longHair:true, weapon:'bow'}}
  ],
  mage:[
    {id:'archmage', name:'Arquimago de Safira', sub:'Túnica cobalto · chapéu', look:{body:0x172540, head:0xd8b596, armor:0x2563eb, cape:0x1d4ed8, hat:0x1e3a8a, beard:0xd6d3d1, weapon:'staff', skirt:true}},
    {id:'pyromancer', name:'Piromante', sub:'Túnica brasa · capuz', look:{body:0x331b15, head:0xd3ab88, armor:0xea580c, cape:0x9a3412, hood:true, weapon:'staff', skirt:true, eyes:0xfdba74}}
  ],
  barbarian:[
    {id:'clansman', name:'Guerreiro do Clã', sub:'Peles · cabelo trançado', look:{body:0x5a3a24, head:0xc89b74, armor:0x6b4a2a, hair:0xa0522d, longHair:true, beard:0xa0522d, weapon:'axe'}},
    {id:'berserker', name:'Berserker das Cinzas', sub:'Pintura de guerra · chifres', look:{body:0x2a1a14, head:0xb98a66, armor:0x3a2a20, cape:0x450a0a, horns:true, beard:0x1c1410, weapon:'great', eyes:0xef4444}}
  ],
  rogue:[
    {id:'nightblade', name:'Lâmina Noturna', sub:'Capuz sombrio · capa escura', look:{body:0x14171c, head:0xb99272, armor:0x2b303a, cape:0x111827, hood:true, weapon:'sword', eyes:0x38bdf8}},
    {id:'phantom', name:'Sombra Esmeralda', sub:'Traje verde · cabelo longo', look:{body:0x13241d, head:0xd4ad8a, armor:0x234437, cape:0x064e3b, hair:0x111111, longHair:true, weapon:'sword', eyes:0x4ade80}}
  ],
  paladin:[
    {id:'crusader', name:'Cruzado Solar', sub:'Placa dourada · manto real', look:{body:0x2b2d33, head:0xe0ba96, armor:0xc6a45e, cape:0x991b1b, helm:true, plate:true, crest:0xc6a45e, weapon:'sword', shield:true, eyes:0xfef08a}},
    {id:'templar', name:'Sentinela de Prata', sub:'Aço polido · capa celeste', look:{body:0x1e2530, head:0xd2aa84, armor:0x94a3b8, cape:0x1e3a8a, hair:0xd6d3d1, beard:0xd6d3d1, plate:true, weapon:'sword', shield:true}}
  ],
  arcanist:[
    {id:'runeseer', name:'Oráculo Rúnico', sub:'Veste ametista · coroa', look:{body:0x231936, head:0xd4b092, armor:0x6d28d9, cape:0x4c1d95, crown:true, hair:0xe5e7eb, longHair:true, weapon:'staff', skirt:true, eyes:0xe879f9}},
    {id:'bloodsage', name:'Sábio das Cinzas', sub:'Manto rubi · capuz', look:{body:0x2e151d, head:0xcba284, armor:0x9f1239, cape:0x881337, hood:true, weapon:'staff', skirt:true, eyes:0xfb7185}}
  ]
};
function classLook(cls, model){ const list=CLASS_MODELS[cls]||CLASS_MODELS.warrior; return (list.find(m=>m.id===model)||list[0]); }
const ATTR = {
  str:{name:'Força', desc:'Dano corpo a corpo e peso que você carrega.'},
  agi:{name:'Agilidade', desc:'Vigor, velocidade, dano à distância e crítico.'},
  int:{name:'Inteligência', desc:'Mana e poder das magias.'},
  end:{name:'Resistência', desc:'Vida, defesa e resistência à fome e à sede.'}
};

/* ---------- habilidades (ativas) ---------- */
const ABILITIES = {
  warcry:  {name:'Grito de Guerra', icon:'aura', cd:22, cost:{st:20}, desc:'+30% de dano por 12s e empurra inimigos próximos.'},
  volley:  {name:'Rajada', icon:'arrow', cd:10, cost:{st:15}, desc:'Dispara 5 flechas em leque. Usa flechas.'},
  fireball:{name:'Bola de Fogo', icon:'fire', cd:1.4, cost:{mp:22}, desc:'Explode ao tocar, queimando em área.'},
  rage:    {name:'Fúria', icon:'skull', cd:28, cost:{st:10}, desc:'Por 15s: +25% de velocidade de ataque e roubo de vida de 15%.'},
  heal:    {name:'Cura', icon:'heal', cd:6, cost:{mp:30}, desc:'Recupera vida conforme a Inteligência.'},
  chain:   {name:'Raio em Cadeia', icon:'bolt', cd:5, cost:{mp:38}, desc:'Um raio salta entre até 4 inimigos.'},
  shadow:  {name:'Passo Sombrio', icon:'eye', cd:16, cost:{st:25}, desc:'Avança como uma sombra: inimigos perdem você de vista e seu dano sobe 60% por 6s.'},
  holy:    {name:'Luz Sagrada', icon:'sun', cd:18, cost:{mp:25}, desc:'Cura 25% da vida e queima inimigos próximos (dano dobrado em mortos-vivos).'}
};
/* ---------- árvore de habilidades ---------- */
const SKILL_TREE = [
  {id:'combat', name:'Combate', desc:'Espadas, machados, escudos', nodes:[
    {id:'c1', name:'Golpe Firme', icon:'sword', lvl:1, desc:'+15% de dano corpo a corpo.'},
    {id:'c2', name:'Guarda de Ferro', icon:'shield', lvl:3, req:'c1', desc:'Bloquear gasta 35% menos vigor e segura 10% mais dano.'},
    {id:'c3', name:'Contra-ataque', icon:'dash', lvl:5, req:'c2', desc:'Janela de aparar maior. Depois de aparar, o próximo golpe é crítico e causa o dobro.'},
    {id:'c4', name:'Fúria Final', icon:'greatsword', lvl:8, req:'c3', desc:'Ataques pesados causam +40% e derrubam inimigos.'}
  ]},
  {id:'surv', name:'Sobrevivência', desc:'Arco, furtividade, caça', nodes:[
    {id:'s1', name:'Olho de Águia', icon:'eye', lvl:1, desc:'+20% de dano à distância e mira com zoom.'},
    {id:'s2', name:'Passos Leves', icon:'crouch', lvl:3, req:'s1', desc:'Agachado, inimigos te notam bem mais perto. Correr gasta 25% menos vigor.'},
    {id:'s3', name:'Caçador Nato', icon:'wolf', lvl:5, req:'s2', desc:'Animais rendem mais carne e couro. +20% de dano contra feras.'},
    {id:'s4', name:'Rajada', icon:'arrow', lvl:6, req:'s3', ability:'volley', desc:'Habilidade: 5 flechas em leque.'}
  ]},
  {id:'magic', name:'Magia e Alquimia', desc:'Feitiços e poções', nodes:[
    {id:'m1', name:'Bola de Fogo', icon:'fire', lvl:1, ability:'fireball', desc:'Habilidade: bola de fogo que explode em área.'},
    {id:'m2', name:'Cura', icon:'heal', lvl:3, req:'m1', ability:'heal', desc:'Habilidade: recupera vida usando mana.'},
    {id:'m3', name:'Alquimista', icon:'cauldron', lvl:4, req:'m2', desc:'Poções curam 50% mais. Libera a receita do Elixir do Touro.'},
    {id:'m4', name:'Raio em Cadeia', icon:'bolt', lvl:8, req:'m3', ability:'chain', desc:'Habilidade: raio que salta entre até 4 inimigos.'}
  ]}
];
const SKILL_BY_ID = {}; SKILL_TREE.forEach(b=>b.nodes.forEach(n=>{ n.branch=b.id; SKILL_BY_ID[n.id]=n; }));
const PROFS = {blades:'Armas brancas', archery:'Arquearia', magic:'Magia', alchemy:'Alquimia', smithing:'Ferraria'};

/* ---------- inimigos ---------- */
// kind: humanoid | quad | spider | dragon. ai: melee | ranged | caster | passive | boss
const FOES = {
  bandit:   {name:'Bandido', kind:'humanoid', ai:'melee', hp:55, dmg:10, def:2, spd:5.2, reach:2.3, xp:20, gold:[4,14], flee:.2, look:{body:0x4a3a2a, head:0xc9a27e, armor:0x6b4a2a, cape:0x5a1a14, weapon:'sword', hood:true}, loot:[['bread',.3],['ale',.2],['arrow',.3,5,12],['w_short',.06],['p_hp',.12],['leather',.2]]},
  bandit_archer:{name:'Arqueiro Bandido', kind:'humanoid', ai:'ranged', hp:42, dmg:9, def:1, spd:5, reach:18, xp:22, gold:[3,10], flee:.25, look:{body:0x3d4a2a, head:0xc9a27e, armor:0x55603a, weapon:'bow', hood:true}, loot:[['arrow',.6,6,15],['w_shortbow',.05],['bread',.2]]},
  garrek:   {name:'Garrek, Chefe Bandido', kind:'humanoid', ai:'melee', boss:true, hp:300, dmg:19, def:6, spd:5.3, reach:2.6, xp:180, gold:[60,90], block:.3, scale:1.2, surrender:.18, look:{body:0x2a2018, head:0xb08060, armor:0x7a2a1a, cape:0x2a0a08, weapon:'axe', shield:true}, loot:[['w_axe',1],['p_hp2',1]]},
  soldier:  {name:'Guarda Sombrio', model:'soldado', kind:'humanoid', ai:'melee', hp:85, dmg:14, def:6, spd:4.8, reach:2.5, xp:34, gold:[6,16], block:.25, look:{body:0x1c2026, head:0x6e1616, armor:0x3a3f46, cape:0x5a1414, weapon:'sword', shield:true, eyes:0xf43f5e, helm:true, plate:true}, loot:[['w_spear',.06],['s_wood',.08],['p_hp',.15],['iron_ore',.2]]},
  knight:   {name:'Cavaleiro do Juramento Negro', model:'cavaleiro', kind:'humanoid', ai:'melee', hp:170, dmg:22, def:12, spd:4.4, reach:2.8, xp:70, gold:[20,40], block:.4, heavy:true, scale:1.15, look:{body:0x0f1216, head:0x3a3f46, armor:0x4b5563, cape:0x3a0b0b, weapon:'great', eyes:0xff6a3a, helm:true, plate:true}, loot:[['w_knight',.12],['h_knight',.1],['s_knight',.06],['a_plate',.04],['p_hp2',.25]]},
  skeleton: {name:'Esqueleto', kind:'humanoid', ai:'melee', undead:true, hp:48, dmg:11, def:1, spd:4.6, reach:2.3, xp:18, gold:[0,6], look:{body:0xd8d2c0, head:0xe4ddca, armor:0x8a8272, weapon:'sword', skeletal:true, eyes:0x7dd3fc}, loot:[['bone',.7,1,3],['w_rusty',.08],['gem_amber',.03]]},
  skel_archer:{name:'Esqueleto Arqueiro', kind:'humanoid', ai:'ranged', undead:true, hp:38, dmg:10, def:0, spd:4.2, reach:20, xp:20, gold:[0,4], look:{body:0xd8d2c0, head:0xe4ddca, armor:0x8a8272, weapon:'bow', skeletal:true, eyes:0x7dd3fc}, loot:[['bone',.7,1,3],['arrow',.5,4,10]]},
  zombie:   {name:'Morto-Vivo', kind:'humanoid', ai:'melee', undead:true, hp:95, dmg:13, def:2, spd:2.7, reach:2.2, xp:24, gold:[0,8], look:{body:0x3f4a32, head:0x6d7a52, armor:0x3a2e22, weapon:'none', eyes:0xbef264}, loot:[['bone',.4],['meat_raw',.1]]},
  orc:      {name:'Orc Saqueador', kind:'humanoid', ai:'melee', hp:125, dmg:20, def:5, spd:4.9, reach:2.6, xp:48, gold:[8,22], scale:1.18, look:{body:0x3d5a2a, head:0x4d7034, armor:0x4a3a28, weapon:'axe', eyes:0xfacc15, tusks:true}, loot:[['w_orcaxe',.1],['meat',.3],['iron_ore',.25,1,2],['p_hp',.15]]},
  orc_archer:{name:'Orc Arqueiro', kind:'humanoid', ai:'ranged', hp:82, dmg:15, def:3, spd:4.6, reach:20, xp:40, gold:[6,16], scale:1.1, look:{body:0x3d5a2a, head:0x4d7034, armor:0x3a3020, weapon:'bow', eyes:0xfacc15, tusks:true}, loot:[['arrow',.6,6,14],['w_longbow',.05]]},
  troll:    {name:'Troll da Caverna', kind:'humanoid', ai:'melee', boss:true, hp:480, dmg:36, def:8, spd:3.8, reach:3.8, xp:260, gold:[30,60], regen:4, scale:2.2, heavy:true, look:{body:0x55624f, head:0x6b7a63, armor:0x3a2f22, weapon:'club', eyes:0xfde047, bare:true}, loot:[['w_trollclub',.5],['q_map3',1],['gem_ruby',.6]]},
  wolf:     {name:'Lobo', kind:'quad', ai:'melee', beast:true, hp:42, dmg:9, def:1, spd:7.8, reach:2.1, xp:16, gold:[0,0], look:{body:0x4b4b4f, belly:0x6b6b70, eyes:0xfbbf24, size:1}, loot:[['meat_raw',.7,1,2],['leather',.5]]},
  wolf_alpha:{name:'Lobo Alfa', kind:'quad', ai:'melee', beast:true, boss:true, hp:160, dmg:17, def:3, spd:8.2, reach:2.5, xp:110, gold:[0,0], look:{body:0x1f1f22, belly:0x3a3a40, eyes:0xef4444, size:1.45}, loot:[['meat_raw',1,2,3],['leather',1,2,3]]},
  bear:     {name:'Urso Pardo', kind:'quad', ai:'melee', beast:true, hp:190, dmg:24, def:4, spd:6.2, reach:2.8, xp:60, gold:[0,0], heavy:true, look:{body:0x4a3020, belly:0x5a4030, eyes:0x111111, size:1.9, bear:true}, loot:[['meat_raw',1,2,4],['leather',1,2,3]]},
  old_bear: {name:'Garra-Velha', kind:'quad', ai:'melee', beast:true, boss:true, hp:360, dmg:30, def:6, spd:6.4, reach:3.2, xp:180, gold:[0,0], heavy:true, look:{body:0x2e241c, belly:0x5a4a3a, eyes:0xdc2626, size:2.4, bear:true}, loot:[['meat_raw',1,3,5],['leather',1,4,5]]},
  spider:   {name:'Aranha Gigante', kind:'spider', ai:'melee', beast:true, hp:58, dmg:11, def:2, spd:7, reach:2.2, xp:24, gold:[0,0], poison:true, look:{body:0x1c1917, abd:0x3b2f2a, eyes:0xdc2626, size:1}, loot:[['silk',.7,1,2]]},
  rabbit:   {name:'Coelho', kind:'quad', ai:'passive', beast:true, hp:8, dmg:0, def:0, spd:9.5, reach:0, xp:3, gold:[0,0], look:{body:0x8a7458, belly:0xd8ccb8, eyes:0x111111, size:.42}, loot:[['meat_raw',1,1,1],['leather',.5]]},
  boar:     {name:'Javali', kind:'quad', ai:'melee', beast:true, hp:70, dmg:12, def:3, spd:7.2, reach:1.9, xp:20, gold:[0,0], look:{body:0x3a2a20, belly:0x5a4434, eyes:0xb91c1c, size:1.1, tusks:true}, loot:[['meat_raw',1,2,3],['leather',1,1,2]]},
  deer:     {name:'Cervo', kind:'quad', ai:'passive', beast:true, hp:30, dmg:0, def:0, spd:8.5, reach:0, xp:8, gold:[0,0], look:{body:0x8a5a30, belly:0xc9a27e, eyes:0x111111, size:1.05, deer:true}, loot:[['meat_raw',1,2,3],['leather',1,1,2]]},
  malvorn:  {name:'Malvorn, o Rei Esqueleto', kind:'humanoid', ai:'melee', boss:true, undead:true, hp:760, dmg:30, def:10, spd:4.6, reach:3.4, xp:520, gold:[150,220], block:.25, heavy:true, scale:1.7, summon:'skeleton', look:{body:0xcfc6ad, head:0xe4ddca, armor:0x6b5a2a, cape:0x3b0a4a, weapon:'great', skeletal:true, eyes:0xa855f7, crown:true}, loot:[['q_seal',1],['w_kingblade',1],['h_crown',.5],['w_archmage',.5]]},
  minotaur: {name:'Minotauro', kind:'humanoid', ai:'melee', hp:260, dmg:26, def:7, spd:5.8, reach:3.1, xp:140, gold:[20,45], heavy:true, slam:true, scale:1.45, mythic:true, look:{body:0x4a2c1a, head:0x5c3620, armor:0x7a4a22, weapon:'axe', horns:true, snout:true, eyes:0xff5500, bare:true}, loot:[['horn_mino',1],['meat_raw',.6,1,2],['leather',.6,1,2],['w_axe',.12],['p_hp',.25]]},
  cyclops:  {name:'Ciclope das Pedreiras', kind:'humanoid', ai:'melee', hp:360, dmg:33, def:9, spd:4.1, reach:3.8, xp:170, gold:[25,55], heavy:true, slam:true, regen:2, scale:2.05, mythic:true, look:{body:0x8a6a4e, head:0x9c7a5a, armor:0x4a3a2a, weapon:'club', cyclops:true, eyes:0xfbbf24, bare:true}, loot:[['eye_cyclops',1],['iron_ore',.6,1,3],['gem_amber',.3],['p_hp2',.25]]},
  gorgon:   {name:'Górgona', kind:'humanoid', ai:'ranged', proj:'gaze', hp:150, dmg:18, def:4, spd:5, reach:19, xp:120, gold:[15,40], scale:1.1, mythic:true, look:{body:0x1b3324, head:0x4d7c0f, armor:0x15803d, weapon:'staff', snakes:true, skirt:true, eyes:0x84cc16}, loot:[['scale_gorgon',1],['herb_red',.4,1,2],['p_mp',.3]]},
  cerberus: {name:'Cérbero', kind:'quad', ai:'melee', beast:true, hp:240, dmg:23, def:6, spd:8.2, reach:2.8, xp:150, gold:[0,0], burn:true, mythic:true, look:{body:0x1f1414, belly:0x451a1a, eyes:0xff4500, size:1.55, heads:3}, loot:[['fang_cerb',1],['meat_raw',1,1,3],['leather',1,1,2]]},
  hydra:    {name:'Hidra do Lago', kind:'hydra', ai:'melee', boss:true, hp:620, dmg:27, def:8, spd:3.4, reach:4.6, xp:420, gold:[80,140], regen:7, poison:true, mythic:true, look:{body:0x0f5f57, belly:0x5f9e86, eyes:0xfde047}, loot:[['heart_hydra',1],['gem_ruby',.5],['p_hp2',1]]},
  dragon:   {name:'Vorthrax, o Dragão de Cinzas', kind:'dragon', ai:'boss', boss:true, hp:9000, dmg:58, def:22, spd:7.5, reach:10, xp:5000, gold:[500,700], look:{body:0x3a1c14, belly:0x8a5a2a, wing:0x5a1a10, eyes:0xff7a00}, loot:[['w_fang',1],['scale',1,3,5],['a_shadow',.6]]}
};

/* ---------- locais ---------- */
const LOCS = [
  {id:'vila', name:'Vila de Ponte Velha', x:0, z:112, r:44, safe:true, kind:'city', flat:40},
  {id:'ponte', name:'A Ponte Velha', x:0, z:60, r:12, kind:'poi'},
  {id:'moinho', name:'Fazenda do Moinho', x:62, z:150, r:24, safe:true, kind:'village', flat:22},
  {id:'lago', name:'Lago Espelhado', x:-150, z:118, r:42, kind:'nature'},
  {id:'floresta', name:'Floresta Sombria', x:-140, z:-10, r:75, kind:'nature'},
  {id:'ninho', name:'Ninho das Aranhas', x:-118, z:-48, r:16, kind:'danger'},
  {id:'acamp', name:'Acampamento dos Bandidos', x:-188, z:-96, r:24, kind:'danger', flat:22},
  {id:'cemit', name:'Cemitério dos Esquecidos', x:142, z:90, r:28, kind:'danger', flat:26},
  {id:'campo', name:'Campo da Última Batalha', x:74, z:-58, r:34, kind:'danger', flat:30},
  {id:'encruz', name:'Encruzilhada do Viajante', x:0, z:-58, r:12, kind:'poi', flat:10},
  {id:'ruinas', name:'Ruínas de Valdren', x:-72, z:-132, r:30, kind:'danger', flat:28},
  {id:'torre', name:'Torre Partida', x:122, z:172, r:12, kind:'poi', flat:10},
  {id:'picos', name:'Picos de Ferro', x:170, z:-150, r:65, kind:'nature'},
  {id:'caverna', name:'Caverna do Troll', x:150, z:-98, r:16, kind:'danger', flat:14},
  {id:'fortaleza', name:'Fortaleza Sombria', x:0, z:-238, r:52, kind:'danger', flat:60},
  {id:'labirinto', name:'Covil do Minotauro', x:-112, z:-168, r:16, kind:'danger'},
  {id:'pedreira', name:'Pedreira do Ciclope', x:214, z:-196, r:18, kind:'danger'},
  {id:'santuario', name:'Santuário da Górgona', x:150, z:196, r:14, kind:'danger'},
  {id:'portal', name:'Portão de Cinzas', x:-58, z:-206, r:14, kind:'danger'},
  {id:'brejo', name:'Brejo da Hidra', x:-196, z:150, r:20, kind:'danger'},
  {id:'catacumbas', name:'Catacumbas de Valdren', x:9999, z:9999, r:0, kind:'dungeon', hidden:true}
];
const LOC = {}; LOCS.forEach(l=>LOC[l.id]=l);
const ROADS = [
  [[0,150],[0,112],[0,86],[0,60],[6,30],[4,0],[0,-58],[-2,-120],[0,-190]],
  [[0,112],[30,108],[62,104],[104,96],[142,92]],
  [[30,108],[48,130],[62,150]],
  [[0,-58],[36,-60],[74,-58]],
  [[0,-58],[-30,-80],[-60,-110],[-72,-130]],
  [[4,0],[-40,-6],[-90,-12],[-140,-30],[-180,-80]],
  [[0,112],[-40,114],[-90,114],[-118,114]],
  [[62,150],[96,162],[122,172]],
  [[74,-58],[110,-80],[150,-98]]
];
const WATER_Y = -0.6;
const riverZ = x => 62 + Math.sin(x*0.021)*7 + Math.sin(x*0.05)*2;

/* ---------- receitas ---------- */
const RECIPES = {
  forge:[
    {out:'w_iron', n:1, req:[['iron_ore',3],['wood',1]], skill:'smithing'},
    {out:'w_pike', n:1, req:[['iron_ore',2],['wood',3]], skill:'smithing'},
    {out:'w_axe', n:1, req:[['iron_ore',3],['wood',2]], skill:'smithing'},
    {out:'w_silver', n:1, req:[['silver_ore',3],['iron_ore',2]], lvl:3, skill:'smithing'},
    {out:'w_longbow', n:1, req:[['wood',4],['leather',1]], skill:'smithing'},
    {out:'w_xbow', n:1, req:[['wood',3],['iron_ore',3]], lvl:2, skill:'smithing'},
    {out:'arrow', n:20, req:[['wood',2],['iron_ore',1]], skill:'smithing'},
    {out:'bolt', n:12, req:[['wood',2],['iron_ore',1]], skill:'smithing'},
    {out:'s_iron', n:1, req:[['iron_ore',4],['wood',2]], skill:'smithing'},
    {out:'h_iron', n:1, req:[['iron_ore',3]], skill:'smithing'},
    {out:'b_iron', n:1, req:[['iron_ore',2],['leather',1]], skill:'smithing'},
    {out:'a_chain', n:1, req:[['iron_ore',6],['leather',2]], lvl:2, skill:'smithing'},
    {out:'a_leather', n:1, req:[['leather',4]], skill:'smithing'},
    {out:'a_plate', n:1, req:[['iron_ore',10],['leather',3],['silver_ore',1]], lvl:5, skill:'smithing'},
    {out:'w_great', n:1, req:[['iron_ore',7],['wood',2],['leather',1]], lvl:4, skill:'smithing'}
  ],
  alchemy:[
    {out:'p_hp', n:1, req:[['herb_red',2],['water',1]], skill:'alchemy'},
    {out:'p_mp', n:1, req:[['mush_blue',2],['water',1]], skill:'alchemy'},
    {out:'p_st', n:1, req:[['herb_red',1],['apple',1]], skill:'alchemy'},
    {out:'p_anti', n:1, req:[['silk',1],['herb_red',1]], skill:'alchemy'},
    {out:'p_hp2', n:1, req:[['herb_red',3],['mush_blue',1],['water',1]], lvl:3, skill:'alchemy', flag:'recipe_hp2'},
    {out:'p_str', n:1, req:[['shadowflower',1],['herb_red',2]], skill:'alchemy', needSkill:'m3'}
  ],
  cook:[
    {out:'meat', n:1, req:[['meat_raw',1]]},
    {out:'fish', n:1, req:[['fish_raw',1]]},
    {out:'stew', n:1, req:[['meat_raw',2],['apple',1],['water',1]], flag:'recipe_stew'}
  ]
};
const SHOPS = {
  tavern:{name:'Taverna do Javali Dourado', buys:['consumable','material'], stock:[['bread',20],['apple',20],['meat',10],['fish',6],['stew',5],['ale',12],['water',20],['p_hp',3]]},
  smith:{name:'Forja do Borin', buys:['weapon','offhand','helm','armor','boots','material','ammo'], stock:[['w_short',2],['w_long',1],['w_axe',1],['w_spear',1],['w_shortbow',1],['w_longbow',1],['w_xbow',1],['s_wood',2],['s_iron',1],['a_leather',1],['a_chain',1],['h_iron',1],['b_iron',1],['arrow',200],['bolt',100],['t_pick',2],['t_hatchet',2],['iron_ore',10],['wood',20]]},
  herbal:{name:'Ervas da Elara', buys:['consumable','material'], stock:[['p_hp',8],['p_hp2',2],['p_mp',6],['p_st',4],['p_anti',4],['herb_red',6],['mush_blue',4],['w_ember',1],['r_ember',1]]},
  fisher:{name:'Cabana do Odo', buys:['consumable'], stock:[['t_rod',2],['fish',6],['fish_raw',6],['water',8]]},
  traveler:{name:'Carroça do Viajante', buys:['weapon','offhand','helm','armor','boots','ring','amulet','misc','material'], stock:[['b_swift',1],['r_vigor',1],['r_copper',1],['w_hxbow',1],['w_yew',1],['w_great',1],['a_plate',1],['p_str',2],['p_hp2',3],['bolt',60],['w_shadow',1]]}
};

/* ---- 03_engine.js ---- */
/* ============================================================
   MOTOR: renderer, qualidade, texturas procedurais, helpers de geometria, colisão
   ============================================================ */
const SETTINGS_KEY='cdf_settings_v3';
const DEFAULT_SETTINGS={quality: IS_TOUCH?'medium':'ultra', sens:1, invertY:false, lookStick:false, touchScale:1, touchAlpha:.85, vol:.8, music:.55, fov:72, dayLen:720, showFps:false, dof:'auto'};
const SET = Object.assign({}, DEFAULT_SETTINGS, store.get(SETTINGS_KEY, {}));
// uma vez só: no celular, quem estava em Alta/Ultra passa para Média (Alta travava)
if(IS_TOUCH && !store.get('cdf_q_mig2',false)){ if(SET.quality==='high'||SET.quality==='ultra') SET.quality='medium'; store.set('cdf_q_mig2',true); store.set(SETTINGS_KEY,SET); }
const QUALITY = {
  low:   {pr:.85, shadow:512,  shadows:false, view:130, grass:.25, trees:.5, lights:2, refl:0,   rain:300,  clouds:4, grama:0},
  medium:{pr:1.25,shadow:1024, shadows:true,  view:200, grass:.55, trees:.8, lights:4, refl:0,  rain:900, clouds:8, grama:7},
  high:  {pr:1.75,shadow:2048, shadows:true,  view:280, grass:1,   trees:1,  lights:7, refl:96, rain:2000, clouds:12, grama:11},
  ultra: {pr:3,   shadow:4096, shadows:true,  view:340, grass:1.6, trees:1,  lights:10, refl:256, rain:3000, clouds:16, grama:15}
};
let Q = QUALITY[SET.quality]||QUALITY.medium;

const canvas = $('game');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, Q.pr));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = Q.shadows;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x9fb4b8, 0.006);
scene.background = new THREE.Color(0x0a0d0c);
const camera = new THREE.PerspectiveCamera(SET.fov, innerWidth/innerHeight, 0.08, Q.view*1.5);
camera.rotation.order = 'YXZ';
scene.add(camera);
const STATIC = new THREE.Group(); // tudo aqui é mesclado em lotes no fim do carregamento
scene.add(STATIC);
const SHARED_U = { uTime:{value:0}, uWind:{value:.06} };

/* ---------- texturas procedurais ---------- */
function canvasTex(size, draw, repeat=1, k=2){ const c=document.createElement('canvas'); c.width=c.height=size*k; const g=c.getContext('2d'); g.scale(k,k); draw(g,size); // desenhada em dobro: textura mais nítida
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(repeat,repeat);
  t.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 1);
  return t;
}
function speckle(g,s,base,var1,n,rmin,rmax,alpha){
  g.fillStyle=base; g.fillRect(0,0,s,s);
  const r=rng(s+n);
  for(let i=0;i<n;i++){ const v=var1[Math.floor(r()*var1.length)]; g.globalAlpha=alpha*(.4+r()*.6); g.fillStyle=v; g.beginPath(); g.arc(r()*s,r()*s,rmin+r()*(rmax-rmin),0,TAU); g.fill(); }
  g.globalAlpha=1;
}
const TEX = {};
// troca a imagem de uma textura pela foto da pasta texturas/ (<nome>.jpg), mantendo a procedural até carregar
// se existir <nome>.glb (placa de chão feita no Meshy/Tripo), usa a textura original de dentro dele
function photoTex(tex,name,pronto){
  if(ASSETS.isModel(name)){ MODELS.texture(name).then(img=>{ if(img){ tex.image=img; tex.needsUpdate=true; if(pronto) pronto(img); } }); return; }
  const u=ASSETS.url(name); if(!u) return; const im=new Image();
  im.onload=()=>{ tex.image=im; tex.needsUpdate=true; if(pronto) pronto(im); }; im.src=u; }
// relevo fino (normal map) calculado da própria imagem: claro = alto, escuro = baixo
const GANHO_G={value:new THREE.Vector3(1,1,1)};
// cor média de referência de um campo de grama natural (verde-oliva fechado): a imagem do chão é puxada para ela
function ganhoDe(img, alvo=[.13,.158,.066]){ const c=document.createElement('canvas'); c.width=c.height=16; const g=c.getContext('2d'); g.drawImage(img,0,0,16,16);
  const a=g.getImageData(0,0,16,16).data; const m=[0,0,0]; for(let i=0;i<a.length;i+=4){ m[0]+=a[i]; m[1]+=a[i+1]; m[2]+=a[i+2]; } const n=a.length/4*255;
  return m.map((v,i)=>Math.min(4, Math.max(.5, alvo[i]/Math.max(.02,v/n)))); }
function relevoDe(img, alvo, forca=2.2){
  const N=512, cv=document.createElement('canvas'); cv.width=cv.height=N; const g=cv.getContext('2d'); g.drawImage(img,0,0,N,N);
  const d=g.getImageData(0,0,N,N), a=d.data, h=new Float32Array(N*N);
  for(let i=0;i<N*N;i++) h[i]=(a[i*4]*.3+a[i*4+1]*.59+a[i*4+2]*.11)/255;
  const H=(x,y)=>h[((y+N)%N)*N+((x+N)%N)];
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){
    const dx=(H(x+1,y-1)+2*H(x+1,y)+H(x+1,y+1))-(H(x-1,y-1)+2*H(x-1,y)+H(x-1,y+1));
    const dy=(H(x-1,y+1)+2*H(x,y+1)+H(x+1,y+1))-(H(x-1,y-1)+2*H(x,y-1)+H(x+1,y-1));
    let nx=-dx*forca, ny=-dy*forca, nz=1; const l=Math.hypot(nx,ny,nz); const k=(y*N+x)*4;
    a[k]=(nx/l*.5+.5)*255; a[k+1]=(ny/l*.5+.5)*255; a[k+2]=(nz/l*.5+.5)*255; a[k+3]=255; }
  g.putImageData(d,0,0); alvo.image=cv; alvo.wrapS=alvo.wrapT=THREE.RepeatWrapping; alvo.needsUpdate=true; }
function buildTextures(){
  TEX.grass = canvasTex(256,(g,s)=>{ speckle(g,s,'#4f6b33',['#3e5a28','#5f7c3a','#6d8a42','#384f24','#7a8f45'],900,1,4,.8);
    const r=rng(5); g.lineWidth=1; for(let i=0;i<700;i++){ const x=r()*s,y=r()*s; g.strokeStyle=r()<.5?'rgba(120,150,70,.5)':'rgba(40,60,25,.5)'; g.beginPath(); g.moveTo(x,y); g.lineTo(x+(r()-.5)*3,y-3-r()*5); g.stroke(); } });
  TEX.dirt = canvasTex(256,(g,s)=>{ speckle(g,s,'#6b5640',['#5a4632','#7a6448','#4a3a28','#867058','#8a8070'],900,1,4,.7);
    const r=rng(9); for(let i=0;i<120;i++){ g.fillStyle=`rgba(${150+r()*40|0},${140+r()*30|0},${120+r()*30|0},.8)`; g.beginPath(); g.ellipse(r()*s,r()*s,1+r()*3,1+r()*2,r()*3,0,TAU); g.fill(); } });
  TEX.grassN=new THREE.Texture(); TEX.dirtN=new THREE.Texture();
  photoTex(TEX.dirt,'chao_terra',im=>relevoDe(im,TEX.dirtN,1.6)); photoTex(TEX.grass,'chao_grama',im=>{ relevoDe(im,TEX.grassN,2.4); GANHO_G.value.fromArray(ganhoDe(im)); });
  if(!TEX.grassN.image) relevoDe(TEX.grass.image,TEX.grassN,1.2); if(!TEX.dirtN.image) relevoDe(TEX.dirt.image,TEX.dirtN,1.2);
  TEX.road = canvasTex(64,(g,s)=>speckle(g,s,'#6c6a64',['#5a5852','#7a7872'],60,1,3,.6)); TEX.darkrock = canvasTex(64,(g,s)=>speckle(g,s,'#3e4044',['#34363a','#4a4c50'],60,1,3,.6)); // textura real (feita do modelo do Tripo)
  TEX.rock = canvasTex(256,(g,s)=>{ speckle(g,s,'#6a6a66',['#5a5a57','#7a7a75','#4a4a48','#85857f'],700,2,8,.6);
    const r=rng(11); g.strokeStyle='rgba(30,30,28,.55)'; for(let i=0;i<40;i++){ g.lineWidth=.5+r()*1.5; g.beginPath(); let x=r()*s,y=r()*s; g.moveTo(x,y); for(let k=0;k<5;k++){ x+=(r()-.5)*40; y+=(r()-.5)*40; g.lineTo(x,y);} g.stroke(); } });
  TEX.sand = canvasTex(256,(g,s)=>speckle(g,s,'#a99a74',['#9a8a64','#b8a882','#8a7a58'],900,1,3,.6));
  photoTex(TEX.sand,'chao_areia'); photoTex(TEX.rock,'chao_rocha'); photoTex(TEX.road,'chao_estrada_pedra'); photoTex(TEX.darkrock,'chao_rocha_escura');
  TEX.plaster = canvasTex(256,(g,s)=>{ speckle(g,s,'#d8cdb4',['#cfc2a6','#e2d8c2','#bfb196'],500,2,6,.5);
    g.fillStyle='#3a2a1c'; const b=14; g.fillRect(0,0,s,b); g.fillRect(0,s-b,s,b); g.fillRect(0,0,b,s); g.fillRect(s-b,0,b,s);
    g.save(); g.translate(s/2,s/2); g.lineWidth=b*.8; g.strokeStyle='#3a2a1c'; g.beginPath(); g.moveTo(-s/2,-s/2); g.lineTo(s/2,s/2); g.moveTo(s/2,-s/2); g.lineTo(-s/2,s/2); g.stroke(); g.restore();
    g.fillRect(0,s/2-b/2,s,b); });
  TEX.stone = canvasTex(256,(g,s)=>{ g.fillStyle='#4a4844'; g.fillRect(0,0,s,s); const r=rng(21); const rows=8, h=s/rows;
    for(let y=0;y<rows;y++){ let x=(y%2)*-20; while(x<s){ const w=28+r()*30; const v=90+r()*45|0; g.fillStyle=`rgb(${v},${v-4|0},${v-10|0})`; g.fillRect(x+2,y*h+2,w-4,h-4); g.fillStyle='rgba(0,0,0,.15)'; g.fillRect(x+2,y*h+h-6,w-4,4); x+=w; } } });
  TEX.dstone = canvasTex(256,(g,s)=>{ g.fillStyle='#1f2224'; g.fillRect(0,0,s,s); const r=rng(31); const rows=6, h=s/rows;
    for(let y=0;y<rows;y++){ let x=(y%2)*-30; while(x<s){ const w=40+r()*36; const v=44+r()*26|0; g.fillStyle=`rgb(${v},${v+2},${v+6})`; g.fillRect(x+2,y*h+2,w-4,h-4); x+=w; } } });
  TEX.wood = canvasTex(256,(g,s)=>{ const r=rng(41); const n=6, w=s/n; for(let i=0;i<n;i++){ const v=80+r()*40|0; g.fillStyle=`rgb(${v+30},${v+5},${v-20})`; g.fillRect(i*w,0,w,s); g.strokeStyle='rgba(30,18,8,.35)'; for(let k=0;k<6;k++){ g.beginPath(); const x=i*w+r()*w; g.moveTo(x,0); g.bezierCurveTo(x+4,s*.3,x-4,s*.6,x+2,s); g.stroke(); } g.fillStyle='rgba(20,10,5,.6)'; g.fillRect(i*w,0,2,s); } });
  TEX.roof = canvasTex(256,(g,s)=>{ g.fillStyle='#5a2a1c'; g.fillRect(0,0,s,s); const r=rng(51); const rows=10,h=s/rows; for(let y=0;y<rows;y++){ for(let x=(y%2)*-13;x<s;x+=26){ const v=r()*30|0; g.fillStyle=`rgb(${120+v},${55+v/2|0},${38})`; g.beginPath(); g.ellipse(x+13,y*h+h*.6,12,h*.55,0,0,Math.PI); g.fill(); } } });
  TEX.thatch = canvasTex(256,(g,s)=>{ g.fillStyle='#8a7240'; g.fillRect(0,0,s,s); const r=rng(61); g.lineWidth=1.2; for(let i=0;i<1600;i++){ const x=r()*s,y=r()*s; const v=r()*60|0; g.strokeStyle=`rgba(${150+v},${120+v},${60+v/2|0},.7)`; g.beginPath(); g.moveTo(x,y); g.lineTo(x+(r()-.5)*4,y+10+r()*12); g.stroke(); } });
  TEX.cloth = canvasTex(128,(g,s)=>{ speckle(g,s,'#8a2a22',['#7a2018','#9a3428'],200,1,3,.5); g.strokeStyle='rgba(0,0,0,.15)'; for(let i=0;i<s;i+=4){ g.beginPath(); g.moveTo(i,0); g.lineTo(i,s); g.stroke(); } });
  TEX.canvasT = canvasTex(128,(g,s)=>{ speckle(g,s,'#b8a888',['#a89878','#c8b898','#988868'],300,1,3,.5); });
  TEX.waterN = canvasTex(256,(g,s)=>{ const img=g.createImageData(s,s); for(let y=0;y<s;y++) for(let x=0;x<s;x++){ const fx=x/s*8, fy=y/s*8; const h=(nx,ny)=>NOISE.fbm(nx,ny,3);
      const dx=h(fx+.05,fy)-h(fx-.05,fy), dy=h(fx,fy+.05)-h(fx,fy-.05); const i=(y*s+x)*4; img.data[i]=128+dx*900; img.data[i+1]=128+dy*900; img.data[i+2]=255; img.data[i+3]=255; } g.putImageData(img,0,0); },1,1);
  // folhas (copas), casca e lâminas de grama com transparência
  TEX.leaves = canvasTex(128,(g,s)=>{ g.fillStyle='#d6dec8'; g.fillRect(0,0,s,s); const r=rng(81);
    for(let i=0;i<700;i++){ const v=r(); g.fillStyle=v<.33?'rgba(70,88,52,.55)':v<.66?'rgba(170,190,140,.5)':'rgba(255,255,235,.45)'; g.save(); g.translate(r()*s,r()*s); g.rotate(r()*TAU); g.beginPath(); g.ellipse(0,0,1.5+r()*2.5,.8+r()*1.2,0,0,TAU); g.fill(); g.restore(); } },2);
  TEX.bark = canvasTex(128,(g,s)=>{ g.fillStyle='#d2c8be'; g.fillRect(0,0,s,s); const r=rng(83); for(let i=0;i<160;i++){ const x=r()*s; g.strokeStyle=`rgba(40,30,22,${.25+r()*.4})`; g.lineWidth=.6+r()*2; g.beginPath(); g.moveTo(x,0); let xx=x; for(let y=0;y<=s;y+=8){ xx+=(r()-.5)*3; g.lineTo(xx,y); } g.stroke(); } },1);
  TEX.blades = canvasTex(128,(g,s)=>{ g.clearRect(0,0,s,s); const r=rng(85);
    for(let i=0;i<46;i++){ const x=4+r()*(s-8), h=s*(.45+r()*.55), w=1.6+r()*2.6, lean=(r()-.5)*s*.25; const v=150+r()*105|0;
      const gr=g.createLinearGradient(0,s,0,s-h); gr.addColorStop(0,`rgb(${v*.45|0},${v*.55|0},${v*.35|0})`); gr.addColorStop(1,`rgb(${v},${v},${v*.8|0})`); g.fillStyle=gr;
      g.beginPath(); g.moveTo(x-w,s); g.quadraticCurveTo(x-w*.4+lean*.4,s-h*.6,x+lean,s-h); g.quadraticCurveTo(x+w*.4+lean*.4,s-h*.6,x+w,s); g.closePath(); g.fill(); } },1);
  TEX.blades.wrapS=TEX.blades.wrapT=THREE.ClampToEdgeWrapping;
  TEX.cloud = canvasTex(256,(g,s)=>{ const r=rng(71);
    // base sombreada embaixo, topo iluminado: aparência de nuvem cúmulo
    for(let i=0;i<70;i++){ const x=s*.14+r()*s*.72, y=s*.3+r()*s*.36, rad=s*.05+r()*s*.13*(1-Math.abs(x/s-.5)); const sh=y/s>.5? (190+(.5-y/s)*120|0):255;
      const gr=g.createRadialGradient(x,y-rad*.25,0,x,y,rad); gr.addColorStop(0,`rgba(255,255,255,.5)`); gr.addColorStop(.6,`rgba(${sh},${sh},${Math.min(255,sh+8)},.32)`); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,s,s); } });
  TEX.cloud.wrapS=TEX.cloud.wrapT=THREE.ClampToEdgeWrapping;
  TEX.glow = canvasTex(64,(g,s)=>{ const gr=g.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.25,'rgba(255,255,255,.55)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); });
  TEX.glow.wrapS=TEX.glow.wrapT=THREE.ClampToEdgeWrapping;
  TEX.smoke = canvasTex(64,(g,s)=>{ const gr=g.createRadialGradient(32,32,0,32,32,30); gr.addColorStop(0,'rgba(200,200,200,.5)'); gr.addColorStop(1,'rgba(200,200,200,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); });
  TEX.smoke.wrapS=TEX.smoke.wrapT=THREE.ClampToEdgeWrapping;
}

/* ---------- materiais ---------- */
const MAT = {};
function buildMaterials(){
  const S = (o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.9, metalness:0}, o));
  MAT.plaster=S({map:TEX.plaster}); MAT.stone=S({map:TEX.stone}); MAT.dstone=S({map:TEX.dstone, roughness:.85});
  MAT.wood=S({map:TEX.wood}); MAT.dwood=S({map:TEX.wood, color:0x6b5a4a}); MAT.roof=S({map:TEX.roof}); MAT.thatch=S({map:TEX.thatch});
  MAT.cloth=S({map:TEX.cloth, side:THREE.DoubleSide}); MAT.canvas=S({map:TEX.canvasT, side:THREE.DoubleSide});
  MAT.metal=S({color:0x7a7f86, metalness:.8, roughness:.35}); MAT.gold=S({color:0xc6a45e, metalness:.9, roughness:.3});
  MAT.dark=S({color:0x0c0c0e, roughness:1}); MAT.rock=S({map:TEX.rock, flatShading:true}); MAT.bone=S({color:0xd8d2c0});
  MAT.window=new THREE.MeshStandardMaterial({color:0x1a140c, emissive:0xffa040, emissiveIntensity:0, roughness:.4});
  MAT.fire=new THREE.MeshBasicMaterial({color:0xffa340}); MAT.fireCore=new THREE.MeshBasicMaterial({color:0xfff0b0});
  MAT.magic=new THREE.MeshBasicMaterial({color:0xb26bff}); MAT.hay=S({map:TEX.thatch, color:0xd8c080});
  MAT.leaf=S({color:0x2f5a2a}); MAT.red=S({color:0x8a2a22}); MAT.blackcloth=S({color:0x1a0f12, side:THREE.DoubleSide});
}
function windify(mat, base, amount){
  mat.onBeforeCompile = sh => {
    sh.uniforms.uTime=SHARED_U.uTime; sh.uniforms.uWind=SHARED_U.uWind;
    sh.vertexShader = 'uniform float uTime; uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ip = vec3(0.0);
      #ifdef USE_INSTANCING
        ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
      #endif
      float hh = max(0.0, position.y - ${base.toFixed(2)});
      float w = uWind * ${amount.toFixed(2)};
      transformed.x += (sin(uTime*1.9 + ip.x*0.31 + ip.z*0.17) + sin(uTime*3.7+ip.z)*0.3) * hh * w;
      transformed.z += cos(uTime*1.5 + ip.z*0.27) * hh * w * 0.7;`);
  };
  mat.customProgramCacheKey = () => 'wind'+base+amount;
  return mat;
}

/* ---------- geometria ---------- */
function boxUV(geo, w,h,d, s=2){
  const uv=geo.attributes.uv; const dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
  for(let f=0;f<6;f++) for(let k=0;k<4;k++){ const i=f*4+k; uv.setXY(i, uv.getX(i)*dims[f][0]/s, uv.getY(i)*dims[f][1]/s); }
  uv.needsUpdate=true; return geo;
}
function Box(w,h,d,mat,s=2){ return new THREE.Mesh(boxUV(new THREE.BoxGeometry(w,h,d),w,h,d,s), mat); }
function Cyl(rt,rb,h,seg,mat){ return new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg), mat); }
function toNonIndexed(g){ return g.index ? g.toNonIndexed() : g; }
function mergeGeos(list, withColor){
  // list: [{geo, matrix, color?}] → BufferGeometry não indexada
  let total=0; const prepared=[];
  for(const it of list){ const g=toNonIndexed(it.geo).clone(); if(it.matrix) g.applyMatrix4(it.matrix); prepared.push({g, color:it.color}); total+=g.attributes.position.count; }
  const pos=new Float32Array(total*3), nor=new Float32Array(total*3), uv=new Float32Array(total*2); const col=withColor?new Float32Array(total*3):null;
  let o=0;
  for(const {g,color} of prepared){
    const n=g.attributes.position.count; pos.set(g.attributes.position.array, o*3);
    if(g.attributes.normal) nor.set(g.attributes.normal.array, o*3);
    if(g.attributes.uv) uv.set(g.attributes.uv.array, o*2);
    if(col){ const c=new THREE.Color(color!=null?color:0xffffff); if(g.attributes.color){ col.set(g.attributes.color.array,o*3); } else for(let i=0;i<n;i++){ col[(o+i)*3]=c.r; col[(o+i)*3+1]=c.g; col[(o+i)*3+2]=c.b; } }
    o+=n; g.dispose();
  }
  const out=new THREE.BufferGeometry();
  out.setAttribute('position',new THREE.BufferAttribute(pos,3)); out.setAttribute('normal',new THREE.BufferAttribute(nor,3)); out.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  if(col) out.setAttribute('color',new THREE.BufferAttribute(col,3));
  out.computeBoundingSphere(); out.computeBoundingBox();
  return out;
}
/* mescla tudo de STATIC por material e por bloco de 120m → poucas chamadas de desenho */
function batchStatic(){
  STATIC.updateMatrixWorld(true);
  const buckets=new Map();
  const toRemove=[];
  STATIC.traverse(o=>{
    if(!o.isMesh || o.userData.keep) return;
    if(o.material===OCULTO){ toRemove.push(o); return; }
    const p=new THREE.Vector3(); o.getWorldPosition(p);
    const key=o.material.uuid+'|'+Math.floor(p.x/120)+','+Math.floor(p.z/120)+'|'+(o.castShadow?1:0);
    if(!buckets.has(key)) buckets.set(key,{mat:o.material, list:[], cast:o.castShadow});
    buckets.get(key).list.push({geo:o.geometry, matrix:o.matrixWorld.clone()});
    toRemove.push(o);
  });
  for(const o of toRemove){ o.parent.remove(o); }
  let calls=0;
  for(const b of buckets.values()){
    const geo=mergeGeos(b.list,false); const m=new THREE.Mesh(geo,b.mat); m.castShadow=b.cast; m.receiveShadow=true; m.matrixAutoUpdate=false; scene.add(m); calls++;
  }
  scene.remove(STATIC);
  return calls;
}
function glowSprite(color, size, opacity=.85){
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow, color, blending:THREE.AdditiveBlending, depthWrite:false, transparent:true, opacity}));
  s.scale.set(size,size,1); return s;
}

/* ---------- colisão: círculos, caixas e plataformas, em grade espacial ---------- */
const COL = {
  size:16, cells:new Map(), plats:new Map(),
  key(cx,cz){ return cx*73856093 ^ cz*19349663; },
  _add(map, o, minx,maxx,minz,maxz){
    for(let cx=Math.floor(minx/this.size); cx<=Math.floor(maxx/this.size); cx++)
      for(let cz=Math.floor(minz/this.size); cz<=Math.floor(maxz/this.size); cz++){ const k=this.key(cx,cz); if(!map.has(k)) map.set(k,[]); map.get(k).push(o); }
  },
  circle(x,z,r,top=99,tag){ const o={t:'c',x,z,r,top,tag,on:true}; this._add(this.cells,o,x-r,x+r,z-r,z+r); return o; },
  box(minx,maxx,minz,maxz,top=99,bot=-99,tag){ const o={t:'b',minx,maxx,minz,maxz,top,bot,tag,on:true}; this._add(this.cells,o,minx,maxx,minz,maxz); return o; },
  plat(minx,maxx,minz,maxz,top,fn){ const o={minx,maxx,minz,maxz,top,fn,on:true}; this._add(this.plats,o,minx,maxx,minz,maxz); return o; },
  near(x,z){ const k=this.key(Math.floor(x/this.size),Math.floor(z/this.size)); return this.cells.get(k)||[]; },
  // empurra (x,z) para fora dos obstáculos. y = pés do corpo. retorna true se colidiu
  resolve(p, r, y){
    let hit=false;
    const cx=Math.floor(p.x/this.size), cz=Math.floor(p.z/this.size);
    for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){
      const arr=this.cells.get(this.key(cx+i,cz+j)); if(!arr) continue;
      for(const o of arr){
        if(!o.on) continue;
        if(y>=o.top-0.05) continue; // acima do obstáculo
        if(o.t==='c'){
          const dx=p.x-o.x, dz=p.z-o.z, d2=dx*dx+dz*dz, rr=o.r+r;
          if(d2<rr*rr && d2>1e-6){ const d=Math.sqrt(d2); p.x=o.x+dx/d*rr; p.z=o.z+dz/d*rr; hit=true; }
        } else {
          if(y+1.6<o.bot) continue;
          const qx=clamp(p.x,o.minx,o.maxx), qz=clamp(p.z,o.minz,o.maxz);
          const dx=p.x-qx, dz=p.z-qz, d2=dx*dx+dz*dz;
          if(d2<r*r){
            if(d2>1e-8){ const d=Math.sqrt(d2); p.x=qx+dx/d*r; p.z=qz+dz/d*r; }
            else { // dentro da caixa: sai pelo lado mais próximo
              const l=p.x-o.minx, rr2=o.maxx-p.x, t=p.z-o.minz, b=o.maxz-p.z; const m=Math.min(l,rr2,t,b);
              if(m===l) p.x=o.minx-r; else if(m===rr2) p.x=o.maxx+r; else if(m===t) p.z=o.minz-r; else p.z=o.maxz+r;
            }
            hit=true;
          }
        }
      }
    }
    return hit;
  },
  platTop(x,z,yHint){
    const arr=this.plats.get(this.key(Math.floor(x/this.size),Math.floor(z/this.size))); if(!arr) return -1e9;
    let best=-1e9;
    for(const o of arr){ if(!o.on||x<o.minx||x>o.maxx||z<o.minz||z>o.maxz) continue; const t=o.fn?o.fn(x,z):o.top; if(t<=yHint+0.75 && t>best) best=t; }
    return best;
  },
  // linha de visão simples (amostragem) contra caixas altas
  blocked(ax,az,bx,bz,y){
    const d=Math.hypot(bx-ax,bz-az); const n=Math.ceil(d/1.5);
    for(let i=1;i<n;i++){ const t=i/n, x=ax+(bx-ax)*t, z=az+(bz-az)*t;
      for(const o of this.near(x,z)){ if(!o.on||o.t!=='b'||o.top<y+1) continue; if(x>o.minx&&x<o.maxx&&z>o.minz&&z<o.maxz) return true; } }
    return false;
  }
};

/* ---- 04_world.js ---- */
/* ============================================================
   MUNDO: terreno, água, céu, clima, vegetação, construções, interações, masmorra
   ============================================================ */
const WORLD = { size:600, half:300, N:201, step:3, hm:null, splat:null };
const DX = 2000; // deslocamento da masmorra
const INTER = [];   // objetos interativos
const FIRES = [];   // chamas animadas
const LIGHTS = [];  // fontes de luz para o pool
const DOORS = [];   // portas que abrem
const ANIM = [];    // objetos com animação própria
const NOVEG = [];   // áreas sem vegetação
const TREES = [];   // árvores (corte de lenha)
const NODES = [];   // minério / ervas
const PTS = {};     // pontos de referência para NPCs e eventos

function segDist(px,pz,ax,az,bx,bz){ const vx=bx-ax, vz=bz-az; const t=clamp(((px-ax)*vx+(pz-az)*vz)/(vx*vx+vz*vz||1),0,1); return Math.hypot(px-(ax+vx*t), pz-(az+vz*t)); }
function roadDist(x,z){ let d=1e9; for(const r of ROADS) for(let i=0;i<r.length-1;i++){ const v=segDist(x,z,r[i][0],r[i][1],r[i+1][0],r[i+1][1]); if(v<d) d=v; } return d; }
const riverZf = x => riverZ(x) + smooth(-55,-130,x)*52;

function terrainRaw(x,z, noFlat){
  const detail = NOISE.fbm(x*0.03, z*0.03, 2)*2.2;
  let h = NOISE.fbm(x*0.0055+11, z*0.0055-7, 4)*22 + detail;
  const dm = Math.hypot(x-190, z+180); h += Math.pow(Math.max(0,1-dm/170),1.6)*78*(0.75+0.5*NOISE.fbm(x*.02,z*.02,3));
  const df = Math.hypot(x+215,z+40); h += Math.pow(Math.max(0,1-df/140),2)*16;
  const e = Math.max(Math.abs(x),Math.abs(z)); h += smooth(238,296,e)*60;
  if(!noFlat){
    for(const l of LOCS){ if(!l.flat) continue; const d=Math.hypot(x-l.x,z-l.z); const w=1-smooth(l.flat*.75,l.flat*1.4,d); if(w>0) h=lerp(h,l._h,w); }
    const rd=roadDist(x,z); const rw=1-smooth(3,10,rd); if(rw>0) h-=detail*rw*.9;
  }
  // rio
  if(x>-140){ const d=Math.abs(z-riverZf(x));
    const pb=(1-smooth(9,22,Math.abs(x-1.5)))*smooth(8,13,d)*(1-smooth(96,110,d)); if(pb>0) h=lerp(h,Math.max(h,1.1),pb); // cabeceiras da ponte e aterro da estrada até a terra firme
    h=lerp(h,Math.min(h,1.4),1-smooth(8,24,d)); h=lerp(h,-2.6,1-smooth(3.5,8.5,d)); }
  // lago e ilha
  const dl=Math.hypot(x+150,z-118); h=lerp(h,Math.min(h,1.2),1-smooth(40,58,dl)); h=lerp(h,-3.2,1-smooth(28,42,dl));
  const di=Math.hypot(x+158,z-124); h=lerp(h,1.4,1-smooth(4,8,di));
  return h;
}
function buildHeightmap(){
  for(const l of LOCS){ if(l.flat) l._h = Math.max(1.2, terrainRaw(l.x,l.z,true)); }
  LOC.fortaleza._h = Math.max(LOC.fortaleza._h, 6);
  const N=WORLD.N, hm=new Float32Array(N*N);
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const x=-WORLD.half+i*WORLD.step, z=-WORLD.half+j*WORLD.step; hm[j*N+i]=terrainRaw(x,z); }
  WORLD.hm=hm;
}
function terrainH(x,z){
  const N=WORLD.N, s=WORLD.step; const fx=(x+WORLD.half)/s, fz=(z+WORLD.half)/s;
  const i=clamp(Math.floor(fx),0,N-2), j=clamp(Math.floor(fz),0,N-2); const tx=clamp(fx-i,0,1), tz=clamp(fz-j,0,1);
  const hm=WORLD.hm; const a=hm[j*N+i], b=hm[j*N+i+1], c=hm[(j+1)*N+i], d=hm[(j+1)*N+i+1];
  return tx+tz<=1 ? a+(b-a)*tx+(c-a)*tz : d+(c-d)*(1-tx)+(b-d)*(1-tz);
}
function groundAt(x,z,yHint=999){
  if(x>DX-100) return Math.max(0, COL.platTop(x,z,yHint));
  return Math.max(terrainH(x,z), COL.platTop(x,z,yHint));
}
function slopeAt(x,z){ const e=1.5; return Math.hypot(terrainH(x+e,z)-terrainH(x-e,z), terrainH(x,z+e)-terrainH(x,z-e))/(2*e); }
function inWater(x,z){ return x<DX-100 && terrainH(x,z) < WATER_Y-0.15; }
function grassAt(x,z){ // 0..1 quanto de grama há no ponto
  const N=WORLD.N, i=clamp(Math.round((x+WORLD.half)/WORLD.step),0,N-1), j=clamp(Math.round((z+WORLD.half)/WORLD.step),0,N-1);
  return WORLD.splat ? WORLD.splat[(j*N+i)*4]/255 : 0;
}

/* ---------- terreno ---------- */
function buildTerrain(){
  const N=WORLD.N; const geo=new THREE.PlaneGeometry(WORLD.size, WORLD.size, N-1, N-1); geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position; const spl=new Float32Array(pos.count*4), spl2=new Float32Array(pos.count*2); WORLD.splat=new Uint8Array(pos.count*4);
  for(let k=0;k<pos.count;k++){
    const x=pos.getX(k), z=pos.getZ(k); const i=Math.round((x+WORLD.half)/WORLD.step), j=Math.round((z+WORLD.half)/WORLD.step);
    const h=WORLD.hm[j*N+i]; pos.setY(k,h);
  }
  geo.computeVertexNormals();
  const nor=geo.attributes.normal;
  for(let k=0;k<pos.count;k++){
    const x=pos.getX(k), z=pos.getZ(k), h=pos.getY(k), ny=nor.getY(k);
    let g=1, d=0, r=0, s=0, rp=0, dk=0;
    const rd=roadDist(x,z); const road=1-smooth(2.2,4.6,rd);
    rp=road*1.6; d+=road*.35;
    r+=smooth(.86,.7,ny)*2.2 + smooth(26,40,h)*1.2;
    s+=(1-smooth(-.2,1.1,h))*2;
    for(const l of LOCS){ if(l.kind==='danger'||l.id==='encruz'){ const dd=Math.hypot(x-l.x,z-l.z); const k=(1-smooth(l.r*.5,l.r*1.1,dd));
      if(l.id==='fortaleza'){ dk+=k*1.5; d+=k*.5; } else d+=k*.8; } }
    d+=Math.max(0,NOISE.n2(x*.05,z*.05))*.3;
    const sum=g+d+r+s+rp+dk; g/=sum; d/=sum; r/=sum; s/=sum; rp/=sum; dk/=sum;
    spl[k*4]=g; spl[k*4+1]=d; spl[k*4+2]=r; spl[k*4+3]=s; spl2[k*2]=rp; spl2[k*2+1]=dk;
    WORLD.splat[k*4]=g*255; WORLD.splat[k*4+1]=(d+rp)*255; WORLD.splat[k*4+2]=(r+dk)*255; WORLD.splat[k*4+3]=s*255;
  }
  geo.setAttribute('splat', new THREE.BufferAttribute(spl,4)); geo.setAttribute('splat2', new THREE.BufferAttribute(spl2,2));
  const mat=new THREE.MeshStandardMaterial({color:0xffffff, roughness:.95, metalness:0});
  mat.onBeforeCompile = sh => {
    sh.uniforms.uGG=GANHO_G; sh.uniforms.tG={value:TEX.grass}; sh.uniforms.tGN={value:TEX.grassN}; sh.uniforms.tDN={value:TEX.dirtN}; sh.uniforms.tD={value:TEX.dirt}; sh.uniforms.tR={value:TEX.rock}; sh.uniforms.tS={value:TEX.sand}; sh.uniforms.tP={value:TEX.road}; sh.uniforms.tK={value:TEX.darkrock};
    sh.vertexShader = 'attribute vec4 splat; attribute vec2 splat2; varying vec4 vSplat; varying vec2 vSplat2; varying vec3 vWP;\n' + sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n vSplat = splat; vSplat2 = splat2; vWP = (modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader = 'float vh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(vh(i),vh(i+vec2(1,0)),f.x), mix(vh(i+vec2(0,1)),vh(i+vec2(1,1)),f.x), f.y); }\nuniform vec3 uGG; uniform sampler2D tG; uniform sampler2D tGN; uniform sampler2D tDN; uniform sampler2D tD; uniform sampler2D tR; uniform sampler2D tS; uniform sampler2D tP; uniform sampler2D tK; varying vec4 vSplat; varying vec2 vSplat2; varying vec3 vWP;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
      vec2 tuv = vWP.xz * 0.14;
      vec2 gu = vWP.xz*1.0; vec2 gu2 = mat2(0.6,0.8,-0.8,0.6)*vWP.xz*0.73 + 0.61;
      float gm = smoothstep(.28,.72, vn(vWP.xz*.45)*.65 + vn(vWP.xz*1.7)*.35);
      vec3 cg = mix(texture2D(tG, gu).rgb, texture2D(tG, gu2).rgb, gm); cg *= uGG; vec2 du = vWP.xz*0.42; vec2 du2 = mat2(0.8,-0.6,0.6,0.8)*vWP.xz*0.27 + 0.37;
      float dm = smoothstep(-.4,.4, sin(vWP.x*.11 + sin(vWP.z*.07)*2.3) * cos(vWP.z*.09 + sin(vWP.x*.05)*1.7));
      vec3 cd = mix(texture2D(tD, du).rgb, texture2D(tD, du2).rgb, dm); vec2 ru = vec2(vWP.x + vWP.y*.35, vWP.z)*0.36; vec3 cr = mix(texture2D(tR, ru).rgb, texture2D(tR, mat2(0.8,0.6,-0.6,0.8)*ru*0.71+0.23).rgb, gm);
      vec3 cs = texture2D(tS, vWP.xz*0.45).rgb; vec3 cp = texture2D(tP, vWP.xz*0.38).rgb; vec3 ck = mix(texture2D(tK, vWP.xz*0.3).rgb, texture2D(tK, mat2(0.6,-0.8,0.8,0.6)*vWP.xz*0.21+0.5).rgb, dm);
      vec3 tcol = cg*vSplat.x + cd*vSplat.y + cr*vSplat.z + cs*vSplat.w + cp*vSplat2.x + ck*vSplat2.y;
      float macro = 0.42 + 0.22*sin(vWP.x*.021 + sin(vWP.z*.013)*2.0)*sin(vWP.z*.018 + sin(vWP.x*.011)*2.4);
      tcol *= 0.78 + 0.45*macro;
      diffuseColor.rgb *= tcol;`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 nW = inverseTransformDirection(normal, viewMatrix);
        vec3 ng = mix(texture2D(tGN, gu).xyz, texture2D(tGN, gu2).xyz, gm)*2.0-1.0;
        vec3 nd = mix(texture2D(tDN, du).xyz, texture2D(tDN, du2).xyz, dm)*2.0-1.0;
        vec2 pert = ng.xy*vSplat.x + nd.xy*vSplat.y;
        nW = normalize(nW + vec3(pert.x, 0.0, -pert.y)*1.1);
        normal = normalize((viewMatrix*vec4(nW,0.0)).xyz); }`);
  };
  const m=new THREE.Mesh(geo,mat); m.receiveShadow=true; m.matrixAutoUpdate=false; m.updateMatrix(); scene.add(m);
  WORLD.terrain=m;
}

/* ---------- água ---------- */
let WATER, cubeCam=null, cubeRT=null;
function buildWater(){
  const seg=Q.pr>=2?260:170;
  const geo=new THREE.PlaneGeometry(WORLD.size, WORLD.size, seg, seg); geo.rotateX(-Math.PI/2);
  TEX.waterN.repeat.set(60,60);
  // profundidade da água em cada ponto do mundo (para margem clara, espuma e transparência)
  const DN=256; const dc=document.createElement('canvas'); dc.width=dc.height=DN; const dg=dc.getContext('2d'); const img=dg.createImageData(DN,DN);
  for(let j=0;j<DN;j++) for(let i=0;i<DN;i++){ const x=-WORLD.size/2+(i+.5)/DN*WORLD.size, z=-WORLD.size/2+(j+.5)/DN*WORLD.size; const d=clamp((WATER_Y-terrainH(x,z))/5,0,1); const k=(j*DN+i)*4; img.data[k]=d*255; img.data[k+1]=d*255; img.data[k+2]=d*255; img.data[k+3]=255; }
  dg.putImageData(img,0,0); const depthTex=new THREE.CanvasTexture(dc); depthTex.wrapS=depthTex.wrapT=THREE.ClampToEdgeWrapping;
  const mat=new THREE.MeshStandardMaterial({color:0x1d4a55, roughness:.06, metalness:.3, transparent:true, opacity:.9, normalMap:TEX.waterN, normalScale:new THREE.Vector2(.45,.45)});
  mat.onBeforeCompile=sh=>{
    sh.uniforms.uTime=SHARED_U.uTime; sh.uniforms.uDepth={value:depthTex}; sh.uniforms.uSize={value:WORLD.size};
    sh.vertexShader='uniform float uTime;\nvarying vec3 vWW;\nfloat wv(vec2 p,float t){ return sin(dot(p,vec2(.21,.13))+t*1.3)*.09 + sin(dot(p,vec2(-.11,.27))+t*1.7)*.06 + sin(dot(p,vec2(.47,-.31))+t*2.6)*.025 + sin(dot(p,vec2(-.63,-.52))+t*3.4)*.012; }\n'+sh.vertexShader
      .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
        { vec2 wp=(modelMatrix*vec4(position,1.)).xz; float e=.35; float hx=wv(wp+vec2(e,0.),uTime)-wv(wp-vec2(e,0.),uTime); float hz=wv(wp+vec2(0.,e),uTime)-wv(wp-vec2(0.,e),uTime); objectNormal=normalize(vec3(-hx/(2.*e),1.,-hz/(2.*e))); }`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        { vec2 wp=(modelMatrix*vec4(position,1.)).xz; transformed.y+=wv(wp,uTime); vWW=(modelMatrix*vec4(transformed,1.)).xyz; }`);
    sh.fragmentShader='uniform float uTime; uniform sampler2D uDepth; uniform float uSize;\nvarying vec3 vWW;\n'+sh.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        { float dp=texture2D(uDepth, vec2(vWW.x/uSize+.5, .5-vWW.z/uSize)).r;
          vec3 shallow=vec3(.22,.42,.38), deep=diffuseColor.rgb*.75;
          diffuseColor.rgb=mix(shallow*(.55+.45*diffuseColor.r*3.), deep, smoothstep(0.,.55,dp));
          float n=sin(vWW.x*1.7+uTime*1.1)*sin(vWW.z*1.9-uTime*.9);
          float foam=smoothstep(.09,.0,dp+n*.025)*(.65+.35*sin(uTime*2.+vWW.x*.8));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.88),foam*.8);
          diffuseColor.a=mix(.42,.93,smoothstep(0.,.35,dp))+foam*.4; }`);
  };
  if(Q.refl){
    cubeRT=new THREE.WebGLCubeRenderTarget(Q.refl, {generateMipmaps:true, minFilter:THREE.LinearMipmapLinearFilter});
    cubeCam=new THREE.CubeCamera(1, 300, cubeRT); scene.add(cubeCam); mat.envMap=cubeRT.texture; mat.envMapIntensity=.9;
  }
  WATER=new THREE.Mesh(geo,mat); WATER.position.y=WATER_Y; WATER.receiveShadow=true; scene.add(WATER);
}

/* ---------- céu, sol, lua, estrelas, nuvens, chuva ---------- */
const SKY = {};
function buildSky(){
  const geo=new THREE.SphereGeometry(380, 32, 16);
  const mat=new THREE.ShaderMaterial({side:THREE.BackSide, depthWrite:false, fog:false, uniforms:{
      top:{value:new THREE.Color(0x3f6fa8)}, hor:{value:new THREE.Color(0xbfd3d8)}, sunDir:{value:new THREE.Vector3(0,1,0)}, sunCol:{value:new THREE.Color(0xfff1c0)}, moonDir:{value:new THREE.Vector3(0,-1,0)}, night:{value:0}, storm:{value:0}},
    vertexShader:'varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position.z=gl_Position.w; }',
    fragmentShader:`uniform vec3 top; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol; uniform vec3 moonDir; uniform float night; uniform float storm; varying vec3 vD;
      float hash(vec3 p){ p=fract(p*0.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      void main(){ float y=clamp(vD.y,-.2,1.); vec3 c=mix(hor, top, pow(max(y,0.),.55));
        float sd=max(dot(vD,sunDir),0.); c += sunCol*(pow(sd,600.)*6. + pow(sd,14.)*.35)*(1.-storm*.85);
        float md=max(dot(vD,moonDir),0.); c += vec3(.75,.82,.9)*(pow(md,900.)*3. + pow(md,30.)*.08)*night;
        vec3 q=floor(vD*260.); float st=step(.9975, hash(q))*night*(1.-storm)*smoothstep(0.,.25,vD.y); c+=vec3(st);
        if(vD.y<0.) c=mix(c, hor*.6, min(1.,-vD.y*4.));
        gl_FragColor=vec4(c,1.); }`});
  SKY.mesh=new THREE.Mesh(geo,mat); SKY.mesh.frustumCulled=false; SKY.mesh.renderOrder=-1; scene.add(SKY.mesh);
  SKY.sun=new THREE.DirectionalLight(0xfff1d6, 1.6); SKY.sun.castShadow=Q.shadows;
  SKY.sun.shadow.mapSize.set(Q.shadow,Q.shadow); Object.assign(SKY.sun.shadow.camera,{near:1,far:260,left:-70,right:70,top:70,bottom:-70}); SKY.sun.shadow.bias=-0.0008; SKY.sun.shadow.normalBias=.02;
  scene.add(SKY.sun); scene.add(SKY.sun.target);
  SKY.hemi=new THREE.HemisphereLight(0xbfd8ff, 0x3a3020, .55); scene.add(SKY.hemi);
  SKY.amb=new THREE.AmbientLight(0x404858, .15); scene.add(SKY.amb);
  { const mt=canvasTex(256,(g,s)=>{ g.fillStyle='#e9ecea'; g.fillRect(0,0,s,s); const r=rng(42);
      for(let i=0;i<9;i++){ g.fillStyle=`rgba(120,128,135,${.18+r()*.2})`; g.beginPath(); g.ellipse(r()*s,r()*s*.8+s*.1,20+r()*50,14+r()*36,r()*3,0,TAU); g.fill(); }
      for(let i=0;i<90;i++){ const x=r()*s,y=r()*s,rad=1.5+r()*7; g.strokeStyle=`rgba(90,95,100,${.25+r()*.3})`; g.lineWidth=1; g.beginPath(); g.arc(x,y,rad,0,TAU); g.stroke(); g.fillStyle='rgba(255,255,255,.12)'; g.beginPath(); g.arc(x-rad*.3,y-rad*.3,rad*.6,0,TAU); g.fill(); } });
    SKY.moon=new THREE.Mesh(new THREE.SphereGeometry(15,28,18), new THREE.MeshBasicMaterial({color:0xdfe8ea, map:mt, fog:false})); scene.add(SKY.moon);
    const halo=glowSprite(0xbfd2e6,120,.55); halo.material.fog=false; halo.material.depthWrite=false; SKY.moon.add(halo); SKY.moonHalo=halo; }
  // nuvens
  SKY.clouds=[];
  // nuvens em aglomerados de 3 a 4 tufos (parecem cúmulos de verdade)
  for(let c=0;c<14;c++){ const ox=(R()-.5)*600, oz=(R()-.5)*600, y=95+R()*45, base=150+R()*140; const n=3+(R()<.5?1:0);
    for(let k=0;k<n;k++){
      const s=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.cloud, transparent:true, depthWrite:false, fog:false, opacity:.85, color:0xffffff}));
      const sc=base*(.6+R()*.5); s.scale.set(sc, sc*(.42+R()*.12), 1); s.userData={ox:ox+(k-n/2)*base*.38+(R()-.5)*30, oz:oz+(R()-.5)*base*.35, y:y+(k%2)*8+R()*6};
      scene.add(s); SKY.clouds.push(s); } }
  // chuva (linhas que caem ao redor da câmera)
  const n=Q.rain; const g=new THREE.BufferGeometry(); const arr=new Float32Array(n*6); SKY.rainData=new Float32Array(n*4);
  for(let i=0;i<n;i++){ SKY.rainData[i*4]=(R()-.5)*60; SKY.rainData[i*4+1]=R()*30; SKY.rainData[i*4+2]=(R()-.5)*60; SKY.rainData[i*4+3]=.8+R()*.4; }
  g.setAttribute('position', new THREE.BufferAttribute(arr,3));
  SKY.rain=new THREE.LineSegments(g, new THREE.LineBasicMaterial({color:0xaabbd0, transparent:true, opacity:.45}));
  SKY.rain.frustumCulled=false; SKY.rain.visible=false; scene.add(SKY.rain);
  // poeira / vaga-lumes
  const pn=IS_TOUCH?80:160; const pg=new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pn*3),3));
  SKY.motes=new THREE.Points(pg, new THREE.PointsMaterial({color:0xe8e0b0, size:.09, transparent:true, opacity:.6, depthWrite:false, blending:THREE.AdditiveBlending}));
  SKY.motes.frustumCulled=false; SKY.moteData=[]; for(let i=0;i<pn;i++) SKY.moteData.push({x:(R()-.5)*50,y:R()*6,z:(R()-.5)*50,p:R()*6,s:.2+R()*.6});
  scene.add(SKY.motes);
}

/* ---------- vegetação ---------- */
function treeGeometries(){
  const out={};
  const r=rng(3);
  // escurece a base de cada copa (oclusão ambiente falsa) e varia o tom por vértice
  const ao=(geo,y0,y1,min=.45)=>{ const p=geo.attributes.position, c=geo.attributes.color; if(!c) return geo; for(let i=0;i<p.count;i++){ const t=clamp((p.getY(i)-y0)/(y1-y0),0,1); const k=(min+(1-min)*t)*(.97+NOISE.n2(p.getX(i)*1.7,p.getZ(i)*1.7+p.getY(i))*.3); c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k); } c.needsUpdate=true; return geo; };
  const lumpy=(geo,amt,f=1.4)=>{ const p=geo.attributes.position; const v=new THREE.Vector3(); for(let i=0;i<p.count;i++){ v.set(p.getX(i),p.getY(i),p.getZ(i)); const n=NOISE.n2(v.x*f+v.y*.7,v.z*f-v.y*.5); v.multiplyScalar(1+n*amt); p.setXYZ(i,v.x,v.y,v.z); } geo.computeVertexNormals(); return geo; };
  function pine(){ const parts=[]; const t=new THREE.CylinderGeometry(.16,.34,3.6,9,4); t.translate(0,1.8,0); parts.push({geo:t,color:0x3a2a1c});
    for(let k=0;k<6;k++){ const c=new THREE.ConeGeometry(2.5-k*.36,2.2,14,2); const p=c.attributes.position;
      for(let i=0;i<p.count;i++){ const y=p.getY(i); if(y<-1){ const a=Math.atan2(p.getZ(i),p.getX(i)); const f=1+.22*Math.sin(a*7+k*1.7)+(r()-.5)*.18; p.setX(i,p.getX(i)*f); p.setZ(i,p.getZ(i)*f); p.setY(i,y-(r()*.25)); } }
      c.computeVertexNormals(); c.translate(0,2.6+k*1.05,0); parts.push({geo:c,color:new THREE.Color().setHSL(.34,.34,.13+k*.02).getHex()}); }
    return ao(mergeGeos(parts,true),0,9); }
  function oak(){ const parts=[]; const t=new THREE.CylinderGeometry(.24,.46,3.6,10,4); const tp=t.attributes.position; for(let i=0;i<tp.count;i++){ const y=tp.getY(i); tp.setX(i,tp.getX(i)+Math.sin(y*1.3)*.08); } t.computeVertexNormals(); t.translate(0,1.8,0); parts.push({geo:t,color:0x3f2e20});
    for(let i=0;i<4;i++){ const len=1.4+r()*.8; const b=new THREE.CylinderGeometry(.06,.15,len,6); b.translate(0,len/2,0); const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(.9,i/4*TAU+r(),0,'YXZ')); m.setPosition(0,2.9+r()*.6,0); parts.push({geo:b.applyMatrix4(m),color:0x3a2a1c}); }
    const blobs=[[0,4.8,0,2.1],[1.5,4.3,.5,1.5],[-1.4,4.4,-.4,1.6],[.3,5.9,.3,1.5],[-.4,4.6,1.4,1.4],[.6,4.4,-1.4,1.4],[1.2,5.4,-.6,1.2],[-1.1,5.5,.6,1.2],[0,3.8,0,1.6]];
    for(const [x,y,z,s] of blobs){ const b=lumpy(new THREE.IcosahedronGeometry(s,2),.45); b.translate(x,y,z); parts.push({geo:b,color:new THREE.Color().setHSL(.23+r()*.05,.42,.19+r()*.06).getHex()}); }
    return ao(mergeGeos(parts,true),2.4,7.2,.35); }
  function dead(){ const parts=[]; const t=new THREE.CylinderGeometry(.1,.4,4.4,8,5); const tp=t.attributes.position; for(let i=0;i<tp.count;i++){ const y=tp.getY(i); tp.setX(i,tp.getX(i)+Math.sin(y*.9)*.18); tp.setZ(i,tp.getZ(i)+Math.cos(y*1.3)*.1); } t.computeVertexNormals(); t.translate(0,2.2,0); parts.push({geo:t,color:0x2a231d});
    for(let i=0;i<9;i++){ const len=1.2+r()*2; const b=new THREE.CylinderGeometry(.025,.11,len,5,3); const bp=b.attributes.position; for(let k=0;k<bp.count;k++){ const y=bp.getY(k); bp.setX(k,bp.getX(k)+Math.sin(y*2+i)*.12); } b.translate(0,len/2,0);
      const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((r()-.5)*.6, r()*TAU, (r()<.5?-1:1)*(.5+r()*.8),'YXZ')); m.setPosition(0,1.8+r()*2.4,0); parts.push({geo:b.applyMatrix4(m),color:0x2a231d});
      // galhinhos
      for(let k=0;k<2;k++){ const l2=.5+r()*.8; const c=new THREE.CylinderGeometry(.01,.04,l2,4); c.translate(0,l2/2,0); const m2=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((r()-.5)*1.2,r()*TAU,(r()<.5?-1:1)*(.7+r()*.6),'YXZ')); const tip=new THREE.Vector3(0,len*(.5+r()*.4),0).applyMatrix4(m); m2.setPosition(tip.x,tip.y,tip.z); parts.push({geo:c.applyMatrix4(m2),color:0x241e19}); } }
    return ao(mergeGeos(parts,true),0,6,.6); }
  function bush(){ const parts=[]; for(let i=0;i<5;i++){ const b=lumpy(new THREE.IcosahedronGeometry(.6+r()*.4,2),.4); b.translate((r()-.5)*1.4,.45+r()*.35,(r()-.5)*1.4); parts.push({geo:b,color:new THREE.Color().setHSL(.26,.4,.16+r()*.06).getHex()}); } return ao(mergeGeos(parts,true),0,1.4,.4); }
  function tuft(){ const parts=[]; for(let i=0;i<3;i++){ const p=new THREE.PlaneGeometry(.95,.7,1,2); p.translate(0,.35,0); p.rotateY(i*Math.PI/3+r()*.3); const col=new Float32Array(p.attributes.position.count*3);
      for(let k=0;k<p.attributes.position.count;k++){ const y=p.attributes.position.getY(k); const c=new THREE.Color().setHSL(.23+r()*.03,.48,.1+y*.38); col[k*3]=c.r; col[k*3+1]=c.g; col[k*3+2]=c.b; }
      p.setAttribute('color',new THREE.BufferAttribute(col,3)); parts.push({geo:p}); } return mergeGeos(parts,true); }
  function wheat(){ const parts=[]; for(let i=0;i<3;i++){ const p=new THREE.PlaneGeometry(.5,1.1,1,2); p.translate(0,.55,0); p.rotateY(i*Math.PI/3); const col=new Float32Array(p.attributes.position.count*3);
      for(let k=0;k<p.attributes.position.count;k++){ const y=p.attributes.position.getY(k); const c=new THREE.Color().setHSL(.12,.55,.25+y*.3); col[k*3]=c.r; col[k*3+1]=c.g; col[k*3+2]=c.b; }
      p.setAttribute('color',new THREE.BufferAttribute(col,3)); parts.push({geo:p}); } return mergeGeos(parts,true); }
  out.pine=pine(); out.oak=oak(); out.dead=dead(); out.bush=bush(); out.tuft=tuft(); out.wheat=wheat();
  VEGM.patch(out);
  out.rock=new THREE.DodecahedronGeometry(1,1); const rp=out.rock.attributes.position; for(let i=0;i<rp.count;i++){ const v=new THREE.Vector3(rp.getX(i),rp.getY(i),rp.getZ(i)); v.multiplyScalar(.8+NOISE.n2(v.x*2+v.z,v.y*2)*.6); rp.setXYZ(i,v.x,v.y*.7,v.z); } out.rock.computeVertexNormals();
  return out;
}
const VEG = {};
function placeVegetation(){
  const G=VEG.geo||treeGeometries(); VEG.geo=G;
  const lists={pine:[],oak:[],dead:[],bush:[],rock:[]};
  const blocked=(x,z,r)=>{ for(const n of NOVEG){ if(Math.hypot(x-n.x,z-n.z)<n.r+r) return true; } return false; };
  const darkZone=(x,z)=>['cemit','campo','fortaleza','ruinas','acamp','caverna'].some(id=>Math.hypot(x-LOC[id].x,z-LOC[id].z)<LOC[id].r*1.6);
  const r=rng(1234);
  for(let i=0;i<16000;i++){
    const x=(r()-.5)*574, z=(r()-.5)*574; const h=terrainH(x,z); if(h<.6) continue;
    const sl=slopeAt(x,z); if(sl>1.1) continue;
    const rd=roadDist(x,z); if(rd<5.5) continue;
    let dens=.05;
    const dF=Math.hypot(x-LOC.floresta.x,z-LOC.floresta.z); dens+= (1-smooth(60,110,dF))*.9;
    const dW=Math.hypot(x+250,z+130); dens+=(1-smooth(30,90,dW))*.6;
    if(h>8 && h<45 && Math.hypot(x-190,z+180)<170) dens+=.35;
    if(Math.hypot(x+150,z-118)<70) dens+=.12;
    if(Math.hypot(x,z-112)<70) dens*=.25;
    if(h>50) dens*=.2;
    if(r()>dens) continue;
    if(blocked(x,z,2.5)) continue;
    let type;
    if(darkZone(x,z)) type='dead'; else if(h>14 || dF<70&&r()<.6) type='pine'; else type=r()<.25?'bush':'oak';
    if(r()<.08 && type!=='bush') type='dead';
    const s = type==='bush' ? .7+r()*.7 : .75+r()*.6;
    lists[type].push({x,z,y:h-.15,s,ry:r()*TAU});
  }
  for(let i=0;i<900;i++){ const x=(r()-.5)*574, z=(r()-.5)*574; const h=terrainH(x,z); if(h<-.2) continue; if(roadDist(x,z)<5) continue; if(blocked(x,z,2)) continue;
    const mount=Math.hypot(x-190,z+180)<190; if(!mount && r()<.6) continue; lists.rock.push({x,z,y:h,s:.5+r()*(mount?3.2:1.6),ry:r()*TAU}); }
  // árvores ao redor da clareira da masmorra? não: a masmorra é interna.
  const make=(type, mat, cast)=>{
    const L=lists[type]; if(!L.length) return; const im=new THREE.InstancedMesh(G[type], mat, L.length); const d=new THREE.Object3D();
    // embaralha para que `count` menor continue uniforme
    for(let i=L.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [L[i],L[j]]=[L[j],L[i]]; }
    L.forEach((t,i)=>{ d.position.set(t.x,t.y,t.z); d.rotation.set(0,t.ry,0); d.scale.setScalar(t.s); if(type==='rock') d.scale.set(t.s,t.s*(.6+r()*.5),t.s*(.8+r()*.4)); d.updateMatrix(); im.setMatrixAt(i,d.matrix); t.idx=i; });
    im.castShadow=cast; im.receiveShadow=true; scene.add(im); VEG[type]=im; VEG[type+'List']=L;
    return im;
  };
  const treeMat=windify(new THREE.MeshStandardMaterial({vertexColors:true, map:TEX.leaves, roughness:.85}), 2.6, .045);
  const deadMat=new THREE.MeshStandardMaterial({vertexColors:true, map:TEX.bark, roughness:1});
  const bushMat=windify(new THREE.MeshStandardMaterial({vertexColors:true, map:TEX.leaves, roughness:.85}), .2, .12);
  make('pine',treeMat,true); make('oak',treeMat,true); make('dead',deadMat,true); make('bush',bushMat,false); make('rock',MAT.rock,true);
  for(const type of ['pine','oak','dead']) for(const t of lists[type]){ COL.circle(t.x,t.z,.42*t.s,99,'tree'); TREES.push({x:t.x,z:t.z,type,cool:0}); }
  for(const t of lists.rock) if(t.s>1.2) COL.circle(t.x,t.z,t.s*.8,t.y+t.s*.55,'rock');
  VEGM.init(lists);
  try{ GRAMA.init(); }catch(e){ console.error('grama em camadas', e); }
  applyVegQuality();
  // grama ao redor do jogador (re-posicionada continuamente)
  const GN=Math.round(9000*Q.grass)||1500; VEG.grassN=GN;
  const gm=windify(new THREE.MeshStandardMaterial({vertexColors:true, map:TEX.blades, side:THREE.DoubleSide, roughness:1, alphaTest:.42}), 0, .35);
  VEG.grass=new THREE.InstancedMesh(G.tuft, gm, GN); VEG.grass.frustumCulled=false; VEG.grass.receiveShadow=true;
  VEG.grassOff=new Float32Array(GN*3); for(let i=0;i<GN;i++){ VEG.grassOff[i*3]=r()*70; VEG.grassOff[i*3+1]=r()*70; VEG.grassOff[i*3+2]=.7+r()*.8; }
  scene.add(VEG.grass); VEG.lastGX=1e9; VEG.lastGZ=1e9;
}
function applyVegQuality(){
  for(const t of ['pine','oak','dead','bush']) if(VEG[t]) VEG[t].count=Math.max(1,Math.floor(VEG[t+'List'].length*Q.trees));
  VEGM.refresh();
}
/* ---------- grama de verdade perto do jogador ----------
   Um quadrado de 1 m com ~170 folhas (finas, curvas, pontudas, cada uma com
   altura e inclinação próprias) é feito uma vez só e replicado em volta do
   jogador. Cada folha pega a cor da imagem do chão (chao_grama) no ponto onde
   nasce, então combina com o chão. Mais longe fica só a imagem com relevo. */
const GRAMA={ on:false, NB:360, VAR:3, MAXR:16, cx:1e9, cz:1e9,
  folhas(sem){ const r=rng(2024+sem*977), P=[], N=[], T=[], B=[], C=[], I=[]; let v=0;
    // tufos: 4 moitas por m² com folhas longas; entre elas, folhas curtas
    const tufos=[]; const nt=3+Math.floor(r()*3); for(let i=0;i<nt;i++) tufos.push([r()-.5, r()-.5, .5+r()*.75]);
    const gauss=()=>(r()+r()+r()-1.5)/1.5;
    for(let b=0;b<this.NB;b++){
      let bx, bz, alt, emTufo=b%2===0;
      if(emTufo){ const t=tufos[b%tufos.length]; bx=t[0]+gauss()*.14; bz=t[1]+gauss()*.14; alt=(.32+.52*Math.pow(r(),.8))*t[2]; }
      else { bx=r()-.5; bz=r()-.5; alt=.1+.2*r(); }
      bx=((bx+.5)%1+1)%1-.5; bz=((bz+.5)%1+1)%1-.5;
      const lar=(emTufo?.007:.005)+.009*r(), ang=r()*TAU, inc=(.12+.55*r()*r())*alt;
      const fx=Math.sin(ang), fz=Math.cos(ang), px=fz, pz=-fx, S=4, cor=r();
      for(let k=0;k<=S;k++){ const t=k/S, y=alt*t, f=inc*t*t, w=lar*(1-t*.94)*(k===1?1.15:1);
        const cx=bx+fx*f, cz=bz+fz*f;
        for(const sd of [-1,1]){ P.push(cx+px*w*sd, y, cz+pz*w*sd);
          const nx=fx*.45, nz=fz*.45; const l=Math.hypot(nx,1,nz); N.push(nx/l,1/l,nz/l); T.push(t); B.push(bx,bz); C.push(cor); }
        if(k<S){ const o=v+k*2; I.push(o,o+1,o+2, o+1,o+3,o+2); } }
      v+=(S+1)*2; }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
    g.setAttribute('ft',new THREE.Float32BufferAttribute(T,1)); g.setAttribute('fb',new THREE.Float32BufferAttribute(B,2)); g.setAttribute('fc',new THREE.Float32BufferAttribute(C,1)); g.setIndex(I); return g; },
  init(){
    const n=Math.ceil(this.MAXR*2+2)**2;
    const U=this.U={uGG:GANHO_G, tG:{value:TEX.grass}, uC:{value:new THREE.Vector2()}, uR:{value:10}};
    const mat=new THREE.MeshStandardMaterial({color:0xffffff, roughness:.85, metalness:0, side:THREE.DoubleSide});
    mat.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,U); sh.uniforms.uTime=SHARED_U.uTime; sh.uniforms.uWind=SHARED_U.uWind;
      sh.vertexShader='attribute float ft; attribute vec2 fb; attribute float fc; varying float vC; uniform vec2 uC; uniform float uR; uniform float uTime; uniform float uWind; varying float vT; varying vec2 vB;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vec4 wb = modelMatrix*instanceMatrix*vec4(fb.x,0.0,fb.y,1.0);
        float k = 1.0-smoothstep(uR*.55, uR, length(wb.xz-uC));
        transformed.y *= k;
        float sw = ft*ft*(0.035+uWind*0.9);
        transformed.x += sin(uTime*1.8 + wb.x*.7 + wb.z*.4)*sw;
        transformed.z += cos(uTime*1.4 + wb.z*.6)*sw*.7;
        vT = ft; vB = wb.xz; vC = fc;`);
      sh.fragmentShader='float vh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(vh(i),vh(i+vec2(1,0)),f.x), mix(vh(i+vec2(0,1)),vh(i+vec2(1,1)),f.x), f.y); }\nuniform vec3 uGG; uniform sampler2D tG; varying float vT; varying vec2 vB; varying float vC;\n'+sh.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal = normalize(vNormal); vec3 geometryNormal = normal;').replace('#include <map_fragment>',`
        vec2 gu = vB*1.0; vec2 gu2 = mat2(0.6,0.8,-0.8,0.6)*vB*0.73 + 0.61;
        float gm = smoothstep(.28,.72, vn(vB*.45)*.65 + vn(vB*1.7)*.35);
        vec3 cg = mix(texture2D(tG, gu).rgb, texture2D(tG, gu2).rgb, gm);
        float macro = 0.42 + 0.22*sin(vB.x*.021 + sin(vB.y*.013)*2.0)*sin(vB.y*.018 + sin(vB.x*.011)*2.4);
        cg *= uGG;
        cg *= (0.78 + 0.45*macro) * (0.32 + 0.85*vT);
        vec3 seca = vec3(dot(cg,vec3(.33)))*vec3(1.45,1.3,.62);
        cg = vC < .28 ? cg*vec3(.72,.82,.68) : vC > .84 ? mix(cg, seca, .25+.55*vT) : cg;
        cg = mix(cg, cg*vec3(1.05,1.04,.82), vT*vT*.4);
        diffuseColor.rgb *= cg;`); };
    mat.customProgramCacheKey=()=>'grama-folhas';
    this.ims=[]; this.longe=[]; const n2=Math.ceil(this.MAXR*4+3)**2;
    for(let k=0;k<this.VAR;k++){ const g=this.folhas(k);
      const im=new THREE.InstancedMesh(g,mat,n); im.frustumCulled=false; im.receiveShadow=true; im.castShadow=false; im.count=0; scene.add(im); this.ims.push(im);
      const g2=new THREE.BufferGeometry(); for(const a in g.attributes) g2.setAttribute(a,g.attributes[a]); g2.setIndex(g.index); g2.setDrawRange(0,Math.floor(g.index.count/2/6)*6);
      const im2=new THREE.InstancedMesh(g2,mat,n2); im2.frustumCulled=false; im2.receiveShadow=false; im2.castShadow=false; im2.count=0; scene.add(im2); this.longe.push(im2); }
    this.im={set visible(v){ for(const m of GRAMA.ims.concat(GRAMA.longe)) m.visible=v; }, get visible(){ return GRAMA.ims[0].visible; }};
    this.on=true; this.camadas();
    if(VEG.grass) VEG.grass.visible=false; // os tufos antigos saem
  },
  camadas(){ if(!this.im) return; this.R=Math.min(this.MAXR,Q.grama||0); this.U.uR.value=this.R*2; this.im.visible=this.R>0; this.cx=1e9; },
  cache:new Map(),
  update(px,pz,force){
    this.U.uC.value.set(px,pz); if(!this.R) return;
    const cx=Math.floor(px), cz=Math.floor(pz); if(!force && cx===this.cx && cz===this.cz) return; this.cx=cx; this.cz=cz;
    const R=this.R, R2=R*2, d=new THREE.Object3D(); const cnt=this.ims.map(()=>0), cnt2=this.longe.map(()=>0);
    for(let j=-R2-1;j<=R2;j++) for(let i=-R2-1;i<=R2;i++){ const x=cx+i+.5, z=cz+j+.5; const dist=Math.hypot(x-px,z-pz); if(dist>R2+.8) continue;
      // grama no terreno todo: só não nasce na estrada, na água, em rocha íngreme e dentro das construções
      // o terreno não muda: cada célula é calculada uma vez só e guardada (andar não recalcula tudo de novo)
      const ck=(cx+i)*65536+(cz+j); let c=this.cache.get(ck);
      if(!c){ const h=terrainH(x,z); let v=(1-smooth(4.2,2.6,roadDist(x,z)))*(1-smooth(WATER_Y+.9,WATER_Y+.35,h))*(1-smooth(.75,1.05,slopeAt(x,z)))*(.55+.45*smooth(.2,.6,grassAt(x,z)));
        if(v>.05) for(const o of NOVEG){ if(o.r<10 && Math.hypot(x-o.x,z-o.z)<o.r*.7){ v=0; break; } }
        c=[h,v]; if(this.cache.size>60000) this.cache.clear(); this.cache.set(ck,c); }
      const h=c[0], v=c[1];
      if(v<.05) continue;
      const hs=Math.sin((x*12.9898+z*78.233))*43758.5453, fr=hs-Math.floor(hs); const q=Math.floor(fr*4), vi=Math.floor(fr*997)%this.VAR;
      const mc=.5+.5*Math.sin(x*.37+Math.sin(z*.21)*2.3)*Math.cos(z*.29+Math.sin(x*.17)*1.7); d.position.set(x,h-.02,z); d.rotation.set(0,q*Math.PI/2,0); d.scale.set(1,(.6+.4*v)*(.75+.6*mc),1); d.updateMatrix();
      const perto = dist < R*.85 || (dist < R*1.15 && (fr*7.31)%1 > (dist-R*.85)/(R*.3)); // passagem misturada entre as faixas
      if(perto) this.ims[vi].setMatrixAt(cnt[vi]++,d.matrix); else this.longe[vi].setMatrixAt(cnt2[vi]++,d.matrix); }
    this.ims.forEach((m,k)=>{ m.count=cnt[k]; m.instanceMatrix.needsUpdate=true; });
    this.longe.forEach((m,k)=>{ m.count=cnt2[k]; m.instanceMatrix.needsUpdate=true; });
  }
};
function updateGrass(px,pz,force){
  if(GRAMA.on){ const fora=px>DX-100; GRAMA.im.visible=!fora && GRAMA.R>0; if(!fora) GRAMA.update(px,pz,force); return; }
  if(!VEG.grass) return;
  if(!force && Math.abs(px-VEG.lastGX)<2.5 && Math.abs(pz-VEG.lastGZ)<2.5) return;
  VEG.lastGX=px; VEG.lastGZ=pz;
  const S=70, d=new THREE.Object3D(); const im=VEG.grass; const off=VEG.grassOff; let n=0;
  const inDungeon = px>DX-100;
  for(let i=0;i<VEG.grassN;i++){
    const ox=off[i*3], oz=off[i*3+1];
    const x=ox+S*Math.round((px-ox)/S), z=oz+S*Math.round((pz-oz)/S);
    let sc=0;
    if(!inDungeon){ const g=grassAt(x,z); const h=terrainH(x,z); if(g>.55 && h>WATER_Y+.4 && roadDist(x,z)>3.2){ sc=off[i*3+2]*smooth(.55,.8,g); } }
    if(sc<=0.05) continue;
    d.position.set(x,terrainH(x,z)-.05,z); d.rotation.set(0,ox*7,0); d.scale.set(sc,sc*(.8+((ox*13)%1)*.6),sc); d.updateMatrix(); im.setMatrixAt(n++,d.matrix);
  }
  im.count=n; im.instanceMatrix.needsUpdate=true;
}

/* ---------- utilidades de construção ---------- */
function rot90(lx,lz,r){ switch(((r%4)+4)%4){ case 0: return [lx,lz]; case 1: return [lz,-lx]; case 2: return [-lx,-lz]; default: return [-lz,lx]; } }
function makeBuilder(x,z,y,rot){
  const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=rot*Math.PI/2; STATIC.add(g);
  const W=(lx,lz)=>{ const [a,b]=rot90(lx,lz,rot); return [x+a, z+b]; };
  const api={g, x,z,y,rot, W,
    add(mesh,lx,ly,lz,ry=0,cast=true){ mesh.position.set(lx,ly,lz); mesh.rotation.y=ry; mesh.castShadow=cast; mesh.receiveShadow=true; g.add(mesh); return mesh; },
    box(lx,lz,w,d,h,top){ const [ax,az]=W(lx-w/2,lz-d/2), [bx,bz]=W(lx+w/2,lz+d/2); return COL.box(Math.min(ax,bx),Math.max(ax,bx),Math.min(az,bz),Math.max(az,bz), top!=null?top:y+h, y-2); },
    plat(lx,lz,w,d,top){ const [ax,az]=W(lx-w/2,lz-d/2), [bx,bz]=W(lx+w/2,lz+d/2); return COL.plat(Math.min(ax,bx),Math.max(ax,bx),Math.min(az,bz),Math.max(az,bz), top); },
    world(lx,ly,lz){ const [a,b]=W(lx,lz); return new THREE.Vector3(a,y+ly,b); },
    dyn(mesh,lx,ly,lz,ry=0){ const p=api.world(lx,ly,lz); mesh.position.copy(p); mesh.rotation.y=rot*Math.PI/2+ry; mesh.castShadow=true; scene.add(mesh); return mesh; }
  };
  return api;
}
function footprintGround(x,z,w,d,rot){ let mx=-1e9, mn=1e9; const [hw,hd]= rot%2? [d/2,w/2]:[w/2,d/2];
  for(const [a,b] of [[-hw,-hd],[hw,-hd],[-hw,hd],[hw,hd],[0,0]]){ const h=terrainH(x+a,z+b); mx=Math.max(mx,h); mn=Math.min(mn,h); } return {mx,mn}; }
function triGeo(w,h){ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-w/2,0,0, w/2,0,0, 0,h,0]),3)); g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0, w/2,0, w/4,h/2]),2)); g.computeVertexNormals(); return g; }
function addFire(pos, size=1, opts={}){
  const g=new THREE.Group(); g.position.copy(pos);
  const f1=new THREE.Mesh(new THREE.ConeGeometry(.28*size,.8*size,7), MAT.fire); f1.position.y=.35*size; g.add(f1);
  const f2=new THREE.Mesh(new THREE.ConeGeometry(.14*size,.5*size,6), MAT.fireCore); f2.position.y=.28*size; g.add(f2);
  const gl=glowSprite(0xff8a2a, 2.6*size); gl.position.y=.5*size; g.add(gl);
  scene.add(g);
  const fire={g,f1,f2,gl,pos:pos.clone(),phase:R()*10,size,smoke:opts.smoke!==false, on:true};
  FIRES.push(fire);
  LIGHTS.push({pos:pos.clone().add(new THREE.Vector3(0,.8*size,0)), color:opts.color||0xff7b1c, base:(opts.power||2.2)*size, range:opts.range||16, flick:fire, zone:pos.x>DX-100?'dungeon':'world'});
  return fire;
}
function campfire(x,z,opts={}){
  const y=groundAt(x,z);
  if(!PROP.alto('fogueira',x,y-.03,z,R()*TAU,.75)){ const b=makeBuilder(x,z,y,0);
  for(let i=0;i<8;i++){ const s=new THREE.Mesh(new THREE.DodecahedronGeometry(.22,0),MAT.rock); const a=i/8*TAU; b.add(s,Math.cos(a)*.75,.1,Math.sin(a)*.75); }
  for(let i=0;i<3;i++){ const l=Cyl(.08,.08,1.2,6,MAT.dwood); l.rotation.z=Math.PI/2; l.rotation.y=i*1.05; l.position.set(0,.12,0); b.g.add(l); } }
  const f=addFire(new THREE.Vector3(x,y+.05,z),1,opts);
  COL.circle(x,z,.7,y+.4,'fire');
  INTER.push({id:opts.id||('camp'+INTER.length), kind:'campfire', x,y:y+.5,z, r:2.6, fire:f, label:'Fogueira'});
  return f;
}
function torchPost(x,z,h=3){
  const y=groundAt(x,z);
  if(!PROP.alto('poste_tocha',x,y,z,R()*TAU,h+.3)){ const b=makeBuilder(x,z,y,0); b.add(Cyl(.1,.16,h,6,MAT.dwood),0,h/2,0); b.add(Cyl(.25,.15,.3,8,MAT.metal),0,h+.1,0); }
  addFire(new THREE.Vector3(x,y+h+.2,z),.8,{smoke:false,power:2,range:14}); COL.circle(x,z,.2,99);
}
function lampPost(x,z){
  const y=groundAt(x,z); const b=makeBuilder(x,z,y,0);
  if(PROP.alto('poste_tocha',x,y,z,0,3.4)){ LIGHTS.push({pos:b.world(0,3.3,0), color:0xffb050, base:1.8, range:13, night:true}); COL.circle(x,z,.15,99); return; }
  b.add(Cyl(.08,.12,3.4,6,MAT.dwood),0,1.7,0); b.add(Box(.9,.1,.1,MAT.dwood),.35,3.3,0);
  const lamp=Box(.3,.4,.3,MAT.window); b.add(lamp,.75,3.0,0,0,false);
  LIGHTS.push({pos:b.world(.75,3,0), color:0xffb050, base:1.8, range:13, night:true});
  COL.circle(x,z,.15,99);
}
function fence(ax,az,bx,bz){
  const d=Math.hypot(bx-ax,bz-az); const n=Math.max(1,Math.round(d/2.4)); const ang=Math.atan2(bx-ax,bz-az);
  if(PROP.tem('cerca_madeira')){ // trechos do modelo, esticados para fechar a distância certinho
    const H=1.25, t=PROP.tam('cerca_madeira'), k=Math.max(1,Math.round(d/(t.d*H))), L=d/k;
    for(let i=0;i<k;i++){ const u=(i+.5)/k, x=ax+(bx-ax)*u, z=az+(bz-az)*u, y=terrainH(x,z); PROP.caixa('cerca_madeira',x,y-.05,z,ang,t.w*H,H,L+.05); }
    for(let i=0;i<=n;i++){ const u=i/n, x=ax+(bx-ax)*u, z=az+(bz-az)*u; COL.circle(x,z,.15,terrainH(x,z)+1.1); }
    return; }
  for(let i=0;i<=n;i++){ const t=i/n, x=ax+(bx-ax)*t, z=az+(bz-az)*t, y=terrainH(x,z); const p=Cyl(.08,.1,1.3,5,MAT.dwood); p.position.set(x,y+.6,z); p.castShadow=true; STATIC.add(p); COL.circle(x,z,.15,y+1.1); }
  for(let i=0;i<n;i++){ const t=(i+.5)/n, x=ax+(bx-ax)*t, z=az+(bz-az)*t, y=terrainH(x,z); for(const hh of [.5,.95]){ const r=Box(.06,.1,d/n,MAT.dwood); r.position.set(x,y+hh,z); r.rotation.y=ang; STATIC.add(r); } }
}
function crate(x,z,s=1,y){ y=y==null?groundAt(x,z):y; if(PROP.alto('caixote',x,y,z,R()*TAU,s)){ COL.circle(x,z,s*.6,y+s); return; } const c=Box(s,s,s,MAT.wood,1); c.position.set(x,y+s/2,z); c.rotation.y=R()*TAU; c.castShadow=true; STATIC.add(c); COL.circle(x,z,s*.6,y+s); return c; }
function barrel(x,z,y){ y=y==null?groundAt(x,z):y; if(PROP.alto('barril',x,y,z,R()*TAU,1.1)){ COL.circle(x,z,.45,y+1.1); return; } const c=Cyl(.42,.38,1.1,10,MAT.dwood); c.position.set(x,y+.55,z); c.castShadow=true; STATIC.add(c); COL.circle(x,z,.45,y+1.1); }

/* ---------- casas (com interior acessível) ---------- */
function house(o){
  const {x,z,w,d,rot=0} = o; const h=o.h||3.2; const fp=footprintGround(x,z,w,d,rot); const fy=fp.mx+.25;
  const b=makeBuilder(x,z,fy,rot); const CASA=PROP.tem('casa_aldeia');
  // com o modelo casa_aldeia: paredes e telhado antigos viram só colisão (invisíveis) e o modelo cobre tudo
  const wallM=CASA?OCULTO:(o.wall||MAT.plaster), roofM=CASA?OCULTO:o.roof==='thatch'?MAT.thatch:o.roof==='stone'?MAT.dstone:MAT.roof;
  // fundação e piso
  const fh=fy-fp.mn+1; b.add(Box(w+.3,fh,d+.3,CASA?OCULTO:MAT.stone),0,-fh/2,0);
  b.add(Box(w-.4,.12,d-.4,MAT.wood),0,.02,0,0,false);
  b.plat(0,0,w,d,fy+.08);
  const t=.3, dw=o.doorW||1.7, dh=2.5;
  // paredes: fundo, esquerda, direita
  b.add(Box(w,h,t,wallM),0,h/2,-d/2+t/2); b.box(0,-d/2+t/2,w,t,h);
  b.add(Box(t,h,d,wallM),-w/2+t/2,h/2,0); b.box(-w/2+t/2,0,t,d,h);
  b.add(Box(t,h,d,wallM),w/2-t/2,h/2,0); b.box(w/2-t/2,0,t,d,h);
  // frente com porta
  const sw=(w-dw)/2;
  b.add(Box(sw,h,t,wallM),-w/2+sw/2,h/2,d/2-t/2); b.box(-w/2+sw/2,d/2-t/2,sw,t,h);
  b.add(Box(sw,h,t,wallM),w/2-sw/2,h/2,d/2-t/2); b.box(w/2-sw/2,d/2-t/2,sw,t,h);
  b.add(Box(dw,h-dh,t,wallM),0,dh+(h-dh)/2,d/2-t/2);
  if(!CASA){ b.add(Box(dw+.3,.2,.4,MAT.dwood),0,dh+.1,d/2-t/2);
  // janelas
  for(const side of [-1,1]){ b.add(Box(.06,.9,1.1,MAT.window),side*(w/2+.02),1.7,-d*.15,0,false); }
  b.add(Box(1.1,.9,.06,MAT.window),-w*.3,1.7,-d/2-.02,0,false); }
  // telhado de duas águas (cumeeira no eixo x)
  const ov=.5, rh=o.roofH||d*.42, run=d/2+ov, len=Math.hypot(run,rh), ang=Math.atan2(rh,run);
  for(const s of [-1,1]){ const r=Box(w+ov*2,.18,len,roofM,2.5); r.rotation.x=s*ang; r.position.set(0,h+rh/2,s*run/2); r.castShadow=true; b.g.add(r); }
  if(!CASA) for(const s of [-1,1]){ const tg=new THREE.Mesh(triGeo(d,rh), wallM===MAT.plaster?MAT.dwood:wallM); tg.position.set(s*(w/2-.05),h,0); tg.rotation.y=Math.PI/2; tg.material.side=THREE.DoubleSide; b.g.add(tg); }
  // modelo casa_aldeia: a porta dele fica no lado +x, então gira -90° para cair na frente (+z) da casa
  if(CASA){ const p=b.world(0,-.15,0); PROP.caixa('casa_aldeia',p.x,p.y,p.z,rot*Math.PI/2-Math.PI/2,d+.5,h+rh+.3,w+.5); }
  if(o.chimney!==false && !CASA){ b.add(Box(.8,rh+2,.8,MAT.stone),w*.3,h+rh/2+.6,-d*.2); ANIM.push({type:'smoke', pos:b.world(w*.3,h+rh+1.7,-d*.2), rate:.6}); }
  // porta (abre sozinha)
  if(!CASA){ const door=new THREE.Group(); const leaf=Box(dw-.1,dh-.05,.1,MAT.dwood,1); leaf.position.set((dw-.1)/2,dh/2,0); door.add(leaf);
  b.dyn(door,-dw/2+.05,0,d/2-t/2); DOORS.push({obj:door, base:door.rotation.y, pos:b.world(0,0,d/2), open:0}); }
  NOVEG.push({x,z,r:Math.max(w,d)*.75+2});
  o.b=b; o.fy=fy; o.door=b.world(0,0,d/2+1.2); o.inside=b.world(0,0,0);
  // interior
  const hearth=()=>{ b.add(Box(1.6,1.2,.8,MAT.stone),w*.3,.6,-d/2+.7); addFire(b.world(w*.3,.35,-d/2+.75),.7,{smoke:false,power:2.2,range:10}); };
  const bed=(lx,lz)=>{ b.add(Box(1.1,.45,2.1,MAT.wood),lx,.25,lz); b.add(Box(1,.15,1.6,MAT.cloth),lx,.52,lz+.2); b.add(Box(.8,.15,.4,MAT.canvas),lx,.55,lz-.75); b.box(lx,lz,1.1,2.1,.55,fy+.55); };
  const table=(lx,lz)=>{ b.add(Box(1.6,.1,.9,MAT.wood),lx,.85,lz); for(const [a,c] of [[-.7,-.35],[.7,-.35],[-.7,.35],[.7,.35]]) b.add(Cyl(.05,.05,.8,5,MAT.dwood),lx+a,.42,lz+c); b.box(lx,lz,1.6,.9,.9,fy+.9); };
  if(o.interior==='home'){ hearth(); bed(-w/2+.9,-d/2+1.4); table(.4,.6); b.add(Box(.9,.7,.6,MAT.wood),-w/2+.8,.35,d/2-1.2); }
  if(o.interior==='tavern'){ hearth(); for(const [a,c] of [[-3,1.5],[2,1.5],[-3,-1],[2,-1.2]]) table(a,c);
    b.add(Box(4.5,1.1,.8,MAT.wood),w/2-3,.55,-d/2+2); b.box(w/2-3,-d/2+2,4.5,.8,1.1);
    for(let i=0;i<4;i++) b.add(Cyl(.42,.38,1.1,10,MAT.dwood),w/2-1+(i%2)*-.9,.55,-d/2+.7+(i>1?.9:0));
    LIGHTS.push({pos:b.world(0,2.6,0), color:0xffb060, base:2.4, range:14}); }
  if(o.interior==='chapel'){ b.add(Box(2.2,1,1,MAT.stone),0,.5,-d/2+1.4); b.box(0,-d/2+1.4,2.2,1,1); b.add(Box(.15,1.6,.15,MAT.gold),0,1.8,-d/2+1.4); b.add(Box(.8,.15,.15,MAT.gold),0,2.2,-d/2+1.4);
    for(let i=0;i<3;i++) for(const s of [-1,1]) b.add(Box(1.8,.45,.5,MAT.wood),s*1.6,.25,-d/2+3.4+i*1.5);
    LIGHTS.push({pos:b.world(0,2.4,-d/2+1.6), color:0xffd090, base:1.6, range:9}); }
  if(o.interior==='herbal'){ hearth(); bed(-w/2+.9,-d/2+1.4); b.add(Box(1.8,.9,.8,MAT.wood),w/2-1.2,.45,.6); b.add(Cyl(.35,.3,.5,10,MAT.metal),w/2-1.2,1.15,.6); b.box(w/2-1.2,.6,1.8,.8,.9);
    INTER.push({id:'alchemy', kind:'alchemy', ...xyz(b.world(w/2-1.2,1,.6)), r:2.4, label:'Mesa de Alquimia'}); }
  if(o.interior==='elder'){ hearth(); bed(-w/2+.9,-d/2+1.4); table(.6,.4); b.add(Box(.3,2,1.6,MAT.wood),w/2-.4,1,-.5); }
  if(o.interior==='barn'){ for(let i=0;i<5;i++) b.add(Box(1,1,1,MAT.wood,1),-w/2+1+i*.9*(i%2?1:1.1),.5,-d/2+1+(i%2)*1.2); b.add(Box(3,1.4,1.4,MAT.hay),w/2-2,.7,-d/2+1.2); b.box(0,-d/2+1.3,w-1,2.2,1.4); }
  return o;
}
const xyz = v => ({x:v.x,y:v.y,z:v.z});
const d0 = o => o.d/2;

/* ---------- a vila ---------- */
function buildVillage(){
  const V=LOC.vila; const vy=V._h;
  // poço na praça
  { const y=groundAt(0,112), b=makeBuilder(0,112,y,0);
    if(!PROP.alto('poco',0,y-.05,112,0,2.9)){ b.add(Cyl(1.1,1.2,.9,14,MAT.stone),0,.45,0); b.add(Cyl(.95,.95,.2,14,MAT.dark),0,.82,0,0,false);
    for(const s of [-1,1]) b.add(Box(.15,2.2,.15,MAT.dwood),s*1,1.1,0); b.add(Box(2.4,.12,.12,MAT.dwood),0,2.2,0);
    const rf=Box(2.6,.1,1.6,MAT.roof); rf.rotation.z=.0; b.add(rf,0,2.45,0); } COL.circle(0,112,1.25,y+.95);
    INTER.push({id:'well', kind:'water', x:0,y:y+1,z:112, r:2.6, label:'Poço da Praça'}); NOVEG.push({x:0,z:112,r:6}); }
  const T = house({x:-17,z:104,w:13,d:10,rot:1,h:4.4,roof:'roof',interior:'tavern',doorW:2}); PTS.tavern=T;
  PTS.tavernBar=T.b.world(4.5-3,0,-5+2.9); PTS.tavernIn=T.inside; PTS.tavernDoor=T.door;
  INTER.push({id:'tavern_bed', kind:'bed', ...xyz(T.b.world(-4.5,0.6,-3.8)), r:2.4, label:'Quarto da Taverna'});
  { const b=T.b; b.add(Box(1.1,.45,2.1,MAT.wood),-4.5,.25,-3.8); b.add(Box(1,.15,1.6,MAT.cloth),-4.5,.52,-3.6); }
  const E=house({x:18,z:125,w:8,d:7,rot:3,roof:'thatch',interior:'herbal'}); PTS.herbal=E;
  const A=house({x:0,z:136,w:10,d:8,rot:2,h:3.6,roof:'roof',interior:'elder'}); PTS.elder=A;
  const M=house({x:-19,z:127,w:7,d:6,rot:1,roof:'thatch',interior:'home'}); PTS.marta=M;
  const H1=house({x:31,z:113,w:7,d:6,rot:3,roof:'thatch',interior:'home'}); PTS.h1=H1;
  const H2=house({x:-33,z:121,w:7,d:6,rot:1,roof:'roof',interior:'home'}); PTS.h2=H2;
  const H3=house({x:24,z:139,w:6.5,d:6,rot:2,roof:'thatch',interior:'home'}); PTS.h3=H3;
  const C=house({x:-30,z:96,w:7,d:11,rot:0,h:4.2,roof:'stone',wall:MAT.stone,interior:'chapel',chimney:false}); PTS.chapel=C;
  { const b=C.b; if(PROP.tem('torre_vigia')){ const p=b.world(0,0,-d0(C)-2.2); PROP.caixa('torre_vigia',p.x,groundAt(p.x,p.z)-.2,p.z,0,3.6,11,3.6); COL.circle(p.x,p.z,1.9,99); }
    else { b.add(Box(2.2,4,2.2,MAT.stone),0,6,3.6); b.add(new THREE.Mesh(new THREE.ConeGeometry(1.8,2.6,4),MAT.dstone),0,9.3,3.6); } }
  const BN=house({x:34,z:96,w:9,d:7,rot:3,h:4,roof:'thatch',wall:MAT.wood,interior:'barn',chimney:false,doorW:2.6}); PTS.barn=BN;
  INTER.push({id:'clue_crate', kind:'clue', ...xyz(BN.b.world(2.2,.6,-1.5)), r:3.2, label:'Caixas no armazém', quest:'sq_supplies', item:'q_crate'});
  // forja (galpão aberto)
  { const x=17,z=99, y=footprintGround(x,z,9,6,0).mx+.2, b=makeBuilder(x,z,y,0);
    b.add(Box(9.4,1,6.4,MAT.stone),0,-.5,0); b.plat(0,0,9,6,y+.05); b.add(Box(9,.1,6,MAT.stone),0,.02,0,0,false);
    for(const [a,c] of [[-4.3,-2.8],[4.3,-2.8],[-4.3,2.8],[4.3,2.8]]){ b.add(Cyl(.15,.18,3.6,6,MAT.dwood),a,1.8,c); b.box(a,c,.4,.4,3.6); }
    b.add(Box(9,3.6,.3,MAT.stone),0,1.8,-2.9); b.box(0,-2.9,9,.3,3.6);
    const rf=Box(10,.2,7.4,MAT.thatch); rf.rotation.x=-.18; b.add(rf,0,3.9,0);
    b.add(Box(2.2,1.6,1.8,MAT.stone),-2.6,.8,-1.6); b.box(-2.6,-1.6,2.2,1.8,1.6); addFire(b.world(-2.6,1.2,-1.2),.9,{smoke:true,power:3,range:14});
    b.add(Box(.9,.25,.4,MAT.metal),1,1,.2); b.add(Box(.5,.7,.4,MAT.dark),1,.4,.2); b.box(1,.2,.9,.5,1);
    b.add(Cyl(.45,.45,.15,14,MAT.stone),3,.9,-1.6).rotation.x=Math.PI/2;
    PTS.forge=b.world(1,0,1.6); INTER.push({id:'forge', kind:'forge', ...xyz(b.world(1,1,.2)), r:2.6, label:'Bigorna e Forja'});
    NOVEG.push({x,z,r:7}); }
  // barracas do mercado
  for(const [x,z,c] of [[-8,118,MAT.cloth],[9,120,MAT.canvas]]){ const y=groundAt(x,z), b=makeBuilder(x,z,y,0);
    if(PROP.alto('tenda',x,y-.05,z,x<0?.3:-.3,2.9)){ b.box(0,0,3,1.4,.9); crate(x+1.6,z+1.3,.7); barrel(x-1.7,z+1.2); continue; }
    b.add(Box(3,.9,1.4,MAT.wood),0,.45,0); b.box(0,0,3,1.4,.9); for(const [a,cc] of [[-1.4,-.6],[1.4,-.6],[-1.4,.6],[1.4,.6]]) b.add(Cyl(.06,.06,2.4,5,MAT.dwood),a,1.2,cc);
    const cv=Box(3.4,.06,1.8,c); cv.rotation.x=.25; b.add(cv,0,2.4,0); for(let i=0;i<5;i++) b.add(new THREE.Mesh(new THREE.SphereGeometry(.12,6,5),i%2?MAT.red:MAT.leaf),-1.1+i*.55,.98,.2); }
  // postes de luz e cercas
  for(const [x,z] of [[5,104],[-5,121],[8,130],[-10,96],[24,107],[-24,113],[4,90]]) lampPost(x,z);
  fence(-40,86,-12,86); fence(12,86,42,86);
  for(const [x,z] of [[12,128],[13,129.2],[-22,100],[-12,99],[26,102]]) barrel(x,z);
  for(const [x,z] of [[38,100],[39,102],[-26,108],[22,92]]) crate(x,z,.9);
  if(PROP.tem('carroca')){ PROP.chao('carroca',40,108,1.6,.4,1.2); }
  for(const [x,z] of [[14,108],[-13,110],[20,117]]) barrel(x,z);
  // portão norte com guarda
  { const y=groundAt(0,86), b=makeBuilder(0,86,y,0); for(const s of [-1,1]){ b.add(Box(.6,5,.6,MAT.dwood),s*4,2.5,0); b.box(s*4,0,.6,.6,5); } b.add(Box(9,.6,.6,MAT.dwood),0,5,0);
    if(PROP.tem('estandarte')){ for(const s of [-1,1]) PROP.chao('estandarte',s*7.5,85.5,4,Math.PI,.3); } else { const ban=Box(2,1.2,.05,MAT.cloth); b.add(ban,0,4,.35,0,false); }
    torchPost(-5.5,85); torchPost(5.5,85); PTS.gate=b.world(2.4,0,-1.5); }
  // fogueira da praça
  campfire(-4,108,{id:'camp_square'});
  PTS.square={x:0,z:112}; PTS.board=b2v(6,114);
  { const y=groundAt(6,114), b=makeBuilder(6,114,y,0); if(PROP.alto('placa_caminho',6,y,114,0,2.6)) {} else for(const s of [-1,1]) b.add(Box(.15,2.2,.15,MAT.dwood),s*1,1.1,0); if(!PROP.tem('placa_caminho')){ b.add(Box(2.4,1.3,.1,MAT.wood,1),0,1.6,0); for(let i=0;i<4;i++) b.add(Box(.4,.5,.02,MAT.canvas),-.8+i*.55,1.6,.07,0,false); }
    INTER.push({id:'board', kind:'board', x:6,y:y+1.6,z:114, r:2.4, label:'Quadro de Avisos'}); COL.circle(6,114,.5,99); }
}
const b2v = (x,z)=>({x,z});

/* ---------- ponte, fazenda, lago, torre ---------- */
function buildBridge(){
  const zc=riverZf(0), x=1.5, len=28, w=5; const top=2.2;
  const fn=(px,pz)=>{ const t=Math.abs(pz-zc)/(len/2); const end=Math.max(terrainH(px,zc+Math.sign(pz-zc)*len/2), .6); return lerp(top, end, smooth(.55,1,t)); };
  COL.plat(x-w/2, x+w/2, zc-len/2, zc+len/2, top, fn);
  const b=makeBuilder(x,zc,0,0);
  const segs=11; for(let i=0;i<segs;i++){ const pz=-len/2+(i+.5)*len/segs; const yy=fn(x,zc+pz); const p=Box(w,.5,len/segs+.05,MAT.stone,1.5); b.add(p,0,yy-.25,pz);
    for(const s of [-1,1]){ b.add(Box(.4,.8,len/segs+.05,MAT.stone,1.5),s*(w/2-.2),yy+.4,pz); } }
  b.box(-(w/2-.2),0,.4,len,top+1); b.box(w/2-.2,0,.4,len,top+1);
  const arch=Cyl(4.2,4.2,w-.2,20,MAT.stone); arch.rotation.z=Math.PI/2; b.add(arch,0,top-.45-4.2,0);
  for(const s of [-1,1]){ b.add(Box(w,top+6.2,1.8,MAT.stone),0,(top-.3-6)/2,s*5.2); b.box(0,s*5.2,w,1.8,0,top-.3); }
  // aterro embaixo da rampa: acompanha a altura do piso (antes um bloco alto tapava a rampa e virava parede)
  for(let i=0;i<segs;i++){ const pz=-len/2+(i+.5)*len/segs; if(Math.abs(pz)<6.2) continue; const yy=fn(x,zc+pz); const hh=yy-.5+3.2; if(hh>.1) b.add(Box(w-.4,hh,len/segs+.05,MAT.stone,1.5),0,yy-.5-hh/2,pz); }
  NOVEG.push({x,z:zc,r:17});
}
function buildFarm(){
  const L=LOC.moinho; const x=L.x+6, z=L.z-4; const y=groundAt(x,z); const b=makeBuilder(x,z,y,0);
  b.add(Cyl(2.4,3.2,9,10,MAT.stone),0,4.5,0); COL.circle(x,z,3.2,y+9);
  b.add(new THREE.Mesh(new THREE.ConeGeometry(3,2.6,10),MAT.thatch),0,10.3,0);
  const blades=new THREE.Group(); for(let i=0;i<4;i++){ const a=new THREE.Group(); const arm=Box(.25,7,.15,MAT.dwood); arm.position.y=3.5; a.add(arm); const sail=Box(1.4,5,.05,MAT.canvas); sail.position.set(.8,4,.05); a.add(sail); a.rotation.z=i*Math.PI/2; blades.add(a); }
  b.dyn(blades,0,8.2,3.4); ANIM.push({type:'spin', obj:blades, axis:'z', speed:.6});
  NOVEG.push({x,z,r:6});
  // plantação de trigo
  const fx=L.x-10, fz=L.z+6, fw=22, fd=14; const im=new THREE.InstancedMesh(VEG.geo.wheat, windify(new THREE.MeshStandardMaterial({vertexColors:true, side:THREE.DoubleSide}),0,.25), 900);
  const d=new THREE.Object3D(); const r=rng(8);
  for(let i=0;i<900;i++){ const px=fx-fw/2+r()*fw, pz=fz-fd/2+r()*fd; d.position.set(px,terrainH(px,pz)-.05,pz); d.rotation.set(0,r()*TAU,0); d.scale.setScalar(.8+r()*.5); d.updateMatrix(); im.setMatrixAt(i,d.matrix); }
  im.receiveShadow=true; scene.add(im); NOVEG.push({x:fx,z:fz,r:14});
  fence(fx-fw/2-1,fz-fd/2-1,fx+fw/2+1,fz-fd/2-1); fence(fx-fw/2-1,fz+fd/2+1,fx+fw/2+1,fz+fd/2+1); fence(fx-fw/2-1,fz-fd/2-1,fx-fw/2-1,fz+fd/2+1);
  const F=house({x:L.x+14,z:L.z+10,w:7,d:6,rot:3,roof:'thatch',interior:'home'}); PTS.farmhouse=F;
  // macieiras
  for(const [ax,az] of [[L.x+20,L.z-10],[L.x+26,L.z-4],[L.x+22,L.z+2]]){ const yy=terrainH(ax,az); const t=VEGM.mesh('oak', ()=>new THREE.Mesh(VEG.geo.oak, new THREE.MeshStandardMaterial({vertexColors:true, flatShading:true}))); t.position.set(ax,yy,az); t.scale.setScalar(.8); t.castShadow=true; STATIC.add(t); COL.circle(ax,az,.35,99);
    for(let k=0;k<5;k++){ const ap=new THREE.Mesh(new THREE.SphereGeometry(.12,6,5),MAT.red); ap.position.set(ax+(R()-.5)*2.4,yy+3.2+R()*1.2,az+(R()-.5)*2.4); STATIC.add(ap); }
    INTER.push({id:'apple'+ax, kind:'gather', item:'apple', n:[1,3], x:ax,y:yy+1.5,z:az, r:2.6, cool:0, respawn:240, label:'Macieira'}); }
  PTS.farm={x:L.x,z:L.z+6}; campfire(L.x+4,L.z+18,{id:'camp_farm'});
}
function buildLake(){
  // cabana do pescador e píer
  const x=-104, z=110; const H=house({x,z,w:6,d:5,rot:3,roof:'thatch',interior:'home'}); PTS.fisher=H;
  const py=.5; const b=makeBuilder(-110,116,0,0);
  for(let i=0;i<6;i++) b.add(Box(1.8,.15,1.6,MAT.wood,1),-i*1.6,py,0);
  for(let i=0;i<6;i++) for(const s of [-1,1]) b.add(Cyl(.1,.1,3,5,MAT.dwood),-i*1.6,py-1.4,s*.85);
  COL.plat(-110-9.5,-110+1,116-.9,116+.9,py+.08);
  PTS.dock={x:-116,z:116};
  // ilha com três pedras (tesouro)
  const ix=-158, iz=124, iy=terrainH(ix,iz);
  for(let i=0;i<3;i++){ const a=i/3*TAU; const s=new THREE.Mesh(new THREE.DodecahedronGeometry(.6,0),MAT.rock); s.position.set(ix+Math.cos(a)*1.8, iy+.3, iz+Math.sin(a)*1.8); s.castShadow=true; STATIC.add(s); }
  const t=VEGM.mesh('dead', ()=>new THREE.Mesh(VEG.geo.dead, new THREE.MeshStandardMaterial({vertexColors:true}))); t.position.set(ix+3,iy,iz-2); t.rotation.z=.25; t.scale.setScalar(.9); STATIC.add(t);
  INTER.push({id:'dig', kind:'dig', x:ix,y:iy+.5,z:iz, r:2.4, label:'Terra remexida', hidden:true});
  campfire(-112,132,{id:'camp_lake'});
}
function buildTower(){
  const L=LOC.torre, y=groundAt(L.x,L.z), b=makeBuilder(L.x,L.z,y,0);
  const seg=12, r=3.6;
  for(let i=0;i<seg;i++){ const a=i/seg*TAU; if(i===3) continue; const hh=6+((i*37)%5)*1.8+(i>6?-3:0);
    if(PROP.tem('muro_pedra')) muro(L.x+Math.cos(a)*r,y-.3,L.z+Math.sin(a)*r,-a+Math.PI/2,2.05,hh+.3,1);
    else { const w=Box(1.95,hh,.9,MAT.stone); w.position.set(Math.cos(a)*r,hh/2,Math.sin(a)*r); w.rotation.y=-a+Math.PI/2; w.castShadow=true; b.g.add(w); }
    const [cx,cz]=[L.x+Math.cos(a)*r, L.z+Math.sin(a)*r]; COL.circle(cx,cz,1,y+hh); }
  for(let i=0;i<5;i++) crate(L.x+(R()-.5)*3, L.z+(R()-.5)*3+1, .5+R()*.4);
  if(PROP.tem('arco_ruina')) PROP.chao('arco_ruina',L.x+7,L.z+2,4.2,1.2,.8);
  else for(let i=0;i<6;i++){ const s=new THREE.Mesh(new THREE.DodecahedronGeometry(.4+R()*.5,0),MAT.stone); s.position.set(L.x+6+(R()-.5)*6, y+.2, L.z+(R()-.5)*6); STATIC.add(s); }
  INTER.push({id:'chest_tower', kind:'chest', x:L.x-1.2,y:y+.5,z:L.z-1.5, r:2.2, label:'Baú escondido sob os escombros', loot:[['q_map2',1],['gem_amber',1],['p_hp',2]], gold:35, secretFlag:'map2'});
  chestMesh(L.x-1.2,L.z-1.5,y);
  NOVEG.push({x:L.x,z:L.z,r:7});
}
function chestMesh(x,z,y,rot=0){ const b=makeBuilder(x,z,y,rot);
  if(PROP.alto('bau',x,y,z,rot*Math.PI/2+Math.PI/2,.8)){ COL.circle(x,z,.6,y+.8); return b; }
  b.add(Box(1.1,.6,.7,MAT.wood,1),0,.3,0); const lid=Box(1.12,.18,.72,MAT.dwood,1); b.add(lid,0,.68,0); b.add(Box(.15,.2,.05,MAT.gold),0,.5,.37); COL.circle(x,z,.6,y+.8); return b; }

/* ---------- cemitério e cripta ---------- */
function buildCemetery(){
  const L=LOC.cemit, y=L._h; const half=20;
  // muro em pedaços curtos que acompanham o chão; onde o rio passa, o muro para (não entra na água)
  const seco=(x,z)=>!inWater(x,z) && terrainH(x,z)>WATER_Y+.35;
  const wallSeg=(ax,az,bx,bz)=>{ const len=Math.hypot(bx-ax,bz-az), ry=-Math.atan2(bz-az,bx-ax), k=Math.max(1,Math.round(len/2.5)), sl=len/k;
    for(let i=0;i<k;i++){ const u0=i/k, u1=(i+1)/k, um=(i+.5)/k;
      const x0=ax+(bx-ax)*u0, z0=az+(bz-az)*u0, x1=ax+(bx-ax)*u1, z1=az+(bz-az)*u1, px=ax+(bx-ax)*um, pz=az+(bz-az)*um;
      if(!seco(x0,z0)||!seco(x1,z1)||!seco(px,pz)) continue;
      const gy=Math.min(terrainH(x0,z0),terrainH(x1,z1),terrainH(px,pz)); // pé do muro no ponto mais baixo: não fica flutuando
      if(PROP.tem('muro_pedra')) muro(px,gy-.2,pz,ry,sl+.1,1.6,.6);
      else { const m=Box(sl+.06,1.3+(terrainH(px,pz)-gy),.5,MAT.stone,1.5); m.position.set(px,gy+(1.3+(terrainH(px,pz)-gy))/2-.1,pz); m.rotation.y=ry; m.castShadow=true; STATIC.add(m); }
      COL.box(Math.min(x0,x1)-.25,Math.max(x0,x1)+.25,Math.min(z0,z1)-.25,Math.max(z0,z1)+.25,gy+1.2); } };
  wallSeg(L.x-half,L.z-half,L.x+half,L.z-half); wallSeg(L.x-half,L.z+half,L.x-3,L.z+half); wallSeg(L.x+3,L.z+half,L.x+half,L.z+half);
  wallSeg(L.x-half,L.z-half,L.x-half,L.z+half); wallSeg(L.x+half,L.z-half,L.x+half,L.z+half);
  const r=rng(44);
  for(let i=0;i<46;i++){ const x=L.x-16+(i%8)*4+(r()-.5), z=L.z-14+Math.floor(i/8)*4.4+(r()-.5); if(Math.hypot(x-L.x-10,z-L.z+10)<6) continue;
    const gy=terrainH(x,z); const kind=r(); if(inWater(x,z) || gy<WATER_Y+.3) continue;
    if(PROP.tem('lapide')){ PROP.alto('lapide',x,gy-.05,z,(r()-.5)*.4,1.1+r()*.4); COL.circle(x,z,.45,gy+1.2); continue; }
    if(kind<.6){ const t=Box(.8,1.1+r()*.5,.22,MAT.stone,1); t.position.set(x,gy+.5,z); t.rotation.set((r()-.5)*.2,(r()-.5)*.3,(r()-.5)*.2); t.castShadow=true; STATIC.add(t); }
    else { const a=Box(.15,1.5,.15,MAT.dstone); a.position.set(x,gy+.75,z); STATIC.add(a); const c=Box(.8,.15,.15,MAT.dstone); c.position.set(x,gy+1.1,z); STATIC.add(c); }
    const mound=Box(.9,.2,1.8,MAT.dark); mound.material=MAT.rock; mound.position.set(x,gy+.05,z+1.1); STATIC.add(mound);
    COL.circle(x,z,.45,gy+1.2); }
  // mausoléu / cripta (entrada da masmorra)
  const mx=L.x+10, mz=L.z-11, my=terrainH(mx,mz); const b=makeBuilder(mx,mz,my,0);
  b.box(0,-.5,7,6,4.5);
  if(PROP.tem('muro_pedra') && PROP.tem('arco_ruina')){ // mausoléu com os muros e o arco do Vitor
    muro(mx,my-.2,mz-3.3,0,7.4,5,1); muro(mx-3.3,my-.2,mz-.5,Math.PI/2,6,5,1); muro(mx+3.3,my-.2,mz-.5,Math.PI/2,6,5,1);
    const p=b.world(0,0,2.6); PROP.caixa('arco_ruina',p.x,my-.2,p.z,0,6.6,5.4,1.6);
    b.add(Box(6.6,.5,6,MAT.dstone),0,4.6,-.5);
  } else {
  b.add(Box(7,4.5,6,MAT.dstone),0,2.25,-.5);
  b.add(new THREE.Mesh(new THREE.ConeGeometry(5,2.4,4),MAT.dstone),0,5.7,-.5).rotation.y=Math.PI/4;
  for(const s of [-1,1]) b.add(Cyl(.35,.4,4,8,MAT.stone),s*2,2,3); b.add(Box(5,.6,1,MAT.stone),0,4.2,3); }
  b.add(Box(2.4,3.2,.1,MAT.dark),0,1.6,2.56,0,false);
  const p=glowSprite(0x7c3aed,4,.5); p.position.copy(b.world(0,1.6,2.8)); scene.add(p);
  INTER.push({id:'crypt', kind:'portal', to:'dungeon', ...xyz(b.world(0,1,3.6)), r:2.8, label:'Cripta de Valdren'});
  PTS.crypt=b.world(0,0,5);
  for(const [x,z] of [[L.x-3,L.z+half+1],[L.x+3,L.z+half+1]]) torchPost(x,z,2.6);
  const t=VEGM.mesh('dead', ()=>new THREE.Mesh(VEG.geo.dead, new THREE.MeshStandardMaterial({vertexColors:true}))); t.position.set(L.x-12,terrainH(L.x-12,L.z+8),L.z+8); t.scale.setScalar(1.3); t.castShadow=true; STATIC.add(t);
  NOVEG.push({x:L.x,z:L.z,r:24});
  INTER.push({id:'shadowflower1', kind:'herb', item:'shadowflower', x:L.x-14,y:terrainH(L.x-14,L.z-14),z:L.z-14, r:2.2, cool:0, respawn:300, night:true, label:'Flor-de-sombra'});
}

/* ---------- campo de batalha ---------- */
function buildBattlefield(){
  const L=LOC.campo; const r=rng(99);
  for(let i=0;i<34;i++){ const a=r()*TAU, d=r()*L.r*.9; const x=L.x+Math.cos(a)*d, z=L.z+Math.sin(a)*d; const y=terrainH(x,z); const k=r();
    if(k<.35){ const s=Box(.08,1.3,.02,MAT.metal); s.position.set(x,y+.5,z); s.rotation.set((r()-.5)*.5,r()*3,(r()-.5)*.5); STATIC.add(s); const gd=Box(.35,.05,.06,MAT.metal); gd.position.set(x,y+1.1,z); gd.rotation.copy(s.rotation); STATIC.add(gd); }
    else if(k<.55){ const sh=Cyl(.45,.45,.06,12,MAT.dwood); sh.position.set(x,y+.1,z); sh.rotation.set(Math.PI/2+(r()-.5)*.6,0,r()*3); STATIC.add(sh); }
    else if(k<.72 && PROP.tem('estandarte')){ PROP.alto('estandarte',x,y-.05,z,r()*TAU,3.4); COL.circle(x,z,.15,99); }
    else if(k<.72){ const p=Cyl(.06,.06,4,5,MAT.dwood); p.position.set(x,y+2,z); p.rotation.z=(r()-.5)*.3; STATIC.add(p); const f=Box(1.2,.9,.02,MAT.blackcloth); f.position.set(x+.6,y+3.4,z); f.userData.keep=false; STATIC.add(f); COL.circle(x,z,.15,99); }
    else if(k<.85){ for(let j=0;j<3;j++){ const bone=Box(.08,.5,.08,MAT.bone); bone.position.set(x+(r()-.5),y+.05,z+(r()-.5)); bone.rotation.set(Math.PI/2,r()*3,0); STATIC.add(bone);} const sk=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),MAT.bone); sk.position.set(x,y+.12,z); STATIC.add(sk); }
    else if(PROP.tem('carroca')){ PROP.alto('carroca',x,y-.05,z,r()*TAU,1.6); COL.circle(x,z,1.3,y+1.2); }
    else { const c=Box(2.6,.8,1.4,MAT.dwood); c.position.set(x,y+.6,z); c.rotation.set(0,r()*3,.25); c.castShadow=true; STATIC.add(c); const wh=Cyl(.6,.6,.12,12,MAT.dwood); wh.rotation.x=Math.PI/2; wh.position.set(x+.8,y+.4,z+.8); STATIC.add(wh); COL.circle(x,z,1.3,y+1.2); }
  }
  // tenda rasgada com o diário
  const x=L.x+4, z=L.z+3, y=terrainH(x,z); const b=makeBuilder(x,z,y,0);
  if(!PROP.alto('tenda',x,y-.05,z,.8,3)){ const tent=new THREE.Mesh(new THREE.ConeGeometry(2.6,3,4,1,true),MAT.canvas); tent.rotation.y=Math.PI/4; b.add(tent,0,1.5,0); } COL.circle(x,z,1.7,y+2.5);
  b.add(Box(.6,.25,.4,MAT.dwood),2.4,.12,1); INTER.push({id:'soldier_journal', kind:'clue', x:x+2.4,y:y+.4,z:z+1, r:2.4, label:'Bolsa de um soldado', quest:'mq', item:'q_journal'});
  campfire(L.x-8,L.z-6,{id:'camp_battle'}); FIRES[FIRES.length-1].on=false;
  NOVEG.push({x:L.x,z:L.z,r:L.r});
}

/* ---------- ruínas (com passagem secreta) ---------- */
function buildRuins(){
  const L=LOC.ruinas, y=L._h; const r=rng(17);
  const seg=(x,z,w,h,ry)=>{ if(PROP.tem('muro_pedra')) muro(x,terrainH(x,z)-.2,z,ry,w,h,1.2);
    else { const m=Box(w,h,1.2,MAT.stone); m.position.set(x,terrainH(x,z)+h/2-.2,z); m.rotation.y=ry; m.castShadow=true; STATIC.add(m); }
    const c=Math.abs(Math.cos(ry)), s=Math.abs(Math.sin(ry)); const hw=(w*c+1.2*s)/2, hd=(w*s+1.2*c)/2; COL.box(x-hw,x+hw,z-hd,z+hd,terrainH(x,z)+h-.2); };
  // salão em ruínas 24x18
  const cx=L.x, cz=L.z;
  seg(cx-12,cz,1.2*1,5.5,Math.PI/2);
  for(let i=0;i<5;i++){ seg(cx-12,cz-9+i*4.5,3.8,2+r()*4,Math.PI/2); seg(cx+12,cz-9+i*4.5,3.8,1.5+r()*5,Math.PI/2); }
  for(let i=0;i<6;i++){ if(i===2||i===3) continue; seg(cx-10+i*4,cz+9,3.8,1.5+r()*3,0); }
  // parede do fundo com passagem secreta
  seg(cx-9,cz-9,6,6,0); seg(cx+9,cz-9,6,5,0); seg(cx-3.2,cz-9,1.8,6,0); seg(cx+3.2,cz-9,1.8,6,0);
  let secret=Box(4.6,5.8,1.2,MAT.stone); secret.position.set(cx,y+2.7,cz-9); secret.castShadow=true;
  { const m=PROP.mesh('muro_pedra'); if(m){ const t=PROP.tam('muro_pedra'); m.scale.set(1.2/t.w,5.8,4.6/t.d); m.rotation.y=Math.PI/2; const g=new THREE.Group(); m.position.y=-2.9; g.add(m); g.position.copy(secret.position); secret=g; } }
  scene.add(secret);
  const secretCol=COL.box(cx-2.3,cx+2.3,cz-9.6,cz-8.4,y+6,y-2);
  // câmara secreta atrás da parede
  seg(cx-3.4,cz-13,1.2,4,Math.PI/2); seg(cx+3.4,cz-13,1.2,4,Math.PI/2); seg(cx-3.4,cz-12,1.2,4,Math.PI/2); seg(cx+3.4,cz-12,1.2,4,Math.PI/2); seg(cx,cz-16,8,4,0);
  chestMesh(cx,cz-13.5,terrainH(cx,cz-13.5));
  INTER.push({id:'chest_ruins', kind:'chest', x:cx,y:terrainH(cx,cz-13.5)+.5,z:cz-13.5, r:2.2, label:'Baú do Tesouro Real', loot:[['q_map1',1],['goldcup',1],['p_hp2',1]], gold:60, secretFlag:'map1'});
  // alavanca escondida atrás de uma coluna
  for(let i=0;i<7;i++){ const px=cx-8+i*2.7, pz=cz+(i%2?3:-3); const h=i%3===0?1.5:5.5;
    if(PROP.tem('arco_ruina') && i%3!==0){ if(i%2) PROP.caixa('arco_ruina',px,terrainH(px,pz)-.1,pz,0,2.6,h,1.1); else muro(px,terrainH(px,pz)-.1,pz,0,1.4,h,1.2); }
    else if(PROP.tem('muro_pedra')) muro(px,terrainH(px,pz)-.1,pz,0,1.4,h,1.2);
    else { const col=Cyl(.55,.65,h,10,MAT.stone); col.position.set(px,terrainH(px,pz)+h/2,pz); col.castShadow=true; STATIC.add(col); }
    COL.circle(px,pz,.65,terrainH(px,pz)+h); }
  if(PROP.tem('muro_pedra')) muro(cx+5,y-.3,cz+6,0,5,1.3,1.1); else { const fallen=Cyl(.55,.55,5,10,MAT.stone); fallen.rotation.z=Math.PI/2; fallen.position.set(cx+5,y+.5,cz+6); STATIC.add(fallen); } COL.box(cx+2.5,cx+7.5,cz+5.4,cz+6.6,y+1);
  const lx=cx+11.2, lz=cz-7.5; const lv=new THREE.Group(); const base=Box(.4,.3,.2,MAT.metal); lv.add(base); const arm=Box(.08,.7,.08,MAT.metal); arm.position.y=.35; lv.add(arm); lv.position.set(lx,terrainH(lx,lz)+1.4,lz); lv.rotation.z=.5; scene.add(lv);
  INTER.push({id:'lever', kind:'lever', x:lx,y:terrainH(lx,lz)+1.4,z:lz, r:2.2, label:'Pedra solta com uma alavanca', obj:lv, secret, secretCol});
  // estátua quebrada e piso
  if(!PROP.tem('estandarte')){ const st=Box(1.4,3.4,1,MAT.stone); st.position.set(cx-6,y+1.7,cz-4); STATIC.add(st); } else PROP.chao('estandarte',cx-6,cz-4,3.6,.4); COL.circle(cx-6,cz-4,.9,y+3.4);
  const fl=Box(22,.15,16,MAT.stone,3); fl.position.set(cx,y+.02,cz); fl.receiveShadow=true; STATIC.add(fl);
  torchPost(cx-4,cz+11,2.4); torchPost(cx+4,cz+11,2.4);
  NOVEG.push({x:cx,z:cz,r:22});
  for(const [ax,az] of [[cx+16,cz+4],[cx-17,cz-6]]) NODES.push(makeNode('herb',ax,az,'mush_blue'));
}

/* ---------- acampamento dos bandidos ---------- */
function buildBanditCamp(){
  const L=LOC.acamp; const y=L._h;
  for(let i=0;i<26;i++){ const a=i/26*TAU; if(Math.abs(angDiff(a,.35))<.32) continue; const x=L.x+Math.cos(a)*20, z=L.z+Math.sin(a)*20; const h=3+((i*13)%3)*.4;
    if(PROP.tem('cerca_madeira')){ const t=PROP.tam('cerca_madeira'); PROP.caixa('cerca_madeira',x,terrainH(x,z)-.1,z,-a,t.w*2.2,2.2,4.9); COL.circle(x,z,.75,99); continue; }
    const p=Cyl(.25,.3,h,6,MAT.dwood); p.position.set(x,terrainH(x,z)+h/2-.2,z); p.castShadow=true; STATIC.add(p); const tip=new THREE.Mesh(new THREE.ConeGeometry(.3,.5,6),MAT.dwood); tip.position.set(x,terrainH(x,z)+h,z); STATIC.add(tip); COL.circle(x,z,.75,99); }
  for(const [ox,oz,ry] of [[-8,-6,0],[6,-9,1],[-10,6,2],[9,7,.5]]){ const x=L.x+ox, z=L.z+oz, ty=terrainH(x,z);
    if(PROP.alto('tenda',x,ty-.05,z,ry,2.9)){ COL.circle(x,z,1.6,ty+2.4); continue; }
    const t=new THREE.Mesh(new THREE.ConeGeometry(2.4,2.8,4,1,true),ox<0?MAT.canvas:MAT.cloth); t.position.set(x,ty+1.4,z); t.rotation.y=ry; t.castShadow=true; STATIC.add(t); COL.circle(x,z,1.6,ty+2.4); }
  campfire(L.x,L.z,{id:'camp_bandit'}); torchPost(L.x+16,L.z+9); torchPost(L.x+13,L.z+14);
  for(let i=0;i<6;i++) crate(L.x-4+(i%3)*1.1,L.z+10+Math.floor(i/3)*1.1,1);
  // torre de vigia
  if(PROP.tem('torre_vigia')){ const x=L.x+12, z=L.z-12; PROP.chao('torre_vigia',x,z,7.5,.3); COL.circle(x,z,1.9,99); }
  else { const x=L.x+12, z=L.z-12, ty=terrainH(x,z), b=makeBuilder(x,z,ty,0); for(const [a,c] of [[-1.2,-1.2],[1.2,-1.2],[-1.2,1.2],[1.2,1.2]]){ b.add(Cyl(.15,.18,5,6,MAT.dwood),a,2.5,c); COL.circle(x+a,z+c,.2,99); } b.add(Box(3,.2,3,MAT.wood),0,5,0); const r=new THREE.Mesh(new THREE.ConeGeometry(2.3,1.4,4),MAT.thatch); r.rotation.y=Math.PI/4; b.add(r,0,6.6,0); }
  const cx=L.x-6, cz=L.z-12; chestMesh(cx,cz,terrainH(cx,cz));
  INTER.push({id:'chest_garrek', kind:'chest', x:cx,y:terrainH(cx,cz)+.5,z:cz, r:2.2, label:'Baú do Garrek', lock:'k_garrek', loot:[['w_shadow',1],['gem_ruby',1],['p_hp2',2]], gold:120});
  INTER.push({id:'clue_ledger', kind:'clue', x:L.x+7,y:terrainH(L.x+7,L.z-7)+.6,z:L.z-7, r:2.2, label:'Papéis sobre um barril', quest:'sq_supplies', item:'q_ledger'});
  barrel(L.x+7,L.z-7);
  NOVEG.push({x:L.x,z:L.z,r:22});
}

/* ---------- picos de ferro e caverna do troll ---------- */
function makeNode(kind,x,z,item){
  const y=terrainH(x,z); let mesh;
  if(kind==='ore'){ mesh=new THREE.Group(); const rk=new THREE.Mesh(new THREE.DodecahedronGeometry(1,0),MAT.rock); rk.scale.set(1.2,.8,1); mesh.add(rk);
    const cm=new THREE.MeshStandardMaterial({color:item==='silver_ore'?0xdfe7ef:0xb0643a, metalness:.8, roughness:.3, emissive:item==='silver_ore'?0x334455:0x331100});
    for(let i=0;i<5;i++){ const c=new THREE.Mesh(new THREE.OctahedronGeometry(.22,0),cm); c.position.set((R()-.5)*1.4,.2+R()*.5,(R()-.5)*1.2); mesh.add(c); }
    COL.circle(x,z,1.1,y+1);
  } else {
    mesh=new THREE.Group(); const col=item==='mush_blue'?0x3b82f6: item==='shadowflower'?0xa855f7:0xdc2626;
    for(let i=0;i<4;i++){ const st=Cyl(.02,.03,.5,4,MAT.leaf); st.position.set((R()-.5)*.6,.25,(R()-.5)*.6); mesh.add(st);
      const fl=item==='mush_blue'? new THREE.Mesh(new THREE.SphereGeometry(.14,8,5,0,TAU,0,Math.PI/2), new THREE.MeshStandardMaterial({color:col, emissive:col, emissiveIntensity:.35})) : new THREE.Mesh(new THREE.IcosahedronGeometry(.09,0), new THREE.MeshStandardMaterial({color:col, emissive:col, emissiveIntensity:.4}));
      fl.position.set(st.position.x,.5,st.position.z); mesh.add(fl); }
  }
  mesh.position.set(x,y,z); mesh.traverse(o=>{ if(o.isMesh){ o.castShadow=true; } }); scene.add(mesh);
  const n={kind, x,y,z, item, mesh, cool:0, respawn:kind==='ore'?300:240};
  INTER.push({id:'node'+NODES.length+kind, kind:kind==='ore'?'ore':'herb', node:n, item, x,y:y+.6,z, r:2.4, label:kind==='ore'?(item==='silver_ore'?'Veio de Prata':'Veio de Ferro'):ITEMS[item].name});
  return n;
}
function buildMountains(){
  const r=rng(55);
  for(let i=0;i<22;i++){ const a=r()*TAU, d=20+r()*70; const x=170+Math.cos(a)*d, z=-150+Math.sin(a)*d; if(Math.abs(x)>270||Math.abs(z)>270) continue; if(slopeAt(x,z)>1) continue; NODES.push(makeNode('ore',x,z,r()<.25?'silver_ore':'iron_ore')); }
  // caverna do troll: arco de rocha
  const L=LOC.caverna, y=L._h; const b=makeBuilder(L.x,L.z,y,0);
  const rocks=[[-5,0,3.5,4],[5,0,3.5,4],[-3.5,6,2.8,3],[3.5,6,2.8,3],[0,7.2,4,2.4],[-7,-4,4,5],[7,-4,4,5],[0,-6,6,6]];
  for(const [ox,oy,s,sy] of rocks){ const m=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),MAT.rock); m.scale.y=sy/s; b.add(m,ox,oy,-4); }
  b.add(Box(7,7,.1,MAT.dark),0,3,-3.2,0,false);
  for(const [ox,oz,rr] of [[-5,-4,3.6],[5,-4,3.6],[-7,-8,4],[7,-8,4],[0,-10,6]]) COL.circle(L.x+ox,L.z+oz,rr,99);
  for(let i=0;i<4;i++) NODES.push(makeNode('ore',L.x-8+i*5,L.z+3+(i%2)*3,i===2?'silver_ore':'iron_ore'));
  for(let i=0;i<8;i++){ const bn=Box(.08,.5,.08,MAT.bone); bn.position.set(L.x+(R()-.5)*8,y+.05,L.z+(R()-.5)*6); bn.rotation.set(Math.PI/2,R()*3,0); STATIC.add(bn); }
  NOVEG.push({x:L.x,z:L.z,r:14});
}

/* ---------- floresta: ervas, toca, ninho ---------- */
function buildForest(){
  const r=rng(66);
  for(let i=0;i<26;i++){ const a=r()*TAU, d=r()*80; const x=LOC.floresta.x+Math.cos(a)*d, z=LOC.floresta.z+Math.sin(a)*d; if(terrainH(x,z)<.5) continue; NODES.push(makeNode('herb',x,z,r()<.62?'herb_red':'mush_blue')); }
  for(let i=0;i<10;i++){ const a=r()*TAU, d=r()*30; const x=-150+Math.cos(a)*(45+d), z=118+Math.sin(a)*(45+d); if(terrainH(x,z)<.5) continue; NODES.push(makeNode('herb',x,z,'herb_red')); }
  for(let i=0;i<4;i++){ const a=r()*TAU, d=10+r()*40; const x=LOC.floresta.x+Math.cos(a)*d, z=LOC.floresta.z+Math.sin(a)*d; INTER.push({id:'sf'+i, kind:'herb', item:'shadowflower', x,y:terrainH(x,z),z, r:2.2, cool:0, respawn:300, night:true, label:'Flor-de-sombra'}); }
  // ninho das aranhas: teias
  const N=LOC.ninho; for(let i=0;i<9;i++){ const a=i/9*TAU; const x=N.x+Math.cos(a)*(6+r()*6), z=N.z+Math.sin(a)*(6+r()*6); const w=new THREE.Mesh(new THREE.PlaneGeometry(3,3), new THREE.MeshBasicMaterial({color:0xe5e7eb, transparent:true, opacity:.22, side:THREE.DoubleSide, depthWrite:false}));
    w.position.set(x,terrainH(x,z)+1.6,z); w.rotation.set(r()*.5,r()*3,0); scene.add(w); }
  for(let i=0;i<5;i++){ const c=new THREE.Mesh(new THREE.SphereGeometry(.4+r()*.3,8,6), new THREE.MeshStandardMaterial({color:0xe7e5e4, roughness:1})); const x=N.x+(r()-.5)*10, z=N.z+(r()-.5)*10; c.scale.y=1.4; c.position.set(x,terrainH(x,z)+.5,z); STATIC.add(c); }
  PTS.lia={x:N.x+3, z:N.z+2};
  // toca dos lobos
  PTS.den={x:-178, z:-20};
  for(let i=0;i<6;i++){ const bn=Box(.08,.6,.08,MAT.bone); bn.position.set(PTS.den.x+(R()-.5)*6,terrainH(PTS.den.x,PTS.den.z)+.05,PTS.den.z+(R()-.5)*6); bn.rotation.set(Math.PI/2,R()*3,0); STATIC.add(bn); }
  campfire(-60,-20,{id:'camp_road1'}); campfire(40,-100,{id:'camp_road2'});
}

/* ---------- encruzilhada ---------- */
function buildCrossroad(){
  const L=LOC.encruz, y=L._h, b=makeBuilder(L.x+3,L.z+3,groundAt(L.x+3,L.z+3),0);
  COL.circle(L.x+3,L.z+3,.2,99);
  const dirs=[['Fortaleza',0],['Campo',Math.PI/2],['Ruínas',-2.4],['Ponte Velha',Math.PI]];
  if(PROP.alto('placa_caminho',L.x+3,b.y,L.z+3,.6,3.2)){} else { b.add(Cyl(.12,.14,3,6,MAT.dwood),0,1.5,0); dirs.forEach(([n,a],i)=>{ const s=Box(1.4,.3,.06,MAT.wood,1); s.position.set(Math.sin(a)*.6,2.6-i*.35,Math.cos(a)*-.6); s.rotation.y=a+Math.PI/2; b.g.add(s); }); }
  INTER.push({id:'sign', kind:'sign', x:L.x+3,y:y+2,z:L.z+3, r:2.4, label:'Placa da Encruzilhada'});
  // carroça do viajante
  const cb=makeBuilder(L.x-7,L.z+2,groundAt(L.x-7,L.z+2),1);
  cb.box(0,0,2.2,3.6,1.6);
  if(PROP.alto('carroca',L.x-7,cb.y,L.z+2,Math.PI/2,1.7)){ PTS.traveler=cb.world(0,0,-2.6); return; }
  cb.add(Box(2.2,.9,3.6,MAT.wood),0,1,0);
  const cov=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,3.4,12,1,true,0,Math.PI),MAT.canvas); cov.rotation.z=Math.PI/2; cov.rotation.y=Math.PI/2; cb.add(cov,0,1.5,0);
  for(const [a,c] of [[-1.15,-1.1],[1.15,-1.1],[-1.15,1.1],[1.15,1.1]]){ const w=Cyl(.5,.5,.12,12,MAT.dwood); w.rotation.z=Math.PI/2; cb.add(w,a,.5,c); }
  PTS.traveler=cb.world(0,0,-2.6);
}

/* ---------- fortaleza sombria ---------- */
function buildFortress(){
  const L=LOC.fortaleza, y=L._h, cx=L.x, cz=L.z;
  const minx=cx-40, maxx=cx+40, minz=cz-30, maxz=cz+30, H=10, T=2.4;
  const MURO=PROP.tem('muro_pedra');
  const wall=(x0,z0,x1,z1)=>{ const w=Math.max(x1-x0,T), d=Math.max(z1-z0,T);
    COL.box((x0+x1)/2-w/2,(x0+x1)/2+w/2,(z0+z1)/2-d/2,(z0+z1)/2+d/2,y+H);
    if(MURO){ // trechos do muro do Vitor, com 12 m de altura, saindo de baixo do chão
      const len=Math.max(w,d), ao=w>d, k=Math.max(1,Math.round(len/14));
      for(let i=0;i<k;i++){ const u=(i+.5)/k; const px=ao?x0+(x1-x0)*u:(x0+x1)/2, pz=ao?(z0+z1)/2:z0+(z1-z0)*u; muro(px,y-2.5,pz,ao?0:Math.PI/2,len/k+.3,H+3,T+.6); }
      return; }
    const m=Box(w,H+14,d,MAT.dstone,3); m.position.set((x0+x1)/2,y+H/2-1-7,(z0+z1)/2); m.castShadow=true; STATIC.add(m);
    // ameias
    const n=Math.floor(Math.max(w,d)/2.4); for(let i=0;i<n;i++){ if(i%2) continue; const t=i/(n-1||1); const bx=x0+(x1-x0)*t, bz=z0+(z1-z0)*t; const bm=Box(1.2,1.2,T,MAT.dstone); bm.position.set(w>d?bx:(x0+x1)/2,y+H-.4,w>d?(z0+z1)/2:bz); if(w<=d) bm.rotation.y=Math.PI/2; STATIC.add(bm); } };
  wall(minx,minz,maxx,minz); wall(minx,minz,minx,maxz); wall(maxx,minz,maxx,maxz);
  wall(minx,maxz,cx-5,maxz); wall(cx+5,maxz,maxx,maxz);
  for(const [tx,tz] of [[minx,minz],[maxx,minz],[minx,maxz],[maxx,maxz],[cx-7,maxz],[cx+7,maxz]]){
    if(PROP.tem('torre_vigia')){ PROP.caixa('torre_vigia',tx,y-2,tz,0,10,19,10); COL.circle(tx,tz,4.6,y+15); continue; }
    const tw=Cyl(4,4.8,29,12,MAT.dstone); tw.position.set(tx,y+6.5-7,tz); tw.castShadow=true; STATIC.add(tw); COL.circle(tx,tz,4.6,y+15);
    const cap=new THREE.Mesh(new THREE.ConeGeometry(5,5,10),MAT.dstone); cap.position.set(tx,y+16.5,tz); STATIC.add(cap); }
  // portão (levadiço)
  const gate=new THREE.Group(); for(let i=0;i<7;i++){ const bar=Box(.25,8,.25,MAT.metal); bar.position.set(-3.6+i*1.2,4,0); gate.add(bar); } for(let j=0;j<4;j++){ const bar=Box(8.4,.25,.25,MAT.metal); bar.position.set(0,1+j*2.2,0); gate.add(bar); }
  gate.position.set(cx,y-.2,maxz); gate.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); scene.add(gate);
  const gateCol=COL.box(cx-5,cx+5,maxz-1.4,maxz+1.4,y+12);
  INTER.push({id:'fort_gate', kind:'gate', x:cx,y:y+2,z:maxz+2.6, r:4, label:'Portão da Fortaleza', obj:gate, col:gateCol, baseY:y-.2});
  // fortaleza interna (torre de menagem)
  const kx=cx, kz=minz+10; COL.box(kx-14,kx+14,kz-7,kz+7,y+20);
  if(MURO && PROP.tem('torre_vigia')){ // torre de menagem: quatro muros altos e duas torres
    muro(kx,y-2,kz+7,0,28,22,2.4); muro(kx,y-2,kz-7,0,28,22,2.4); muro(kx-14,y-2,kz,Math.PI/2,14,22,2.4); muro(kx+14,y-2,kz,Math.PI/2,14,22,2.4);
    const tampa=Box(28,1,14,MAT.dstone,3); tampa.position.set(kx,y+19.6,kz); STATIC.add(tampa);
    for(const s of [-1,1]){ PROP.caixa('torre_vigia',kx+s*13,y-2,kz,0,7,32,7); COL.circle(kx+s*13,kz,3,y+28); }
    if(PROP.tem('arco_ruina')) PROP.caixa('arco_ruina',kx,y-.2,kz+7.6,0,6,7,1.6);
  } else {
  const keep=Box(28,30,14,MAT.dstone,3); keep.position.set(kx,y+5,kz); keep.castShadow=true; STATIC.add(keep);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(15,10,4),MAT.dstone); roof.rotation.y=Math.PI/4; roof.position.set(kx,y+25,kz); STATIC.add(roof);
  for(const s of [-1,1]){ const sp=Cyl(2.6,3,38,10,MAT.dstone); sp.position.set(kx+s*13,y+9,kz); STATIC.add(sp); COL.circle(kx+s*13,kz,3,y+28); const c=new THREE.Mesh(new THREE.ConeGeometry(3.4,6,8),MAT.dstone); c.position.set(kx+s*13,y+31,kz); STATIC.add(c); }
  }
  const door=Box(4,6,.2,MAT.dark); door.position.set(kx,y+3,kz+7.05); STATIC.add(door);
  // altar do Coração Sombrio
  const al=Box(2.4,1.1,1.6,MAT.dstone); al.position.set(kx,y+.55,kz+10); al.castShadow=true; STATIC.add(al); COL.box(kx-1.2,kx+1.2,kz+9.2,kz+10.8,y+1.1);
  const heart=new THREE.Mesh(new THREE.IcosahedronGeometry(.45,1), new THREE.MeshStandardMaterial({color:0x6b0f1a, emissive:0xb91c1c, emissiveIntensity:1.2, roughness:.3}));
  heart.position.set(kx,y+1.7,kz+10); scene.add(heart); const hg=glowSprite(0xdc2626,4,.8); hg.position.copy(heart.position); scene.add(hg);
  ANIM.push({type:'heart', obj:heart, glow:hg});
  INTER.push({id:'dark_heart', kind:'altar', x:kx,y:y+1.5,z:kz+10, r:3, label:'O Coração Sombrio', obj:heart, glow:hg});
  LIGHTS.push({pos:new THREE.Vector3(kx,y+2,kz+10), color:0xdc2626, base:3, range:16});
  PTS.dragon={x:cx, z:cz+2}; PTS.fortGate={x:cx, z:maxz+5};
  // braseiros e estandartes
  for(const [bx,bz] of [[cx-6,maxz+5],[cx+6,maxz+5],[cx-14,cz+10],[cx+14,cz+10],[cx-14,cz-8],[cx+14,cz-8]]){ const yy=groundAt(bx,bz); const st=Cyl(.5,.3,1.1,8,MAT.metal); st.position.set(bx,yy+.55,bz); STATIC.add(st); COL.circle(bx,bz,.5,yy+1.1); addFire(new THREE.Vector3(bx,yy+1.15,bz),1.1,{power:2.6,range:18}); }
  for(const s of [-1,1]){ if(PROP.alto('estandarte',cx+s*9,y-.1,maxz+2.4,0,6.5)) continue; const ban=Box(2.6,6,.06,MAT.blackcloth); ban.position.set(cx+s*9,y+5,maxz+1.3); STATIC.add(ban); }
  const fl=Box(78,.2,58,MAT.dstone,3); fl.position.set(cx,y+.02,cz); fl.receiveShadow=true; STATIC.add(fl);
  NOVEG.push({x:cx,z:cz,r:55});
}

/* ---------- masmorra: Catacumbas de Valdren ---------- */
const DUNGEON = {map:[
  "#####################",
  "#E....#.....#.......#",
  "#.....#..S..#.......#",
  "#..S..+.....#...B...#",
  "#.....#.S...#.......#",
  "###+#####.###.......#",
  "#.....#.....#.......#",
  "#.S...+..S..D.......#",
  "#.....#.....#...C...#",
  "#.K...###.###########",
  "#.....#.....#########",
  "###.###..S..#########",
  "#.....+.....#########",
  "#..S..#..C..#########",
  "#.....#.....#########",
  "#####################"], cell:4, spawns:[], boss:null, entry:null};
function buildDungeon(){
  const D=DUNGEON, c=D.cell, H=4.6; const rows=D.map.length, cols=D.map[0].length;
  const at=(i,j)=>({x:DX+i*c, z:j*c});
  const floor=Box(cols*c,.2,rows*c,MAT.dstone,3); floor.position.set(DX+(cols-1)*c/2,-.1,(rows-1)*c/2); floor.receiveShadow=true; STATIC.add(floor);
  const ceil=Box(cols*c,.3,rows*c,MAT.dstone,3); ceil.position.set(DX+(cols-1)*c/2,H+.15,(rows-1)*c/2); STATIC.add(ceil);
  COL.plat(DX-c, DX+cols*c, -c, rows*c, 0);
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
    const ch=D.map[j][i]; const p=at(i,j);
    if(ch==='#'){
      const open=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{ const r=D.map[j+b]; return r && r[i+a] && r[i+a]!=='#'; });
      if(!open) continue;
      const w=Box(c,H,c,MAT.stone,2); w.position.set(p.x,H/2,p.z); w.castShadow=true; STATIC.add(w); COL.box(p.x-c/2,p.x+c/2,p.z-c/2,p.z+c/2,H+5,-5);
    } else {
      if(ch==='E'){ D.entry=p; const pg=glowSprite(0x7c3aed,4,.6); pg.position.set(p.x-1.5,1.5,p.z); scene.add(pg);
        INTER.push({id:'dungeon_exit', kind:'portal', to:'world', x:p.x-1.2,y:1,z:p.z, r:2.4, label:'Saída da Cripta'}); }
      if(ch==='S') D.spawns.push(p);
      if(ch==='B') D.boss=p;
      if(ch==='K'){ chestMesh(p.x,p.z,0); INTER.push({id:'chest_key', kind:'chest', x:p.x,y:.5,z:p.z, r:2.2, label:'Baú Antigo', loot:[['k_rusty',1],['p_hp',2],['bone',2]], gold:20}); }
      if(ch==='C'){ chestMesh(p.x,p.z,0); INTER.push({id:'chest_d'+i+j, kind:'chest', x:p.x,y:.5,z:p.z, r:2.2, label:'Baú das Catacumbas', loot:[['p_hp2',1],['gem_amber',1],['silver_ore',2]], gold:45}); }
      if(ch==='D'){ const door=Box(.4,H,c,MAT.metal); door.position.set(p.x,H/2,p.z); scene.add(door); const col=COL.box(p.x-.6,p.x+.6,p.z-c/2,p.z+c/2,H+5,-5);
        INTER.push({id:'dungeon_door', kind:'door', lock:'k_rusty', x:p.x-1.6,y:1.5,z:p.z, r:3, label:'Porta de Ferro', obj:door, col}); }
      // tochas nas paredes vizinhas
      if((i*7+j*3)%9===0){ for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ if(D.map[j+b] && D.map[j+b][i+a]==='#'){ const tx=p.x+a*(c/2-.25), tz=p.z+b*(c/2-.25); const br=Box(.15,.5,.15,MAT.metal); br.position.set(tx,2.4,tz); STATIC.add(br); addFire(new THREE.Vector3(tx,2.7,tz),.6,{smoke:false,power:2.4,range:13}); break; } } }
      if((i*5+j*11)%13===0){ const bn=Box(.08,.5,.08,MAT.bone); bn.position.set(p.x+(R()-.5)*2,.05,p.z+(R()-.5)*2); bn.rotation.set(Math.PI/2,R()*3,0); STATIC.add(bn); }
    }
  }
  const bp=D.boss; for(const s of [-1,1]){ const th=Box(2,3,1,MAT.gold); th.material=MAT.dstone; th.position.set(bp.x+s*5,1.5,bp.z-8); STATIC.add(th); COL.box(bp.x+s*5-1.1,bp.x+s*5+1.1,bp.z-8.6,bp.z-7.4,H+5,-5); }
  const throne=Box(2.4,3.6,1.6,MAT.dstone); throne.position.set(bp.x,1.8,bp.z-9); STATIC.add(throne); COL.box(bp.x-1.3,bp.x+1.3,bp.z-9.9,bp.z-8.1,H+5,-5);
  LIGHTS.push({pos:new THREE.Vector3(bp.x,3,bp.z), color:0x9d4edd, base:2.5, range:22, zone:'dungeon'});
}

/* ---------- partículas de fumaça (pool) ---------- */
const SMOKE=[];
function buildSmokePool(){ for(let i=0;i<(IS_TOUCH?40:80);i++){ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.smoke, transparent:true, depthWrite:false, opacity:0, color:0x9a9a9a})); s.visible=false; scene.add(s); SMOKE.push({s,life:0,vx:0,vy:0,vz:0}); } }
function emitSmoke(pos, scale=1){ const p=SMOKE.find(q=>q.life<=0); if(!p) return; p.life=3+R()*2; p.max=p.life; p.s.position.copy(pos); p.vx=(R()-.5)*.3+SHARED_U.uWind.value*4; p.vy=.9+R()*.5; p.vz=(R()-.5)*.3; p.sc=scale; p.s.visible=true; }

/* ---------- construir tudo ---------- */
function buildWorld(progress){
  const steps=[
    ['Texturas', ()=>{ buildTextures(); buildMaterials(); }],
    ['Relevo', ()=>buildHeightmap()],
    ['Terreno', ()=>buildTerrain()],
    ['Água e céu', ()=>{ buildWater(); buildSky(); buildSmokePool(); }],
    ['Vila de Ponte Velha', ()=>{ VEG.geo=treeGeometries(); buildVillage(); buildBridge(); buildFarm(); buildLake(); buildTower(); }],
    ['Cemitério e campo de batalha', ()=>{ buildCemetery(); buildBattlefield(); }],
    ['Ruínas e acampamento', ()=>{ buildRuins(); buildBanditCamp(); buildCrossroad(); }],
    ['Montanhas e floresta', ()=>{ buildMountains(); buildForest(); }],
    ['Fortaleza Sombria', ()=>buildFortress()],
    ['Catacumbas', ()=>buildDungeon()],
    ['Vegetação', ()=>placeVegetation()],
    ['Otimizando', ()=>{ PROP.monta(); WORLD.batches=batchStatic(); }]
  ];
  return steps;
}

/* ---- 04b_veg.js ---- */
/* ==========================================================================
   Vegetação realista: árvores, arbustos e pedras.
   Cada tipo tem versão de perto (detalhada) e de longe (leve); a troca é
   feita conforme o jogador anda. Sem os arquivos, fica a vegetação antiga.
   De perto: o .glb original (modelos/pinheiro.glb...) se existir; senão a
   versão reduzida antiga (vegetacao/pinheiro.bin). De longe: a versão leve
   antiga (_lo); a distância da troca se ajusta ao peso do .glb.
   ========================================================================== */
// lê um atributo compactado (KHR_mesh_quantization, normalizado) como número real:
// o three r128 não desfaz a normalização em getX()
function leAttr(A){ if(!A) return null; const a=A.array, it=A.itemSize; let k=1;
  if(A.normalized){ k = a instanceof Int8Array?127: a instanceof Uint8Array?255: a instanceof Int16Array?32767: a instanceof Uint16Array?65535: 1; }
  return (i,c)=>Math.max(-1, a[i*it+c]/k); }
function mergeGLB(root){
  root.updateMatrixWorld(true);
  const groups=[]; const byMat=new Map(); let tris=0;
  root.traverse(o=>{ if(!o.isMesh) return; const g0=o.geometry; const mats=[].concat(o.material);
    let g=g0.index? g0.toNonIndexed() : g0.clone();
    for(const nm of ['position','normal','uv','color']){ const A=g.attributes[nm]; if(A && (A.normalized || !(A.array instanceof Float32Array))){ const f=leAttr(A), n=A.count, it=A.itemSize, out=new Float32Array(n*it); for(let i=0;i<n;i++) for(let c=0;c<it;c++) out[i*it+c]=f(i,c); g.setAttribute(nm,new THREE.BufferAttribute(out,it)); } }
    g.applyMatrix4(o.matrixWorld); if(!g.attributes.normal) g.computeVertexNormals(); else g.attributes.normal.array.length && g.normalizeNormals();
    const ranges = g0.groups && g0.groups.length && Array.isArray(o.material) ? g0.groups : [{start:0,count:g.attributes.position.count,materialIndex:0}];
    for(const rg of ranges){ const m=mats[rg.materialIndex||0]||mats[0]; if(!byMat.has(m)){ byMat.set(m,groups.length); groups.push({m,parts:[]}); }
      groups[byMat.get(m)].parts.push({g, start:rg.start, count:Math.min(rg.count, g.attributes.position.count-rg.start)}); } });
  let total=0; for(const G of groups) for(const p of G.parts) total+=p.count;
  const pos=new Float32Array(total*3), nrm=new Float32Array(total*3), uv=new Float32Array(total*2), col=new Float32Array(total*3).fill(1);
  const out=new THREE.BufferGeometry(); let o=0; let anyCol=false;
  groups.forEach((G,mi)=>{ const s0=o;
    for(const p of G.parts){ const P=p.g.attributes.position, N=p.g.attributes.normal, U=p.g.attributes.uv, C=p.g.attributes.color;
      for(let i=p.start;i<p.start+p.count;i++,o++){ pos[o*3]=P.getX(i); pos[o*3+1]=P.getY(i); pos[o*3+2]=P.getZ(i);
        nrm[o*3]=N.getX(i); nrm[o*3+1]=N.getY(i); nrm[o*3+2]=N.getZ(i);
        if(U){ uv[o*2]=U.getX(i); uv[o*2+1]=U.getY(i); }
        if(C){ anyCol=true; col[o*3]=C.getX(i); col[o*3+1]=C.getY(i); col[o*3+2]=C.getZ(i); } } }
    out.addGroup(s0, o-s0, mi); });
  tris=total/3;
  // base no chão, centro no meio, altura 1
  let minY=1e9,maxY=-1e9,minX=1e9,maxX=-1e9,minZ=1e9,maxZ=-1e9;
  for(let i=0;i<total;i++){ const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2]; if(y<minY)minY=y; if(y>maxY)maxY=y; if(x<minX)minX=x; if(x>maxX)maxX=x; if(z<minZ)minZ=z; if(z>maxZ)maxZ=z; }
  const h=(maxY-minY)||1, cx=(minX+maxX)/2, cz=(minZ+maxZ)/2;
  for(let i=0;i<total;i++){ pos[i*3]=(pos[i*3]-cx)/h; pos[i*3+1]=(pos[i*3+1]-minY)/h; pos[i*3+2]=(pos[i*3+2]-cz)/h; }
  out.setAttribute('position',new THREE.BufferAttribute(pos,3)); out.setAttribute('normal',new THREE.BufferAttribute(nrm,3)); out.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  if(anyCol) out.setAttribute('color',new THREE.BufferAttribute(col,3));
  const mats=groups.map(G=>{ const m=G.m||{}; return {map:m.map, normalMap:m.normalMap, color:m.color?m.color.getHex():0xffffff, roughness:m.roughness, alphaTest:m.alphaTest||(m.transparent&&m.map?.4:0), vertexColors:anyCol}; });
  if(mats.length===1) out.clearGroups();
  return {geo:out, mats, tris:Math.round(tris), size:{w:(maxX-minX)/h, d:(maxZ-minZ)/h}};
}
/* ---------- foto do modelo para longe (impostor) ----------
   Ao carregar, a árvore é desenhada de 8 ângulos numa imagem (fundo transparente).
   Longe do jogador cada árvore vira uma placa com a foto do ângulo certo:
   2 triângulos em vez de dezenas de milhares, com a aparência do próprio modelo. */
const FOTO={ V:8, PX:256, luz:{value:new THREE.Vector3(1,1,1)},
  de(name, geo, mat){
    try{
      const V=this.V, PX=this.PX; geo.computeBoundingBox(); const bb=geo.boundingBox; const L=Math.max(bb.max.x-bb.min.x, bb.max.z-bb.min.z)*1.04, H=(bb.max.y-bb.min.y)*1.02;
      const rt=new THREE.WebGLRenderTarget(PX*V, Math.round(PX*H/L)>0?PX*Math.max(1,Math.round(H/L)):PX, {format:THREE.RGBAFormat});
      // sem mipmap: no celular a árvore fica pequena na tela, o mipmap mistura a folhagem com o fundo transparente e o teste de alfa apagava as folhas (sobrava só o tronco fino)
      rt.texture.generateMipmaps=false; rt.texture.minFilter=THREE.LinearFilter; rt.texture.magFilter=THREE.LinearFilter;
      const cena=new THREE.Scene(); cena.add(new THREE.HemisphereLight(0xffffff,0x6a6050,.95)); const sol=new THREE.DirectionalLight(0xfff4e0,1.3); sol.position.set(.4,1,.6); cena.add(sol);
      const m=new THREE.Mesh(geo, Array.isArray(mat)?mat.map(x=>x.clone()):mat.clone()); [].concat(m.material).forEach(x=>{ x.onBeforeCompile=()=>{}; x.customProgramCacheKey=()=>'foto'; }); cena.add(m);
      const meia=(bb.max.y-bb.min.y)/2+H*.01; const cam=new THREE.OrthographicCamera(-L/2,L/2,meia,-meia,-50,50);
      const corAnt=renderer.getClearColor(new THREE.Color()).getHex(), aAnt=renderer.getClearAlpha(), tm=renderer.toneMapping, sh=renderer.shadowMap.autoUpdate;
      renderer.setRenderTarget(rt); renderer.setClearColor(0x000000,0); renderer.clear(); renderer.shadowMap.autoUpdate=false;
      const W=rt.width, Hh=rt.height;
      for(let k=0;k<V;k++){ const a=k/V*TAU; cam.position.set(Math.sin(a)*10, (bb.min.y+bb.max.y)/2, Math.cos(a)*10); cam.lookAt(0,(bb.min.y+bb.max.y)/2,0);
        rt.viewport.set(k*PX,0,PX,Hh); rt.scissor.set(k*PX,0,PX,Hh); rt.scissorTest=true; renderer.setRenderTarget(rt); renderer.render(cena,cam); }
      rt.scissorTest=false; renderer.setRenderTarget(null); renderer.setClearColor(corAnt,aAnt); renderer.shadowMap.autoUpdate=sh;
      console.info('foto de longe', name, W+'x'+Hh); FOTO._rt=rt;
      return {tex:rt.texture, L, H, y0:bb.min.y-H*.01, y1:bb.max.y+H*.01};
    }catch(e){ console.error('foto de longe', name, e); return null; }
  },
  malha(f, n){
    const g=new THREE.PlaneGeometry(1,1); g.translate(0,.5,0);
    const mat=new THREE.MeshBasicMaterial({map:f.tex, alphaTest:.3, side:THREE.DoubleSide, transparent:false});
    const U={uV:{value:this.V}, uL:{value:f.L}, uY0:{value:f.y0}, uY1:{value:f.y1}, uLuz:this.luz};
    mat.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,U);
      sh.vertexShader='uniform float uV; uniform float uL; uniform float uY0; uniform float uY1; varying float vF;\n'+sh.vertexShader
        .replace('#include <uv_vertex>','#include <uv_vertex>')
        .replace('#include <project_vertex>',`
        vec3 c = instanceMatrix[3].xyz; float sc = length(instanceMatrix[0].xyz);
        float yaw = atan(instanceMatrix[0].z, instanceMatrix[0].x);
        vec2 d = normalize(cameraPosition.xz - c.xz + vec2(1e-4));
        vec3 rgt = vec3(d.y,0.0,-d.x);
        float ym = (uY0+uY1)*.5*sc; vec3 mid = c + vec3(0.0,ym,0.0);
        vec3 toC = normalize(cameraPosition - mid); vec3 up = normalize(cross(toC, rgt)); // vista de cima: a foto deita para encarar a câmera
        vec3 wp = mid + rgt*(position.x*uL*sc) + up*((uY0 + position.y*(uY1-uY0))*sc - ym);
        float ang = atan(d.x, d.y) + yaw;
        vF = mod(floor(ang/6.2831853*uV + 0.5), uV);
        vec4 mvPosition = viewMatrix*vec4(wp,1.0); gl_Position = projectionMatrix*mvPosition;`);
      sh.fragmentShader='uniform float uV; uniform vec3 uLuz; varying float vF;\n'+sh.fragmentShader
        .replace('#include <map_fragment>',`vec4 texelColor = texture2D(map, vec2((vF + vUv.x)/uV, vUv.y)); diffuseColor *= texelColor; diffuseColor.rgb *= uLuz;`); };
    mat.customProgramCacheKey=()=>'foto-longe';
    const im=new THREE.InstancedMesh(g,mat,n); im.castShadow=false; im.receiveShadow=false; im.frustumCulled=false; im.count=0; scene.add(im); return im; },
  // brilho das fotos acompanha o dia e a noite
  atualiza(){ if(!SKY.sun) return; const k=Math.min(1.1, (SKY.sun.intensity*.5+SKY.hemi.intensity*.75+.08)*.86); this.luz.value.set(k,k*.99,k*.95); }
};
const VEGM = {
  R: 60, lx: 1e9, lz: 1e9, sets: [], cache: {}, glb: {},
  // tipo → variantes [arquivo, altura em metros, (só para itens que passam no teste)]
  KINDS: { pine:[['pinheiro',11]], oak:[['carvalho',8.5],['arvore_redonda',7.5]], dead:[['arvore_morta',7]],
           bush:[['tufo_grama',1.5],['arbusto',1.1]], rock:[['pedra_media',1.15],['rocha_grande',1.25,it=>it.s>2.2]] },
  has(name){ return !!this.glb[name] || ASSETS.has('veg_'+name); },
  // detalhes espalhados pela natureza perto das árvores e pedras (só aparecem se o .glb existir)
  // [arquivo, altura em m, perto de quê, 1 a cada N, distância min-max, escala min-max]
  DECOR: [
    ['tronco_caido', .55, ['pine','oak'], 9, [2.5,5], [.8,1.2]],
    ['toco',         .5,  ['pine','oak','dead'], 7, [1.5,4], [.8,1.3]],
    ['cogumelos',    .15, ['oak','pine'], 4, [.8,2.5], [.8,1.6]],
    ['flor_sombra',  .4,  ['dead'], 3, [1,3], [.8,1.3]],
    ['seixos',       .3,  ['rock'], 3, [1.5,3.5], [.8,1.5]],
  ],
  decor(lists){
    const r=rng(777), d=new THREE.Object3D();
    for(const [name,H,near,every,[d0,d1],[s0,s1]] of this.DECOR){
      if(!this.glb[name]) continue;
      const items=[];
      for(const k of near) (lists[k]||[]).forEach((t,i)=>{ if(i%every) return;
        const a=r()*TAU, dd=d0+r()*(d1-d0), x=t.x+Math.cos(a)*dd, z=t.z+Math.sin(a)*dd; const y=terrainH(x,z); if(y<.3 || roadDist(x,z)<4) return;
        items.push({x,y:y-.03,z,s:s0+r()*(s1-s0),ry:r()*TAU}); });
      if(!items.length) continue;
      const g=this.geo(name,H), G=this.glb[name]; const im=new THREE.InstancedMesh(g,this.mat('decor',g),items.length); im.castShadow=H>.3; im.receiveShadow=true; im.frustumCulled=false; im.count=0; scene.add(im);
      const M=new Float32Array(items.length*16); items.forEach((it,i)=>{ d.position.set(it.x,it.y,it.z); d.rotation.set(0,it.ry,0); d.scale.setScalar(it.s); d.updateMatrix(); M.set(d.matrix.elements,i*16); });
      if(name==='tronco_caido'||name==='toco') for(const it of items) COL.circle(it.x,it.z,name==='toco'?.35*it.s:.5*it.s,it.y+H*it.s,'rock');
      this.sets.push({t:'decor', items, M, R:Math.max(25, Math.min(50, 50*Math.sqrt(6000/Math.max(1,G.tris)))), hi:im, lo:null});
    }
  },
  // lê os .glb de vegetação antes de montar o mundo (geo() precisa deles na hora)
  async loadGLB(){
    const names=new Set(); for(const vs of Object.values(this.KINDS)) for(const v of vs){ names.add(v[0]); names.add(v[0]+'_lo'); } for(const v of this.DECOR) names.add(v[0]);
    for(const n of PROP.NOMES) names.add(n);
    // um de cada vez: abrir vários juntos estoura a memória do celular
    for(const n of [...names].filter(n=>ASSETS.isModel(n))){
      try{ await this.readGLB(n); }catch(err){ console.error('vegetação',n,err); ASSETS.errors[n]=String(err&&err.message||err).slice(0,80); }
      await new Promise(r=>setTimeout(r,0)); }
  },
  async readGLB(name){
    const buf=await ASSETS.buffer(name); const gltf=await new Promise((res,rej)=>MODELS.loader().parse(buf,'',res,rej));
    this.glb[name]=mergeGLB(gltf.scene); const G=this.glb[name];
    console.info('vegetação', name, G.tris+' triângulos', G.mats.length+' material(is)');
  },
  geo(name, H){
    const key=name+'@'+H; if(this.cache[key]) return this.cache[key];
    if(this.glb[name]){ const g=this.glb[name].geo.clone(); g.scale(H,H,H); g.computeBoundingSphere(); g.userData={glb:name}; return this.cache[key]=g; }
    const b=ASSETS.get('veg_'+name); if(!b) return null;
    const dv=new DataView(b.buffer); const nv=dv.getUint32(0,true), ni=dv.getUint32(4,true); const pad=n=>n+((4-n%4)%4);
    const g=new THREE.BufferGeometry();
    if(ni===0 && b.length>=12 && (dv.getUint32(8,true)&2)){ // v2: posição em 16 bits, uv do atlas, sem índice
      let o=12; const q=new Int16Array(b.buffer.slice(o,o+nv*6)); o+=pad(nv*6);
      const nrm=new Int8Array(b.buffer.slice(o,o+nv*3)); o+=pad(nv*3);
      const uv=new Uint16Array(b.buffer.slice(o,o+nv*4));
      const pos=new Float32Array(nv*3); for(let i=0;i<pos.length;i++) pos[i]=q[i]/32767*H;
      g.setAttribute('position',new THREE.BufferAttribute(pos,3));
      g.setAttribute('normal',new THREE.BufferAttribute(nrm,3,true));
      g.setAttribute('uv',new THREE.BufferAttribute(uv,2,true));
      g.userData.tex=name;
    } else { // v1: posição float, cor por vértice, com índice
      let o=8;
      const pos=new Float32Array(b.buffer.slice(o,o+nv*12)); o+=nv*12;
      const nrm=new Int8Array(b.buffer.slice(o,o+nv*3)); o+=pad(nv*3);
      const col=new Uint8Array(b.buffer.slice(o,o+nv*3)); o+=pad(nv*3);
      const idx=new Uint16Array(b.buffer.slice(o,o+ni*2));
      for(let i=0;i<pos.length;i++) pos[i]*=H;
      g.setAttribute('position',new THREE.BufferAttribute(pos,3));
      g.setAttribute('normal',new THREE.BufferAttribute(nrm,3,true));
      g.setAttribute('color',new THREE.BufferAttribute(col,3,true));
      g.setIndex(new THREE.BufferAttribute(idx,1));
    }
    if(g.computeBoundingSphere) g.computeBoundingSphere();
    return this.cache[key]=g;
  },
  // usado por treeGeometries(): troca as geometrias procedurais pelas do Tripo (árvores avulsas da vila etc.)
  patch(out){
    for(const [t,vs] of Object.entries(this.KINDS)){ const g=this.geo(vs[0][0]+'_lo',vs[0][1]); if(g) out[t]=g; } // versão leve, com cor por vértice
    return out;
  },
  tex(name){ const u=ASSETS.url('veg_'+name+'_tex'); if(!u) return null; const t=new THREE.Texture(); const im=new Image();
    im.onload=()=>{ t.image=im; t.needsUpdate=true; }; im.src=u;
    t.anisotropy=Math.min(8, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 1); return t; },
  mat(t, g){
    if(g && g.userData && g.userData.glb){ // materiais originais do .glb (textura, relevo, recorte das folhas)
      const ms=this.glb[g.userData.glb].mats.map(o=>{ const m=new THREE.MeshStandardMaterial({map:o.map||null, normalMap:o.normalMap||null, color:o.color||0xffffff, roughness:o.roughness??.9, metalness:0, side:THREE.DoubleSide, alphaTest:o.alphaTest||0, vertexColors:!!o.vertexColors});
        if(t==='pine'||t==='oak') return windify(m,2.6,.04); if(t==='bush') return windify(m,.15,.1); return m; });
      return ms.length===1 ? ms[0] : ms;
    }
    const tx = g && g.userData && g.userData.tex ? this.tex(g.userData.tex) : null;
    const m=new THREE.MeshStandardMaterial(tx ? {map:tx, roughness:.92, metalness:0, side:THREE.DoubleSide, color:t==='dead'?0xb0aaa4:0xd4d4cc}
                                             : {vertexColors:true, roughness:.92, metalness:0, side:THREE.DoubleSide, color:t==='dead'?0xb0aaa4:0xd4d4cc});
    if(t==='pine'||t==='oak') return windify(m,2.6,.04);
    if(t==='bush') return windify(m,.15,.1);
    return m;
  },
  // árvore avulsa (vila, cemitério...): versão detalhada com textura; sem o arquivo, usa a antiga
  mesh(t, fallback){ const v=this.KINDS[t][0]; const g=this.geo(v[0],v[1]); if(!g) return fallback(); return new THREE.Mesh(g, this.mat(t,g)); },
  // troca suave entre a foto de longe e o modelo 3D: numa faixa de distância os dois aparecem
  // e um vai "dissolvendo" no outro com o mesmo padrão de pontinhos (nunca sobra buraco nem duplica)
  fade(mat, r0, r1, entra){
    const prev=mat.onBeforeCompile, key=mat.customProgramCacheKey;
    const U={uR0:{value:r0}, uR1:{value:r1}};
    mat.onBeforeCompile=(sh,r)=>{ if(prev) prev.call(mat,sh,r); Object.assign(sh.uniforms,U);
      sh.vertexShader='varying float vFd;\n'+sh.vertexShader.replace(/}\s*$/,`
        #ifdef USE_INSTANCING
          vFd = distance(cameraPosition.xz, instanceMatrix[3].xz);
        #else
          vFd = 0.0;
        #endif
      }`);
      sh.fragmentShader='uniform float uR0; uniform float uR1; varying float vFd;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`
        { float fa = smoothstep(uR0, uR1, vFd); ${entra?'fa = 1.0 - fa;':''}
          float th = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))));
          if(th >= fa) discard; }
        #include <clipping_planes_fragment>`); };
    const k0=key?key.call(mat):''; mat.customProgramCacheKey=()=>k0+(entra?'|fadeIn':'|fadeOut');
    mat.needsUpdate=true; return mat;
  },
  // chamado no fim de placeVegetation(): cria as malhas de perto/longe e esconde as antigas
  init(lists){
    this.sets.length=0; const d=new THREE.Object3D();
    for(const [t,vs] of Object.entries(this.KINDS)){
      const L=lists[t]; if(!L||!L.length||!this.has(vs[0][0])) continue;
      const cast=t!=='bush';
      // cada item vai para uma variante que existe (as com teste pegam primeiro os itens que passam)
      const av=vs.filter(v=>this.has(v[0])), plain=av.filter(v=>!v[2]), pick=new Map(av.map(v=>[v,[]]));
      L.forEach((it,i)=>{ const p=av.find(v=>v[2]&&v[2](it)); pick.get(p||plain[i%plain.length]).push(it); });
      for(const [[name,H],items] of pick){
        if(!items.length) continue;
        const hiG=this.geo(name,H); const G=this.glb[name];
        // de longe: versão leve antiga; sem ela, o próprio .glb se for leve, senão some de longe
        const loG=this.geo(name+'_lo',H) || (!G || G.tris<=3000 ? hiG : null);
        // sem versão leve: de longe vira uma "foto" do próprio modelo (8 ângulos) numa placa que gira para a câmera
        const foto = !loG && G && (t==='pine'||t==='oak'||t==='dead') ? FOTO.de(name,hiG,this.mat(t,hiG)) : null;
        // com a versão de longe (_lo) do pacote, a detalhada só aparece perto
        const R=G ? (this.glb[name+'_lo'] ? 32 : Math.max(28, Math.min(this.R, this.R*Math.sqrt(12000/Math.max(1,G.tris))))) : this.R;
        const Rf = foto ? ({low:14,medium:20,high:26,ultra:34}[SET.quality]||24) : 0;
        const mk=g=>{ const im=new THREE.InstancedMesh(g,this.mat(t,g),items.length); im.castShadow=cast; im.receiveShadow=true; im.frustumCulled=false; im.count=0; scene.add(im); return im; };
        const M=new Float32Array(items.length*16);
        items.forEach((it,i)=>{ d.position.set(it.x,it.y,it.z); d.rotation.set(0,it.ry,0); d.scale.setScalar(it.s); d.updateMatrix(); M.set(d.matrix.elements,i*16); });
        const RR=foto?Rf:R, B=foto?Math.max(4,RR*.25):Math.max(4,RR*.15), hi=mk(hiG), lo=loG?mk(loG):foto?FOTO.malha(foto,items.length):null;
        if(lo){ this.fade(hi.material, RR-B, RR+B, true); this.fade(lo.material, RR-B, RR+B, false); }
        this.sets.push({t, items, M, R:RR, B:lo?B:0, hi, lo});
      }
      if(VEG[t]){ scene.remove(VEG[t]); VEG[t].count=0; }
    }
    try{ this.decor(lists); }catch(e){ console.error('detalhes', e); }
    this.lx=1e9; this.lz=1e9;
  },
  refresh(px,pz){
    if(px===undefined){ px=this.lx<1e8?this.lx:0; pz=this.lz<1e8?this.lz:0; }
    this.lx=px; this.lz=pz;
    for(const S of this.sets){
      // na faixa de troca a árvore entra nas duas listas (com folga, pois a lista só é refeita a cada 6 m andados e a câmera fica atrás do jogador)
      const mg=S.B?S.B+5:0, Rh=S.R+mg, Rl=Math.max(0,S.R-mg), Rh2=Rh*Rh, Rl2=Rl*Rl;
      const n=Math.max(1,Math.floor(S.items.length*Q.trees)); let h=0,l=0; const ha=S.hi.instanceMatrix.array, la=S.lo?S.lo.instanceMatrix.array:null;
      for(let i=0;i<n;i++){ const it=S.items[i]; const dx=it.x-px, dz=it.z-pz, d2=dx*dx+dz*dz; const src=S.M.subarray(i*16,i*16+16);
        if(d2<Rh2) ha.set(src,(h++)*16); if(la && d2>=Rl2) la.set(src,(l++)*16); }
      S.hi.count=h; S.hi.instanceMatrix.needsUpdate=true; if(S.lo){ S.lo.count=l; S.lo.instanceMatrix.needsUpdate=true; }
    }
  },
  update(px,pz){ FOTO.atualiza(); if(this.sets.length && Math.hypot(px-this.lx,pz-this.lz)>3) this.refresh(px,pz); if(Math.hypot(px-(this.px||1e9),pz-(this.pz||1e9))>10){ this.px=px; this.pz=pz; PROP.update(px,pz); } },
};

/* ---- 05_models.js ---- */
/* ============================================================
   MODELOS 3D: humanoides, quadrúpedes, aranha, dragão, armas
   ============================================================ */
/* ---------- objetos e construções com os modelos do Vitor (pacote de gráficos) ----------
   Cada modelo vem do .glb com altura 1 e base no chão (mergeGLB). Sem o arquivo baixado,
   quem chama usa a forma antiga como reserva. */
const PROP={
  NOMES:'barril caixote bau fogueira poste_tocha cerca_madeira carroca poco placa_caminho tenda estandarte lapide casa_aldeia muro_pedra torre_vigia arco_ruina'.split(' '),
  mats:{}, n:0, lotes:new Map(), grupos:[], BLOCO:60, LONGE:170,
  SEM_SOMBRA:['barril','caixote','bau','fogueira','lapide','poste_tocha','estandarte','placa_caminho','cerca_madeira'], // pequenos: sombra não compensa
  tem(n){ return !!VEGM.glb[n]; },
  tam(n){ return VEGM.glb[n].size; },          // {w,d} com altura 1
  mat(n){ return this.mats[n]||(this.mats[n]=VEGM.mat('prop',{userData:{glb:n}})); },
  mesh(n){ if(!this.tem(n)) return null; const m=new THREE.Mesh(VEGM.glb[n].geo,this.mat(n)); m.castShadow=true; m.receiveShadow=true; return m; },
  // tamanho exato em metros: W no eixo x do modelo, H de altura, D no eixo z do modelo
  // guarda para desenhar junto (um lote por modelo a cada bloco de 60 m); devolve true
  caixa(n,x,y,z,ry,W,H,D){ if(!this.tem(n)) return null; const t=this.tam(n);
    const k=n+'|'+Math.floor(x/this.BLOCO)+','+Math.floor(z/this.BLOCO);
    if(!this.lotes.has(k)) this.lotes.set(k,{n,L:[]}); this.lotes.get(k).L.push([x,y,z,ry||0,W/t.w,H,D/t.d,Math.max(W,H,D)]); this.n++; return true; },
  // no fim do carregamento: cria as malhas em lote (a geometria é a mesma, só muda a posição de cada um)
  monta(){ const d=new THREE.Object3D();
    for(const {n,L} of this.lotes.values()){ const G=VEGM.glb[n].geo; const g=new THREE.BufferGeometry();
      for(const a in G.attributes) g.setAttribute(a,G.attributes[a]); // mesmos dados na placa de vídeo
      const im=new THREE.InstancedMesh(g,this.mat(n),L.length); let cx=0,cz=0,cy=0;
      L.forEach((t,i)=>{ d.position.set(t[0],t[1],t[2]); d.rotation.set(0,t[3],0); d.scale.set(t[4],t[5],t[6]); d.updateMatrix(); im.setMatrixAt(i,d.matrix); cx+=t[0]; cy+=t[1]; cz+=t[2]; });
      cx/=L.length; cy/=L.length; cz/=L.length; let r=0; for(const t of L) r=Math.max(r,Math.hypot(t[0]-cx,t[1]-cy,t[2]-cz)+t[7]);
      g.boundingSphere=new THREE.Sphere(new THREE.Vector3(cx,cy,cz),r); // para o corte do que está fora da tela
      im.castShadow=!this.SEM_SOMBRA.includes(n); im.receiveShadow=true; scene.add(im); this.grupos.push({im,x:cx,z:cz,r}); }
    this.lotes.clear(); },
  // lotes longe do jogador não são desenhados
  update(px,pz){ for(const G of this.grupos){ const v=Math.hypot(G.x-px,G.z-pz)-G.r<this.LONGE; if(G.im.visible!==v) G.im.visible=v; } },
  // proporção original, pela altura
  alto(n,x,y,z,ry,H){ const t=this.tem(n)&&this.tam(n); return t ? this.caixa(n,x,y,z,ry,t.w*H,H,t.d*H) : null; },
  chao(n,x,z,H,ry,col){ const y=groundAt(x,z); const m=this.alto(n,x,y,z,ry==null?R()*TAU:ry,H); if(m && col) COL.circle(x,z,col,y+H); return m; },
};
// material invisível: as formas antigas ficam só como colisão quando o modelo novo existe
const OCULTO=new THREE.MeshBasicMaterial({visible:false});
// muro_pedra no lugar de uma caixa (len no eixo x da caixa girada ry): o comprimento do modelo é o eixo z dele
function muro(x,y,z,ry,len,h,esp){ return PROP.caixa('muro_pedra',x,y,z,ry+Math.PI/2,esp,h,len); }
function stdMat(c,o={}){ return new THREE.MeshStandardMaterial(Object.assign({color:c, roughness:.75}, o)); }
/* ---------- texturas de material (metal martelado, couro, tecido) ---------- */
const MTEX={};
function matTex(kind){
  if(MTEX[kind]) return MTEX[kind];
  const t=canvasTex(256,(g,s)=>{
    const r=rng(kind.length*77+s);
    if(kind==='metal'){ g.fillStyle='#d8d8d8'; g.fillRect(0,0,s,s);
      for(let i=0;i<1600;i++){ const v=180+Math.floor(r()*75); g.fillStyle=`rgba(${v},${v},${v},${.25+r()*.35})`; g.beginPath(); g.arc(r()*s,r()*s,1+r()*5,0,TAU); g.fill(); }
      g.lineWidth=1; for(let i=0;i<140;i++){ const x=r()*s,y=r()*s,l=6+r()*40,a=r()*TAU; g.strokeStyle=`rgba(${r()<.5?255:70},${r()<.5?255:70},${r()<.5?255:70},${.12+r()*.25})`; g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l); g.stroke(); }
      for(let i=0;i<26;i++){ g.fillStyle=`rgba(90,60,40,${.1+r()*.2})`; g.beginPath(); g.arc(r()*s,r()*s,3+r()*14,0,TAU); g.fill(); } }
    else if(kind==='leather'){ g.fillStyle='#cfc6bc'; g.fillRect(0,0,s,s);
      for(let i=0;i<3000;i++){ const v=150+Math.floor(r()*100); g.fillStyle=`rgba(${v},${v-8},${v-16},.35)`; g.fillRect(r()*s,r()*s,1+r()*3,1+r()*2); }
      g.strokeStyle='rgba(60,40,30,.35)'; for(let i=0;i<40;i++){ g.beginPath(); let x=r()*s,y=r()*s; g.moveTo(x,y); for(let k=0;k<4;k++){ x+=(r()-.5)*30; y+=(r()-.5)*30; g.lineTo(x,y); } g.stroke(); }
      g.strokeStyle='rgba(40,28,20,.55)'; g.setLineDash([4,4]); g.lineWidth=1.5; g.strokeRect(10,10,s-20,s-20); g.setLineDash([]); }
    else if(kind==='cloth'){ g.fillStyle='#d4d0ca'; g.fillRect(0,0,s,s);
      for(let y=0;y<s;y+=2){ g.fillStyle=`rgba(255,255,255,${.06+r()*.08})`; g.fillRect(0,y,s,1); }
      for(let x=0;x<s;x+=2){ g.fillStyle=`rgba(0,0,0,${.05+r()*.07})`; g.fillRect(x,0,1,s); }
      for(let i=0;i<60;i++){ g.fillStyle=`rgba(40,30,25,${.06+r()*.12})`; g.beginPath(); g.ellipse(r()*s,r()*s,4+r()*20,2+r()*10,r()*TAU,0,TAU); g.fill(); } }
    else if(kind==='skin'){ g.fillStyle='#e6e0dc'; g.fillRect(0,0,s,s); for(let i=0;i<2500;i++){ const v=200+Math.floor(r()*55); g.fillStyle=`rgba(${v},${v-10},${v-14},.25)`; g.fillRect(r()*s,r()*s,1.5,1.5); } }
  },kind==='cloth'?2:1);
  MTEX[kind]=t; return t;
}
function bumpOf(kind){ return matTex(kind); }

/* ---------- armas ---------- */
function weaponMesh(kind, scale=1){
  const g=new THREE.Group();
  const steel=stdMat(0xb9c1c8,{metalness:.92,roughness:.24,map:matTex('metal'),bumpMap:bumpOf('metal'),bumpScale:.004});
  const dark=stdMat(0x2a2622,{metalness:.7,roughness:.45,map:matTex('metal')});
  const brass=stdMat(0xb08d57,{metalness:.9,roughness:.3});
  const wood=stdMat(0x5a3a22,{map:matTex('leather'),roughness:.8}); const wrap=stdMat(0x3a2418,{map:matTex('leather'),roughness:.9});
  const add=(m,x,y,z)=>{ m.position.set(x,y,z); m.castShadow=true; g.add(m); return m; };
  const blade=(len,w,tip)=>{ // lâmina com fio, sulco central e ponta
    const sh=new THREE.Shape(); sh.moveTo(-w/2,0); sh.lineTo(-w/2,len); sh.lineTo(0,len+tip); sh.lineTo(w/2,len); sh.lineTo(w/2,0); sh.lineTo(-w/2,0);
    const geo=new THREE.ExtrudeGeometry(sh,{depth:.012,bevelEnabled:true,bevelThickness:.008,bevelSize:.012,bevelSegments:1}); geo.translate(0,0,-.006);
    const b=add(new THREE.Mesh(geo,steel),0,.1,0);
    const fuller=add(new THREE.Mesh(new THREE.BoxGeometry(w*.22,len*.72,.03),dark),0,.1+len*.4,0); return b; };
  switch(kind){
    case 'sword':
      blade(.88,.07,.12);
      add(new THREE.Mesh(new THREE.BoxGeometry(.3,.04,.05),dark),0,.1,0);
      for(const s of [-1,1]) add(new THREE.Mesh(new THREE.SphereGeometry(.028,8,6),brass),s*.155,.1,0);
      add(new THREE.Mesh(new THREE.CylinderGeometry(.025,.028,.19,8),wrap),0,-.01,0);
      for(let i=0;i<4;i++) add(new THREE.Mesh(new THREE.TorusGeometry(.028,.006,4,10),brass),0,-.08+i*.05,0).rotation.x=Math.PI/2;
      add(new THREE.Mesh(new THREE.SphereGeometry(.042,10,8),brass),0,-.12,0); break;
    case 'great':
      blade(1.4,.11,.16);
      add(new THREE.Mesh(new THREE.BoxGeometry(.46,.05,.07),dark),0,.1,0);
      for(const s of [-1,1]){ const q=add(new THREE.Mesh(new THREE.ConeGeometry(.03,.1,6),dark),s*.25,.12,0); q.rotation.z=-s*1.2; }
      add(new THREE.Mesh(new THREE.CylinderGeometry(.03,.034,.36,8),wrap),0,-.09,0);
      add(new THREE.Mesh(new THREE.OctahedronGeometry(.055,0),brass),0,-.3,0); break;
    case 'axe': {
      add(new THREE.Mesh(new THREE.CylinderGeometry(.032,.04,1.1,8),wood),0,.4,0);
      const sh=new THREE.Shape(); sh.moveTo(0,-.08); sh.quadraticCurveTo(.2,-.24,.3,-.2); sh.quadraticCurveTo(.24,0,.3,.2); sh.quadraticCurveTo(.2,.24,0,.08); sh.lineTo(0,-.08);
      const head=add(new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:true,bevelThickness:.01,bevelSize:.01,bevelSegments:1}),steel),.02,.85,-.015);
      add(new THREE.Mesh(new THREE.BoxGeometry(.09,.2,.07),dark),0,.85,0);
      for(let i=0;i<3;i++) add(new THREE.Mesh(new THREE.TorusGeometry(.04,.008,4,10),brass),0,.05+i*.06,0).rotation.x=Math.PI/2; break; }
    case 'club': add(new THREE.Mesh(new THREE.CylinderGeometry(.17,.07,1.4,9),stdMat(0x4a3420,{map:matTex('leather')})),0,.6,0);
      for(let i=0;i<9;i++){ const a=i*2.4; add(new THREE.Mesh(new THREE.ConeGeometry(.035,.14,5),steel),Math.cos(a)*.15,.75+i*.07,Math.sin(a)*.15).rotation.set(Math.sin(a)*1.4,0,-Math.cos(a)*1.4); }
      add(new THREE.Mesh(new THREE.TorusGeometry(.12,.02,5,12),dark),0,1.0,0).rotation.x=Math.PI/2; break;
    case 'spear': add(new THREE.Mesh(new THREE.CylinderGeometry(.025,.03,2.1,8),wood),0,.6,0);
      { const sh=new THREE.Shape(); sh.moveTo(-.05,0); sh.quadraticCurveTo(-.07,.15,0,.36); sh.quadraticCurveTo(.07,.15,.05,0); sh.lineTo(-.05,0);
        add(new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.012,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:1}),steel),0,1.62,-.006); }
      add(new THREE.Mesh(new THREE.CylinderGeometry(.03,.036,.1,8),brass),0,1.6,0);
      { const tas=add(new THREE.Mesh(new THREE.ConeGeometry(.05,.18,6),stdMat(0x7f1d1d,{side:THREE.DoubleSide})),0,1.48,0); tas.rotation.x=Math.PI; } break;
    case 'bow': { const c=new THREE.Mesh(new THREE.TorusGeometry(.55,.024,6,24,Math.PI*.9),wood); c.rotation.z=Math.PI/2+Math.PI*.05; add(c,0,.35,0);
      add(new THREE.Mesh(new THREE.CylinderGeometry(.034,.034,.16,8),wrap),-.55,.35,0);
      const s=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,1.05,3),stdMat(0xdddddd)); add(s,-.08,.35,0); break; }
    case 'staff': add(new THREE.Mesh(new THREE.CylinderGeometry(.03,.042,1.9,8),stdMat(0x3b1a5e,{map:matTex('leather')})),0,.45,0);
      for(let i=0;i<3;i++){ const c=add(new THREE.Mesh(new THREE.TorusGeometry(.09-i*.012,.012,5,14),brass),0,1.3+i*.06,0); c.rotation.x=Math.PI/2; }
      for(let i=0;i<4;i++){ const p=add(new THREE.Mesh(new THREE.ConeGeometry(.02,.22,4),brass),Math.cos(i*Math.PI/2)*.09,1.5,Math.sin(i*Math.PI/2)*.09); p.rotation.set(Math.sin(i*Math.PI/2)*-.4,0,Math.cos(i*Math.PI/2)*.4); }
      { const o=add(new THREE.Mesh(new THREE.IcosahedronGeometry(.12,1),new THREE.MeshBasicMaterial({color:0xc084fc})),0,1.5,0); o.add(glowSprite?glowSprite(0xb26bff,.9):new THREE.Group()); g.userData.orb=o; } break;
  }
  g.scale.setScalar(scale); return g;
}
/* escudo de cavaleiro (heater) com borda, umbo e brasão */
function heaterShield(face, trim, emblem, size=1){
  const g=new THREE.Group();
  const sh=new THREE.Shape(); sh.moveTo(-.34,.36); sh.lineTo(.34,.36); sh.lineTo(.34,.06); sh.quadraticCurveTo(.3,-.32,0,-.5); sh.quadraticCurveTo(-.3,-.32,-.34,.06); sh.lineTo(-.34,.36);
  const fm=stdMat(face,{metalness:.55,roughness:.5,map:matTex('metal'),bumpMap:bumpOf('metal'),bumpScale:.006});
  const body=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.04,bevelEnabled:true,bevelThickness:.02,bevelSize:.025,bevelSegments:2,curveSegments:10}),fm); body.position.z=-.03; g.add(body);
  const tm=stdMat(trim,{metalness:.9,roughness:.28});
  // borda
  const pts=sh.getPoints(24); for(let i=0;i<pts.length-1;i++){ const a=pts[i], b=pts[i+1]; const l=Math.hypot(b.x-a.x,b.y-a.y); if(l<1e-4) continue; const seg=new THREE.Mesh(new THREE.BoxGeometry(l+.01,.035,.03),tm); seg.position.set((a.x+b.x)/2,(a.y+b.y)/2,.035); seg.rotation.z=Math.atan2(b.y-a.y,b.x-a.x); g.add(seg); }
  // brasão: cruz flor-de-lis estilizada
  const em=stdMat(emblem,{metalness:.85,roughness:.3});
  const v=new THREE.Mesh(new THREE.BoxGeometry(.07,.62,.025),em); v.position.set(0,-.04,.04); g.add(v);
  const h=new THREE.Mesh(new THREE.BoxGeometry(.46,.07,.025),em); h.position.set(0,.14,.04); g.add(h);
  for(const [x,y] of [[0,.3],[-.21,.14],[.21,.14],[0,-.36]]){ const d=new THREE.Mesh(new THREE.OctahedronGeometry(.05,0),em); d.position.set(x,y,.045); d.scale.z=.4; g.add(d); }
  const boss=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8,0,TAU,0,Math.PI/2),tm); boss.rotation.x=Math.PI/2; boss.position.set(0,.14,.05); g.add(boss);
  for(const [x,y] of [[-.28,.3],[.28,.3],[-.27,0],[.27,0]]){ const r=new THREE.Mesh(new THREE.SphereGeometry(.018,6,5),tm); r.position.set(x,y,.045); g.add(r); }
  g.scale.setScalar(size); return g;
}

/* junta as peças fixas de cada parte do corpo por material: muito menos chamadas de desenho no celular */
function mergeRigPart(par){
  try{
    const buckets=new Map();
    for(const c of par.children){ if(!c.isMesh || c.children.length || !c.geometry || !c.geometry.attributes || !c.geometry.attributes.position) continue; c.updateMatrix();
      const k=c.material; if(!buckets.has(k)) buckets.set(k,[]); buckets.get(k).push(c); }
    for(const [mat,list] of buckets){ if(list.length<2) continue;
      const geo=mergeGeos(list.map(c=>({geo:c.geometry, matrix:c.matrix})),false);
      const m=new THREE.Mesh(geo,mat); m.castShadow=true; par.add(m); for(const c of list){ par.remove(c); c.geometry.dispose(); } }
  }catch(e){ /* sem fusão: continua funcionando, só mais pesado */ }
}
/* ---------- humanoide detalhado ----------
   look: body, head, armor, cape, hair, beard, longHair, hood, helm, hat, crown, horns, snout, snakes, tusks, apron, skirt,
         eyes, cyclops, skeletal, weapon, shield, carry, plate(armadura de placas), bare(peito nu), crest(penacho)  */
function createHumanoid(look, scale=1){
  if(look && look.model && MODELS.has(look.model)) return MODELS.rig(look.model, scale);
  const g=new THREE.Group(); const mats=[];
  const M=(c,o={})=>{ const m=stdMat(c,o); mats.push(m); return m; };
  const skel=!!look.skeletal;
  const metalLook = look.plate || look.helm || (!skel && look.shield && look.armor!=null && ((look.armor>>16)&255)<140 && Math.abs(((look.armor>>16)&255)-(look.armor&255))<40);
  const bodyM=M(look.body,{map:matTex(skel?'skin':'cloth'),roughness:.85});
  const armM = metalLook ? M(look.armor,{metalness:.78,roughness:.36,map:matTex('metal'),bumpMap:bumpOf('metal'),bumpScale:.005})
                         : M(look.armor,{roughness:.7,map:matTex('leather'),bumpMap:bumpOf('leather'),bumpScale:.004});
  const headM=M(look.head,{roughness:.62,map:matTex('skin')});
  const leatherM=M(0x3a2a1c,{map:matTex('leather'),roughness:.8});
  const trimM=M(metalLook?0xb08d57:0x6b5a3a,{metalness:.85,roughness:.32});
  const darkM=M(0x121212,{roughness:.6});
  const capeCol = look.cape!=null ? look.cape : null;
  const add=(par,m,x,y,z)=>{ m.position.set(x,y,z); par.add(m); return m; };
  const box=(w,h,d,mat)=>new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  const cyl=(rt,rb,h,mat,seg=10)=>new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat);
  const sph=(r,mat,ws=12,hs=8,tl=0,tlen=Math.PI)=>new THREE.Mesh(new THREE.SphereGeometry(r,ws,hs,0,TAU,tl,tlen),mat);
  const bare=!!look.bare;

  /* ---- pernas (pivô no quadril) ---- */
  const legW=skel?.1:.2;
  const leg=(x)=>{ const L=new THREE.Group(); L.position.set(x,.92,0); g.add(L);
    const S=new THREE.Group(); S.position.y=-.46; L.add(S); L.userData.shin=S;
    if(skel){ add(L,cyl(.045,.04,.44,bodyM,6),0,-.22,0); add(S,sph(.06,bodyM,8,6),0,0,0); add(S,cyl(.04,.035,.4,bodyM,6),0,-.22,0); add(S,box(.12,.06,.2,bodyM),0,-.43,.04); return L; }
    add(L,cyl(.12,.1,.46,bodyM),0,-.23,0);                                  // coxa
    if(metalLook){ const t=add(L,box(.24,.3,.06,armM),0,-.16,.1); t.rotation.x=-.08; }   // tasset
    const knee=add(S,sph(.085,metalLook?armM:leatherM,10,8),0,-.01,.05); knee.scale.set(1,.85,1.1);
    if(metalLook){ const w=add(S,box(.05,.08,.02,armM),0,-.01,.14); }
    add(S,cyl(.095,.075,.38,metalLook?armM:bodyM),0,-.22,0);                 // canela / greva
    const boot=add(S,box(.17,.13,.3,leatherM),0,-.4,.05); add(S,box(.18,.05,.32,darkM),0,-.46,.05);
    add(S,cyl(.1,.1,.08,leatherM),0,-.3,0);
    return L; };
  const lL=leg(-.15), rL=leg(.15);

  /* ---- tronco (pivô no centro, como antes) ---- */
  const torso=new THREE.Group(); torso.position.y=1.32; g.add(torso);
  if(skel){ add(torso,cyl(.035,.035,.9,bodyM,6),0,0,-.08); for(let i=0;i<5;i++){ const r=new THREE.Mesh(new THREE.TorusGeometry(.2-i*.012,.022,4,14,Math.PI*1.4),bodyM); r.rotation.set(Math.PI/2,0,Math.PI*.8); r.position.y=.25-i*.1; torso.add(r); } add(torso,box(.42,.1,.2,bodyM),0,-.42,0); }
  else {
    const chestMat = bare? headM : (look.skirt? M(look.armor,{map:matTex('cloth'),roughness:.85}) : armM);
    const prof=[]; for(let i=0;i<=10;i++){ const t=i/10; prof.push(new THREE.Vector2(.25+Math.sin(t*Math.PI)*.08 + (t>.6?(t-.6)*.12:0), -.45+t*.9)); }
    const chest=new THREE.Mesh(new THREE.LatheGeometry(prof,14),chestMat); chest.scale.set(1.08,1,.68); torso.add(chest);
    if(bare){ for(const s of [-1,1]){ const pec=add(torso,sph(.13,headM,10,8),s*.12,.18,.15); pec.scale.set(1,.7,.5); } for(let i=0;i<3;i++) for(const s of [-1,1]){ const ab=add(torso,box(.09,.08,.05,headM),s*.06,-.04-i*.1,.2); }
      const strap=add(torso,box(.08,1,.03,leatherM),0,0,.22); strap.rotation.z=.62; const strapB=add(torso,box(.08,1,.03,leatherM),0,0,-.22); strapB.rotation.z=-.62; }
    else if(metalLook){
      const bp=add(torso,sph(.26,armM,16,10,0,Math.PI*.5),0,.06,.09); bp.scale.set(1.15,1.05,.6); bp.rotation.x=Math.PI/2-.12; // peito abaulado
      add(torso,box(.04,.5,.04,trimM),0,.04,.2);
      for(let i=0;i<3;i++){ const lm=new THREE.Mesh(new THREE.CylinderGeometry(.3-i*.01,.31-i*.01,.075,14,1,true,-Math.PI*.55,Math.PI*1.1),armM); lm.material.side=THREE.DoubleSide; lm.scale.z=.7; lm.position.y=-.16-i*.075; torso.add(lm); }
      const gorget=add(torso,cyl(.17,.22,.14,armM,12),0,.47,0); gorget.scale.z=.8; add(torso,cyl(.175,.175,.02,trimM,12),0,.54,0).scale.z=.8;
    } else {
      // gibão de couro com costuras, cinto cruzado e gola
      for(let i=0;i<4;i++) add(torso,box(.52,.012,.02,darkM),0,.25-i*.15,.195);
      const sash=add(torso,box(.07,1.02,.03,leatherM),0,.02,.21); sash.rotation.z=.6;
      add(torso,sph(.035,trimM,8,6),.12,.16,.22);
      const col=add(torso,cyl(.16,.2,.12,bodyM,10),0,.47,0); col.scale.z=.8;
    }
  }
  // cinto com fivela e bolsa
  if(!skel){ const belt=add(g,cyl(.3,.3,.09,leatherM,14),0,.93,0); belt.scale.z=.7; add(g,box(.1,.09,.04,trimM),0,.93,.22); add(g,box(.05,.05,.05,darkM),0,.93,.235);
    add(g,box(.12,.14,.07,leatherM),-.24,.86,.12); add(g,box(.02,.24,.02,leatherM),.26,.8,.05); }
  // tabardo / saiote frontal e traseiro
  if(!skel && !look.skirt && !bare){ const tc = capeCol!=null ? capeCol : look.body;
    const tm=M(tc,{map:matTex('cloth'),roughness:.9,side:THREE.DoubleSide});
    for(const [z,rx] of [[.21,-.06],[-.21,.06]]){ const pg=new THREE.PlaneGeometry(.34,.5,1,4); pg.translate(0,-.25,0); const pn=add(g,new THREE.Mesh(pg,tm),0,.9,z); pn.rotation.x=rx; if(z<0) pn.rotation.y=Math.PI;
      if(metalLook && z>0){ const e1=add(g,box(.05,.22,.012,trimM),0,.66,z+.012); const e2=add(g,box(.16,.04,.012,trimM),0,.72,z+.012); } }
    const fr=add(g,box(.36,.03,.02,trimM),0,.41,.19); fr.visible=metalLook; }
  if(look.skirt){ const s=add(g,cyl(.3,.48,.78,bodyM,14),0,.55,0); const hem=add(g,cyl(.485,.485,.05,trimM,14),0,.17,0); }
  if(bare){ const loin=add(g,box(.42,.42,.05,leatherM),0,.7,.17); const loin2=add(g,box(.42,.42,.05,leatherM),0,.7,-.17); }

  /* ---- cabeça ---- */
  const hd=sph(.215,headM,16,12); hd.scale.set(1,1.08,1.02); hd.position.y=2.04; g.add(hd);
  const headG=new THREE.Group(); headG.position.y=2.04; g.add(headG);
  if(!skel){ add(headG,box(.07,.09,.08,headM),0,-.02,.2); const jaw=add(headG,box(.3,.12,.26,headM),0,-.13,.05); add(headG,cyl(.08,.1,.16,headM,8),0,-.25,0); // nariz, mandíbula, pescoço
    for(const s of [-1,1]){ add(headG,box(.04,.09,.07,headM),s*.21,0,0); } // orelhas
    add(headG,box(.3,.035,.05,M(look.hair!=null?look.hair:0x2a2018)),0,.085,.212); } // sobrancelha
  else { add(headG,box(.26,.1,.22,headM),0,-.15,.04); for(const s of [-1,1]) add(headG,sph(.055,darkM,8,6),s*.08,.02,.17); }
  const eyeM=new THREE.MeshBasicMaterial({color:look.eyes!=null?look.eyes:0x1a1a1a});
  const glowEyes = look.eyes!=null && (skel || look.helm || [0xf43f5e,0xff6a3a,0x7dd3fc,0xbef264,0xa855f7,0xfacc15,0xfde047,0xff5500,0xef4444,0xfef08a,0x38bdf8,0x4ade80,0xe879f9,0xfb7185,0xfdba74,0x84cc16,0xfbbf24].includes(look.eyes));
  if(look.cyclops){ const eye=add(headG,sph(.1,stdMat(0xf5f5f0,{roughness:.25}),12,10),0,.04,.17); add(headG,sph(.05,eyeM,8,6),0,.04,.26); add(headG,box(.34,.07,.09,headM),0,.15,.18); }
  else if(!look.helm){ for(const s of [-1,1]){ if(!skel) add(headG,box(.08,.045,.02,M(0xf2eee6)),s*.085,.03,.212); const ir=add(headG,box(.04,.04,.02,eyeM),s*.085,.03,.222); if(glowEyes) ir.scale.set(1.3,1.1,1); } }
  if(look.hair!=null && !look.helm){ const hm=M(look.hair,{roughness:.9}); const cap=add(headG,sph(.228,hm,14,8,0,Math.PI*.55),0,.03,-.015); cap.scale.set(1.04,1.05,1.08); cap.rotation.x=-.4;
    if(look.longHair){ const lh=add(headG,box(.4,.46,.1,hm),0,-.16,-.18); lh.rotation.x=.12; for(const s of [-1,1]) add(headG,box(.07,.34,.12,hm),s*.2,-.1,-.05); } }
  if(look.beard!=null){ const bm=M(look.beard,{roughness:.95}); const b=add(headG,box(.3,.2,.12,bm),0,-.17,.15); add(headG,box(.24,.05,.05,bm),0,-.045,.2); const tip=add(headG,new THREE.Mesh(new THREE.ConeGeometry(.1,.16,6),bm),0,-.33,.15); tip.rotation.x=Math.PI; }
  if(look.hood){ const hm=M(look.armor,{map:matTex('cloth'),roughness:.9,side:THREE.DoubleSide});
    const hood=add(headG,sph(.27,hm,14,10,0,Math.PI*.66),0,.02,-.03); hood.scale.set(1,1.12,1.15); hood.rotation.x=-.62;
    const peak=add(headG,new THREE.Mesh(new THREE.ConeGeometry(.12,.22,8),hm),0,.2,-.12); peak.rotation.x=-.9;
    const shade=add(headG,box(.34,.07,.02,darkM),0,.11,.228); shade.material=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.55});
    const mantle=add(g,cyl(.2,.46,.3,hm,14),0,1.72,0); mantle.scale.z=.75; }
  if(look.helm){ // elmo fechado com viseira, frestas e penacho
    const prof=[]; for(let i=0;i<=12;i++){ const t=i/12; prof.push(new THREE.Vector2(i===12?0:.255*Math.cos(Math.max(0,t-.55)/.45*Math.PI/2)+(t<.2?.012:0), -.26+t*.56)); }
    const hm=add(headG,new THREE.Mesh(new THREE.LatheGeometry(prof,18),armM),0,.01,0); hm.scale.z=1.05;
    add(headG,box(.36,.045,.03,darkM),0,.03,.26);                                   // fresta dos olhos
    if(look.eyes!=null) for(const s of [-1,1]) add(headG,box(.06,.025,.02,eyeM),s*.07,.03,.274);
    add(headG,box(.03,.36,.04,armM),0,-.02,.265);                                    // nasal
    for(let i=0;i<3;i++) for(const s of [-1,1]) add(headG,sph(.012,darkM,5,4),s*(.06+i*.035),-.1,.255); // respiros
    const rim=add(headG,cyl(.262,.262,.03,trimM,18),0,-.07,0); rim.scale.z=1.05;
    add(headG,box(.04,.06,.5,trimM),0,.29,0);
    if(look.crest!==false){ const pc=look.crest!=null&&look.crest!==true?look.crest:(capeCol!=null?capeCol:0x7a1a1a); const pm=M(pc,{roughness:.95,map:matTex('cloth')});
      for(let i=0;i<5;i++){ const f=add(headG,box(.045,.2-i*.02,.1),0,.38-i*.01,.12-i*.09); f.material=pm; f.rotation.x=-.3-i*.15; } } }
  if(look.hat){ const hm=M(look.hat,{map:matTex('cloth')}); add(headG,cyl(.44,.44,.04,hm,18),0,.2,0); const c=add(headG,new THREE.Mesh(new THREE.ConeGeometry(.22,.5,12),hm),0,.45,-.04); c.rotation.x=-.18; add(headG,cyl(.225,.225,.05,trimM,14),0,.23,0); }
  if(look.crown){ const cm=stdMat(0xc6a45e,{metalness:.95,roughness:.22,side:THREE.DoubleSide}); mats.push(cm); add(headG,cyl(.25,.235,.1,cm,12),0,.24,0).material.side=THREE.DoubleSide;
    for(let i=0;i<8;i++){ const a=i/8*TAU; const sp=add(headG,new THREE.Mesh(new THREE.ConeGeometry(.03,.12,4),cm),Math.sin(a)*.245,.34,Math.cos(a)*.245); }
    add(headG,new THREE.Mesh(new THREE.OctahedronGeometry(.035,0),new THREE.MeshBasicMaterial({color:0xdc2626})),0,.25,.25); }
  if(look.horns){ const hm=M(0xe8dcc0,{roughness:.45,map:matTex('leather')}); for(const sd of [-1,1]){ let par=headG; const base=new THREE.Group(); base.position.set(sd*.2,.14,0); base.rotation.z=-sd*1.1; headG.add(base); par=base;
      for(let k=0;k<4;k++){ const seg=cyl(.06-k*.012,.07-k*.012,.16,hm,8); seg.position.y=.08+k*.14; seg.rotation.z=sd*.35*k; par.add(seg); }
      const tip=new THREE.Mesh(new THREE.ConeGeometry(.025,.14,6),hm); tip.position.set(-sd*.2,.62,0); tip.rotation.z=sd*.9; base.add(tip); } }
  if(look.snout){ const sn=add(headG,box(.3,.22,.22,headM),0,-.08,.24); add(headG,box(.22,.08,.06,darkM),0,-.06,.35); const ring=add(headG,new THREE.Mesh(new THREE.TorusGeometry(.06,.014,6,12),trimM),0,-.16,.36); hd.scale.set(1.15,1.05,1.2); }
  if(look.snakes){ const sm=M(0x16a34a,{roughness:.5,map:matTex('leather')}); for(let k=0;k<10;k++){ const a=k/10*TAU; const base=new THREE.Group(); base.position.set(Math.cos(a)*.17,.16,Math.sin(a)*.17); base.rotation.set(Math.sin(a)*.8,0,-Math.cos(a)*.8); headG.add(base);
      let par=base; for(let j=0;j<3;j++){ const s=cyl(.028-j*.005,.034-j*.005,.14,sm,6); s.position.y=.08+j*.04; s.rotation.x=(j%2?.5:-.5); par.add(s); par=s; } const hh=sph(.045,sm,8,6); hh.position.y=.09; hh.scale.z=1.5; par.add(hh); } }
  if(look.tusks){ for(const s of [-1,1]){ const t=add(headG,new THREE.Mesh(new THREE.ConeGeometry(.035,.16,5),M(0xeeeedd)),s*.11,-.12,.2); t.rotation.x=-.3; } }
  if(look.apron){ const a=add(g,box(.48,.72,.03,M(look.apron,{map:matTex('leather')})),0,1.05,.22); }

  /* ---- braços (pivô no ombro) ---- */
  const arm=(x,side)=>{ const A=new THREE.Group(); A.position.set(x,1.72,0); g.add(A);
    const F=new THREE.Group(); F.position.y=-.4; A.add(F); A.userData.fore=F;
    if(skel){ add(A,cyl(.04,.035,.36,bodyM,6),0,-.18,0); add(F,sph(.05,bodyM,6,5),0,.02,0); add(F,cyl(.035,.03,.32,bodyM,6),0,-.15,0); add(F,box(.08,.1,.05,bodyM),0,-.34,0); return A; }
    const sleeveM = look.skirt? M(look.armor,{map:matTex('cloth'),roughness:.85}) : bare? headM : bodyM;
    add(A,cyl(.085,.075,.38,sleeveM),0,-.2,0);
    const elbow=add(F,sph(.075,metalLook?armM:leatherM,10,8),0,0,-.01);
    if(metalLook){ const wing=add(F,box(.02,.1,.1,armM),side*.07,0,0); }
    add(F,cyl(.08,.068,.3,(metalLook||!look.skirt&&!bare)?armM:sleeveM),0,-.16,0);  // braçadeira
    if(!bare) add(F,cyl(.083,.083,.03,trimM,10),0,-.03,0);
    const gl=add(F,box(.12,.14,.12,metalLook?armM:leatherM),0,-.36,.01); // manopla
    add(F,box(.13,.04,.13,metalLook?trimM:darkM),0,-.28,.01);
    for(let i=0;i<4;i++) add(F,box(.022,.06,.03,metalLook?armM:leatherM),-.045+i*.03,-.45,.05);
    // ombreira em camadas
    if(!bare){ const pm = metalLook? armM : leatherM;
      const p=add(A,sph(.17,pm,14,8,0,Math.PI*.5),side*.02,.02,0); p.scale.set(1.05,.8,1.15); p.rotation.z=side*-.25;
      if(metalLook){ for(let i=0;i<2;i++){ const l=new THREE.Mesh(new THREE.CylinderGeometry(.165-i*.01,.17-i*.01,.05,14,1,true,side>0?-Math.PI*.25:Math.PI*.75,Math.PI*1.5),armM); l.material.side=THREE.DoubleSide; l.position.set(side*.03,-.09-i*.055,0); l.rotation.z=side*-.25; l.scale.z=1.1; A.add(l); }
        const rv=add(A,new THREE.Mesh(new THREE.TorusGeometry(.17,.012,5,18,Math.PI),trimM),side*.02,.02,0); rv.rotation.set(0,Math.PI/2,side*-.25); rv.scale.set(1.15,.8,1.05); }
      else { const st=add(A,box(.03,.22,.2,leatherM),side*.12,-.1,0); } }
    return A; };
  const lArm=arm(-.44,-1), rArm=arm(.44,1);

  /* ---- capa com dobras ---- */
  if(capeCol!=null){ const cg=new THREE.PlaneGeometry(.78,1.42,6,10); const pa=cg.attributes.position;
    for(let i=0;i<pa.count;i++){ const x=pa.getX(i), y=pa.getY(i); const t=(.71-y)/1.42; pa.setZ(i, Math.sin(x*14)*.025*(.3+t) - t*t*.12); pa.setX(i, x*(1+t*.35)); }
    cg.computeVertexNormals(); cg.translate(0,-.71,0);
    const cape=new THREE.Mesh(cg,M(capeCol,{side:THREE.DoubleSide,map:matTex('cloth'),roughness:.92})); cape.position.set(0,1.76,-.24); cape.rotation.x=.08; g.add(cape);
    add(g,cyl(.04,.04,.6,trimM,6),0,1.77,-.2).rotation.z=Math.PI/2; for(const s of [-1,1]) add(g,sph(.045,trimM,8,6),s*.3,1.77,-.18); }

  /* ---- arma e escudo ---- */
  const hand=new THREE.Group(); hand.position.set(0,-.38,.02); rArm.userData.fore.add(hand);
  let wpn=null, orb=null;
  if(look.weapon && look.weapon!=='none'){ wpn=weaponMesh(look.weapon); if(look.weapon==='bow'){ wpn.rotation.z=0; lArm.userData.fore.add(wpn); wpn.position.y=-.36; } else { hand.add(wpn); wpn.rotation.x=Math.PI/2-.35; } orb=wpn.userData.orb||null; }
  if(look.shield){ const face = metalLook ? (look.armor||0x3a3f46) : 0x6b4a2a; const sh=heaterShield(face, metalLook?0xb08d57:0x8a8a8a, capeCol!=null?capeCol:(metalLook?0x7a1a1a:0x3a2a1c), .95);
    sh.rotation.y=-Math.PI/2+.55; sh.position.set(-.1,-.08,.2); lArm.userData.fore.add(sh); sh.traverse(o=>{ if(o.isMesh) mats.push(o.material); }); }
  if(look.carry){ const c=weaponMesh(look.carry); hand.add(c); c.rotation.x=Math.PI/2-.35; }
  g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; if(o.material && o.material.isMeshStandardMaterial && !mats.includes(o.material) && o.material.emissive) mats.push(o.material); } });
  for(const part of [g,torso,headG,lL,rL,lArm,rArm,lL.userData.shin,rL.userData.shin,lArm.userData.fore,rArm.userData.fore]) mergeRigPart(part);
  g.scale.setScalar(scale);
  return {group:g, kind:'humanoid', lL, rL, lArm, rArm, torso, head:headG, mats, orb, wpn};
}
function createQuad(look, scale=1){
  const g=new THREE.Group(); const mats=[]; const M=(c,o={})=>{ const m=stdMat(c,o); mats.push(m); return m; };
  const s=look.size||1; const bodyM=M(look.body,{roughness:.9}), bellyM=M(look.belly||look.body,{roughness:.9});
  const bear=look.bear, deer=look.deer;
  const bl=(bear?1.5:deer?1.2:1.15)*s, bh=(bear?.8:deer?.5:.45)*s, bw=(bear?.75:deer?.4:.4)*s, legH=(deer?.85:bear?.55:.55)*s;
  const body=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bl),bodyM); body.position.y=legH+bh/2; g.add(body);
  const belly=new THREE.Mesh(new THREE.BoxGeometry(bw*.9,bh*.3,bl*.8),bellyM); belly.position.y=legH+bh*.15; g.add(belly);
  const headG=new THREE.Group(); headG.position.set(0,legH+bh*(bear?.75:.9),bl/2+.05*s); g.add(headG);
  const hd=new THREE.Mesh(new THREE.BoxGeometry(bw*.85,bh*.8,.42*s),bodyM); headG.add(hd);
  const snout=new THREE.Mesh(new THREE.BoxGeometry(bw*.45,bh*.38,.32*s),bellyM); snout.position.set(0,-.06*s,.33*s); headG.add(snout);
  const jaw=new THREE.Mesh(new THREE.BoxGeometry(bw*.4,bh*.12,.28*s),bellyM); jaw.position.set(0,-.18*s,.3*s); headG.add(jaw);
  if(!bear){ for(const sd of [-1,1]){ const ear=new THREE.Mesh(new THREE.ConeGeometry(.07*s,.18*s,4),bodyM); ear.position.set(sd*bw*.28,bh*.5,-.05*s); headG.add(ear); } }
  else { for(const sd of [-1,1]){ const ear=new THREE.Mesh(new THREE.SphereGeometry(.08*s,6,5),bodyM); ear.position.set(sd*bw*.33,bh*.42,-.08*s); headG.add(ear); } }
  if(look.tusks){ for(const sd of [-1,1]){ const tk=new THREE.Mesh(new THREE.ConeGeometry(.03*s,.16*s,5),M(0xeeeadc)); tk.position.set(sd*bw*.2,-.1*s,.42*s); tk.rotation.x=-.6; headG.add(tk); } const ridge=new THREE.Mesh(new THREE.BoxGeometry(bw*.25,bh*.25,bl*.8),bodyM); ridge.position.set(0,legH+bh*1.02,0); g.add(ridge); }
  if(s<.6){ for(const sd of [-1,1]){ const ear=new THREE.Mesh(new THREE.BoxGeometry(.05*s*2,.5*s,.03*s*2),bodyM); ear.position.set(sd*bw*.18,bh*.9,-.08*s); ear.rotation.x=-.25; headG.add(ear); } }
  if(deer){ const am=M(0xc8b89a); for(const sd of [-1,1]){ const a=new THREE.Mesh(new THREE.CylinderGeometry(.02*s,.03*s,.5*s,4),am); a.position.set(sd*.1*s,bh*.7,0); a.rotation.z=sd*-.4; headG.add(a); const b2=new THREE.Mesh(new THREE.CylinderGeometry(.015*s,.02*s,.25*s,4),am); b2.position.set(sd*.2*s,bh*.85,.08*s); b2.rotation.set(.6,0,sd*-.9); headG.add(b2); } }
  const eyeM=new THREE.MeshBasicMaterial({color:look.eyes||0xfbbf24});
  for(const sd of [-1,1]){ const e=new THREE.Mesh(new THREE.BoxGeometry(.05*s,.04*s,.03*s),eyeM); e.position.set(sd*bw*.25,bh*.12,.21*s); headG.add(e); }
  const extraHeads=[];
  if(look.heads>1){ headG.position.x=0; for(const sd of [-1,1]){ const h2=headG.clone(true); h2.position.x=sd*bw*.55; h2.position.z-=.08*s; h2.rotation.y=sd*.35; g.add(h2); extraHeads.push(h2); } }
  const legGeo=new THREE.BoxGeometry(.13*s*(bear?1.6:1),legH,.13*s*(bear?1.6:1)); legGeo.translate(0,-legH/2,0);
  const legs=[]; for(const [x,z] of [[-1,1],[1,1],[-1,-1],[1,-1]]){ const l=new THREE.Mesh(legGeo,bodyM); l.position.set(x*bw*.36,legH,z*bl*.38); g.add(l); legs.push(l); }
  const tail=new THREE.Mesh(new THREE.BoxGeometry(.09*s,.09*s,(bear?.15:deer?.18:.55)*s),bodyM); tail.position.set(0,legH+bh*.75,-bl/2-.2*s); tail.rotation.x=deer?-.8:.5; g.add(tail);
  g.traverse(o=>{ if(o.isMesh) o.castShadow=true; });
  g.scale.setScalar(scale);
  return {group:g, kind:'quad', legs, head:headG, extraHeads, jaw, tail, body, mats, height:legH+bh};
}
function createSpider(look, scale=1){
  const g=new THREE.Group(); const mats=[]; const M=(c,o={})=>{ const m=stdMat(c,o); mats.push(m); return m; };
  const s=look.size||1; const bm=M(look.body,{roughness:.6}), am=M(look.abd,{roughness:.6});
  const body=new THREE.Mesh(new THREE.SphereGeometry(.38*s,10,8),bm); body.position.set(0,.6*s,.25*s); body.scale.set(1,.7,1.1); g.add(body);
  const abd=new THREE.Mesh(new THREE.SphereGeometry(.6*s,12,10),am); abd.position.set(0,.8*s,-.55*s); abd.scale.set(1,.85,1.2); g.add(abd);
  const mark=new THREE.Mesh(new THREE.BoxGeometry(.2*s,.05*s,.3*s),new THREE.MeshBasicMaterial({color:0xb91c1c})); mark.position.set(0,1.3*s,-.55*s); g.add(mark);
  const eyeM=new THREE.MeshBasicMaterial({color:look.eyes}); for(let i=0;i<4;i++){ const e=new THREE.Mesh(new THREE.SphereGeometry(.04*s,5,4),eyeM); e.position.set((i%2?.08:-.08)*s*(i>1?1.6:1),.72*s+(i>1?.05:0),.6*s); g.add(e); }
  const legs=[]; const lg=new THREE.BoxGeometry(.06*s,.06*s,.9*s); lg.translate(0,0,.45*s); const lg2=new THREE.BoxGeometry(.05*s,.05*s,.9*s); lg2.translate(0,0,.45*s);
  for(let i=0;i<8;i++){ const side=i<4?-1:1, k=i%4; const pivot=new THREE.Group(); pivot.position.set(side*.25*s,.62*s,(.35-k*.22)*s); pivot.rotation.y=side*(Math.PI/2)+(k-1.5)*.35*side*-1; pivot.rotation.x=-.5;
    const a=new THREE.Mesh(lg,bm); pivot.add(a); const knee=new THREE.Group(); knee.position.z=.9*s; knee.rotation.x=1.4; const b=new THREE.Mesh(lg2,bm); knee.add(b); pivot.add(knee); g.add(pivot); legs.push(pivot); }
  g.traverse(o=>{ if(o.isMesh) o.castShadow=true; });
  g.scale.setScalar(scale);
  return {group:g, kind:'spider', legs, body, mats, height:1.1*s};
}
function createDragon(look){
  const g=new THREE.Group(); const mats=[]; const M=(c,o={})=>{ const m=stdMat(c,o); mats.push(m); return m; };
  if(!MTEX.scales) MTEX.scales=canvasTex(256,(c,s)=>{ c.fillStyle='#bdb3aa'; c.fillRect(0,0,s,s); const R=14;
    for(let row=0;row<s/R*1.6+2;row++) for(let col=-1;col<s/R+2;col++){ const x=col*R+(row%2)*R/2, y=row*R*.62; const gr=c.createRadialGradient(x,y-R*.25,1,x,y,R*.62); gr.addColorStop(0,'#f2ece6'); gr.addColorStop(.7,'#a89c92'); gr.addColorStop(1,'#4a403a');
      c.fillStyle=gr; c.beginPath(); c.arc(x,y,R*.6,0,Math.PI); c.fill(); c.strokeStyle='rgba(30,22,18,.6)'; c.lineWidth=1.2; c.stroke(); } },3);
  const sc=MTEX.scales;
  const bm=M(look.body,{roughness:.42,metalness:.25,map:sc,bumpMap:sc,bumpScale:.04});
  const belly=M(look.belly,{roughness:.6,map:matTex('leather'),bumpMap:matTex('leather'),bumpScale:.03});
  const wm=M(look.wing,{side:THREE.DoubleSide,roughness:.75,transparent:true,opacity:.94,map:matTex('leather')});
  const horn=M(0xd8cbb0,{roughness:.35,map:matTex('leather')}); const dark=M(0x140c08,{roughness:.5});
  const tooth=M(0xf2ead8,{roughness:.3});
  const spikeGeo=new THREE.ConeGeometry(.16,.7,5);
  const add=(p,m,x,y,z)=>{ m.position.set(x,y,z); p.add(m); return m; };
  const lump=(geo,amt)=>{ const p=geo.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i),y=p.getY(i),z=p.getZ(i); const n=NOISE.n2(x*2.1+z,y*2.1-z)*amt; p.setXYZ(i,x*(1+n),y*(1+n),z*(1+n)); } geo.computeVertexNormals(); return geo; };
  // ---- tronco musculoso ----
  const body=new THREE.Mesh(lump(new THREE.SphereGeometry(2.3,28,20),.12),bm); body.scale.set(1.15,1,2.2); body.position.y=3.3; g.add(body);
  const chest=new THREE.Mesh(lump(new THREE.SphereGeometry(1.9,22,16),.1),bm); chest.scale.set(1.15,1.05,1.1); chest.position.set(0,3.6,2.6); g.add(chest);
  for(let i=0;i<9;i++){ const pl=new THREE.Mesh(new THREE.CylinderGeometry(1.7-Math.abs(i-4)*.12,1.7-Math.abs(i-4)*.12,.5,16,1,true,Math.PI*.62,Math.PI*.76),belly); pl.material.side=THREE.DoubleSide; pl.rotation.x=Math.PI/2; pl.rotation.z=Math.PI; pl.position.set(0,2.75,-2.6+i*.68); pl.scale.set(1.18,1,.95); g.add(pl); }
  for(let i=0;i<12;i++){ const sp=new THREE.Mesh(spikeGeo,horn); sp.scale.setScalar(1.6-Math.abs(i-5)*.08); sp.position.set(0,5.55-Math.abs(i-5)*.06,-3.6+i*.62); sp.rotation.x=-.35; g.add(sp); }
  // ---- pescoço longo (9 vértebras) e cabeça ----
  const neck=[]; let parent=g;
  for(let i=0;i<9;i++){ const seg=new THREE.Group(); seg.position.copy(i===0?new THREE.Vector3(0,4.3,3.9):new THREE.Vector3(0,.32,.62)); const m=new THREE.Mesh(lump(new THREE.SphereGeometry(.95-i*.06,16,12),.08),bm); m.scale.set(1,1,1.35); seg.add(m);
    const bp=new THREE.Mesh(new THREE.SphereGeometry(.8-i*.05,12,8,0,TAU,Math.PI*.55,Math.PI*.45),belly); bp.scale.set(1,1,1.3); bp.position.y=-.08; seg.add(bp);
    const sp=new THREE.Mesh(spikeGeo,horn); sp.position.set(0,.85-i*.05,-.1); sp.rotation.x=-.5; sp.scale.setScalar(1.1-i*.05); seg.add(sp);
    parent.add(seg); neck.push(seg); parent=seg; seg.rotation.x=-.13; }
  const head=new THREE.Group(); head.position.set(0,.35,.75); parent.add(head);
  const skull=add(head,new THREE.Mesh(lump(new THREE.SphereGeometry(.85,18,14),.08),bm),0,.1,0); skull.scale.set(1.05,.8,1.3);
  const snoutG=new THREE.CylinderGeometry(.42,.7,1.9,14,3); snoutG.rotateX(Math.PI/2); const snout=add(head,new THREE.Mesh(snoutG,bm),0,-.02,1.45); snout.scale.set(1.15,.72,1);
  for(const sd of [-1,1]){ const brow=add(head,new THREE.Mesh(new THREE.BoxGeometry(.32,.16,.9),bm),sd*.42,.48,.45); brow.rotation.set(-.25,sd*.2,sd*-.25);
    const eye=add(head,new THREE.Mesh(new THREE.SphereGeometry(.14,12,10),new THREE.MeshBasicMaterial({color:look.eyes})),sd*.5,.33,.62); eye.scale.set(.7,1,1); add(head,new THREE.Mesh(new THREE.BoxGeometry(.03,.2,.05),dark),sd*.59,.33,.66);
    const eg=glowSprite(look.eyes,.9,.7); eg.position.set(sd*.55,.33,.65); head.add(eg);
    const nos=add(head,new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),dark),sd*.2,.16,2.35);
    // chifres curvos em segmentos
    let hp=head; const hb=new THREE.Group(); hb.position.set(sd*.42,.55,-.35); hb.rotation.set(-1.0,sd*.35,sd*-.2); head.add(hb); hp=hb;
    for(let k=0;k<5;k++){ const seg=new THREE.Mesh(new THREE.CylinderGeometry(.14-k*.025,.17-k*.025,.42,8),horn); seg.position.y=.2+k*.38; seg.rotation.x=.22*k; hp.add(seg); }
    const tip=new THREE.Mesh(new THREE.ConeGeometry(.05,.35,6),horn); tip.position.set(0,2.05,.6); tip.rotation.x=1.1; hb.add(tip);
    for(let k=0;k<3;k++){ const s2=add(head,new THREE.Mesh(new THREE.ConeGeometry(.06,.4,5),horn),sd*(.7+k*.05),.05-k*.18,-.2-k*.15); s2.rotation.z=sd*-1.3; }
    for(let k=0;k<6;k++){ const t=add(head,new THREE.Mesh(new THREE.ConeGeometry(.045,.22,4),tooth),sd*(.42-k*.035),-.32,.9+k*.26); t.rotation.x=Math.PI; } }
  const jaw=new THREE.Group(); jaw.position.set(0,-.35,.25); head.add(jaw);
  const jg=new THREE.CylinderGeometry(.34,.6,2.1,12,2); jg.rotateX(Math.PI/2); const jm=add(jaw,new THREE.Mesh(jg,belly),0,-.08,1.05); jm.scale.set(1.1,.42,1);
  for(const sd of [-1,1]) for(let k=0;k<6;k++){ const t=add(jaw,new THREE.Mesh(new THREE.ConeGeometry(.045,.2,4),tooth),sd*(.36-k*.03),.1,.5+k*.27); }
  const tongue=add(jaw,new THREE.Mesh(new THREE.BoxGeometry(.25,.06,1.3),M(0x7a1a1a)),0,.02,.9);
  const mouthGlow=glowSprite(0xff6a00,2.6,0); mouthGlow.position.set(0,-.2,2.4); head.add(mouthGlow);
  // ---- asas com ossos e membrana entre os dedos ----
  const wings=[];
  for(const sd of [-1,1]){ const w=new THREE.Group(); w.position.set(sd*1.7,4.9,1.6); g.add(w);
    const ua=add(w,new THREE.Mesh(new THREE.CylinderGeometry(.16,.24,3.6,8),bm),sd*1.8,.2,0); ua.rotation.z=sd*-1.45;
    const fa=add(w,new THREE.Mesh(new THREE.CylinderGeometry(.1,.16,3.4,8),bm),sd*5.1,.65,-.4); fa.rotation.z=sd*-1.25; fa.rotation.y=sd*.12;
    const wrist=new THREE.Vector3(sd*6.8,.95,-.8); add(w,new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),bm),wrist.x,wrist.y,wrist.z);
    const claw=add(w,new THREE.Mesh(new THREE.ConeGeometry(.08,.6,5),horn),wrist.x+sd*.2,wrist.y+.4,wrist.z+.1); claw.rotation.z=sd*-.6;
    const tips=[[sd*11.5,.4,-2.2],[sd*10.4,-.2,-4.6],[sd*8.2,-.5,-6.2],[sd*5.2,-.6,-6.6]];
    for(const tp of tips){ const to=new THREE.Vector3(...tp); const len=to.distanceTo(wrist); const f=new THREE.Mesh(new THREE.CylinderGeometry(.035,.09,len,6),bm);
      f.position.copy(wrist).lerp(to,.5); f.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),to.clone().sub(wrist).normalize()); w.add(f); }
    const pts=[[0,0,0],[sd*3.6,.4,-.2],wrist.toArray(),...tips,[sd*2,-.4,-5.4],[sd*.4,-.3,-3.4]];
    const pos=[]; const C=new THREE.Vector3(sd*4.4,.1,-2.9);
    for(let i=0;i<pts.length;i++){ const a=pts[i], b=pts[(i+1)%pts.length]; pos.push(C.x,C.y-.15,C.z, a[0],a[1],a[2], b[0],b[1],b[2]); }
    // membrana com barriga entre os dedos
    for(let i=0;i<pos.length;i+=3){ const x=pos[i],z=pos[i+2]; if(i%9===0) continue; pos[i+1]-=Math.abs(Math.sin(z*.9))*.12; }
    const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));
    const uv=[]; for(let i=0;i<pos.length;i+=3) uv.push(pos[i]*.15,pos[i+2]*.15); geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(uv),2)); geo.computeVertexNormals();
    w.add(new THREE.Mesh(geo,wm)); wings.push(w); }
  // ---- cauda longa com espinhos e lâmina ----
  const tail=[]; parent=g;
  for(let i=0;i<12;i++){ const seg=new THREE.Group(); seg.position.copy(i===0?new THREE.Vector3(0,3.2,-4.6):new THREE.Vector3(0,-.04,-.82)); const m=new THREE.Mesh(new THREE.SphereGeometry(.95-i*.07,12,10),bm); m.scale.set(1,.9,1.35); seg.add(m);
    const sp=new THREE.Mesh(spikeGeo,horn); sp.position.set(0,.8-i*.06,0); sp.rotation.x=-.6; sp.scale.setScalar(1-i*.05); seg.add(sp); parent.add(seg); tail.push(seg); parent=seg; }
  const blade=new THREE.Mesh(new THREE.ConeGeometry(.5,1.6,4),horn); blade.rotation.x=-Math.PI/2; blade.scale.set(1.4,1,.25); blade.position.z=-.9; parent.add(blade);
  // ---- pernas com coxa, canela e garras ----
  const legs=[];
  for(const [x,z,fr] of [[-1,1,1],[1,1,1],[-1,-1,0],[1,-1,0]]){ const L=new THREE.Group(); L.position.set(x*1.9,3.2,z*(fr?2.4:-1)*-1*(-1)); L.position.z = fr?2.3:-2.1; g.add(L);
    const th=add(L,new THREE.Mesh(lump(new THREE.SphereGeometry(fr?.75:.95,12,10),.1),bm),0,-.3,0); th.scale.set(.9,1.5,1.1);
    const sh=add(L,new THREE.Mesh(new THREE.CylinderGeometry(.32,.42,2.2,10),bm),0,-1.9,fr?.15:-.3); sh.rotation.x=fr?.12:-.35;
    const foot=add(L,new THREE.Mesh(new THREE.BoxGeometry(.9,.35,1.1),bm),0,-3.05,.35);
    for(let k=0;k<3;k++){ const c=add(L,new THREE.Mesh(new THREE.ConeGeometry(.09,.55,5),horn),(k-1)*.3,-3.1,.95); c.rotation.x=Math.PI/2+.4; }
    legs.push(L); }
  g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; } });
  g.scale.setScalar(1.55);
  const R={group:g, kind:'dragon', neck, head, jaw, wings, tail, legs, body, mats, mouthGlow, height:9};
  if(MODELS.has('dragao')) MODELS.skinDragon(R);
  return R;
}
function createHydra(look){
  const g=new THREE.Group(); const mats=[]; const M=(c,o={})=>{ const m=stdMat(c,o); mats.push(m); return m; };
  const bm=M(look.body,{roughness:.5,metalness:.1}), belly=M(look.belly,{roughness:.7}), fin=M(0x0b3b36,{side:THREE.DoubleSide});
  const body=new THREE.Mesh(new THREE.SphereGeometry(1.5,14,10),bm); body.scale.set(1.25,.8,1.6); body.position.y=1.5; g.add(body);
  const bel=new THREE.Mesh(new THREE.SphereGeometry(1.35,12,8),belly); bel.scale.set(1.15,.55,1.45); bel.position.y=1.1; g.add(bel);
  for(let i=0;i<5;i++){ const sp=new THREE.Mesh(new THREE.ConeGeometry(.18,.6,4),fin); sp.position.set(0,2.6-i*.08,.8-i*.5); g.add(sp); }
  const legs=[]; const lg=new THREE.BoxGeometry(.45,1.2,.45); lg.translate(0,-.6,0);
  for(const [x,z] of [[-1,1],[1,1],[-1,-1],[1,-1]]){ const l=new THREE.Mesh(lg,bm); l.position.set(x*1.3,1.2,z*1.2); g.add(l); legs.push(l); }
  const tail=[]; let parent=g; for(let i=0;i<5;i++){ const seg=new THREE.Group(); seg.position.copy(i===0?new THREE.Vector3(0,1.4,-2.2):new THREE.Vector3(0,0,-.75)); const m=new THREE.Mesh(new THREE.SphereGeometry(.5-i*.08,8,6),bm); m.scale.set(1,1,1.5); seg.add(m); parent.add(seg); tail.push(seg); parent=seg; }
  const necks=[], heads=[], jaws=[]; const eyeM=new THREE.MeshBasicMaterial({color:look.eyes});
  for(let n=0;n<5;n++){ const base=new THREE.Group(); const ang=(n-2)*.42; base.position.set(Math.sin(ang)*1.1,2.1,1.3+Math.cos(ang)*.3); base.rotation.y=ang; g.add(base);
    let par=base; const segs=[]; for(let k=0;k<4;k++){ const seg=new THREE.Group(); seg.position.set(0,k===0?0:.55,k===0?0:.12); const m=new THREE.Mesh(new THREE.CylinderGeometry(.2-k*.02,.24-k*.02,.62,8),bm); m.position.y=.28; seg.add(m); par.add(seg); segs.push(seg); par=seg; }
    const head=new THREE.Group(); head.position.set(0,.62,.15); par.add(head);
    const sk=new THREE.Mesh(new THREE.BoxGeometry(.42,.32,.62),bm); head.add(sk);
    const jaw=new THREE.Group(); jaw.position.set(0,-.14,.1); head.add(jaw); const jm=new THREE.Mesh(new THREE.BoxGeometry(.36,.1,.6),belly); jm.position.z=.25; jaw.add(jm);
    for(const sd of [-1,1]){ const e=new THREE.Mesh(new THREE.BoxGeometry(.07,.05,.05),eyeM); e.position.set(sd*.14,.08,.28); head.add(e); const h=new THREE.Mesh(new THREE.ConeGeometry(.05,.24,4),fin); h.position.set(sd*.13,.22,-.15); h.rotation.x=-.8; head.add(h); }
    necks.push(segs); heads.push(head); jaws.push(jaw); }
  g.traverse(o=>{ if(o.isMesh) o.castShadow=true; });
  return {group:g, kind:'hydra', necks, heads, jaws, legs, tail, body, mats, height:4.2};
}
function buildRig(def){
  if(def.model && MODELS.has(def.model)) return MODELS.rig(def.model, def.scale||1);
  const look=def.look||{}; const sc=def.scale||1;
  if(def.kind==='quad') return createQuad(look,sc);
  if(def.kind==='spider') return createSpider(look,sc);
  if(def.kind==='dragon') return createDragon(look);
  if(def.kind==='hydra') return createHydra(look);
  return createHumanoid(look,sc);
}
function makeWorldBar(w){
  const g=new THREE.Group();
  const bg=new THREE.Mesh(new THREE.PlaneGeometry(w+.05,.12),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.6,depthWrite:false}));
  const fg=new THREE.PlaneGeometry(w,.07); fg.translate(w/2,0,0);
  const fill=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({color:0xc33a33,depthWrite:false})); fill.position.set(-w/2,0,.002);
  g.add(bg,fill); g.visible=false; g.renderOrder=5; scene.add(g); return {g,fill};
}

/* ---------- marcha humanoide compartilhada (inimigos, NPCs, aliados, prévia) ----------
   o: {phase, amp(0..1 intensidade da passada), run, atk:'windup'|'strike'|'', block, aim, stagger, t, dt, idle} */
function humanoidPose(r, o){
  const k=Math.min(1,(o.dt||.016)*12), L=(obj,prop,v,kk=k)=>{ obj[prop]+=(v-obj[prop])*kk; };
  const s=Math.sin(o.phase), c=Math.cos(o.phase), a=o.amp||0, run=o.run?1:0;
  const sw=.55+.25*run;
  L(r.lL.rotation,'x', s*sw*a); L(r.rL.rotation,'x',-s*sw*a);
  const lS=r.lL.userData.shin, rS=r.rL.userData.shin;
  if(lS){ L(lS.rotation,'x', (Math.max(0,c)*1.1+.08)*a + (o.crouch?.9:0)); L(rS.rotation,'x', (Math.max(0,-c)*1.1+.08)*a + (o.crouch?.9:0)); }
  const breathe=Math.sin(o.t*1.9)*.012;
  r.torso.position.y=1.32 + Math.abs(c)*.035*a + breathe - (o.crouch?.25:0);
  let twist=s*.1*a, lean=(.06+.14*run)*a;
  let la=-s*.5*a*(1+run*.3)+Math.sin(o.t*1.3)*.03, lf=-.18-.35*a*(1+run), ra=s*.5*a*(1+run*.3)-.12, rf=-.22-.3*a, lz=0, rz=0;
  if(o.atk==='windup'){ ra=-2.7; rf=-.9; twist=.45; lean=-.05; rz=-.2; }
  else if(o.atk==='strike'){ ra=-.35; rf=-.05; twist=-.4; lean=.22; rz=.1; }
  else if(o.atk==='recover'){ ra=-.6; rf=-.3; twist=-.1; }
  if(o.block){ la=-1.25; lf=-1.2; lz=.45; }
  if(o.aim){ la=-1.5; lf=-.05; ra=-1.45; rf=-1.6; twist=-.35; }
  if(o.stagger){ lean=-.3; la=-.9; ra=-.9; lz=.5; rz=-.5; }
  if(o.surrender){ lean=.5; la=-.3; ra=-.3; }
  L(r.torso.rotation,'y',twist); L(r.torso.rotation,'x',lean);
  const ak = o.atk==='strike'? Math.min(1,(o.dt||.016)*30) : k;
  L(r.lArm.rotation,'x',la); L(r.lArm.rotation,'z',lz); L(r.rArm.rotation,'x',ra,ak); L(r.rArm.rotation,'z',rz,ak);
  const lF=r.lArm.userData.fore, rF=r.rArm.userData.fore; if(lF){ L(lF.rotation,'x',lf); L(rF.rotation,'x',rf,ak); }
  if(r.head){ L(r.head.rotation,'x', -lean*.6 + Math.sin(o.phase*2)*.03*a); L(r.head.rotation,'y', -twist*.6 + (o.look||0)); }
  if(r.kind==='gltf') MODELS.applyPose(r,o);
}

/* ---- 06_entities.js ---- */
/* ============================================================
   ENTIDADES: inimigos, IA, grupos de spawn, projéteis, partículas, sacos de saque, NPCs
   ============================================================ */
const ENEMIES=[]; const PROJ=[]; const PARTS=[]; const FLAMES=[]; const BAGS=[];
let enemyUid=1;
const isNight = () => G.hour<5.5 || G.hour>=20.5;

/* ---------- partículas ---------- */
const PART_GEO = new THREE.BoxGeometry(.09,.09,.09);
function initParticles(){
  for(let i=0;i<(IS_TOUCH?120:220);i++){ const m=new THREE.Mesh(PART_GEO,new THREE.MeshBasicMaterial({color:0xffffff})); m.visible=false; scene.add(m); PARTS.push({m,life:0,vel:new THREE.Vector3(),g:12}); }
  for(let i=0;i<(IS_TOUCH?260:420);i++){ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow, color:0xff7a20, blending:THREE.AdditiveBlending, depthWrite:false, transparent:true})); s.visible=false; scene.add(s); FLAMES.push({s,life:0,vel:new THREE.Vector3(),max:1,size:1}); }
}
function sparks(pos,color,n=8,speed=6,grav=12){
  for(let k=0;k<n;k++){ const p=PARTS.find(q=>q.life<=0); if(!p) return; p.life=.35+Math.random()*.35; p.m.material.color.setHex(color); p.m.position.copy(pos); p.m.visible=true; p.g=grav;
    p.vel.set((Math.random()-.5)*speed, Math.random()*speed*.8+1, (Math.random()-.5)*speed); }
}
function flame(pos, vel, size=1.2, life=.6, color=0xff7a20){
  const f=FLAMES.find(q=>q.life<=0); if(!f) return; f.life=life; f.max=life; f.size=size; f.s.material.color.setHex(color); f.s.position.copy(pos); f.vel.copy(vel); f.s.visible=true;
}
function updateParticles(dt){
  for(const p of PARTS){ if(p.life<=0) continue; p.life-=dt; p.vel.y-=p.g*dt; p.m.position.addScaledVector(p.vel,dt); p.m.scale.setScalar(Math.max(.05,p.life*2.2)); if(p.life<=0) p.m.visible=false; }
  for(const f of FLAMES){ if(f.life<=0) continue; f.life-=dt; f.s.position.addScaledVector(f.vel,dt); const k=f.life/f.max; f.s.scale.setScalar(f.size*(1.4-k*.6)); f.s.material.opacity=k; if(f.life<=0) f.s.visible=false; }
  for(const s of SMOKE){ if(s.life<=0) continue; s.life-=dt; const k=s.life/s.max; s.s.position.x+=s.vx*dt; s.s.position.y+=s.vy*dt; s.s.position.z+=s.vz*dt; s.s.scale.setScalar((1+(1-k)*3)*s.sc); s.s.material.opacity=Math.sin(k*Math.PI)*.35; if(s.life<=0) s.s.visible=false; }
}
function explode(pos, radius, color=0xff7a20){
  for(let i=0;i<14;i++){ const a=Math.random()*TAU, u=Math.random(); flame(pos.clone().add(new THREE.Vector3(Math.cos(a)*u*radius*.5,Math.random()*radius*.4,Math.sin(a)*u*radius*.5)), new THREE.Vector3(Math.cos(a)*2,1.5+Math.random()*2,Math.sin(a)*2), radius*.7, .5+Math.random()*.3, color); }
  sparks(pos, color, 10, 9);
}

/* ---------- inimigos ---------- */
function spawnEnemy(type, x, z, opts={}){
  if(opts.key){ const ex=ENEMIES.find(o=>o.key===opts.key && !o.dead); if(ex){ if(opts.group) ex.group_ref=opts.group; if(opts.unique) ex.unique=opts.unique; return ex; } }
  const def=FOES[type]; const rig=buildRig(def); const e={
    uid:enemyUid++, type, def, rig, group:rig.group, pos:rig.group.position, yaw:Math.random()*TAU,
    hp:def.hp*(opts.hpMul||1), maxHp:def.hp*(opts.hpMul||1), ghost:def.hp, state:'idle', timer:0, cd:.5+Math.random(), aggro:false,
    home:new THREE.Vector3(x,0,z), wander:new THREE.Vector3(x,0,z), wanderT:Math.random()*4, dead:false, deadT:0, flash:0, stagger:0, blockT:0, burnT:0,
    walk:Math.random()*6, r:(def.kind==='dragon'?4.6:def.kind==='hydra'?2.1:def.kind==='quad'?.6*(def.look.size||1):.5)*(def.scale||1), h:def.kind==='dragon'?(rig.height||9):rig.height||2.2*(def.scale||1),
    group_ref:opts.group||null, zone:x>DX-100?'dungeon':'world', lastHit:99, summoned:0, decided:false, unique:opts.unique, flying:0, phaseT:0, key:opts.key||null
  };
  e.pos.set(x, groundAt(x,z), z); e.home.y=e.pos.y; e.group.rotation.y=e.yaw;
  if(def.kind!=='dragon') e.bar=makeWorldBar(def.boss?1.6:1.1);
  scene.add(e.group); ENEMIES.push(e);
  return e;
}
function removeEnemy(e){ scene.remove(e.group); if(e.bar) scene.remove(e.bar.g); const i=ENEMIES.indexOf(e); if(i>=0) ENEMIES.splice(i,1); }
function sightRange(){
  let r=24; if(P.crouch) r = P.skills.has('s2') ? 7 : 12; if(P.buffs && P.buffs.some(b=>b.key==='shadow')) r=3; if(isNight() && G.zone==='world') r*=.75; if(P.noiseT>0) r=Math.max(r,30); return r;
}
function enemyFacing(e,tx,tz){ return Math.atan2(tx-e.pos.x, tz-e.pos.z); }
function inFront(e, px, pz, cosLim=.45){ const fx=Math.sin(e.group.rotation.y), fz=Math.cos(e.group.rotation.y); const dx=px-e.pos.x, dz=pz-e.pos.z; const d=Math.hypot(dx,dz)||1; return (fx*dx+fz*dz)/d > cosLim; }
function moveEnemy(e, dirx, dirz, speed, dt){
  const nx=e.pos.x+dirx*speed*dt, nz=e.pos.z+dirz*speed*dt;
  if(e.zone==='world' && inWater(nx,nz) && !e.def.boss) return false;
  e.pos.x=nx; e.pos.z=nz; COL.resolve(e.pos, e.r, e.pos.y+.3); return true;
}
function damageEnemy(e, amount, o={}){
  if(e.dead || e.state==='surrender') return 0;
  let dmg=amount; const def=e.def;
  if(def.undead && o.undead) dmg*=1+o.undead;
  if(def.undead && P.cls==='paladin' && o.from==='player') dmg*=1.25;
  if(def.beast && P.skills.has('s3')) dmg*=1.2;
  if(o.type==='fire' && def.kind==='spider') dmg*=1.3;
  // inimigo desprevenido: ataque furtivo
  if(!e.aggro && o.from==='player' && (P.crouch || P.buffs.some(b=>b.key==='shadow'))){ dmg*= (P.cls==='rogue'?3:(o.sneakMul||2)); o.crit=true; floatText(e.pos.clone().setY(e.pos.y+e.h+.4),'Furtivo','info'); }
  let blocked=false;
  if(e.blockT>0 && o.type==='melee' && !o.heavy && inFront(e,P.pos.x,P.pos.z,.2)){ dmg*=.25; blocked=true; AUDIO.blockS(); sparks(e.pos.clone().setY(e.pos.y+1.4), 0xe8d3a0, 8); }
  if(o.heavy && e.blockT>0){ e.blockT=0; e.stagger=Math.max(e.stagger,.9); }
  const armor = def.def*(o.pierce?1-o.pierce:1);
  dmg = Math.max(1, dmg - armor*.6) * (.92+Math.random()*.16);
  dmg = Math.round(dmg);
  e.hp-=dmg; e.flash=.14; e.aggro=true; e.lastHit=0;
  if(o.from==='player' && P.cls==='arcanist' && (o.type==='magic'||o.type==='fire')){ P.hp=Math.min(P.S.maxHp,P.hp+dmg*.08); }
  if(o.knock && !def.boss && def.kind!=='dragon'){ const k=o.knock*(def.heavy?.35:1); e.pos.x+=o.dir.x*k; e.pos.z+=o.dir.z*k; }
  if((o.stun || (o.heavy && P.skills.has('c4'))) && !def.boss) e.stagger=Math.max(e.stagger,1.1);
  if(e.state==='windup' && !def.boss && !def.heavy && o.type==='melee') { e.state='recover'; e.timer=.45; }
  if(o.type==='fire') e.burnT=Math.max(e.burnT,3);
  floatText(e.pos.clone().setY(e.pos.y+e.h+.2), blocked?'Bloqueou':dmg, blocked?'block':o.crit?'crit':'');
  sparks(e.pos.clone().setY(e.pos.y+e.h*.55), def.undead?0xd8d2c0:o.type==='fire'?0xff7a20:0x9b1c1c, o.crit?14:7);
  // alerta os vizinhos
  for(const o2 of ENEMIES){ if(o2!==e && !o2.aggro && o2.pos.distanceTo(e.pos)<16 && o2.def.ai!=='passive') o2.aggro=true; }
  if(def.ai==='passive'){ e.state='flee'; e.timer=6; }
  if(def.surrender && !e.decided && e.hp<=e.maxHp*def.surrender){ e.hp=Math.max(1,e.hp); e.state='surrender'; e.decided=true; SYS.onSurrender(e); return dmg; }
  NET.afterLocalHit(e,dmg,o);
  if(e.hp<=0) killEnemy(e, o);
  return dmg;
}
function killEnemy(e, o={}){
  if(P && P.__peer){ const sp=P; P=NET.realP||sp; try{ killEnemy(e,o); } finally { P=sp; } return; }
  if(e.dead) return; e.dead=true; e.deadT=1.6; if(e.bar) e.bar.g.visible=false;
  const def=e.def;
  sparks(e.pos.clone().setY(e.pos.y+1), def.undead?0xd8d2c0:0x7c1d1d, 16, 7);
  G.kills++; G.killsByType[e.type]=(G.killsByType[e.type]||0)+1;
  gainXp(Math.round(def.xp*(1+(P.level-1)*.02)));
  // saque
  const items=[]; const mul=def.beast&&P.skills.has('s3')?1.6:1;
  for(const [id,ch,mn=1,mx=mn] of def.loot||[]){ if(Math.random()<ch*mul || ch>=1){ items.push([id, Math.round((mn+Math.random()*(mx-mn))*(ITEMS[id].stack?mul:1))]); } }
  const gold=def.gold[1]? Math.round(def.gold[0]+Math.random()*(def.gold[1]-def.gold[0])) : 0;
  if(items.length||gold) dropBag(e.pos.x, e.pos.z, items, gold, e.zone);
  if(e.group_ref) e.group_ref.killed++;
  // guardas de fora da fortaleza: o último a cair deixa a chave do portão
  if(e.group_ref && e.group_ref.id==='fort_out' && !G.flags.gateOpen && !hasItem('k_fort') && !BAGS.some(b=>b.items.some(it=>it[0]==='k_fort')) && e.group_ref.ents.every(x=>x.dead||x===e)){
    dropBag(e.pos.x, e.pos.z, [['k_fort',1]], 60, e.zone); say('Guarda da Fortaleza','A chave... não deixe ele acordar...'); journal('O último guarda caiu e deixou cair a chave do portão.'); }
  SYS.onKill(e);
}
function dropBag(x,z,items,gold,zone){
  let best='common'; const order=['common','uncommon','rare','epic','legend']; for(const [id] of items){ if(order.indexOf(ITEMS[id].r)>order.indexOf(best)) best=ITEMS[id].r; }
  const g=new THREE.Group(); const sack=new THREE.Mesh(new THREE.SphereGeometry(.32,8,6),stdMat(0x6b5236)); sack.scale.y=.8; sack.position.y=.25; g.add(sack);
  const tie=new THREE.Mesh(new THREE.CylinderGeometry(.08,.12,.18,6),stdMat(0x4a3420)); tie.position.y=.55; g.add(tie);
  const gl=glowSprite(RAR[best].hex, best==='common'?.9:1.6, .7); gl.position.y=.5; g.add(gl);
  if(best!=='common'){ const beam=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,best==='legend'?7:3,6,1,true),new THREE.MeshBasicMaterial({color:RAR[best].hex,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false})); beam.position.y=(best==='legend'?3.5:1.5); g.add(beam); }
  g.position.set(x, groundAt(x,z,99), z); scene.add(g);
  BAGS.push({g, gl, items, gold, x, z, zone, t:0, best});
}
function updateBags(dt){
  for(let i=BAGS.length-1;i>=0;i--){ const b=BAGS[i]; b.t+=dt; b.gl.material.opacity=.5+Math.sin(b.t*3)*.25; b.g.rotation.y+=dt*.6;
    if(G.zone===b.zone && Math.hypot(P.pos.x-b.x,P.pos.z-b.z)<1.5){ lootBag(b); }
    if(b.t>900){ scene.remove(b.g); BAGS.splice(i,1); } }
}
function lootBag(b){
  for(const [id,n] of b.items) giveItem(id,n,true);
  if(b.gold){ P.gold+=b.gold; floatText(null,'+'+b.gold+' moedas','info'); AUDIO.coinS(); }
  scene.remove(b.g); BAGS.splice(BAGS.indexOf(b),1); HUD.dirty=true;
}

/* ---------- animação de rigs ---------- */
function animateRig(e, dt, moving, speed){
  const r=e.rig;
  if(r.kind==='humanoid' || r.kind==='gltf'){
    if(moving) e.walk+=dt*speed*2.1;
    e.amp=(e.amp||0)+((moving?Math.min(1,.45+speed/7):0)-(e.amp||0))*Math.min(1,dt*6);
    humanoidPose(r,{phase:e.walk, amp:e.amp, run:moving&&speed>4.5, dt, t:G.t+e.uid, atk:(e.state==='windup'||e.state==='strike'||e.state==='recover')?e.state:'', block:e.blockT>0, aim:e.def.ai==='ranged'&&(e.state==='aim'||e.aggro), stagger:e.stagger>0, surrender:e.state==='surrender'});
    if(r.orb) r.orb.scale.setScalar(e.state==='aim'?1.3+Math.sin(G.t*30)*.2:1);
  } else if(r.kind==='quad'){
    if(moving){ e.walk+=dt*speed*2; const s=Math.sin(e.walk); r.legs[0].rotation.x=s*.7; r.legs[3].rotation.x=s*.7; r.legs[1].rotation.x=-s*.7; r.legs[2].rotation.x=-s*.7; r.body.position.y=r.body.position.y; }
    else for(const l of r.legs) l.rotation.x*=.85;
    const lunge = e.state==='strike'? .5 : e.state==='windup'? -.25 : 0;
    r.head.rotation.x += ((e.state==='windup'?-.3:0)-r.head.rotation.x)*Math.min(1,dt*10);
    r.jaw.rotation.x = e.state==='strike'||e.state==='windup' ? .5 : 0;
    r.group.children[0].position.z = lunge*.3;
    r.tail.rotation.y = Math.sin(G.t*6+e.uid)*.3;
    if(r.extraHeads) for(const h of r.extraHeads){ h.rotation.x=r.head.rotation.x+Math.sin(G.t*4+e.uid)*.08; }
  } else if(r.kind==='hydra'){
    if(moving){ e.walk+=dt*speed*1.6; const s=Math.sin(e.walk); r.legs[0].rotation.x=s*.5; r.legs[3].rotation.x=s*.5; r.legs[1].rotation.x=-s*.5; r.legs[2].rotation.x=-s*.5; }
    else for(const l of r.legs) l.rotation.x*=.85;
    r.necks.forEach((segs,i)=>{ const atk=(e.state==='windup'?-.35:e.state==='strike'?.55:0)*(i===(e.uid+Math.floor(G.t))%5||e.state==='strike'?1:.4);
      segs.forEach((sg,k)=>{ sg.rotation.x=(k===0?.35:.12)+atk*(k===0?1:.3)+Math.sin(G.t*2.2+i*1.3+k*.6)*.1; sg.rotation.z=Math.sin(G.t*1.7+i*2+k)*.08; }); r.jaws[i].rotation.x = e.state==='windup'||e.state==='strike' ? .55 : .1+Math.sin(G.t*3+i)*.08; });
    r.tail.forEach((sg,k)=>{ sg.rotation.y=Math.sin(G.t*1.6+k*.7)*.18; });
  } else if(r.kind==='spider'){
    const sp = moving? 14:3; r.legs.forEach((l,i)=>{ l.rotation.x=-.5+Math.sin(G.t*sp+i*1.3)*(moving?.35:.05); });
    r.body.rotation.x = e.state==='windup'?-.3:0;
  }
}

/* ---------- IA ---------- */
function updateEnemy(e, dt){
  const def=e.def;
  if(e.dead){ e.deadT-=dt;
    if(e.rig.kind==='dragon'){ if(e.rig.glb) MODELS.dragonPose(e.rig, e, dt); e.group.rotation.z=Math.min(1.2,e.group.rotation.z+dt*.6); e.pos.y=Math.max(groundAt(e.pos.x,e.pos.z)-.5,e.pos.y-dt*3); }
    else if(MODELS.dies(e.rig)){ e.rig.dead=true; MODELS.applyPose(e.rig,{dt}); } // o próprio .glb tem a animação "morrer"
    else { e.group.rotation.x=Math.max(-Math.PI/2, e.group.rotation.x-dt*3); e.pos.y-=dt*.25; }
    if(e.deadT<=0 && e.rig.kind!=='dragon') removeEnemy(e);
    return; }
  if(def.kind==='dragon'){ updateDragon(e,dt); return; }
  e.lastHit+=dt;
  if(e.flash>0){ e.flash-=dt; for(const m of e.rig.mats) m.emissive.setHex(e.flash>0?0x661010:(e.burnT>0?0x401000:0)); }
  if(e.burnT>0){ e.burnT-=dt; if(Math.random()<dt*6) flame(e.pos.clone().setY(e.pos.y+e.h*.6),new THREE.Vector3(0,1.5,0),.8,.4); e.hp-=6*dt; if(e.hp<=0) killEnemy(e,{}); }
  if(def.regen && e.lastHit>3 && e.hp<e.maxHp) e.hp=Math.min(e.maxHp,e.hp+def.regen*dt);
  if(e.blockT>0) e.blockT-=dt;
  const dx=P.pos.x-e.pos.x, dz=P.pos.z-e.pos.z; const dist=Math.hypot(dx,dz); const nx=dx/(dist||1), nz=dz/(dist||1);
  const sameZone = G.zone===e.zone;
  let moving=false, speed=def.spd;
  if(e.stagger>0){ e.stagger-=dt; animateRig(e,dt,false,0); e.pos.y=groundAt(e.pos.x,e.pos.z,e.pos.y+1); return; }
  if(e.state==='surrender'){ animateRig(e,dt,false,0); e.group.rotation.y=enemyFacing(e,P.pos.x,P.pos.z); return; }
  // percepção
  // voando no cavalo ninguém te vê: quem estava atrás de você desiste (só volta a te ver quando pousar)
  if(HORSE.flying && e.aggro && !def.boss){ e.aggro=false; e.state='return'; }
  // montado e um inimigo vem lutar: desmonta sozinho
  if(e.aggro && sameZone && HORSE.mounted && !HORSE.flying && dist<16 && def.ai!=='passive'){ HORSE.toggle(); floatText(null,'Desmontou para lutar','info'); }
  if(!e.aggro && sameZone && def.ai!=='passive' && !P.dead && !HORSE.flying && dist<sightRange()){ if(dist<6 || !COL.blocked(e.pos.x,e.pos.z,P.pos.x,P.pos.z,e.pos.y)){ e.aggro=true; if(def.kind==='quad') AUDIO.growlS(def.look.bear?'A1':'E2'); if(def.boss&&def.kind!=='quad') say(def.name, bossLine(e.type)); } }
  if(e.aggro && (!sameZone || P.dead || (dist>60 && e.pos.distanceTo(e.home)>40))){ e.aggro=false; e.state='return'; }
  if(def.ai==='passive'){
    if(sameZone && dist<14 && !P.crouch || e.state==='flee'){ e.state='flee'; e.timer-=dt; const ang=Math.atan2(-dx,-dz); e.group.rotation.y=ang; moving=moveEnemy(e,-nx,-nz,speed,dt); if(dist>40 || e.timer<0 && dist>20) e.state='idle'; }
    else wanderEnemy(e,dt) && (moving=true, speed=def.spd*.3);
  } else if(e.aggro){
    if(def.flee && e.hp<e.maxHp*def.flee && e.state!=='flee' && !e.fled){ e.state='flee'; e.timer=5; e.fled=true; }
    if(e.state==='flee'){ e.timer-=dt; e.group.rotation.y=Math.atan2(-dx,-dz); moving=moveEnemy(e,-nx,-nz,speed*1.1,dt); if(e.timer<=0) e.state='chase'; }
    else if(def.ai==='ranged') moving=rangedAI(e,dt,dist,nx,nz);
    else moving=meleeAI(e,dt,dist,nx,nz);
  } else if(e.state==='return'){
    const hx=e.home.x-e.pos.x, hz=e.home.z-e.pos.z, hd=Math.hypot(hx,hz);
    if(hd>2){ e.group.rotation.y=Math.atan2(hx,hz); moving=moveEnemy(e,hx/hd,hz/hd,speed,dt); e.hp=Math.min(e.maxHp,e.hp+e.maxHp*.08*dt); } else e.state='idle';
  } else { if(wanderEnemy(e,dt)){ moving=true; speed=def.spd*.3; } }
  e.pos.y = groundAt(e.pos.x,e.pos.z,e.pos.y+1);
  animateRig(e,dt,moving,speed);
}
function wanderEnemy(e,dt){
  e.wanderT-=dt; if(e.wanderT<=0){ e.wanderT=3+Math.random()*5; const a=Math.random()*TAU, r=Math.random()*8; e.wander.set(e.home.x+Math.cos(a)*r,0,e.home.z+Math.sin(a)*r); }
  const wx=e.wander.x-e.pos.x, wz=e.wander.z-e.pos.z, wd=Math.hypot(wx,wz);
  if(wd>1){ e.group.rotation.y+=angDiff(e.group.rotation.y,Math.atan2(wx,wz))*.1; return moveEnemy(e,wx/wd,wz/wd,e.def.spd*.3,dt); }
  return false;
}
function meleeAI(e,dt,dist,nx,nz){
  const def=e.def; let moving=false; const face=Math.atan2(nx,nz);
  const fast = def.boss && e.hp<e.maxHp*.4 ? 1.25 : 1;
  switch(e.state){
    case 'windup':
      e.timer-=dt*fast; e.group.rotation.y+=angDiff(e.group.rotation.y,face)*Math.min(1,dt*(def.heavy?2:5));
      if(e.timer<=0){ e.state='strike'; e.timer=.16;
        const aoe = def.heavy && (e.type==='troll'||e.type==='malvorn'||def.slam) && e.slam;
        if(aoe){ e.slam=false; G.shake=.5; explode(e.pos.clone().add(new THREE.Vector3(Math.sin(e.group.rotation.y)*2,.2,Math.cos(e.group.rotation.y)*2)),4,0xb0a080); AUDIO.hitS(true); if(dist<5) hurtPlayer(def.dmg*1.2,e.pos,{heavy:true,src:e,aoe:true}); }
        else if(dist<=def.reach+.7 && inFront(e,P.pos.x,P.pos.z,.25)){ const res=hurtPlayer(def.dmg*(e.heavyNext?1.5:1), e.pos, {heavy:e.heavyNext, src:e}); if(res==='parry'){ e.stagger=1.4; e.state='recover'; } if(res==='hit' && def.poison) P.poison=Math.max(P.poison,10); if(res==='hit' && def.burn) P.burnT=Math.max(P.burnT||0,2.5); }
        else AUDIO.swingS(); }
      break;
    case 'strike': e.timer-=dt; if(e.timer<=0){ e.state='recover'; e.timer=def.heavy?.7:.4; } break;
    case 'recover': e.timer-=dt; if(e.timer<=0) e.state='chase'; break;
    default:
      e.state='chase';
      e.group.rotation.y+=angDiff(e.group.rotation.y,face)*Math.min(1,dt*8);
      // reage ao golpe do jogador com bloqueio
      if(def.block && P.swingT>0 && dist<4.5 && e.blockT<=0 && Math.random()<def.block*dt*6) e.blockT=.7;
      if(def.summon && !e.summonDone2 && e.hp<e.maxHp*.66){ const which=e.hp<e.maxHp*.33?2:1; if(e.summoned<which){ e.summoned=which; for(let k=0;k<2;k++){ const a=Math.random()*TAU; spawnEnemy(def.summon, e.pos.x+Math.cos(a)*4, e.pos.z+Math.sin(a)*4,{}).aggro=true; } explode(e.pos.clone().setY(e.pos.y+1),3,0xa855f7); say(def.name,'Levantem-se, meus soldados!'); } }
      if(dist>def.reach){ const sp=def.spd*(def.boss&&e.hp<e.maxHp*.4?1.2:1); moving=moveEnemy(e,nx,nz,sp,dt); }
      else { e.cd-=dt; if(e.cd<=0){ e.state='windup'; e.heavyNext = def.heavy && Math.random()<.45; e.slam = e.heavyNext && (def.boss||def.slam); e.timer = (def.kind==='quad'?.38: def.heavy?(e.heavyNext?.85:.6):.5); e.cd=(def.kind==='quad'?1:1.35)*(.8+Math.random()*.5); if(e.heavyNext) floatText(e.pos.clone().setY(e.pos.y+e.h+.6),'!','crit'); } }
  }
  return moving;
}
function rangedAI(e,dt,dist,nx,nz){
  const def=e.def; let moving=false; const face=Math.atan2(nx,nz);
  e.group.rotation.y+=angDiff(e.group.rotation.y,face)*Math.min(1,dt*6);
  if(e.state==='aim'){ e.timer-=dt; if(e.timer<=0){ const from=e.pos.clone().add(new THREE.Vector3(0,1.6*(def.scale||1),0)).addScaledVector(new THREE.Vector3(nx,0,nz),.6);
      const lead=P.vel.clone().multiplyScalar(dist/38*.6); const to=P.pos.clone().add(lead).setY(P.pos.y+1.3); to.x+=(Math.random()-.5)*1.2; to.z+=(Math.random()-.5)*1.2;
      if(def.proj==='gaze') shoot({from:'enemy', kind:'magic', color:0x84cc16, pos:from, target:to, speed:26, dmg:def.dmg, owner:e, petrify:true}); else
      shoot({from:'enemy', kind:'arrow', pos:from, target:to, speed:38, dmg:def.dmg, owner:e}); e.state='chase'; e.cd=1.6+Math.random()*1.2; } return false; }
  e.state='chase';
  if(dist>def.reach-2){ moving=moveEnemy(e,nx,nz,def.spd,dt); }
  else if(dist<7){ moving=moveEnemy(e,-nx,-nz,def.spd*.8,dt); }
  else { const sx=-nz*(e.uid%2?1:-1), sz=nx*(e.uid%2?1:-1); moving=moveEnemy(e,sx,sz,def.spd*.4,dt); }
  e.cd-=dt; if(e.cd<=0 && dist<def.reach+4 && !COL.blocked(e.pos.x,e.pos.z,P.pos.x,P.pos.z,e.pos.y)){ e.state='aim'; e.timer=.75; }
  return moving;
}
function bossLine(type){ return ({garrek:'Mais um herói? Vou pendurar sua cabeça no meu portão!', troll:'GRRRAAH! Carne fresca na minha caverna!', malvorn:'Quem perturba o sono do rei de Valdren?', minotaur:'MUUUURGH! Ninguém sai do meu covil!', cyclops:'Pequeno… e barulhento. Vou te esmagar.', gorgon:'Olhe para mim, viajante. Só uma vez.', cerberus:'', hydra:'', wolf_alpha:'', old_bear:''})[type]||''; }

/* ---------- dragão ---------- */
function updateDragon(e,dt){
  const def=e.def, r=e.rig; e.lastHit+=dt; e.phaseT+=dt;
  if(r.glb) MODELS.dragonPose(r, e, dt);
  if(e.flash>0){ e.flash-=dt; for(const m of r.mats) m.emissive.setHex(e.flash>0?0x661010:0); }
  const C=PTS.dragon; const dx=P.pos.x-e.pos.x, dz=P.pos.z-e.pos.z, dist=Math.hypot(dx,dz), nx=dx/(dist||1), nz=dz/(dist||1);
  const face=Math.atan2(nx,nz); const t=G.t;
  // asas e cauda
  const flap = e.flying ? Math.sin(t*5)*.7 : Math.sin(t*1.2)*.08-.2;
  r.wings[0].rotation.z=flap; r.wings[1].rotation.z=-flap;
  r.tail.forEach((s,i)=>{ s.rotation.y=Math.sin(t*1.6+i*.6)*.18 + (e.state==='tail'? Math.sin(e.timer*8)*.6:0); });
  r.neck.forEach((s,i)=>{ s.rotation.y=Math.sin(t*.9+i)*.05; });
  if(!e.aggro){ if(G.zone==='world' && dist<34 && G.flags.gateOpen && !HORSE.flying){ e.aggro=true; AUDIO.roarS(); G.shake=.6; say('Vorthrax','Pequena centelha... vou apagar você.'); } else { e.pos.y=groundAt(e.pos.x,e.pos.z); return; } }
  const enr = e.hp<e.maxHp*.3 ? 1.3 : 1;
  const ground = groundAt(e.pos.x,e.pos.z);
  switch(e.state){
    case 'takeoff': e.timer-=dt; e.flying=1; e.pos.y+=dt*7; if(e.timer<=0){ e.state='fly'; e.timer=11; e.cd=1; } break;
    case 'fly': {
      e.timer-=dt; const a=t*.45; const tx=C.x+Math.cos(a)*22, tz=C.z+Math.sin(a)*16; e.pos.x+=(tx-e.pos.x)*dt*1.2; e.pos.z+=(tz-e.pos.z)*dt*1.2; e.pos.y+=((ground+20)-e.pos.y)*dt*2;
      e.group.rotation.y+=angDiff(e.group.rotation.y,face)*dt*3;
      e.cd-=dt; if(e.cd<=0){ e.cd=1.4/enr; const from=new THREE.Vector3(); r.head.getWorldPosition(from); for(let q=0;q<(enr>1?3:1);q++) shoot({from:'enemy', kind:'dfire', pos:from.clone(), target:P.pos.clone().add(P.vel.clone().multiplyScalar(.6)).add(new THREE.Vector3((q-1)*4,0,(q-1)*3)), speed:28, dmg:def.dmg*.8, owner:e, aoe:5}); }
      if(e.timer<=0){ e.state='land'; } break; }
    case 'land': e.pos.y-=dt*8; if(e.pos.y<=ground){ e.pos.y=ground; e.flying=0; e.state='ground'; G.shake=.9; e.phaseT=0; AUDIO.hitS(true); explode(e.pos.clone().setY(ground+.3),8,0x8a7a60); if(dist<13) hurtPlayer(def.dmg*.6,e.pos,{heavy:true,src:e,aoe:true}); } break;
    case 'breath': {
      e.timer-=dt; r.jaw.rotation.x=.6; r.mouthGlow.material.opacity=.9;
      e.group.rotation.y+=angDiff(e.group.rotation.y,face)*dt*1.2;
      const hp=new THREE.Vector3(); r.head.getWorldPosition(hp); const fwd=new THREE.Vector3(Math.sin(e.group.rotation.y),-.25,Math.cos(e.group.rotation.y));
      for(let k=0;k<7;k++) flame(hp.clone().addScaledVector(fwd,3.2), fwd.clone().multiplyScalar(20+Math.random()*9).add(new THREE.Vector3((Math.random()-.5)*5,(Math.random()-.5)*2.5,(Math.random()-.5)*5)), 2.6+Math.random()*1.4, 1.1, k%3?0xff7a20:0xffc048);
      if(Math.random()<dt*10) sparks(hp.clone().addScaledVector(fwd,6),0xffb040,6,10,6); G.shake=Math.max(G.shake,.12);
      const ang=Math.abs(angDiff(e.group.rotation.y,face)); if(dist<28 && ang<.45){ e.breathTick=(e.breathTick||0)-dt; if(e.breathTick<=0){ e.breathTick=.25; hurtPlayer(def.dmg*.3, e.pos, {fire:true, src:e}); } }
      if(e.timer<=0){ e.state='ground'; r.jaw.rotation.x=0; r.mouthGlow.material.opacity=0; e.cd=1.5; } break; }
    case 'bite': e.timer-=dt; r.neck[0].rotation.x=-.18+Math.sin((.7-e.timer)/.7*Math.PI)*.5; r.jaw.rotation.x=.5;
      if(e.timer<=.25 && !e.hitDone){ e.hitDone=true; if(dist<12.5 && Math.abs(angDiff(e.group.rotation.y,face))<.7){ const res=hurtPlayer(def.dmg,e.pos,{heavy:true,src:e}); if(res==='parry') e.stagger=1; } }
      if(e.timer<=0){ e.state='ground'; r.jaw.rotation.x=0; r.neck[0].rotation.x=-.18; e.cd=1.2/enr; } break;
    case 'tail': e.timer-=dt; e.group.rotation.y+=dt*5;
      if(!e.hitDone && e.timer<.5){ e.hitDone=true; if(dist<14){ hurtPlayer(def.dmg*.8,e.pos,{heavy:true,src:e,aoe:true}); P.vel.x+=nx*8; P.vel.z+=nz*8; } }
      if(e.timer<=0){ e.state='ground'; e.cd=1; } break;
    default: {
      e.state='ground'; r.mouthGlow.material.opacity=0;
      if(e.stagger>0){ e.stagger-=dt; break; }
      e.group.rotation.y+=angDiff(e.group.rotation.y,face)*dt*2*enr;
      if(dist>11){ const sp=def.spd*enr; e.pos.x+=nx*sp*dt; e.pos.z+=nz*sp*dt; r.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*5+i*Math.PI/2)*.4); }
      // limita à arena
      const ax=e.pos.x-C.x, az=e.pos.z-C.z, ad=Math.hypot(ax,az); if(ad>22){ e.pos.x=C.x+ax/ad*22; e.pos.z=C.z+az/ad*22; }
      e.cd-=dt;
      if(e.hp<e.maxHp*.8 && e.phaseT>18){ e.state='takeoff'; e.timer=2; AUDIO.roarS(); break; }
      if(e.cd<=0){
        const behind=Math.abs(angDiff(e.group.rotation.y,face))>2;
        if(behind && dist<14){ e.state='tail'; e.timer=.9; e.hitDone=false; }
        else if(dist<12){ e.state='bite'; e.timer=.7; e.hitDone=false; }
        else if(dist<30){ e.state='breath'; e.timer=3.2; AUDIO.roarS(); }
        else e.cd=.5;
      }
      e.pos.y=ground;
    }
  }
}

/* ---------- projéteis ---------- */
const ARROW_GEO=new THREE.CylinderGeometry(.015,.015,.8,4); ARROW_GEO.rotateX(Math.PI/2);
function shoot(o){
  // o: {from, kind, pos, dir|target, speed, dmg, owner, crit, aoe}
  let mesh;
  if(o.kind==='arrow'||o.kind==='bolt'){ mesh=new THREE.Group(); const sh=new THREE.Mesh(ARROW_GEO,stdMat(0x6b4a2a)); mesh.add(sh); const tip=new THREE.Mesh(new THREE.ConeGeometry(.03,.1,4),stdMat(0x999999,{metalness:.8})); tip.rotation.x=Math.PI/2; tip.position.z=.44; mesh.add(tip); if(o.kind==='bolt') mesh.scale.set(1.3,1.3,.7); }
  else if(o.kind==='magic'){ mesh=new THREE.Mesh(new THREE.SphereGeometry(.14,8,8),new THREE.MeshBasicMaterial({color:o.color||0xc084fc})); mesh.add(glowSprite(o.color||0xb26bff,1.2)); }
  else if(o.kind==='fireball'||o.kind==='dfire'){ mesh=new THREE.Mesh(new THREE.SphereGeometry(o.kind==='dfire'?.5:.26,10,10),new THREE.MeshBasicMaterial({color:0xffb347})); mesh.add(glowSprite(0xff6a00,o.kind==='dfire'?4:2.2)); }
  mesh.position.copy(o.pos); scene.add(mesh);
  const vel = o.dir ? o.dir.clone().normalize().multiplyScalar(o.speed) : o.target.clone().sub(o.pos).normalize().multiplyScalar(o.speed);
  if(o.kind==='arrow'||o.kind==='bolt'){ if(o.target){ const d=o.target.distanceTo(o.pos); vel.y += 9.8*.5*(d/o.speed); } }
  const pr={mesh, vel, from:o.from, kind:o.kind, dmg:o.dmg, owner:o.owner, crit:o.crit, life:4, aoe:o.aoe||0, stuck:0, undead:o.undead, pierce:o.pierce, grav:(o.kind==='arrow'||o.kind==='bolt')?9.8:0, sneakMul:o.sneakMul, petrify:o.petrify, color:o.color, fx:o.fx};
  PROJ.push(pr); NET.onShoot(pr,o); return pr;
}
function updateProjectiles(dt){
  for(let i=PROJ.length-1;i>=0;i--){
    const p=PROJ[i]; p.life-=dt;
    if(p.stuck>0){ p.stuck-=dt; if(p.stuck<=0){ scene.remove(p.mesh); PROJ.splice(i,1); } continue; }
    p.vel.y-=p.grav*dt; const pos=p.mesh.position; pos.addScaledVector(p.vel,dt);
    if(p.kind==='arrow'||p.kind==='bolt') p.mesh.lookAt(pos.x+p.vel.x,pos.y+p.vel.y,pos.z+p.vel.z);
    if(p.kind==='fireball'||p.kind==='dfire'){ if(Math.random()<.6) flame(pos.clone(), new THREE.Vector3(0,.5,0), p.kind==='dfire'?1.4:.7, .35); }
    let hit=false;
    // alvos
    if(p.from==='player'){
      for(const e of ENEMIES){ if(e.dead||e.zone!==G.zone) continue; const cy=e.pos.y+e.h*.5; const dx=pos.x-e.pos.x, dz=pos.z-e.pos.z; const rr=e.r+(p.kind==='fireball'?.6:.25);
        if(dx*dx+dz*dz<rr*rr && pos.y>e.pos.y-.2 && pos.y<e.pos.y+e.h+.3){
          if(p.aoe){ hit=true; break; }
          const head = pos.y>e.pos.y+e.h*.82 && e.def.kind==='humanoid';
          damageEnemy(e, p.dmg*(head?1.6:1), {type:p.kind==='magic'?'magic':'ranged', crit:p.crit||head, from:'player', undead:p.undead, pierce:p.pierce, dir:p.vel.clone().normalize(), knock:.3, sneakMul:p.sneakMul});
          if(head) floatText(pos.clone(),'Na cabeça!','info'); AUDIO.hitS(p.crit); hit=true; break; } }
    } else {
      const cam=P.pos.clone().setY(P.pos.y+1.1); if(pos.distanceTo(cam)<(p.kind==='dfire'?1.6:.95)){ if(!p.aoe){ const res=hurtPlayer(p.dmg, p.owner?p.owner.pos:pos, {ranged:true, src:p.owner, fire:p.kind==='dfire'}); if(res==='hit' && p.petrify && !P.__peer){ addBuff({key:'stone',name:'Petrificado',icon:'eye',move:-.5,aspd:-.3,dur:3.5,color:'var(--good)'}); floatText(null,'Petrificado!','player'); } } hit=true; }
    }
    const gy=groundAt(pos.x,pos.z,pos.y);
    let wall=false; for(const o of COL.near(pos.x,pos.z)){ if(!o.on||pos.y>o.top) continue; if(o.t==='b'){ if(pos.x>o.minx&&pos.x<o.maxx&&pos.z>o.minz&&pos.z<o.maxz&&pos.y>o.bot){ wall=true; break; } } else if(Math.hypot(pos.x-o.x,pos.z-o.z)<o.r){ wall=true; break; } }
    if(hit || pos.y<gy || wall || p.life<=0){
      if(p.aoe){ explode(pos.clone(), p.aoe, 0xff7a20); AUDIO.hitS(true);
        if(p.from==='player'){ for(const e of ENEMIES){ if(e.dead||e.zone!==G.zone) continue; const d=e.pos.distanceTo(pos); if(d<p.aoe+e.r) damageEnemy(e, p.dmg*(1-d/(p.aoe+e.r)*.5), {type:'fire', crit:p.crit, from:'player', dir:e.pos.clone().sub(pos).setY(0).normalize(), knock:1.2}); } }
        else { const d=P.pos.distanceTo(pos); if(d<p.aoe+.5) hurtPlayer(p.dmg*(1-d/(p.aoe+.5)*.5), pos, {fire:true, aoe:true, src:p.owner}); } }
      if((p.kind==='arrow'||p.kind==='bolt') && !hit && p.life>0){ p.stuck=6; continue; }
      scene.remove(p.mesh); PROJ.splice(i,1);
    }
  }
}

/* ---------- grupos de spawn ---------- */
const GROUPS=[];
function defineGroups(){
  const g=(id,x,z,list,o={})=>GROUPS.push(Object.assign({id,x,z,list,active:false,ents:[],killed:0,total:list.reduce((s,[,n])=>s+n,0),respawn:o.respawn||300,timer:0,cleared:false,spread:o.spread||8},o));
  g('wolves1',-118,8,[['wolf',3]],{respawn:240});
  g('wolves2',-172,-56,[['wolf',3]],{respawn:260});
  g('deer1',-96,34,[['deer',4]],{respawn:200,spread:14});
  g('rabbits1',44,70,[['rabbit',4]],{respawn:150,spread:16});
  g('rabbits2',-70,150,[['rabbit',3]],{respawn:150,spread:14});
  g('rabbits3',110,30,[['rabbit',3]],{respawn:150,spread:14});
  g('boars1',-150,30,[['boar',2]],{respawn:260,spread:10});
  g('boars2',-60,-70,[['boar',2]],{respawn:260,spread:10});
  g('deer2',-118,150,[['deer',3]],{respawn:220,spread:12});
  g('deer3',90,10,[['deer',3]],{respawn:220,spread:14});
  g('bear1',-210,18,[['bear',1]],{respawn:400});
  g('spiders',LOC.ninho.x,LOC.ninho.z,[['spider',4]],{respawn:300});
  g('den',PTS.den.x,PTS.den.z,[['wolf_alpha',1],['wolf',2]],{unique:'alpha', cond:()=>Q_STAGE('sq_wolves')===1});
  g('oldbear',122,-128,[['old_bear',1]],{unique:'oldbear', cond:()=>Q_STAGE('sq_bear')===0 && QUESTS.sq_bear.state==='active'});
  g('camp',LOC.acamp.x,LOC.acamp.z,[['bandit',4],['bandit_archer',2]],{respawn:600, spread:13, cond:()=>!G.flags.banditsGone});
  g('garrek',LOC.acamp.x-3,LOC.acamp.z-5,[['garrek',1]],{unique:'garrek'});
  g('road1',-40,-8,[['bandit',2],['bandit_archer',1]],{respawn:420, cond:()=>!G.flags.banditsGone});
  g('road2',30,-110,[['bandit',2]],{respawn:420, cond:()=>!G.flags.banditsGone});
  g('cem_night',LOC.cemit.x,LOC.cemit.z,[['skeleton',4],['skel_archer',2]],{respawn:200, spread:14, cond:()=>isNight(), despawnIf:()=>!isNight()});
  g('cem_day',LOC.cemit.x+6,LOC.cemit.z+4,[['zombie',2]],{respawn:300, cond:()=>!isNight()});
  g('battle',LOC.campo.x,LOC.campo.z,[['soldier',3],['knight',1],['skeleton',2]],{respawn:500, spread:16});
  g('ruins',LOC.ruinas.x,LOC.ruinas.z+4,[['orc',3],['orc_archer',2]],{respawn:500, spread:12});
  g('troll',LOC.caverna.x,LOC.caverna.z-2,[['troll',1]],{unique:'troll'});
  g('mwolves',150,-182,[['wolf',3]],{respawn:300});
  g('mbear',206,-118,[['bear',1]],{respawn:400});
  g('fort_out',0,-196,[['soldier',4],['knight',1],['orc_archer',2]],{respawn:600, spread:13});
  g('fort_in',0,-226,[['knight',2],['orc',2]],{respawn:900, spread:14, cond:()=>G.flags.gateOpen});
  g('dragon',PTS.dragon.x,PTS.dragon.z,[['dragon',1]],{unique:'dragon', cond:()=>G.flags.gateOpen});
  // criaturas mitológicas (únicas, cada uma em seu covil)
  g('myth_mino',LOC.labirinto.x,LOC.labirinto.z,[['minotaur',1]],{unique:'minotaur'});
  g('myth_cyc',LOC.pedreira.x,LOC.pedreira.z,[['cyclops',1]],{unique:'cyclops'});
  g('myth_gorg',LOC.santuario.x,LOC.santuario.z,[['gorgon',1]],{unique:'gorgon'});
  g('myth_cerb',LOC.portal.x,LOC.portal.z,[['cerberus',1]],{unique:'cerberus'});
  g('myth_hydra',LOC.brejo.x,LOC.brejo.z,[['hydra',1]],{unique:'hydra'});
  // masmorra
  DUNGEON.spawns.forEach((s,i)=>g('dg'+i,s.x,s.z,[[i%3===0?'zombie':i%3===1?'skeleton':'skel_archer',2]],{respawn:900, spread:3, zone:'dungeon'}));
  g('malvorn',DUNGEON.boss.x,DUNGEON.boss.z,[['malvorn',1]],{unique:'malvorn', zone:'dungeon'});
}
function updateGroups(dt){
  for(const gr of GROUPS){
    const zone=gr.zone||'world'; const d=Math.hypot(P.pos.x-gr.x,P.pos.z-gr.z);
    const can = zone===G.zone && (!gr.unique || !G.flags['dead_'+gr.unique]) && (!gr.cond || gr.cond());
    if(gr.cleared){ gr.timer-=dt; if(gr.timer<=0 && !gr.unique){ gr.cleared=false; gr.killed=0; } }
    if(!gr.active && can && !gr.cleared && d<120){
      gr.active=true; gr.ents=[]; gr.killed=0;
      for(const [type,n] of gr.list) for(let k=0;k<n;k++){ const a=Math.random()*TAU, r=Math.random()*gr.spread; let x=gr.x+Math.cos(a)*r, z=gr.z+Math.sin(a)*r; if(zone==='world' && inWater(x,z)){ x=gr.x; z=gr.z; }
        const e=spawnEnemy(type,x,z,{group:gr,unique:gr.unique,key:gr.id+':'+gr.ents.length}); gr.ents.push(e); }
    }
    if(gr.active){
      const alive=gr.ents.filter(e=>!e.dead);
      if(alive.length===0){ gr.active=false; gr.cleared=true; gr.timer=gr.respawn; if(gr.unique) G.flags['dead_'+gr.unique]=true; gr.ents=[]; continue; }
      const far = d>170 || zone!==G.zone || (gr.despawnIf && gr.despawnIf() && d>40) || (gr.cond && !gr.cond() && d>60);
      if(far && !alive.some(e=>e.aggro)){ for(const e of gr.ents) if(!e.dead) removeEnemy(e); gr.active=false; gr.ents=[]; }
    }
  }
}
function spawnEvent(kind){
  if(kind==='wolves_farm'){ const L=LOC.moinho; const list=[]; for(let i=0;i<3;i++) list.push(spawnEnemy('wolf',L.x-30+i*3,L.z+30)); list.forEach(e=>{ e.aggro=false; e.home.set(L.x,0,L.z+6); e.state='return'; }); toast({name:'Ataque à fazenda!',r:'legend',icon:'wolf'},'Lobos rondam a Fazenda do Moinho.'); }
  if(kind==='ambush' && !G.flags.banditsGone){ const a=P.yaw+Math.PI+(Math.random()-.5); for(let i=0;i<3;i++){ const e=spawnEnemy(i===2?'bandit_archer':'bandit', P.pos.x+Math.sin(a)*22+i*2, P.pos.z+Math.cos(a)*22); e.aggro=true; } say('Bandido','A bolsa ou a vida, viajante!'); }
}

/* ---------- NPCs ---------- */
const NPCS=[]; const NPC_BY={};
const NPC_DEFS = [
  {id:'aldric', name:'Aldric', role:'Ancião da Vila', look:{body:0x3a3350, head:0xd9b48f, armor:0x4a4060, hair:0xd0d0d0, beard:0xd8d8d8, cape:0x2a2440}, home:'elder', sched:[[7,'work'],[12,'home'],[14,'work'],[19,'home']], work:()=>({x:3,z:116})},
  {id:'mirela', name:'Mirela', role:'Taberneira', look:{body:0x7a3a2a, head:0xe0b894, armor:0x8a4a30, hair:0x5a2a14, longHair:true, apron:0xd8cdb4, skirt:true}, home:'tavern', sched:[[0,'home'],[6,'work']], work:()=>PTS.tavernBar, shop:'tavern'},
  {id:'jonas', name:'Jonas', role:'Ajudante da Taverna', look:{body:0x5a4a30, head:0xd9b48f, armor:0x6a5a38, hair:0x2a1a0a}, home:'h2', sched:[[8,'work'],[20,'barn'],[23,'home']], work:()=>({x:PTS.tavernIn.x+1.5,z:PTS.tavernIn.z+2})},
  {id:'borin', name:'Borin', role:'Ferreiro', look:{body:0x3a2a1c, head:0xc9a27e, armor:0x2a2018, beard:0x7a3a14, hair:0x5a2a10, apron:0x3a2a1a}, home:'h1', sched:[[7,'work'],[19,'tavern'],[22,'home']], work:()=>PTS.forge, shop:'smith'},
  {id:'elara', name:'Elara', role:'Herbalista', look:{body:0x2f5a3a, head:0xe8c8a8, armor:0x3a6a44, hair:0xb87a3a, longHair:true, skirt:true}, home:'herbal', sched:[[0,'home'],[7,'workin'],[20,'home']], work:()=>PTS.herbal.inside, shop:'herbal'},
  {id:'tomas', name:'Tomás', role:'Caçador', look:{body:0x3d4a2a, head:0xc9a27e, armor:0x55603a, hood:true, carry:'bow'}, home:'h3', sched:[[6,'work'],[18,'tavern'],[22,'home']], work:()=>({x:-36,z:112})},
  {id:'rolf', name:'Rolf', role:'Guarda do Portão', look:{body:0x30363e, head:0xd9b48f, armor:0x6b7280, helm:true, carry:'spear'}, home:'h2', sched:[[0,'home'],[6,'work']], work:()=>PTS.gate, guard:true},
  {id:'marta', name:'Marta', role:'Tecelã', look:{body:0x6a2a4a, head:0xe0b894, armor:0x7a3a5a, hair:0x3a2a1a, longHair:true, skirt:true}, home:'marta', sched:[[8,'work'],[18,'home']], work:()=>({x:-8,z:120})},
  {id:'anselm', name:'Padre Anselm', role:'Sacerdote da Capela', look:{body:0x1a1a1a, head:0xd9b48f, armor:0x222222, hair:0x8a8a8a, skirt:true}, home:'chapel', sched:[[0,'home']], work:()=>PTS.chapel.inside},
  {id:'odo', name:'Odo', role:'Pescador', look:{body:0x3a4a5a, head:0xc9a27e, armor:0x4a5a6a, hat:0x8a7240, beard:0x6a6a6a}, home:'fisher', sched:[[5,'work'],[19,'home']], work:()=>PTS.dock, shop:'fisher'},
  {id:'benedito', name:'Benedito', role:'Fazendeiro', look:{body:0x6a5a3a, head:0xc9a27e, armor:0x8a7a4a, hat:0xc8b070}, home:'farmhouse', sched:[[6,'work'],[18,'home']], work:()=>PTS.farm},
  {id:'viajante', name:'Viajante', role:'Mercador Viajante', look:{body:0x4a2a5a, head:0xd9b48f, armor:0x6a3a7a, hood:true, cape:0x3a1a4a}, home:null, sched:[[0,'away'],[7,'work'],[19,'away']], work:()=>PTS.traveler, shop:'traveler'},
  {id:'aldea1', name:'Aldeã', role:'Moradora', look:{body:0x5a6a7a, head:0xe0b894, armor:0x6a7a8a, hair:0x3a2a1a, longHair:true, skirt:true}, home:'h1', sched:[[8,'wander'],[19,'home']], generic:true},
  {id:'aldeao1', name:'Aldeão', role:'Morador', look:{body:0x5a4a3a, head:0xc9a27e, armor:0x6a5a4a, hair:0x1a1a1a}, home:'h3', sched:[[7,'wander'],[20,'tavern'],[23,'home']], generic:true},
  {id:'crianca', name:'Pipo', role:'Criança da Vila', look:{body:0x7a4a2a, head:0xe0b894, armor:0x8a5a3a, hair:0x6a3a1a}, home:'marta', sched:[[8,'wander'],[18,'home']], generic:true, scale:.65},
  {id:'lia', name:'Lia', role:'Filha da Tecelã', look:{body:0x6a2a4a, head:0xe0b894, armor:0x8a4a6a, hair:0xb87a3a, longHair:true, skirt:true}, home:'marta', sched:[[0,'lost']], scale:.7}
];
function spawnNPCs(){
  for(const d of NPC_DEFS){
    const rig=createHumanoid(d.look, d.scale||1);
    const n=Object.assign({}, d, {rig, group:rig.group, pos:rig.group.position, inside:null, path:[], mode:'', walk:0, talkT:0, hidden:false, fleeT:0, atkCd:0});
    const start = d.id==='lia' ? PTS.lia : (d.work? d.work() : PTS.square);
    n.pos.set(start.x, groundAt(start.x,start.z,99), start.z);
    scene.add(n.group); NPCS.push(n); NPC_BY[d.id]=n;
  }
}
function npcBuilding(key){ return key==='tavern'?PTS.tavern: key==='h1'?PTS.h1: key==='h2'?PTS.h2: key==='h3'?PTS.h3: key==='marta'?PTS.marta: key==='elder'?PTS.elder: key==='herbal'?PTS.herbal: key==='chapel'?PTS.chapel: key==='fisher'?PTS.fisher: key==='farmhouse'?PTS.farmhouse: key==='barn'?PTS.barn:null; }
function npcMode(n){
  if(n.id==='lia'){ const st=Q_STAGE('sq_rescue'); if(G.flags.liaHome) return 'home'; if(st===2) return 'follow'; return 'lost'; }
  let m='home'; for(const [h,mode] of n.sched){ if(G.hour>=h) m=mode; } return m;
}
function npcSetTarget(n, mode){
  n.mode=mode; n.path=[];
  const b = mode==='home'? npcBuilding(n.home) : mode==='tavern'? PTS.tavern : mode==='barn'? PTS.barn : mode==='workin'? npcBuilding(n.home) : null;
  let tgt=null;
  if(mode==='work'){ tgt=n.work(); }
  else if(mode==='wander'){ const a=Math.random()*TAU; tgt={x:PTS.square.x+Math.cos(a)*14, z:PTS.square.z+Math.sin(a)*12}; }
  if(n.inside && n.inside!==b){ n.path.push({x:n.inside.door.x, z:n.inside.door.z, exit:true}); }
  if(b){ if(n.inside!==b) n.path.push({x:b.door.x, z:b.door.z}); const off=n.id.length%3-1; n.path.push({x:b.inside.x+off*1.2, z:b.inside.z+(n.id.length%2?1:-1), enter:b}); }
  else if(tgt) n.path.push({x:tgt.x, z:tgt.z});
}
function updateNPCs(dt){
  const night=isNight();
  for(const n of NPCS){
    const dP=Math.hypot(P.pos.x-n.pos.x, P.pos.z-n.pos.z);
    if(dP>140 || G.zone!=='world'){ n.group.visible=false; continue; }
    let mode=npcMode(n);
    // ameaça por perto: foge para casa (o guarda luta)
    let threat=null; for(const e of ENEMIES){ if(!e.dead && e.def.ai!=='passive' && e.zone==='world' && e.pos.distanceTo(n.pos)<16){ threat=e; break; } }
    if(threat && n.guard){ n.atkCd-=dt; const tx=threat.pos.x-n.pos.x, tz=threat.pos.z-n.pos.z, td=Math.hypot(tx,tz); n.group.rotation.y=Math.atan2(tx,tz);
      if(td>2.6){ n.pos.x+=tx/td*5*dt; n.pos.z+=tz/td*5*dt; COL.resolve(n.pos,.45,n.pos.y+.3); n.walk+=dt*10; animNPC(n,true); }
      else if(n.atkCd<=0){ n.atkCd=1.2; n.rig.rArm.rotation.x=-2.2; setTimeout(()=>{ if(!threat.dead && threat.pos.distanceTo(n.pos)<3.5){ damageEnemy(threat,16,{type:'melee',from:'npc',dir:new THREE.Vector3(tx/td,0,tz/td),knock:.5}); } },180); }
      n.pos.y=groundAt(n.pos.x,n.pos.z,n.pos.y+1); n.group.visible=true; continue; }
    if(threat && !n.guard && mode!=='lost' && n.id!=='lia'){ mode='home'; if(n.fleeT<=0){ n.fleeT=4; if(dP<20) say(n.name, pick(['Socorro!','Monstros! Corram!','Para dentro, rápido!'])); } }
    n.fleeT-=dt;
    if(mode==='away'){ n.group.visible=false; n.hidden=true; continue; }
    if(mode!==n.mode || (mode==='wander' && n.path.length===0 && Math.random()<dt*.25)) npcSetTarget(n,mode);
    if(n.dialogLock){ n.group.rotation.y=Math.atan2(P.pos.x-n.pos.x,P.pos.z-n.pos.z); animNPC(n,false); n.group.visible=true; continue; }
    let moving=false;
    if(mode==='lost'){ n.pos.set(PTS.lia.x, groundAt(PTS.lia.x,PTS.lia.z), PTS.lia.z); n.rig.torso.rotation.x=.4; n.group.visible=true; animNPC(n,false); continue; }
    if(mode==='follow'){ const fx=P.pos.x-n.pos.x, fz=P.pos.z-n.pos.z, fd=Math.hypot(fx,fz); n.rig.torso.rotation.x=0;
      if(fd>40){ const a=P.yaw+Math.PI; n.pos.set(P.pos.x+Math.sin(a)*3,0,P.pos.z+Math.cos(a)*3); }
      if(fd>3){ const sp=Math.min(7.5,fd*1.4); n.pos.x+=fx/fd*sp*dt; n.pos.z+=fz/fd*sp*dt; COL.resolve(n.pos,.35,n.pos.y+.3); moving=true; n.group.rotation.y=Math.atan2(fx,fz); }
      n.pos.y=groundAt(n.pos.x,n.pos.z,n.pos.y+1); n.walk+=dt*(moving?10:0); animNPC(n,moving); n.group.visible=true;
      if(Math.hypot(n.pos.x-LOC.vila.x,n.pos.z-LOC.vila.z)<30){ SYS.liaArrived(); }
      continue; }
    const wp=n.path[0];
    if(wp){ const wx=wp.x-n.pos.x, wz=wp.z-n.pos.z, wd=Math.hypot(wx,wz);
      if(wd<.6){ if(wp.enter) n.inside=wp.enter; if(wp.exit) n.inside=null; n.path.shift(); }
      else { const sp=(threat?5.5:2.2)*(n.scale?1.1:1); n.pos.x+=wx/wd*Math.min(sp*dt,wd); n.pos.z+=wz/wd*Math.min(sp*dt,wd); n.group.rotation.y+=angDiff(n.group.rotation.y,Math.atan2(wx,wz))*Math.min(1,dt*8); moving=true;
        const before=n.pos.clone(); COL.resolve(n.pos,.32,n.pos.y+.3); if(before.distanceTo(n.pos)>sp*dt*.9){ n.stuck=(n.stuck||0)+dt; if(n.stuck>2){ n.pos.set(wp.x,n.pos.y,wp.z); n.stuck=0; } } } }
    else if(dP<4.5 && !threat){ n.group.rotation.y+=angDiff(n.group.rotation.y,Math.atan2(P.pos.x-n.pos.x,P.pos.z-n.pos.z))*Math.min(1,dt*4); }
    n.pos.y=groundAt(n.pos.x,n.pos.z,n.pos.y+1);
    n.walk+=dt*(moving?9:0); animNPC(n,moving);
    // dormindo dentro de casa à noite: some (está deitado)
    const sleeping = mode==='home' && n.inside && (G.hour>=22||G.hour<6) && !n.path.length && n.id!=='anselm';
    n.hidden=sleeping; n.group.visible=!sleeping;
  }
}
function animNPC(n,moving){ const r=n.rig; n.amp=(n.amp||0)+((moving?.8:0)-(n.amp||0))*.12; humanoidPose(r,{phase:n.walk, amp:n.amp, dt:.016, t:G.t+n.id.length, look:moving?0:Math.sin(G.t*.7+n.id.length)*.35}); }

/* ---- 07_player.js ---- */
/* ============================================================
   JOGADOR: atributos, inventário, movimento, câmera, combate, magias, sobrevivência
   ============================================================ */
const G = { t:0, hour:8, day:1, zone:'world', paused:true, playing:false, kills:0, killsByType:{}, flags:{}, shake:0, slowmo:0, region:'', discovered:{}, fog:null, journal:[], target:null, rep:0, stats:{steps:0, chests:0, crafted:0, fish:0} };
let P = null;
let uidSeq=1;
const xpNeed = l => 60 + l*l*25;

function newPlayer(cls, name){
  if(!CLASSES[cls]) cls='warrior';
  const C=CLASSES[cls];
  P = { name:name||'Viajante', cls, level:1, xp:0, attrPts:0, skillPts:0, attr:Object.assign({},C.attr), skills:new Set(C.skills), abilities:[C.ability], abilityIdx:0, abilityCd:{},
    prof:{blades:{l:1,x:0},archery:{l:1,x:0},magic:{l:1,x:0},alchemy:{l:1,x:0},smithing:{l:1,x:0}},
    hp:100, st:100, mp:50, hpGhost:100, food:80, water:80, poison:0, buffs:[], gold:C.gold, bag:[], equip:{},
    pos:new THREE.Vector3(2,0,124), vel:new THREE.Vector3(), yaw:Math.PI, pitch:0, onGround:true, crouch:false, run:false, swim:false,
    swingT:0, swingKind:'', atkCd:0, charge:-1, blocking:false, blockStart:0, dodgeT:0, dodgeDir:new THREE.Vector3(), invuln:0, guardBreak:0, potionCd:0, noiseT:0, parryBonus:false,
    regenDelay:0, combatT:0, dead:false, rest:{x:2,z:124,zone:'world'}, loaded:0, reloadT:0, aimZoom:0, fallV:0, stepT:0, S:{} };
  for(const [slot,id] of Object.entries(C.gear)) P.equip[slot]=mkInst(id,1);
  for(const [id,n] of C.bag) giveItem(id,n,false,true);
  for(const n of SKILL_TREE.flatMap(b=>b.nodes)) if(P.skills.has(n.id) && n.ability && !P.abilities.includes(n.ability)) P.abilities.push(n.ability);
  calcStats(); P.hp=P.S.maxHp; P.st=P.S.maxSt; P.mp=P.S.maxMp; P.hpGhost=P.hp;
  return P;
}
function mkInst(id,n=1){ return {id, n, uid:uidSeq++, up:0, isNew:false}; }
const D = inst => ITEMS[inst.id];

/* ---------- atributos derivados ---------- */
function calcStats(){
  const a=P.attr, S={}; let def=0, hp=0, st=0, mana=0, crit=0, spell=0, speed=0, life=0;
  for(const s of EQUIP_SLOTS){ const it=P.equip[s]; if(!it) continue; const d=D(it); if(s==='weapon2') continue;
    def+=(d.def||0)*(1+it.up*.1); hp+=d.hp||0; st+=d.st||0; mana+=d.mana||0; crit+=d.crit||0; spell+=d.spell||0; speed+=d.speed||0; life+=d.life||0; }
  for(const b of P.buffs){ crit+=b.crit||0; }
  S.maxHp=Math.round(70 + a.end*10 + (P.level-1)*7 + hp);
  S.maxSt=Math.round((70 + a.agi*6 + a.end*2 + st)*3); // vigor triplicado, como pedido
  S.maxMp=Math.round(15 + a.int*11 + mana);
  S.def=Math.round(def + a.end*.6);
  S.crit=Math.min(60, 4 + a.agi*.6 + crit + (P.cls==='rogue'?8:0));
  S.melee=1 + a.str*.045 + (P.skills.has('c1')?.15:0) + (P.prof.blades.l-1)*.03;
  S.ranged=1 + a.agi*.04 + (P.skills.has('s1')?.2:0) + (P.prof.archery.l-1)*.03;
  S.spell=1 + a.int*.06 + spell + (P.prof.magic.l-1)*.03;
  S.speed=1 + a.agi*.006 + speed;
  S.carry=60 + a.str*6;
  S.life=life;
  P.S=S;
  P.hp=Math.min(P.hp,S.maxHp); P.st=Math.min(P.st,S.maxSt); P.mp=Math.min(P.mp,S.maxMp);
  return S;
}
function weight(){ let w=0; for(const it of P.bag) w+=(D(it).w||0)*it.n; for(const s of EQUIP_SLOTS) if(P.equip[s]) w+=D(P.equip[s]).w||0; return Math.round(w*10)/10; }
function weapon(){ return P.equip.weapon || null; }
function wclass(){ const w=weapon(); return w? WCLASS[D(w).wc] : {label:'Punhos', cd:.45, reach:2.2, st:6, mult:.5, icon:'hand', prof:'blades'}; }
function weaponDmg(inst){ const w=inst||weapon(); if(!w) return Math.round(6*P.S.melee); const d=D(w); const wc=WCLASS[d.wc];
  const base=d.dmg*(1+w.up*.1); const m = wc.ranged==='magic'? P.S.spell : wc.ranged? P.S.ranged : P.S.melee; return Math.round(base*m*buffMul('atk')); }
function buffMul(k){ let m=1; for(const b of P.buffs) if(b[k]) m+=b[k]; return m; }
function power(inst){ if(!inst) return 0; const d=D(inst); const k=1+(inst.up||0)*.1; return Math.round(((d.dmg||0)*1.6 + (d.def||0)*1.5 + (d.crit||0)*1.2 + (d.hp||0)*.4 + (d.st||0)*.3 + (d.mana||0)*.3 + (d.spell||0)*60 + (d.life||0)*2 + (d.speed||0)*80)*k); }
function gainProf(k, amt){ const p=P.prof[k]; if(p.l>=10) return; p.x+=amt; const need=20+p.l*p.l*12; if(p.x>=need){ p.x-=need; p.l++; toast({name:PROFS[k]+' '+p.l, r:'rare', icon:'star'},'Proficiência aumentou'); calcStats(); } }

/* ---------- inventário ---------- */
function countItem(id){ let n=0; for(const it of P.bag) if(it.id===id) n+=it.n; return n; }
function hasItem(id){ return countItem(id)>0 || EQUIP_SLOTS.some(s=>P.equip[s]&&P.equip[s].id===id); }
function giveItem(id, n=1, show=true, silent){
  const d=ITEMS[id]; if(!d) return;
  if(d.stack){ const ex=P.bag.find(b=>b.id===id); if(ex) ex.n+=n; else { const it=mkInst(id,n); it.isNew=!silent; P.bag.push(it); } }
  else for(let i=0;i<n;i++){ const it=mkInst(id,1); it.isNew=!silent;
    const slot = d.type==='weapon'? (P.equip.weapon?(P.equip.weapon2?null:'weapon2'):'weapon') : EQUIP_SLOTS.includes(d.type)? d.type : null;
    if(slot && !P.equip[slot] && !silent){ P.equip[slot]=it; it.isNew=false; calcStats(); refreshViewmodel(); if(show) toast(d,'Equipado'); show=false; }
    else P.bag.push(it); }
  if(show){ const cur=EQUIP_SLOTS.includes(d.type)? P.equip[d.type==='weapon'?'weapon':d.type] : null; toast(d, (n>1?'×'+n+' · ':'')+(cur&&d.type!=='weapon'?deltaText(d,D(cur)):TYPE_LABEL[d.type])); AUDIO.lootS(d.r); }
  if(!silent){ HUD.bagNew=true; SYS.onItem(id); }
  HUD.dirty=true;
}
function removeItem(id, n=1){ for(let i=P.bag.length-1;i>=0&&n>0;i--){ const it=P.bag[i]; if(it.id!==id) continue; const k=Math.min(n,it.n); it.n-=k; n-=k; if(it.n<=0) P.bag.splice(i,1); } HUD.dirty=true; return n<=0; }
function equipInst(inst, slotHint){
  const d=D(inst); let slot = d.type==='weapon'? (slotHint||'weapon') : d.type; if(!EQUIP_SLOTS.includes(slot)) return;
  const i=P.bag.indexOf(inst); if(i<0) return; P.bag.splice(i,1);
  if(d.type==='weapon' && WCLASS[d.wc].two && P.equip.offhand && slot==='weapon'){ P.bag.push(P.equip.offhand); P.equip.offhand=null; }
  if(slot==='offhand' && P.equip.weapon && WCLASS[D(P.equip.weapon).wc].two){ P.bag.push(P.equip.weapon); P.equip.weapon=null; if(P.equip.weapon2){ P.equip.weapon=P.equip.weapon2; P.equip.weapon2=null; } }
  if(P.equip[slot]){ P.equip[slot].isNew=false; P.bag.push(P.equip[slot]); }
  P.equip[slot]=inst; inst.isNew=false; calcStats(); refreshViewmodel(); AUDIO.uiS(); HUD.dirty=true;
}
function unequip(slot){ const it=P.equip[slot]; if(!it) return; P.equip[slot]=null; P.bag.push(it); calcStats(); refreshViewmodel(); HUD.dirty=true; }
function swapWeapons(){ if(!P.equip.weapon2) { floatText(null,'Sem arma secundária','info'); return; }
  const a=P.equip.weapon, b=P.equip.weapon2; if(D(b).type==='weapon' && WCLASS[D(b).wc].two && P.equip.offhand){ P.bag.push(P.equip.offhand); P.equip.offhand=null; }
  P.equip.weapon=b; P.equip.weapon2=a; P.loaded=0; calcStats(); refreshViewmodel(); AUDIO.uiS(); floatText(null,D(b).name,'info'); HUD.dirty=true; }
function useInst(inst){
  const d=D(inst); if(d.type!=='consumable') return false;
  const alch = P.skills.has('m3')?1.5:1;
  if(d.heal){ const h=Math.round(d.heal*(d.icon==='potion'?alch:1)); P.hp=Math.min(P.S.maxHp,P.hp+h); floatText(null,'+'+h+' vida','heal'); }
  if(d.mana){ P.mp=Math.min(P.S.maxMp,P.mp+d.mana*alch); floatText(null,'+'+d.mana+' mana','info'); }
  if(d.food) P.food=Math.min(100,P.food+d.food);
  if(d.water) P.water=Math.min(100,P.water+d.water);
  if(d.cure){ P.poison=0; floatText(null,'Curado','heal'); }
  if(d.sick && Math.random()<d.sick){ P.poison=Math.max(P.poison,6); floatText(null,'Enjoo','player'); }
  if(d.buff) addBuff(d.buff);
  AUDIO.healS();
  inst.n--; if(inst.n<=0) P.bag.splice(P.bag.indexOf(inst),1);
  HUD.dirty=true; return true;
}
function addBuff(b){ const ex=P.buffs.find(x=>x.key===b.key); if(ex) ex.t=b.dur; else P.buffs.push(Object.assign({},b,{t:b.dur})); calcStats(); HUD.buffsDirty=true; }
function deltaText(n, cur){
  const parts=[]; const L={dmg:'ATQ',def:'DEF',crit:'CRIT'};
  for(const k of ['dmg','def','crit']){ const dd=(n[k]||0)-((cur&&cur[k])||0); if(dd) parts.push(`<span class="cmp ${dd>0?'up':'down'}">${dd>0?'+':'−'}${Math.abs(dd)}${k==='crit'?'%':''} ${L[k]}</span>`); }
  return parts.join(' ')||TYPE_LABEL[n.type];
}

/* ---------- XP ---------- */
function gainXp(x){
  if(!x) return; P.xp+=x; floatText(null,'+'+x+' XP','info');
  while(P.level<30 && P.xp>=xpNeed(P.level)){ P.xp-=xpNeed(P.level); P.level++; P.attrPts+=3; P.skillPts+=1; calcStats(); P.hp=P.S.maxHp; P.st=P.S.maxSt; P.mp=P.S.maxMp;
    AUDIO.levelS(); toast({name:'Nível '+P.level, r:'legend', icon:'star'},'+3 pontos de atributo, +1 de habilidade'); showDiscover('Novo nível', 'Nível '+P.level); HUD.dirty=true; }
}

/* ---------- viewmodel (primeira pessoa) ---------- */
const VM = { root:new THREE.Group(), right:new THREE.Group(), left:new THREE.Group(), wpn:null, off:null, bow:null };
function initViewmodel(){
  camera.add(VM.root); VM.root.add(VM.right); VM.root.add(VM.left);
  const glove=stdMat(0x2a1d14,{map:matTex('leather'),bumpMap:matTex('leather'),bumpScale:.003,roughness:.75}), trim=stdMat(0x6b5a3a,{metalness:.8,roughness:.35}), skin=stdMat(0xc99a78,{map:matTex('skin')});
  const arm=(grp,x)=>{ const sleeve=stdMat(0x4a3a2a,{map:matTex('cloth'),roughness:.85});
    const a=new THREE.Mesh(new THREE.CylinderGeometry(.06,.07,.5,12),sleeve); a.rotation.x=Math.PI/2; a.position.set(0,0,.22); grp.add(a);
    const vb=new THREE.Mesh(new THREE.CylinderGeometry(.064,.058,.22,12),glove); vb.rotation.x=Math.PI/2; vb.position.set(0,0,.06); grp.add(vb);
    for(const z of [-.04,.16]){ const r=new THREE.Mesh(new THREE.TorusGeometry(.064,.008,5,14),trim); r.position.z=z; grp.add(r); }
    const h=new THREE.Mesh(new THREE.BoxGeometry(.1,.1,.12),glove); h.position.set(0,0,-.08); grp.add(h);
    for(let i=0;i<4;i++){ const f=new THREE.Mesh(new THREE.CylinderGeometry(.014,.016,.07,6),glove); f.rotation.x=1.2; f.position.set(-.036+i*.024,.035,-.15); grp.add(f); const k=new THREE.Mesh(new THREE.SphereGeometry(.014,6,5),skin); k.position.set(-.036+i*.024,.05,-.175); grp.add(k); }
    const th=new THREE.Mesh(new THREE.CylinderGeometry(.016,.018,.07,6),glove); th.rotation.set(1.2,0,.9); th.position.set(x>0?-.06:.06,-.01,-.11); grp.add(th);
    grp.userData.sleeve=a; };
  arm(VM.right); arm(VM.left);
  VM.right.position.set(.32,-.36,-.5); VM.left.position.set(-.34,-.38,-.55);
  VM.root.traverse(o=>{ if(o.isMesh){ o.castShadow=false; o.renderOrder=10; } });
}
function refreshViewmodel(){
  if(!P) return;
  if(VM.wpn){ VM.right.remove(VM.wpn); VM.wpn=null; } if(VM.off){ VM.left.remove(VM.off); VM.off=null; }
  const w=weapon(); const d=w?D(w):null; const wc=d?d.wc:null;
  const sleeveCol = P.equip.armor? ({a_robe:0x3a2a5a,a_mage:0x2a1a4a,a_chain:0x6b7280,a_plate:0x9ca3af,a_shadow:0x1f2024,a_hide:0x5a4030}[P.equip.armor.id]||0x4a3a2a) : 0x5a4a3a;
  VM.right.userData.sleeve.material.color.setHex(sleeveCol); VM.left.userData.sleeve.material.color.setHex(sleeveCol);
  if(d){
    const kind = wc==='great'? 'great' : wc==='axe'?'axe' : wc==='spear'?'spear' : wc==='dagger'?'sword' : wc==='bow'?'bow' : wc==='crossbow'?'xbow' : wc==='staff'?'staff' : 'sword';
    let m;
    if(kind==='xbow'){ m=new THREE.Group(); const st=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,.7),stdMat(0x5a3a22)); m.add(st); const lim=new THREE.Mesh(new THREE.BoxGeometry(.7,.04,.05),stdMat(0x3a2a1a)); lim.position.z=-.3; m.add(lim); const bolt=new THREE.Mesh(new THREE.BoxGeometry(.02,.02,.4),stdMat(0x999999)); bolt.position.set(0,.06,-.2); m.add(bolt); m.userData.bolt=bolt; m.position.set(-.05,.02,-.15); }
    else if(kind==='bow'){ m=weaponMesh('bow',.72); m.rotation.set(0,-Math.PI/2,.08); m.position.set(0,-.25,.36); }
    else { m=weaponMesh(kind, wc==='dagger'?.6:1); m.rotation.set(-1.25,0,0); m.position.set(0,0,-.05); }
    const rc=RAR[d.r].hex; m.traverse(o=>{ if(o.isMesh && o.material && o.material.metalness>.5 && d.r!=='common'){ o.material=o.material.clone(); o.material.emissive=new THREE.Color(rc); o.material.emissiveIntensity={uncommon:.1,rare:.25,epic:.45,legend:.7}[d.r]; } o.renderOrder=10; });
    if(kind==='bow'){ VM.left.add(m); VM.off=m; } else { VM.right.add(m); VM.wpn=m; }
  }
  if(P.equip.offhand && !(d && WCLASS[wc].two)){ const sd=D(P.equip.offhand);
    const sh=heaterShield({s_wood:0x6b4a2a,s_iron:0x5d6570,s_knight:0x2f343b}[sd.id]||0x5a4330, sd.id==='s_wood'?0x7a7a7a:0xb08d57, {s_wood:0x3a2a1c,s_iron:0x7a1a1a,s_knight:0x8a6a2a}[sd.id]||0x7a1a1a, .62);
    sh.position.set(.08,.02,-.16); sh.rotation.set(-.15,.45,.08); VM.left.add(sh); VM.off=sh; sh.traverse(o=>o.renderOrder=10); }
}
/* ---------- primeira pessoa com arte pintada (imagens/fp/<visual>_e.webp e _d.webp) ----------
   Vale quando o visual tem arte e a arma combina com ela; senão ficam as mãos 3D. */
const FP2D = {
  ARTE:{ vanguard:{wc:['sword'], off:true}, gladiator:{wc:['sword','dagger'], off:true} }, el:null, e:null, d:null, ok:{}, on:false, sw:0, bl:0,
  init(){ const el=document.createElement('div'); el.id='fp2d'; el.innerHTML='<img class="fp-e" alt=""><img class="fp-d" alt="">';
    const cv=$('game'); cv.parentNode.insertBefore(el, cv.nextSibling); this.el=el; this.e=el.querySelector('.fp-e'); this.d=el.querySelector('.fp-d');
    const st=document.createElement('style'); st.textContent=`#fp2d{position:fixed;inset:0;pointer-events:none;z-index:2;overflow:hidden;display:none}
#fp2d img{position:absolute;bottom:-5vh;height:105vh;width:auto;will-change:transform}
#fp2d .fp-e{left:-5vh;transform-origin:0 100%}#fp2d .fp-d{right:-5vh;transform-origin:100% 100%}`; document.head.appendChild(st); },
  // que imagem usar para a arma e para a mão esquerda.
  // Arma da classe (ARTE.wc): <modelo>_d.webp. Outra arma: <modelo>_d_<tipo>.webp (ex.: vanguard_d_axe.webp), se existir.
  // Sem escudo: <modelo>_e_vazio.webp se existir; senão o braço esquerdo some e fica só o direito.
  img:{}, // caminho → true (existe) / false (não existe) / undefined (testando)
  testa(src){ if(this.img[src]!==undefined) return this.img[src]; this.img[src]=null; const im=new Image(); im.onload=()=>{ this.img[src]=true; }; im.onerror=()=>{ this.img[src]=false; }; im.src=src; return null; },
  escolha(){ const m=P.model, A=this.ARTE[m]; if(!A) return null; const w=weapon(); const d=w?D(w):null; const wc=d?d.wc:null; if(!wc) return null;
    const base='imagens/fp/'+m; let dir;
    const unica=base+'_d_'+w.id+'.webp'; // imagem só daquela arma (ex.: vanguard_d_w_knight.webp)
    if(this.testa(unica)===true) dir=unica;
    else if(A.wc.includes(wc)) dir=base+'_d.webp'; else { dir=base+'_d_'+wc+'.webp'; if(this.testa(dir)!==true) return null; }
    if(WCLASS[wc] && WCLASS[wc].two && !A.wc.includes(wc)) return {dir, esq:null, r:d.r}; // duas mãos: a própria imagem já traz as duas
    let esq=null; if(P.equip.offhand){ const u=base+'_e_'+P.equip.offhand.id+'.webp'; esq=this.testa(u)===true?u:base+'_e.webp'; } else { const v=base+'_e_vazio.webp'; if(this.testa(v)===true) esq=v; }
    return {dir, esq, r:dir===unica?null:d.r}; }, // com imagem própria a arma já aparece como é: sem brilho por cima
  vale(){ const e=this.escolha(); if(!e || this.img[e.dir]===false) return false; return true; },
  update(dt, moving){
    if(!this.el) this.init();
    const quer = G.playing && !P.dead && !P.swim && !HORSE.mounted && LIFE.tp<.3 && G.zone && this.vale(); this._tick=true;
    const E = quer ? this.escolha() : null;
    if(E){ if(this.d.dataset.s!==E.dir){ this.d.dataset.s=E.dir; if(this.img[E.dir]!==true){ this.img[E.dir]=null; this.d.onload=()=>{ this.img[E.dir]=true; }; this.d.onerror=()=>{ this.img[E.dir]=false; }; } this.d.src=E.dir; }
      const es=E.esq||''; if(this.e.dataset.s!==es){ this.e.dataset.s=es; if(es) this.e.src=es; } this.e.style.display=es?'':'none';
      // raridade da arma: um brilho leve na lâmina, como o 3D fazia
      const cor={uncommon:'#7fc77a',rare:'#4ea3dc',epic:'#ab7ae8',legend:'#e9a23b'}[E.r]; const f=cor?`drop-shadow(0 0 6px ${cor}) drop-shadow(0 0 14px ${cor}55)`:'none'; if(this.d.style.filter!==f) this.d.style.filter=f; }
    this.ok[P.model] = E && this.img[E.dir]===true ? true : (this.ok[P.model]===false?false:undefined);
    this.on = quer && this.ok[P.model]===true;
    this.el.style.display=this.on?'block':'none'; if(!this.on) return false;
    const t=G.t, bob=moving&&P.onGround?1:0, bx=Math.sin(t*(P.run?7:4.5))*5*bob, by=Math.abs(Math.sin(t*(P.run?7:4.5)))*7*bob;
    // golpe: a espada corta da direita para o centro
    let a=0; if(P.swingT>0){ const dur=P.swingKind==='heavy'?.55:.32*(1-(P.rageAtk||0)); a=Math.sin(Math.min(1,1-P.swingT/dur)*Math.PI); }
    this.sw+=(a-this.sw)*Math.min(1,dt*30);
    const bl=P.blocking && P.guardBreak<=0 ? 1:0; this.bl+=(bl-this.bl)*Math.min(1,dt*14);
    const sw=this.sw, s=P.combo%2?1:-1;
    // os braços giram a partir do canto de baixo (que fica fora da tela), assim a borda cortada da imagem nunca aparece
    const bq=this.bl;
    this.d.style.transform=`translate(${(bx-sw*3).toFixed(1)}px,${(by+bq*14).toFixed(1)}px) rotate(${(-sw*(s>0?42:30)+bq*6).toFixed(2)}deg)`;
    this.e.style.transform=`translate(${(bx*.6).toFixed(1)}px,${by.toFixed(1)}px) rotate(${(bq*4).toFixed(2)}deg) scale(${(1+bq*.32).toFixed(3)})`;
    // luz: acompanha o dia e a noite
    const k=FOTO.luz?Math.min(1.05,Math.max(.32,FOTO.luz.value.x)):1; const f=`brightness(${k.toFixed(2)})`; if(this.el.style.filter!==f) this.el.style.filter=f;
    return true;
  }
};
function animateViewmodel(dt, moving){
  const t=G.t; const bob = moving&&P.onGround ? Math.sin(t*(P.run?14:9)) : 0;
  const R0={x:.32,y:-.36,z:-.5}, L0={x:-.34,y:-.38,z:-.55};
  const w=weapon(); const wc=w?D(w).wc:null; const k=Math.min(1,dt*14);
  let rp={x:R0.x, y:R0.y+bob*.012, z:R0.z}, rr={x:0,y:0,z:0}, lp={x:L0.x,y:L0.y+bob*.012,z:L0.z}, lr={x:0,y:0,z:0};
  if(P.swingT>0){ const dur=P.swingKind==='heavy'?.55:.32*(1-(P.rageAtk||0)); const p=1-P.swingT/dur; const a=Math.sin(Math.min(1,p)*Math.PI);
    if(P.swingKind==='heavy'){ rp={x:.15,y:-.2+a*.1,z:-.6}; rr={x:-1.6*a+.8*(1-p),y:0,z:.4}; }
    else if(wc==='spear'||wc==='dagger'&&P.combo%2){ rp={x:.18,y:-.3,z:-.5-a*.45}; rr={x:-.1,y:0,z:0}; }
    else { const s=P.combo%2?1:-1; rp={x:.32-a*.35*s,y:-.3+a*.1,z:-.6}; rr={x:-.6*a,y:s*.9*a,z:s*1.1*a}; } }
  if(P.charge>=0 && (!wc || !WCLASS[wc].ranged)){ const c=Math.min(1,P.charge/.45); rp={x:.22,y:-.18+c*.08,z:-.45}; rr={x:.4*c,y:0,z:.5*c}; }
  if(wc==='bow'){ lp={x:-.12,y:-.18,z:-.6}; lr={x:0,y:0,z:-.15}; if(P.charge>=0){ const c=Math.min(1,P.charge/.9); rp={x:-.02,y:-.16,z:-.55+c*.3}; } else rp={x:.2,y:-.3,z:-.55}; }
  if(wc==='crossbow'){ rp={x:.12,y:-.25,z:-.4}; lp={x:-.08,y:-.28,z:-.75}; if(VM.wpn&&VM.wpn.userData.bolt) VM.wpn.userData.bolt.visible=P.loaded>0; }
  if(wc==='staff' && (P.charge>=0 || P.castT>0)){ rp={x:.18,y:-.2,z:-.65}; rr={x:-.3,y:0,z:0}; }
  if(P.blocking && P.guardBreak<=0){ if(P.equip.offhand && !(wc && WCLASS[wc].two)){ lp={x:-.12,y:-.16,z:-.42}; lr={x:0,y:-.3,z:0}; } else { rp={x:.05,y:-.12,z:-.45}; rr={x:0,y:0,z:1.3}; } }
  if(P.castT>0){ P.castT-=dt; lp={x:-.15,y:-.15,z:-.7}; lr={x:.3,y:0,z:0}; }
  VM.right.position.x+=(rp.x-VM.right.position.x)*k; VM.right.position.y+=(rp.y-VM.right.position.y)*k; VM.right.position.z+=(rp.z-VM.right.position.z)*k;
  VM.right.rotation.x+=(rr.x-VM.right.rotation.x)*k; VM.right.rotation.y+=(rr.y-VM.right.rotation.y)*k; VM.right.rotation.z+=(rr.z-VM.right.rotation.z)*k;
  VM.left.position.x+=(lp.x-VM.left.position.x)*k; VM.left.position.y+=(lp.y-VM.left.position.y)*k; VM.left.position.z+=(lp.z-VM.left.position.z)*k;
  VM.left.rotation.x+=(lr.x-VM.left.rotation.x)*k; VM.left.rotation.y+=(lr.y-VM.left.rotation.y)*k; VM.left.rotation.z+=(lr.z-VM.left.rotation.z)*k;
  VM.root.visible = !P.swim && LIFE.tp<.3 && !FP2D.update(dt, moving);
}

/* ---------- combate do jogador ---------- */
function attackPress(){ if(!canAct()) return; P.charge=0; if(P.combo===undefined) P.combo=0; }
function attackRelease(){
  if(!P || P.charge<0) return; const c=P.charge; P.charge=-1; if(!canAct()) return;
  const w=weapon(); const d=w?D(w):null; const wc=d?WCLASS[d.wc]:wclass();
  if(wc.ranged) return fireRanged(c);
  if(P.atkCd>0) return;
  const heavy=c>=.45; doMelee(heavy);
}
function canAct(){ return P && !P.dead && G.playing && !G.paused && P.dodgeT<=0 && !UI.open; }
function doMelee(heavy){
  const wc=wclass(); const cost=wc.st*(heavy?2:1);
  if(P.st<cost*.5){ floatText(null,'Sem vigor','info'); return; }
  P.st-=cost; P.regenDelay=.7; P.combo=(P.combo||0)+1; P.noiseT=2;
  const spd = 1 - (buffMul('aspd')-1);
  P.swingKind=heavy?'heavy':'light'; P.swingT=heavy?.55:.32*spd; P.atkCd=(heavy?.95:wc.cd)*spd;
  AUDIO.swingS(heavy);
  setTimeout(()=>meleeHit(heavy), heavy?260:110);
}
function meleeHit(heavy){
  if(!P||P.dead) return; const wc=wclass(); const w=weapon(); const d=w?D(w):{};
  const fx=-Math.sin(P.yaw), fz=-Math.cos(P.yaw); let hits=0;
  const reach=wc.reach*(heavy?1.1:1);
  for(const e of ENEMIES){ if(e.dead||e.zone!==G.zone) continue;
    const dx=e.pos.x-P.pos.x, dz=e.pos.z-P.pos.z; const dist=Math.hypot(dx,dz)-e.r; if(dist>reach) continue;
    const dot=(dx*fx+dz*fz)/(Math.hypot(dx,dz)||1); if(dot<(wc.two?.35:.5) && dist>.6) continue;
    if(e.flying && e.pos.y>P.pos.y+4) continue;
    let crit=Math.random()*100 < P.S.crit+(wc.crit||0)+(d.crit?0:0);
    let dmg=weaponDmg()*(heavy?(P.skills.has('c4')?2.2:1.8):1);
    if(P.parryBonus){ crit=true; dmg*=P.skills.has('c3')?2:1.3; P.parryBonus=false; }
    if(crit) dmg*=1.75;
    if(d.fire) dmg*=1+d.fire;
    const dealt=damageEnemy(e, dmg, {type:'melee', heavy, crit, from:'player', undead:d.undead, pierce:wc.pierce, dir:new THREE.Vector3(dx,0,dz).normalize(), knock:heavy?1.4:.6, stun:d.stun&&heavy, sneakMul:d.sneak||2});
    if(dealt){ hits++; const ls=(P.S.life||0)/100 + (buffMul('life')-1); if(ls>0){ P.hp=Math.min(P.S.maxHp,P.hp+dealt*ls); } if(d.fire) e.burnT=Math.max(e.burnT,2.5); }
    if(!wc.two && hits>=2) break;
  }
  if(hits){ AUDIO.hitS(heavy); G.shake=Math.max(G.shake,heavy?.18:.08); gainProf('blades',hits*(heavy?2:1)); if(heavy) G.slowmo=.06; }
}
function fireRanged(charge){
  const w=weapon(); const d=D(w); const wc=WCLASS[d.wc];
  const dir=aimDir(); const from=camera.getWorldPosition(new THREE.Vector3()).addScaledVector(dir,.6).add(new THREE.Vector3(0,-.12,0));
  if(wc.ranged==='magic'){
    const big=charge>=.6; const cost=big?14:6; if(P.mp<cost){ floatText(null,'Sem mana','info'); return; }
    if(P.atkCd>0) return; P.mp-=cost; P.atkCd=wc.cd; P.castT=.25; P.noiseT=2;
    const crit=Math.random()*100<P.S.crit; shoot({from:'player', kind:'magic', pos:from, dir, speed:42, dmg:weaponDmg()*(big?2.2:1)*(crit?1.75:1), crit});
    AUDIO.magicS(); gainProf('magic',1); return;
  }
  const ammo = wc.ranged; if(countItem(ammo)<=0){ floatText(null, ammo==='arrow'?'Sem flechas':'Sem virotes','info'); return; }
  if(wc.ranged==='bolt'){ if(P.reloadT>0){ return; } }
  else if(P.atkCd>0) return;
  removeItem(ammo,1); P.noiseT=1.5;
  const pw = wc.ranged==='bolt' ? 1 : clamp(.45+charge/.9*.55,.45,1);
  const crit=Math.random()*100 < P.S.crit + (pw>=1?10:0);
  shoot({from:'player', kind:ammo, pos:from, dir, speed:30+pw*38, dmg:weaponDmg()*pw*(crit?1.75:1), crit, undead:d.undead, pierce:wc.ranged==='bolt'?.5:.1});
  AUDIO.bowS(); gainProf('archery',1);
  if(wc.ranged==='bolt'){ P.reloadT=wc.cd; P.loaded=0; } else P.atkCd=wc.cd*.6;
}
function aimDir(){ return new THREE.Vector3(0,0,-1).applyEuler(new THREE.Euler(P.pitch,P.yaw,0,'YXZ')); }
function blockDown(){ if(!P) return; if(!P.blocking){ P.blocking=true; P.blockStart=G.t; } }
function blockUp(){ if(P) P.blocking=false; }
function blockFactor(){ const w=weapon(); const wc=w?WCLASS[D(w).wc]:null; let f;
  if(P.equip.offhand && !(wc&&wc.two)) f=D(P.equip.offhand).block; else if(wc&&wc.ranged) f=.2; else if(wc&&wc.two) f=.5; else f=.38;
  return Math.min(.92, f+(P.skills.has('c2')?.1:0)); }
function dodge(){
  if(!canAct()||P.guardBreak>0||P.dodgeT>0) return; if(P.st<18){ floatText(null,'Sem vigor','info'); return; }
  const m=moveInput(); const fx=-Math.sin(P.yaw), fz=-Math.cos(P.yaw), rx=-fz, rz=fx;
  let dx=fx*m.f+rx*m.r, dz=fz*m.f+rz*m.r; if(dx*dx+dz*dz<.01){ dx=-fx; dz=-fz; } const l=Math.hypot(dx,dz);
  P.dodgeDir.set(dx/l,0,dz/l); P.dodgeT=.34; P.invuln=Math.max(P.invuln,.32); P.st-=20; P.regenDelay=.7; AUDIO.swingS();
}
function jump(){ if(!canAct()) return; if(HORSE.mounted){ HORSE.toggleFly(); return; } if(P.swim){ P.vel.y=3; return; } if(!P.onGround || P.st<6) return; P.vel.y=7.2; P.onGround=false; P.st-=6; P.regenDelay=.4; }
function toggleCrouch(v){ if(!P) return; P.crouch = v===undefined? !P.crouch : v; if(P.crouch) P.run=false; }
function useAbility(){
  if(!canAct()) return; const id=P.abilities[P.abilityIdx]; const A=ABILITIES[id]; if(!A) return;
  if((P.abilityCd[id]||0)>0){ floatText(null,'Recarregando','info'); return; }
  if(A.cost.mp && P.mp<A.cost.mp){ floatText(null,'Sem mana','info'); return; }
  if(A.cost.st && P.st<A.cost.st){ floatText(null,'Sem vigor','info'); return; }
  const dir=aimDir(); const from=camera.getWorldPosition(new THREE.Vector3()).addScaledVector(dir,.8);
  if(id==='volley'){ if(countItem('arrow')<1){ floatText(null,'Sem flechas','info'); return; } const n=Math.min(5,countItem('arrow')); removeItem('arrow',n);
    const base=Math.round((P.equip.weapon&&D(P.equip.weapon).wc==='bow'?weaponDmg():14*P.S.ranged));
    for(let i=0;i<n;i++){ const a=(i-(n-1)/2)*.09; const d2=dir.clone().applyAxisAngle(new THREE.Vector3(0,1,0),a); shoot({from:'player',kind:'arrow',pos:from.clone(),dir:d2,speed:60,dmg:base*.85}); } AUDIO.bowS(); gainProf('archery',2); }
  if(id==='fireball'){ shoot({from:'player',kind:'fireball',pos:from,dir,speed:30,dmg:36*P.S.spell,aoe:3.6}); P.castT=.35; AUDIO.magicS(); gainProf('magic',2); }
  if(id==='heal'){ const h=Math.round((38+P.attr.int*4.5)*(P.S.spell*.5+.5)); P.hp=Math.min(P.S.maxHp,P.hp+h); floatText(null,'+'+h+' vida','heal'); P.castT=.4; AUDIO.healS(); for(let i=0;i<10;i++) flame(P.pos.clone().add(new THREE.Vector3((Math.random()-.5)*1.4,Math.random()*1.6,(Math.random()-.5)*1.4)),new THREE.Vector3(0,1.4,0),.5,.8,0x7fc77a); gainProf('magic',2); }
  if(id==='chain'){ let last=P.pos.clone().setY(P.pos.y+1.4); const hit=new Set(); let cur=null; let best=1e9;
    for(const e of ENEMIES){ if(e.dead||e.zone!==G.zone) continue; const v=e.pos.clone().sub(P.pos); const d=v.length(); if(d>26) continue; v.y=0; v.normalize(); const dd=v.x*dir.x+v.z*dir.z; if(dd<.6) continue; if(d<best){ best=d; cur=e; } }
    if(!cur){ floatText(null,'Nenhum alvo','info'); return; }
    let jumps=0; while(cur && jumps<4){ hit.add(cur); const to=cur.pos.clone().setY(cur.pos.y+cur.h*.6); lightningLine(last,to); damageEnemy(cur,(32-jumps*4)*P.S.spell,{type:'magic',from:'player',crit:Math.random()*100<P.S.crit}); last=to; jumps++;
      let nx=null, nb=9; for(const e of ENEMIES){ if(e.dead||hit.has(e)||e.zone!==G.zone) continue; const d=e.pos.distanceTo(cur.pos); if(d<nb){ nb=d; nx=e; } } cur=nx; }
    AUDIO.magicS(); G.flash=.15; gainProf('magic',3); }
  if(id==='warcry'){ addBuff({key:'warcry',name:'Grito de Guerra',icon:'aura',atk:.3,dur:12,color:'var(--legend)'}); G.shake=.35; AUDIO.roarS();
    for(const e of ENEMIES){ if(e.dead||e.zone!==G.zone) continue; const v=e.pos.clone().sub(P.pos); const d=v.length(); if(d<8){ e.stagger=Math.max(e.stagger,e.def.boss?.3:1.2); if(!e.def.boss){ v.y=0; v.normalize(); e.pos.addScaledVector(v,2); } } } }
  if(id==='rage'){ addBuff({key:'rage',name:'Fúria',icon:'skull',aspd:.25,life:.15,dur:15,color:'var(--bad)'}); G.shake=.25; AUDIO.growlS('C2'); }
  if(id==='shadow'){ addBuff({key:'shadow',name:'Passo Sombrio',icon:'eye',atk:.6,move:.3,dur:6,color:'var(--epic)'});
    const m=moveInput(); const fx=-Math.sin(P.yaw), fz=-Math.cos(P.yaw); P.dodgeDir.set(fx,0,fz); P.dodgeT=.42; P.invuln=Math.max(P.invuln,.6);
    for(const e of ENEMIES){ if(e.dead||e.zone!==G.zone||e.def.boss) continue; if(e.pos.distanceTo(P.pos)<30){ e.aggro=false; e.state='idle'; } }
    for(let i=0;i<14;i++) flame(P.pos.clone().add(new THREE.Vector3((Math.random()-.5)*1.2,Math.random()*1.8,(Math.random()-.5)*1.2)),new THREE.Vector3(0,.8,0),.6,.6,0x6d28d9);
    AUDIO.swingS(); G.flash=.1; }
  if(id==='holy'){ const h=Math.round(P.S.maxHp*.25); P.hp=Math.min(P.S.maxHp,P.hp+h); floatText(null,'+'+h+' vida','heal'); P.castT=.4; AUDIO.healS(); G.flash=.18;
    for(let i=0;i<18;i++){ const a=i/18*TAU; flame(P.pos.clone().add(new THREE.Vector3(Math.cos(a)*2.4,.4,Math.sin(a)*2.4)),new THREE.Vector3(0,2,0),.7,.7,0xfde68a); }
    for(const e of ENEMIES){ if(e.dead||e.zone!==G.zone) continue; const d=e.pos.distanceTo(P.pos); if(d<7){ damageEnemy(e,(26+P.attr.int*2)*(e.def.undead?2:1),{type:'magic',from:'player',dir:e.pos.clone().sub(P.pos).setY(0).normalize(),knock:1.4}); } }
    gainProf('magic',2); }
  if(A.cost.mp) P.mp-=A.cost.mp; if(A.cost.st) P.st-=A.cost.st;
  P.abilityCd[id]=A.cd;
}
function cycleAbility(){ if(!P||P.abilities.length<2) return; P.abilityIdx=(P.abilityIdx+1)%P.abilities.length; const A=ABILITIES[P.abilities[P.abilityIdx]]; floatText(null,A.name,'info'); HUD.dirty=true; }
function lightningLine(a,b){
  const pts=[]; const n=8; for(let i=0;i<=n;i++){ const p=a.clone().lerp(b,i/n); if(i>0&&i<n){ p.x+=(Math.random()-.5)*.8; p.y+=(Math.random()-.5)*.8; p.z+=(Math.random()-.5)*.8; } pts.push(p); }
  const g=new THREE.BufferGeometry().setFromPoints(pts); const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xbfd8ff, transparent:true, opacity:1})); scene.add(l);
  ANIM.push({type:'fade', obj:l, t:.25}); sparks(b,0xbfd8ff,8);
}
function quickPotion(){
  if(!canAct()||P.potionCd>0) return;
  const order = P.hp<P.S.maxHp*.98 ? ['p_hp','p_hp2','stew','meat','fish'] : ['p_mp'];
  let it=null; for(const id of order){ it=P.bag.find(b=>b.id===id); if(it) break; }
  if(!it){ floatText(null,'Sem poções','info'); return; }
  P.potionCd=1; useInst(it);
}

/* ---------- dano recebido ---------- */
function hurtPlayer(raw, srcPos, o={}){
  if(P && P.__peer){ NET.sendHurt(P.__peer, raw, srcPos, o); return 'hit'; }
  if(!P||P.dead||!G.playing) return 'none';
  if(P.invuln>0){ if(P.dodgeT>0) floatText(null,'Esquiva','info'); return 'dodge'; }
  if(HORSE.flying) return 'none'; // voando ninguém te acerta
  if(HORSE.mounted){ HORSE.toggle(); floatText(null,'Você caiu do cavalo','info'); } // tomou dano montado: desmonta
  P.combatT=8; P.regenDelay=Math.max(P.regenDelay,1);
  const fx=-Math.sin(P.yaw), fz=-Math.cos(P.yaw); const dx=srcPos.x-P.pos.x, dz=srcPos.z-P.pos.z; const dl=Math.hypot(dx,dz)||1; const facing=(dx*fx+dz*fz)/dl>.3;
  let dmg=raw;
  if(P.blocking && P.guardBreak<=0 && facing && !o.aoe){
    const win = P.skills.has('c3')?.35:.22;
    if(G.t-P.blockStart<win && !o.ranged && !o.fire && o.src){ AUDIO.parryS(); sparks(P.pos.clone().add(new THREE.Vector3(fx,1.4,fz)),0xfff1c0,14,8); floatText(null,'Aparou!','crit'); P.parryBonus=true; G.slowmo=.25; P.blockStart=-9; return 'parry'; }
    const f=blockFactor(); const cost=raw*(o.heavy?1.4:.8)*(P.skills.has('c2')?.65:1); P.st-=cost; dmg*=1-f; AUDIO.blockS(); sparks(P.pos.clone().add(new THREE.Vector3(fx,1.3,fz)),0xe8d3a0,8);
    if(P.st<=0){ P.st=0; P.guardBreak=1.3; floatText(null,'Guarda quebrada','player'); dmg=raw*.6; }
    if(dmg<1){ return 'block'; }
  }
  const def=P.S.def*(o.fire?.7:1); dmg = dmg*100/(100+def*3);
  dmg=Math.max(1,Math.round(dmg)); P.hp-=dmg; P.invuln=.28;
  floatText(null,'-'+dmg,'player'); AUDIO.hurtS(); G.shake=Math.max(G.shake,o.heavy?.35:.18); HUD.hurt=1;
  if(o.fire && Math.random()<.4) P.burnT=2;
  if(P.hp<=0){ P.hp=0; die(); }
  return 'hit';
}
function die(){ if(P.dead) return; P.dead=true; P.blocking=false; P.charge=-1; UI.showDeath(); }

/* ---------- entrada de movimento ---------- */
const INPUT = {keys:{}, joy:{x:0,y:0,id:null}, look:{x:0,y:0,id:null}, runHeld:false};
function moveInput(){
  let f=0,r=0; const k=INPUT.keys;
  if(k.KeyW||k.ArrowUp) f+=1; if(k.KeyS||k.ArrowDown) f-=1; if(k.KeyD||k.ArrowRight) r+=1; if(k.KeyA||k.ArrowLeft) r-=1;
  if(INPUT.joy.id!==null){ f+=INPUT.joy.y; r+=INPUT.joy.x; }
  const mag=Math.hypot(f,r); if(mag>1){ f/=mag; r/=mag; }
  return {f,r,mag:Math.min(1,mag)};
}

/* ---------- atualização do jogador ---------- */
function updatePlayer(dt){
  const S=P.S;
  if(P.dead){ camera.position.set(P.pos.x, P.pos.y+.4, P.pos.z); camera.rotation.z=.6; return; }
  // temporizadores
  P.atkCd-=dt; P.invuln-=dt; P.potionCd-=dt; P.regenDelay-=dt; P.noiseT-=dt; P.combatT-=dt; if(P.swingT>0) P.swingT-=dt; if(P.guardBreak>0) P.guardBreak-=dt;
  if(P.charge>=0) P.charge+=dt;
  if(P.reloadT>0){ P.reloadT-=dt; if(P.reloadT<=0) P.loaded=1; }
  for(const k in P.abilityCd) if(P.abilityCd[k]>0) P.abilityCd[k]-=dt;
  let bchg=false; for(const b of P.buffs){ b.t-=dt; if(b.t<=0) bchg=true; } if(bchg){ P.buffs=P.buffs.filter(b=>b.t>0); calcStats(); HUD.buffsDirty=true; }
  // carga automática do golpe pesado
  const w=weapon(); const wc=w?WCLASS[D(w).wc]:null;
  if(P.charge>=.95 && (!wc||!wc.ranged)) attackRelease();
  // movimento
  const m=moveInput(); const moving=m.mag>.06 && P.dodgeT<=0;
  const over = weight()>S.carry;
  const wantRun = (INPUT.keys.ShiftLeft||INPUT.keys.ShiftRight||P.run || (INPUT.joy.id!==null && m.mag>.96)) && !P.crouch && !over;
  const blocking=P.blocking&&P.guardBreak<=0;
  const sprint = wantRun && moving && P.st>3 && !blocking && m.f>-.2 && !P.swim;
  const ride=HORSE.mounted;
  let speed = 5.2*S.speed * buffMul('move') * (ride?(HORSE.flying?3.2:2):1) * (sprint?(ride?1.8:1.7):1) * (P.crouch?.5:1) * (blocking?.5:1) * (over?.5:1) * (P.charge>=0&&wc&&wc.ranged?.55:1) * (P.swim?.55:1);
  const fx=-Math.sin(P.yaw), fz=-Math.cos(P.yaw), rx=-fz, rz=fx;
  if(P.dodgeT>0){ P.dodgeT-=dt; const k=14*(P.dodgeT/.34+.35); P.pos.x+=P.dodgeDir.x*k*dt; P.pos.z+=P.dodgeDir.z*k*dt; }
  else if(moving){ const vx=(fx*m.f+rx*m.r)*speed, vz=(fz*m.f+rz*m.r)*speed; const acc=P.onGround?1:.35; P.vel.x+=(vx-P.vel.x)*Math.min(1,dt*12*acc); P.vel.z+=(vz-P.vel.z)*Math.min(1,dt*12*acc); }
  else { const f=P.onGround?Math.min(1,dt*14):dt*1.5; P.vel.x-=P.vel.x*f; P.vel.z-=P.vel.z*f; }
  const preX=P.pos.x, preZ=P.pos.z;
  P.pos.x+=P.vel.x*dt; P.pos.z+=P.vel.z*dt;
  // gravidade / chão / água
  const gy=groundAt(P.pos.x,P.pos.z,P.pos.y);
  const deep = G.zone==='world' && gy < WATER_Y-1.15;
  P.swim = !HORSE.flying && deep && P.pos.y <= WATER_Y-1.0;
  if(HORSE.flying){ HORSE.flyStep(dt,m,sprint,gy); }
  else if(P.swim){ P.vel.y=Math.max(P.vel.y-6*dt,-2); P.pos.y+=P.vel.y*dt; const sy=WATER_Y-1.25; if(P.pos.y<sy){ P.pos.y=sy; P.vel.y=Math.max(0,P.vel.y); } P.onGround=false; }
  else { P.vel.y-=22*dt; P.pos.y+=P.vel.y*dt;
    if(P.pos.y<=gy){ if(!P.onGround && P.vel.y<-15){ const fd=Math.round((-P.vel.y-15)*6); hurtPlayer(fd,P.pos,{aoe:true}); floatText(null,'Queda','player'); } P.pos.y=gy; P.vel.y=0; P.onGround=true; }
    else if(P.pos.y-gy>.35) P.onGround=false; else if(P.vel.y<=0){ P.pos.y=gy; P.onGround=true; } }
  COL.resolve(P.pos,HORSE.mounted?.8:.42,P.pos.y+.35);
  // pulo automático: travou num obstáculo baixo (cerca, pedra, degrau) andando para a frente → pula sozinho
  { const want=Math.hypot(P.vel.x,P.vel.z)*dt, got=Math.hypot(P.pos.x-preX,P.pos.z-preZ);
    if(moving && P.onGround && !P.swim && P.dodgeT<=0 && m.f>.3 && want>.015 && got<want*.4){ P.stuckT=(P.stuckT||0)+dt;
      if(P.stuckT>.12 && (P.ajCd||0)<=0){ const vl=Math.hypot(P.vel.x,P.vel.z)||1; const test=new THREE.Vector3(preX+P.vel.x/vl*.6, P.pos.y, preZ+P.vel.z/vl*.6); const tx=test.x, tz=test.z;
        COL.resolve(test,.42,P.pos.y+1.45); if(Math.hypot(test.x-tx,test.z-tz)<.1 && groundAt(tx,tz,P.pos.y+2)<P.pos.y+1.3){ jump(); P.ajCd=.8; } else P.ajCd=.5; P.stuckT=0; } }
    else P.stuckT=0; if(P.ajCd>0) P.ajCd-=dt; }
  // limites
  if(G.zone==='world'){ P.pos.x=clamp(P.pos.x,-288,288); P.pos.z=clamp(P.pos.z,-288,288); }
  // vigor
  if(sprint && !ride){ P.st-=(P.skills.has('s2')?12:16)*dt; P.regenDelay=.35; }
  else if(P.swim){ P.st-=5*dt; if(P.st<=0){ P.hp-=6*dt; } }
  else if(P.regenDelay<=0 && P.charge<0){ let rg=(P.guardBreak>0?14:30)*(P.food<20?.5:1)*buffMul('stRegen')*(blocking?.25:1); P.st+=rg*dt; }
  P.st=clamp(P.st,0,S.maxSt);
  // mana
  P.mp=Math.min(S.maxMp,P.mp+(1.2+P.attr.int*.18)*dt);
  // vida: regeneração e venenos
  if(P.poison>0){ P.poison-=dt; P.hp-=3*dt; }
  if(P.burnT>0){ P.burnT-=dt; P.hp-=5*dt; if(Math.random()<dt*8) flame(P.pos.clone().add(new THREE.Vector3((Math.random()-.5),1,(Math.random()-.5))),new THREE.Vector3(0,1,0),.5,.3); }
  const regen = (P.combatT<=0 && P.food>25 && P.water>25 ? .8+P.attr.end*.08 : 0) + (P.buffs.find(b=>b.regen)?P.buffs.find(b=>b.regen).regen*2:0);
  P.hp=Math.min(S.maxHp,P.hp+regen*dt);
  // fome e sede
  const rate = (sprint?2:1) * (1-P.attr.end*.02) / (SET.dayLen/720);
  P.food=Math.max(0,P.food-dt*.105*rate); P.water=Math.max(0,P.water-dt*.14*rate);
  if(P.food<=0||P.water<=0) P.hp-=dt*1.2;
  if(P.hp<=0){ P.hp=0; die(); return; }
  P.hpGhost = P.hpGhost>P.hp ? Math.max(P.hp,P.hpGhost-25*dt) : P.hp;
  // passos
  if(moving && P.onGround){ P.stepT-=dt*(sprint?1.6:1); if(P.stepT<=0){ P.stepT=.42; const surf = G.zone==='dungeon'?'stone': inWater(P.pos.x,P.pos.z)||P.swim?'water': COL.platTop(P.pos.x,P.pos.z,P.pos.y)>terrainH(P.pos.x,P.pos.z)?'wood': roadDist(P.pos.x,P.pos.z)<3?'stone':'grass'; AUDIO.stepS(surf); G.stats.steps++; } }
  // câmera
  const eye = P.swim? .55 : HORSE.mounted? 2.75 : P.crouch? 1.05 : 1.62;
  P.eye = lerp(P.eye||eye, eye, Math.min(1,dt*10));
  const bob = moving&&P.onGround ? Math.sin(G.t*(sprint?14:9))*(sprint?.07:.04) : 0;
  camera.position.set(P.pos.x, P.pos.y+P.eye+bob - (P.dodgeT>0?.25:0), P.pos.z);
  if(G.shake>0){ G.shake-=dt; const s=G.shake*.22; camera.position.x+=(Math.random()-.5)*s; camera.position.y+=(Math.random()-.5)*s; }
  camera.rotation.y=P.yaw; camera.rotation.x=P.pitch;
  LIFE.swimCam(dt);
  camera.rotation.z += ((P.dodgeT>0? -(m.r||0)*.08 : 0)-camera.rotation.z)*Math.min(1,dt*10);
  const aiming = P.charge>=0 && wc && (wc.ranged==='arrow'||wc.ranged==='bolt') && P.skills.has('s1');
  const fov = SET.fov + (sprint?7:0) - (aiming?18*Math.min(1,P.charge/.5):0);
  if(Math.abs(camera.fov-fov)>.1){ camera.fov+=(fov-camera.fov)*Math.min(1,dt*8); camera.updateProjectionMatrix(); }
  animateViewmodel(dt, moving);
  P.sprinting=sprint;
}

/* ---- 08_systems.js ---- */
/* ============================================================
   SISTEMAS: missões, diálogos, comércio, criação, coleta, pesca, descanso, tempo, clima, salvamento
   ============================================================ */
const QUESTS = {
  mq:{title:'A Sombra da Fortaleza', kind:'main', giver:'aldric', desc:'A Fortaleza Sombria despertou ao norte e com ela um dragão, Vorthrax. As caravanas do vale não voltam. O Ancião Aldric precisa de alguém que não tenha medo do escuro.', stages:[
    {text:'Fale com o Ancião Aldric na praça de Ponte Velha.', type:'talk', npc:'aldric'},
    {text:'Investigue o Campo da Última Batalha, a leste da encruzilhada.', type:'reach', loc:'campo', xp:60},
    {text:'Procure pistas na tenda rasgada do campo de batalha.', type:'item', item:'q_journal', at:'soldier_journal', xp:60},
    {text:'Leve o diário do soldado ao Ancião Aldric.', type:'talk', npc:'aldric'},
    {text:'Desça às Catacumbas pela cripta do Cemitério dos Esquecidos.', type:'zone', zone:'dungeon', at:'crypt', xp:80},
    {text:'Derrote Malvorn, o Rei Esqueleto, e pegue o Selo de Valdren.', type:'item', item:'q_seal', atD:'boss', xp:150},
    {text:'Abra o portão da Fortaleza: derrote os guardas de fora para pegar a chave (ou use o Selo).', type:'flag', flag:'gateOpen', at:'fort_gate', xp:120},
    {text:'Derrote Vorthrax, o Dragão de Cinzas, no pátio da fortaleza.', type:'flag', flag:'dead_dragon', atP:'dragon', xp:300},
    {text:'Decida o destino do Coração Sombrio no altar.', type:'flag', flag:'ending', at:'dark_heart'}
  ]},
  sq_wolves:{title:'Caçada: Os Lobos da Floresta', kind:'hunt', giver:'tomas', desc:'Os lobos da Floresta Sombria estão famintos e ousados. Tomás quer a matilha reduzida e o Alfa morto.', stages:[
    {text:'Abata lobos na Floresta Sombria.', type:'kill', foe:['wolf'], n:6, atL:'floresta'},
    {text:'Encontre e mate o Lobo Alfa na toca a oeste da floresta.', type:'kill', foe:['wolf_alpha'], n:1, atP:'den'},
    {text:'Volte ao Tomás.', type:'talk', npc:'tomas'}
  ], reward:{xp:220, gold:80, items:[['am_wolf',1]]}},
  sq_bear:{title:'Caçada: Garra-Velha', kind:'hunt', giver:'tomas', desc:'Um urso enorme, com uma cicatriz no focinho, mata o gado ao pé dos Picos de Ferro. Tomás o chama de Garra-Velha.', stages:[
    {text:'Encontre e abata Garra-Velha ao pé dos Picos de Ferro.', type:'kill', foe:['old_bear'], n:1, atXY:[122,-128]},
    {text:'Volte ao Tomás.', type:'talk', npc:'tomas'}
  ], reward:{xp:260, gold:150, items:[['w_longbow',1],['arrow',40]]}},
  sq_ore:{title:'Minério para a Forja', kind:'side', giver:'borin', desc:'Borin não recebe ferro desde que as estradas ficaram perigosas. Os Picos de Ferro, a nordeste, têm veios expostos.', stages:[
    {text:'Consiga 5 Minérios de Ferro (use uma Picareta nos veios).', type:'have', item:'iron_ore', n:5, atL:'picos'},
    {text:'Leve o minério ao Borin.', type:'talk', npc:'borin'}
  ]},
  sq_herbs:{title:'Ervas da Floresta', kind:'side', giver:'elara', desc:'Elara está sem estoque de poções. Ervas-sangue e cogumelos-azuis crescem na Floresta Sombria e perto do lago.', stages:[
    {text:'Colete 4 Ervas-sangue e 2 Cogumelos-azuis.', type:'haveAll', items:[['herb_red',4],['mush_blue',2]], atL:'floresta'},
    {text:'Leve as ervas à Elara.', type:'talk', npc:'elara'}
  ], reward:{xp:120, gold:30, items:[['p_hp',3]]}},
  sq_supplies:{title:'Os Suprimentos Desaparecidos', kind:'side', giver:'mirela', desc:'Caixas de farinha e cerveja somem do armazém da taverna. Mirela acha que há alguém de dentro envolvido.', stages:[
    {text:'Procure pistas no armazém, na margem do rio e no acampamento dos bandidos.', type:'items', items:['q_crate','q_boot','q_ledger'], ats:['clue_crate','clue_boot','clue_ledger']},
    {text:'Confronte Jonas, o ajudante da taverna.', type:'talk', npc:'jonas'},
    {text:'Conte à Mirela o que você decidiu.', type:'talk', npc:'mirela'}
  ]},
  sq_rescue:{title:'A Filha da Tecelã', kind:'side', giver:'marta', desc:'Lia, filha de Marta, foi colher amoras na floresta e não voltou. Marta viu teias perto da trilha.', stages:[
    {text:'Encontre Lia perto do Ninho das Aranhas, na floresta.', type:'reachP', p:'lia', r:12},
    {text:'Elimine as aranhas que cercam Lia.', type:'clear', p:'lia', r:26, foe:'spider'},
    {text:'Leve Lia de volta à Vila de Ponte Velha (ela vai te seguir).', type:'flag', flag:'liaHome', atL:'vila'},
    {text:'Fale com Marta.', type:'talk', npc:'marta'}
  ], reward:{xp:200, gold:100, rep:15, items:[['r_life',1]]}},
  sq_bandits:{title:'Bandidos na Estrada', kind:'side', giver:'rolf', desc:'Bandidos atacam quem passa pela estrada da floresta. O chefe deles, Garrek, se esconde num acampamento a noroeste.', stages:[
    {text:'Derrote Garrek no Acampamento dos Bandidos.', type:'flag', flag:'garrekDecided', atL:'acamp'},
    {text:'Volte ao guarda Rolf.', type:'talk', npc:'rolf'}
  ]},
  sq_undead:{title:'Os Mortos Inquietos', kind:'side', giver:'anselm', desc:'Os mortos do Cemitério dos Esquecidos se levantam à noite. Padre Anselm quer o descanso deles de volta.', stages:[
    {text:'Destrua mortos-vivos no cemitério (eles se levantam à noite).', type:'kill', foe:['skeleton','skel_archer','zombie'], n:8, atL:'cemit'},
    {text:'Volte ao Padre Anselm.', type:'talk', npc:'anselm'}
  ], reward:{xp:220, rep:10, items:[['w_silver',1]]}},
  sq_fish:{title:'Peixe para o Jantar', kind:'side', giver:'odo', desc:'Odo machucou a mão e não consegue pescar. A taverna depende dele.', stages:[
    {text:'Pesque 3 Peixes Crus no lago ou no rio.', type:'have', item:'fish_raw', n:3, atL:'lago'},
    {text:'Leve os peixes ao Odo.', type:'talk', npc:'odo'}
  ], reward:{xp:90, gold:45}},
  sq_myth:{title:'Bestas Lendárias', kind:'hunt', giver:null, desc:'Criaturas que só existiam nas canções acordaram junto com a fortaleza: Minotauro, Ciclope, Górgona, Cérbero e a Hidra do brejo. Cada uma tem seu covil marcado no mapa.', stages:[
    {text:'Derrote as cinco bestas lendárias (veja os covis no mapa).', type:'kill', foe:['minotaur','cyclops','gorgon','cerberus','hydra'], n:5}
  ], reward:{xp:900, gold:400, rep:10, items:[['am_valdren',1]]}},
  sq_treasure:{title:'O Tesouro de Valdren', kind:'secret', giver:null, desc:'Um mapa rasgado em três partes aponta para o tesouro escondido do último rei de Valdren.', stages:[
    {text:'Reúna os três fragmentos do mapa.', type:'items', items:['q_map1','q_map2','q_map3']},
    {text:'Cave na ilha do Lago Espelhado, entre as três pedras.', type:'flag', flag:'treasureFound', at:'dig'}
  ]}
};
for(const [id,q] of Object.entries(QUESTS)){ q.id=id; q.state='inactive'; q.stage=0; q.prog=0; }
const KIND_LABEL={main:'Missão principal', side:'Missão secundária', hunt:'Caçada', secret:'Missão secreta'};
function Q_STAGE(id){ const q=QUESTS[id]; return q.state==='active'? q.stage : q.state==='done'? 99 : -1; }

const SYS = {
  /* ---------- missões ---------- */
  start(id){ const q=QUESTS[id]; if(q.state!=='inactive') return; q.state='active'; q.stage=0; q.prog=0; if(!G.tracked || QUESTS[G.tracked].state!=='active' || q.kind==='main') G.tracked=id;
    AUDIO.questS(); toast({name:q.title, r:q.kind==='main'?'legend':q.kind==='secret'?'epic':'rare', icon:'quest'}, 'Nova missão · '+KIND_LABEL[q.kind]); journal(`Nova missão: ${q.title}.`); HUD.jourNew=true; this.check(); },
  advance(id){ const q=QUESTS[id]; const st=q.stages[q.stage]; if(st&&st.xp) gainXp(st.xp); q.stage++; q.prog=0;
    if(q.stage>=q.stages.length){ this.complete(id); return; }
    AUDIO.questS(); toast({name:q.title, r:'rare', icon:'quest'}, q.stages[q.stage].text); HUD.jourNew=true; this.check(); },
  complete(id){ const q=QUESTS[id]; q.state='done'; const rw=q.reward||{};
    if(rw.xp) gainXp(rw.xp); if(rw.gold){ P.gold+=rw.gold; } if(rw.rep) addRep(rw.rep); for(const [it,n] of rw.items||[]) giveItem(it,n);
    toast({name:'Missão concluída', r:'legend', icon:'star'}, q.title+(rw.gold?` · +${rw.gold} moedas`:'')); showDiscover('Missão concluída', q.title); journal(`Concluí: ${q.title}.`);
    if(G.tracked===id){ const next=Object.values(QUESTS).find(x=>x.state==='active'); G.tracked=next?next.id:null; } AUDIO.levelS(); HUD.dirty=true; },
  check(){
    for(const q of Object.values(QUESTS)){ if(q.state!=='active') continue; const st=q.stages[q.stage]; if(!st) continue;
      let done=false;
      if(st.type==='reach') done = Math.hypot(P.pos.x-LOC[st.loc].x,P.pos.z-LOC[st.loc].z)<LOC[st.loc].r && G.zone==='world';
      if(st.type==='reachP') done = Math.hypot(P.pos.x-PTS[st.p].x,P.pos.z-PTS[st.p].z)<st.r && G.zone==='world';
      if(st.type==='item') done = hasItem(st.item);
      if(st.type==='have'){ q.prog=Math.min(st.n,countItem(st.item)); done = countItem(st.item)>=st.n; }
      if(st.type==='haveAll') done = st.items.every(([i,n])=>countItem(i)>=n);
      if(st.type==='items'){ q.prog=st.items.filter(i=>hasItem(i)).length; done = q.prog>=st.items.length; }
      if(st.type==='zone') done = G.zone===st.zone;
      if(st.type==='flag') done = !!G.flags[st.flag];
      if(st.type==='kill') done = q.prog>=st.n;
      if(st.type==='clear'){ if(Math.hypot(P.pos.x-PTS[st.p].x,P.pos.z-PTS[st.p].z)<st.r+10){ const near=ENEMIES.filter(e=>!e.dead&&e.type===st.foe&&Math.hypot(e.pos.x-PTS[st.p].x,e.pos.z-PTS[st.p].z)<st.r); if(near.length===0 && GROUPS.find(g=>g.id==='spiders').cleared) done=true; } }
      if(done) this.advance(q.id);
    }
  },
  marker(q){ // posição do objetivo atual
    if(!q||q.state!=='active') return null; const st=q.stages[q.stage]; if(!st) return null;
    const inter=id=>{ const o=INTER.find(i=>i.id===id); return o?{x:o.x,z:o.z,zone:o.x>DX-100?'dungeon':'world'}:null; };
    if(st.npc){ const n=NPC_BY[st.npc]; return n?{x:n.pos.x,z:n.pos.z,zone:'world'}:null; }
    if(st.loc) return {x:LOC[st.loc].x, z:LOC[st.loc].z, zone:'world'};
    if(st.at) return inter(st.at);
    if(st.ats){ for(let i=0;i<st.ats.length;i++){ if(!hasItem(st.items[i])) return inter(st.ats[i]); } }
    if(st.atD) return {x:DUNGEON.boss.x, z:DUNGEON.boss.z, zone:'dungeon'};
    if(st.atP) return {x:PTS[st.atP].x, z:PTS[st.atP].z, zone:'world'};
    if(st.p) return {x:PTS[st.p].x, z:PTS[st.p].z, zone:'world'};
    if(st.atL) return {x:LOC[st.atL].x, z:LOC[st.atL].z, zone:'world'};
    if(st.atXY) return {x:st.atXY[0], z:st.atXY[1], zone:'world'};
    return null;
  },
  onKill(e){
    if(e.def && e.def.mythic && QUESTS.sq_myth.state==='inactive'){ this.start('sq_myth'); }
    for(const q of Object.values(QUESTS)){ if(q.state!=='active') continue; const st=q.stages[q.stage]; if(st && st.type==='kill' && st.foe.includes(e.type)){ q.prog++; if(q.prog<st.n) floatText(null,`${q.prog}/${st.n}`,'info'); } }
    if(e.type==='garrek' && !G.flags.garrekDecided){ G.flags.garrekDecided=true; G.flags.garrekKilled=true; giveItem('k_garrek',1); journal('Garrek caiu. A estrada da floresta vai respirar por um tempo.'); }
    if(e.type==='malvorn'){ journal('Malvorn voltou ao pó. O Selo de Valdren agora é meu.'); }
    if(e.type==='dragon'){ G.flags.dead_dragon=true; journal('Vorthrax caiu no pátio da fortaleza. O Coração Sombrio pulsa no altar.'); say('O dragão caiu','O Coração Sombrio pulsa no altar da torre de menagem.'); AUDIO.music('peace'); }
    if(e.type==='troll') journal('O troll da caverna caiu. Ele guardava um pedaço de mapa.');
    this.check();
  },
  onItem(id){ if(id.startsWith('q_map') && QUESTS.sq_treasure.state==='inactive'){ this.start('sq_treasure'); } this.check(); },
  onSurrender(e){
    e.aggro=false; for(const o of ENEMIES) if(o!==e && o.group_ref && o.group_ref.id==='camp') o.aggro=false;
    DLG.openRaw({name:'Garrek', role:'Chefe dos Bandidos, de joelhos'}, 'Chega! Chega... Eu me rendo. Me deixa ir e eu sumo do vale com os meus homens. Te dou a chave do meu baú. Tem coisa boa lá.', [
      {t:'Poupar Garrek se ele deixar o vale para sempre.', tag:'Escolha', fn:()=>{ G.flags.garrekDecided=true; G.flags.garrekSpared=true; G.flags.banditsGone=true; giveItem('k_garrek',1); addRep(3);
        for(const o of [...ENEMIES]) if(o.group_ref && (o.group_ref.id==='camp'||o.group_ref.id==='garrek')){ o.dead=true; removeEnemy(o); }
        G.flags.dead_garrek=true; journal('Poupei Garrek. Ele e seus homens deixaram o vale. A estrada ficou segura.'); DLG.close(); SYS.check(); }},
      {t:'Não. Você vai pagar pelos viajantes que matou.', tag:'Escolha', cls:'bad', fn:()=>{ DLG.close(); e.state='chase'; e.aggro=true; e.hp=Math.max(1,e.hp); damageEnemy(e, 9999, {type:'melee', from:'player', dir:new THREE.Vector3()}); }}
    ]);
  },
  liaArrived(){ if(G.flags.liaHome) return; G.flags.liaHome=true; say('Lia','Estou em casa! Obrigada, obrigada!'); this.check(); },

  /* ---------- interações ---------- */
  findTarget(){
    if(!P||P.dead) return null;
    if(HORSE.mounted) return {kind:'horse', obj:HORSE, dist:0};
    const fx=-Math.sin(P.yaw), fz=-Math.cos(P.yaw); let best=null, bs=1e9;
    const consider=(obj,x,y,z,r,extra)=>{ const dx=x-P.pos.x, dz=z-P.pos.z, d=Math.hypot(dx,dz); if(d>r) return; if(Math.abs(y-(P.pos.y+1))>3.5) return; const front=(dx*fx+dz*fz)/(d||1); const s=d-front*1.5; if(s<bs){ bs=s; best=Object.assign({obj,dist:d},extra); } };
    for(const it of INTER){ if((it.x>DX-100?'dungeon':'world')!==G.zone) continue; if(it.done && it.kind!=='campfire' && it.kind!=='portal' && it.kind!=='forge' && it.kind!=='alchemy' && it.kind!=='water' && it.kind!=='board' && it.kind!=='sign' && it.kind!=='bed' && it.kind!=='altar') continue;
      if(it.hidden && !(it.kind==='dig' && QUESTS.sq_treasure.stage>=1)) continue;
      if((it.kind==='herb'||it.kind==='ore'||it.kind==='gather') && (it.node?it.node.cool:it.cool)>0) continue;
      if(it.night && !isNight()) continue;
      consider(it,it.x,it.y,it.z,it.r,{kind:'inter'}); }
    if(G.zone==='world'){
      if(HORSE.rig) consider(HORSE,HORSE.pos.x,HORSE.pos.y+1,HORSE.pos.z,3.2,{kind:'horse'});
      for(const n of NPCS){ if(!n.group.visible||n.hidden) continue; consider(n,n.pos.x,n.pos.y+1,n.pos.z,3,{kind:'npc'}); }
      if(!best && hasItem('t_hatchet')){ for(const t of TREES){ if(t.cool>0) continue; const d=Math.hypot(t.x-P.pos.x,t.z-P.pos.z); if(d<2.2){ consider(t,t.x,P.pos.y+1,t.z,2.2,{kind:'tree'}); } } }
      if(!best){ const ax=P.pos.x+fx*2.6, az=P.pos.z+fz*2.6; if(inWater(ax,az) && !P.swim) best={kind:'lake', obj:{x:ax,z:az}, dist:2.6}; }
    }
    return best;
  },
  promptFor(t){
    if(!t) return null; const o=t.obj;
    if(t.kind==='npc'){ const q=Object.values(QUESTS).find(q=>q.state==='active'&&q.stages[q.stage].npc===o.id); return {title:o.name, color:'var(--good)', sub:o.role+(q?' · tem algo da sua missão':''), act:'Conversar'}; }
    if(t.kind==='horse') return HORSE.flying? {title:HORSE.name, sub:'Pouse para desmontar', act:'Voando', color:'var(--gold-soft)'} : HORSE.mounted? {title:HORSE.name, sub:'Pulo: abrir as asas e voar', act:'Desmontar', color:'var(--gold-soft)'} : {title:'Cavalo · '+HORSE.name, sub:'Galope rápido pelo vale', act:'Montar', color:'var(--gold-soft)'};
    if(t.kind==='tree') return {title:'Árvore', sub:'Machadinha', act:'Cortar lenha'};
    if(t.kind==='lake') return {title:'Água', sub:hasItem('t_rod')?'Beber, encher cantil ou pescar':'Beber ou encher cantil', act:'Usar'};
    const k=o.kind; const lock=o.lock&&!hasItem(o.lock)&&!o.done;
    const acts={chest:'Abrir', door:'Abrir', lever:'Puxar', portal:o.to==='dungeon'?'Descer':'Subir', water:'Beber e encher cantil', campfire:'Cozinhar ou descansar', bed:'Dormir', forge:'Forjar', alchemy:'Preparar poções', herb:'Colher', ore:'Minerar', gather:'Colher', clue:'Examinar', dig:'Cavar', gate:'Usar o Selo', altar:'Tocar', board:'Ler avisos', sign:'Ler'};
    let sub = lock ? 'Trancado: precisa de '+ITEMS[o.lock].name : '';
    if(k==='ore' && !hasItem('t_pick')) sub='Precisa de uma Picareta';
    if(k==='gate' && !G.flags.gateOpen) sub=hasItem('k_fort')?'A Chave do Portão serve aqui':hasItem('q_seal')?'O Selo de Valdren brilha':'Derrote os guardas de fora para pegar a chave';
    if(k==='gate' && G.flags.gateOpen) return null;
    if(k==='dig' && !(hasItem('q_map1')&&hasItem('q_map2')&&hasItem('q_map3'))) sub='Algo foi enterrado aqui';
    return {title:o.label, sub, act:acts[k]||'Usar', color: k==='altar'?'var(--bad)': k==='chest'?'var(--legend)':null};
  },
  interact(t){
    if(!t) return; const o=t.obj;
    if(t.kind==='npc'){ DLG.open(o); return; }
    if(t.kind==='horse'){ HORSE.toggle(); return; }
    if(t.kind==='tree'){ o.cool=180; giveItem('wood',2); AUDIO.hitS(); G.shake=.1; return; }
    if(t.kind==='lake'){ waterMenu(true); return; }
    switch(o.kind){
      case 'chest': {
        if(o.done) return; if(o.lock && !hasItem(o.lock)){ floatText(null,'Trancado','info'); return; }
        o.done=true; G.flags['open_'+o.id]=true; G.stats.chests++; for(const [id,n] of o.loot) giveItem(id,n); if(o.gold){ P.gold+=o.gold; floatText(null,'+'+o.gold+' moedas','info'); AUDIO.coinS(); }
        if(o.lock) removeItem(o.lock,1); break; }
      case 'door': if(o.done) return; if(!hasItem(o.lock)){ floatText(null,'Trancada','info'); return; } openDoorObj(o); removeItem(o.lock,1); journal('Abri a porta de ferro das catacumbas.'); break;
      case 'lever': if(o.done) return; openSecret(o); journal('Encontrei uma passagem secreta nas Ruínas de Valdren.'); gainXp(40); break;
      case 'portal': teleport(o.to); break;
      case 'water': waterMenu(false); break;
      case 'campfire': campMenu(o); break;
      case 'bed': if(G.flags.roomPaid){ G.flags.roomPaid=false; rest(hoursUntil(7),true); } else floatText(null,'Alugue o quarto com a Mirela','info'); break;
      case 'forge': UI.openTrade('forge'); break;
      case 'alchemy': UI.openTrade('alchemy'); break;
      case 'herb': case 'gather': { const n=o.node||o; n.cool=n.respawn||240; if(n.mesh) n.mesh.visible=false; const [a,b]=o.n||[1,2]; giveItem(o.item, a+Math.floor(Math.random()*(b-a+1))); gainProf('alchemy',1); break; }
      case 'ore': if(!hasItem('t_pick')){ floatText(null,'Precisa de Picareta','info'); return; } o.node.cool=o.node.respawn; o.node.mesh.visible=false; giveItem(o.item, 1+Math.floor(Math.random()*2)); AUDIO.blockS(); G.shake=.12; gainProf('smithing',1); break;
      case 'clue': if(o.done) return; o.done=true; G.flags['open_'+o.id]=true; giveItem(o.item,1); if(o.item==='q_journal') journal('O diário fala de um selo guardado pelo rei morto de Valdren.'); else journal('Achei uma pista: '+ITEMS[o.item].name+'.'); break;
      case 'dig': if(!(hasItem('q_map1')&&hasItem('q_map2')&&hasItem('q_map3'))){ floatText(null,'Você precisa do mapa completo','info'); return; }
        o.done=true; G.flags.treasureFound=true; giveItem('w_valdren',1); giveItem('am_valdren',1); P.gold+=300; gainXp(400); showDiscover('Tesouro encontrado','A Lâmina de Valdren'); journal('Cavei entre as três pedras e encontrei o tesouro do último rei de Valdren.'); this.check(); break;
      case 'gate': if(G.flags.gateOpen) return; if(hasItem('k_fort')){ openGate(o); removeItem('k_fort',1); journal('A chave dos guardas abriu o portão. Algo enorme respira lá dentro.'); say('Portão da Fortaleza','O ferro range. Um rugido ecoa no pátio.'); this.check(); break; } if(!hasItem('q_seal')){ floatText(null,'Trancado: derrote os guardas','info'); return; } openGate(o); removeItem('q_seal',1); journal('O selo abriu o portão da Fortaleza Sombria.'); this.check(); break;
      case 'altar': if(!G.flags.dead_dragon){ say('Coração Sombrio','"Derrote meu guardião antes de me tocar..."'); return; } if(G.flags.ending) { say('Coração Sombrio','O altar está vazio.'); return; } endingDialog(o); break;
      case 'board': boardDialog(); break;
      case 'sign': signDialog(); break;
    }
    HUD.dirty=true; this.check();
  }
};
function journal(text){ G.journal.unshift({day:G.day, hour:Math.floor(G.hour), text}); if(G.journal.length>80) G.journal.pop(); }
function addRep(n){ G.rep=clamp(G.rep+n,-100,100); floatText(null,(n>0?'+':'')+n+' reputação','info'); }
function openDoorObj(o){ o.done=true; G.flags['open_'+o.id]=true; if(o.col) o.col.on=false; ANIM.push({type:'lift', obj:o.obj, to:o.obj.position.y+4.4, speed:2}); AUDIO.blockS(); }
function openSecret(o){ o.done=true; G.flags.secretOpen=true; o.obj.rotation.z=-.5; o.secretCol.on=false; ANIM.push({type:'lift', obj:o.secret, to:o.secret.position.y-6, speed:1.2}); G.shake=.4; AUDIO.thunderS(); }
function openGate(o){ o.done=true; G.flags.gateOpen=true; o.col.on=false; ANIM.push({type:'lift', obj:o.obj, to:o.baseY+8.5, speed:1.5}); G.shake=.6; AUDIO.thunderS(); }
function applyWorldFlags(){
  for(const o of INTER){ if(G.flags['open_'+o.id]) o.done=true; }
  const gate=INTER.find(i=>i.id==='fort_gate'); if(G.flags.gateOpen){ gate.done=true; gate.col.on=false; gate.obj.position.y=gate.baseY+8.5; }
  const lev=INTER.find(i=>i.id==='lever'); if(G.flags.secretOpen){ lev.done=true; lev.secretCol.on=false; lev.secret.position.y-=6; lev.obj.rotation.z=-.5; }
  const dd=INTER.find(i=>i.id==='dungeon_door'); if(G.flags['open_dungeon_door']){ dd.col.on=false; dd.obj.position.y+=4.4; }
  const dig=INTER.find(i=>i.id==='dig'); if(G.flags.treasureFound) dig.done=true;
  if(G.flags.jonasExposed && NPC_BY.jonas){ NPC_BY.jonas.sched=[[0,'away']]; }
}
function teleport(to){
  UI.fade(()=>{
    if(to==='dungeon'){ G.zone='dungeon'; const e=DUNGEON.entry; P.pos.set(e.x+2,0,e.z+1.5); P.yaw=Math.PI/2*3; journal('Desci às Catacumbas de Valdren. O ar cheira a pó e incenso velho.'); }
    else { G.zone='world'; const c=PTS.crypt; P.pos.set(c.x,groundAt(c.x,c.z),c.z+2); P.yaw=Math.PI; }
    P.vel.set(0,0,0); for(const p of [...PROJ]){ scene.remove(p.mesh); } PROJ.length=0; updateGrass(P.pos.x,P.pos.z,true); SYS.check();
  });
}
function hoursUntil(h){ let d=h-G.hour; if(d<=0) d+=24; return d; }
function rest(hours, inn){
  if(ENEMIES.some(e=>!e.dead&&e.aggro&&e.zone===G.zone)){ floatText(null,'Há inimigos por perto','player'); return; }
  UI.fade(()=>{
    advanceTime(hours); P.hp=P.S.maxHp; P.st=P.S.maxSt; P.mp=P.S.maxMp; P.poison=0;
    P.food=Math.max(5,P.food-hours*2.2); P.water=Math.max(5,P.water-hours*2.8);
    P.rest={x:P.pos.x,z:P.pos.z,zone:G.zone};
    if(inn) addBuff({key:'rested',name:'Descansado',icon:'bed',stRegen:.3,dur:300,color:'var(--good)'});
    saveGame(); toast({name:'Descansou '+Math.round(hours)+' horas', r:'uncommon', icon:'bed'}, 'Jogo salvo');
  });
}
function advanceTime(h){ G.hour+=h; while(G.hour>=24){ G.hour-=24; G.day++; } for(const gr of GROUPS){ if(gr.cleared) gr.timer-=h*60; } for(const t of TREES) t.cool=0; for(const n of NODES) { n.cool=0; } for(const i of INTER){ if(i.cool) i.cool=0; } }

/* ---------- menus de interação simples (usam o painel de diálogo) ---------- */
function waterMenu(lake){
  const opts=[{t:'Beber até matar a sede', fn:()=>{ P.water=100; AUDIO.healS(); floatText(null,'Sede saciada','heal'); DLG.close(); }},
    {t:'Encher cantis (até 5)', fn:()=>{ const c=countItem('water'); if(c>=5){ floatText(null,'Cantis cheios','info'); } else giveItem('water',5-c); DLG.close(); }}];
  if(lake && hasItem('t_rod')) opts.push({t:'Pescar', tag:'Vara de pesca', fn:()=>{ DLG.close(); FISH.start(); }});
  opts.push({t:'Sair', fn:()=>DLG.close()});
  DLG.openRaw({name:lake?'Margem':'Poço', role:'Água fresca'}, lake?'A água corre fria e limpa.':'O balde desce e volta cheio.', opts);
}
function campMenu(o){
  if(!o.fire.on){ o.fire.on=true; }
  DLG.openRaw({name:'Fogueira', role:'Cozinhar, aquecer, descansar'}, 'As brasas estalam. Dá para assar carne, peixe e descansar um pouco.', [
    {t:'Cozinhar', fn:()=>{ DLG.close(); UI.openTrade('cook'); }},
    {t:'Descansar até o amanhecer', fn:()=>{ DLG.close(); rest(hoursUntil(7)); }},
    {t:'Descansar até o anoitecer', fn:()=>{ DLG.close(); rest(hoursUntil(19)); }},
    {t:'Descansar 3 horas', fn:()=>{ DLG.close(); rest(3); }},
    {t:'Sair', fn:()=>DLG.close()}
  ]);
}
function makeCampfire(){
  if(countItem('wood')<3){ floatText(null,'Precisa de 3 madeiras','info'); return; } if(G.zone!=='world'){ floatText(null,'Não aqui','info'); return; }
  removeItem('wood',3); const fx=-Math.sin(P.yaw), fz=-Math.cos(P.yaw); campfire(P.pos.x+fx*2, P.pos.z+fz*2, {id:'pcamp'+Date.now()}); toast({name:'Fogueira montada', r:'common', icon:'camp'}, 'Use para cozinhar e descansar'); UI.closeMenu();
}
function boardDialog(){
  const lines=[]; if(QUESTS.sq_myth.state==='inactive') lines.push('• Bestas Lendárias — Minotauro, Ciclope, Górgona, Cérbero e Hidra rondam o vale. Recompensa do Conselho para quem derrotar as cinco.');
  for(const q of Object.values(QUESTS)){ if(q.state==='inactive' && q.giver){ const n=NPC_BY[q.giver]; lines.push(`• ${q.title} — procure ${n.name} (${n.role}).`); } }
  if(QUESTS.sq_myth.state==='inactive') setTimeout(()=>SYS.start('sq_myth'),50);
  DLG.openRaw({name:'Quadro de Avisos', role:'Praça de Ponte Velha'}, lines.length? 'Pedidos pregados no quadro:<br><br>'+lines.join('<br>') : 'Todos os pedidos do quadro já foram atendidos. A vila agradece.', [{t:'Fechar', fn:()=>DLG.close()}]);
}
function signDialog(){
  const d=id=>Math.round(Math.hypot(LOC[id].x-P.pos.x,LOC[id].z-P.pos.z));
  DLG.openRaw({name:'Placa da Encruzilhada', role:'Madeira gasta'}, `Norte: Fortaleza Sombria (${d('fortaleza')} m) — "NÃO SIGA"<br>Leste: Campo da Última Batalha (${d('campo')} m)<br>Noroeste: Ruínas de Valdren (${d('ruinas')} m)<br>Sul: Vila de Ponte Velha (${d('vila')} m)`, [{t:'Fechar', fn:()=>DLG.close()}]);
}
function endingDialog(o){
  const can = QUESTS.sq_undead.state==='done';
  DLG.openRaw({name:'O Coração Sombrio', role:'Pulsa sobre o altar'}, 'O coração bate na sua mão. Ele promete força sem fim, um reino inteiro de joelhos. Ou você pode acabar com isso aqui.', [
    {t:'Destruir o Coração Sombrio.', tag:'Final', fn:()=>{ DLG.close(); finishGame(G.rep>=25?'hero':'wanderer'); }},
    {t:'Tomar o poder do Coração para si.', tag:'Final', cls:'bad', fn:()=>{ DLG.close(); finishGame('dark'); }},
    {t:can?'Levar o Coração ao Padre Anselm para ser selado.':'Levar ao Padre Anselm (ajude-o com os mortos do cemitério primeiro).', tag:'Final', disabled:!can, fn:()=>{ if(!can) return; DLG.close(); finishGame('seal'); }}
  ]);
}
function finishGame(kind){
  G.flags.ending=kind; const obj=INTER.find(i=>i.id==='dark_heart'); obj.obj.visible=false; obj.glow.visible=false;
  if(kind==='dark'){ addRep(-60); } else addRep(20);
  SYS.check(); saveGame();
  const E={
    hero:{eye:'Final · O Herói de Ponte Velha', title:'O Herói de Ponte Velha', desc:'O Coração se partiu em mil cacos negros. Ponte Velha recebeu você com sinos e pão quente. Os bardos já cantam seu nome nas tavernas do vale.'},
    wanderer:{eye:'Final · O Andarilho', title:'O Andarilho', desc:'O Coração se partiu e o dragão não voltará. Mas poucos em Ponte Velha sabem quem você é. Você segue a estrada, sem festa e sem dívida.'},
    dark:{eye:'Final · O Novo Senhor da Fortaleza', title:'O Senhor das Cinzas', desc:'O poder correu pelas suas veias como fogo. A Fortaleza Sombria tem um novo senhor, e o vale aprendeu a temer outro nome: o seu.'},
    seal:{eye:'Final · A Ordem do Selo', title:'A Ordem do Selo', desc:'Padre Anselm selou o Coração sob a capela, com a prata e as preces dos mortos que você libertou. Você se tornou o primeiro guardião de uma nova ordem.'}
  }[kind];
  setTimeout(()=>UI.showEnding(E), 600);
}

/* ---------- pesca ---------- */
const FISH = {
  active:false, t:0, pos:.5, dir:1, zone:[.4,.6], wait:0,
  start(){ this.active=true; this.wait=1.5+Math.random()*3; this.hooked=false; $('fish').hidden=false; $('fish-t').textContent='Esperando uma mordida…'; $('fish-s').textContent='Fique de olho na linha'; $('fish-btn').textContent='Cancelar';
    const w=.14+Math.random()*.12; const s=.15+Math.random()*(.7-w); this.zone=[s,s+w]; const z=$('fish-zone'); z.style.left=(s*100)+'%'; z.style.width=(w*100)+'%'; z.style.visibility='hidden'; },
  update(dt){ if(!this.active) return;
    if(!this.hooked){ this.wait-=dt; if(this.wait<=0){ this.hooked=true; this.t=4; $('fish-t').textContent='Algo mordeu a isca!'; $('fish-s').textContent='Puxe quando a marca estiver na faixa verde'; $('fish-btn').textContent='Puxar'; $('fish-zone').style.visibility='visible'; AUDIO.uiS(); } return; }
    this.t-=dt; this.pos+=this.dir*dt*(.9+Math.random()*.3); if(this.pos>1){ this.pos=1; this.dir=-1; } if(this.pos<0){ this.pos=0; this.dir=1; }
    $('fish-mark').style.left=(this.pos*100)+'%'; if(this.t<=0){ this.end(false,'O peixe escapou'); } },
  press(){ if(!this.active) return; if(!this.hooked){ this.end(false,''); return; } const ok=this.pos>=this.zone[0]&&this.pos<=this.zone[1]; this.end(ok, ok?'':'O peixe escapou'); },
  end(ok,msg){ this.active=false; $('fish').hidden=true; if(ok){ giveItem('fish_raw',1); G.stats.fish++; gainXp(6); } else if(msg) floatText(null,msg,'info'); }
};

/* ---------- comércio e criação ---------- */
const SHOP_STOCK={};
function shopInit(){ for(const [k,s] of Object.entries(SHOPS)){ SHOP_STOCK[k]=s.stock.map(([id,n])=>({id,n})); } }
function priceBuy(id){ const v=ITEMS[id].v; return Math.max(1,Math.round(v*(1.25-G.rep*.003)*(G.flags.smithDiscount&&['weapon','offhand','helm','armor','boots','ammo'].includes(ITEMS[id].type)?.85:1))); }
function priceSell(inst){ const d=D(inst); return Math.max(d.v?1:0,Math.floor(d.v*(1+inst.up*.15)*(.4+G.rep*.002))); }
function canCraft(r){ if(r.lvl && P.prof[r.skill].l<r.lvl) return false; if(r.flag && !G.flags[r.flag]) return false; if(r.needSkill && !P.skills.has(r.needSkill)) return false; return r.req.every(([id,n])=>countItem(id)>=n); }
function craft(r){ if(!canCraft(r)) return false; for(const [id,n] of r.req) removeItem(id,n); giveItem(r.out,r.n); if(r.skill) gainProf(r.skill,4); G.stats.crafted++; AUDIO.blockS(); return true; }
function upgradeCost(inst){ return {ore:2+inst.up*2, gold:30*(inst.up+1)}; }
function upgrade(inst){ if(inst.up>=5) return false; const c=upgradeCost(inst); if(countItem('iron_ore')<c.ore||P.gold<c.gold) return false; removeItem('iron_ore',c.ore); P.gold-=c.gold; inst.up++; gainProf('smithing',5); calcStats(); AUDIO.blockS(); return true; }

/* ---------- tempo, clima, descobertas, eventos ---------- */
const WEATHER = {state:'clear', rain:0, cloud:.2, fog:0, target:{rain:0,cloud:.2,fog:0}, timer:120, flashT:8};
function setWeather(s){ WEATHER.state=s; WEATHER.target={clear:{rain:0,cloud:.15,fog:0}, cloudy:{rain:0,cloud:.7,fog:.15}, rain:{rain:.7,cloud:.9,fog:.35}, storm:{rain:1,cloud:1,fog:.5}, fog:{rain:0,cloud:.5,fog:1}}[s]; }
function updateWeather(dt){
  WEATHER.timer-=dt; if(WEATHER.timer<=0){ WEATHER.timer=140+Math.random()*220; const r=Math.random(); setWeather(r<.45?'clear':r<.68?'cloudy':r<.84?'rain':r<.93?'storm':'fog'); }
  for(const k of ['rain','cloud','fog']) WEATHER[k]+= (WEATHER.target[k]-WEATHER[k])*Math.min(1,dt*.08);
  if(WEATHER.state==='storm' && G.zone==='world'){ WEATHER.flashT-=dt; if(WEATHER.flashT<=0){ WEATHER.flashT=7+Math.random()*14; G.flash=.6; setTimeout(()=>AUDIO.thunderS(), 400+Math.random()*1400); } }
}
const FOG_N=120;
function revealFog(){ if(G.zone!=='world') return; const s=WORLD.size/FOG_N; const cx=Math.floor((P.pos.x+WORLD.half)/s), cz=Math.floor((P.pos.z+WORLD.half)/s); const r=Math.ceil(38/s);
  for(let j=-r;j<=r;j++) for(let i=-r;i<=r;i++){ if(i*i+j*j>r*r) continue; const x=cx+i, z=cz+j; if(x<0||z<0||x>=FOG_N||z>=FOG_N) continue; G.fog[z*FOG_N+x]=1; } }
function checkDiscover(){
  let region=G.zone==='dungeon'?'Catacumbas de Valdren':'Terras de Valdren'; let best=1e9;
  for(const l of LOCS){ if(l.hidden||G.zone!=='world') continue; const d=Math.hypot(P.pos.x-l.x,P.pos.z-l.z); if(d<l.r && d/l.r<best){ best=d/l.r; region=l.name; }
    if(d<l.r*.8 && !G.discovered[l.id]){ G.discovered[l.id]=true; showDiscover('Local descoberto', l.name); gainXp(25); journal('Descobri: '+l.name+'.'); } }
  if(G.zone==='dungeon' && !G.discovered.catacumbas){ G.discovered.catacumbas=true; showDiscover('Local descoberto','Catacumbas de Valdren'); gainXp(40); }
  G.region=region;
}
let eventTimer=200;
function updateEvents(dt){
  eventTimer-=dt; if(eventTimer>0||G.zone!=='world') return; eventTimer=220+Math.random()*200;
  const nearFarm=Math.hypot(P.pos.x-LOC.moinho.x,P.pos.z-LOC.moinho.z)<70;
  if(isNight() && nearFarm && Math.random()<.6) spawnEvent('wolves_farm');
  else if(roadDist(P.pos.x,P.pos.z)<8 && Math.hypot(P.pos.x,P.pos.z-112)>70 && Math.random()<.35) spawnEvent('ambush');
}

/* ---------- salvamento ---------- */
const SAVE_KEY='cdf_save_v2';
function saveGame(silent){
  if(!P||P.dead) return false;
  const inst=i=>i?{id:i.id,n:i.n,up:i.up}:null;
  const data={v:2, time:Date.now(), name:P.name, cls:P.cls, model:P.model, level:P.level, xp:P.xp, attrPts:P.attrPts, skillPts:P.skillPts, attr:P.attr, skills:[...P.skills], abilities:P.abilities, prof:P.prof,
    hp:P.hp, st:P.st, mp:P.mp, food:P.food, water:P.water, gold:P.gold, bag:P.bag.map(inst), equip:Object.fromEntries(EQUIP_SLOTS.map(s=>[s,inst(P.equip[s])])),
    pos:[P.pos.x,P.pos.y,P.pos.z], yaw:P.yaw, zone:G.zone, rest:P.rest,
    hour:G.hour, day:G.day, kills:G.kills, flags:G.flags, rep:G.rep, discovered:G.discovered, journal:G.journal.slice(0,60), tracked:G.tracked, stats:G.stats, weather:WEATHER.state,
    fog:btoa(String.fromCharCode.apply(null, packBits(G.fog))),
    quests:Object.fromEntries(Object.entries(QUESTS).map(([k,q])=>[k,{s:q.state,st:q.stage,p:q.prog}])),
    shop:SHOP_STOCK, horse:HORSE.rig?[+HORSE.pos.x.toFixed(1),+HORSE.pos.z.toFixed(1),+HORSE.yaw.toFixed(2)]:null };
  const ok=store.set(SAVE_KEY,data); if(!silent) toast({name:ok?'Jogo salvo':'Não foi possível salvar', r:ok?'uncommon':'common', icon:'save'}, ok?`Dia ${G.day}, ${clockStr()}`:'O navegador bloqueou o armazenamento'); return ok;
}
function packBits(a){ const out=new Uint8Array(Math.ceil(a.length/8)); for(let i=0;i<a.length;i++) if(a[i]) out[i>>3]|=1<<(i&7); return out; }
function unpackBits(s,n){ const out=new Uint8Array(n); try{ const b=atob(s); for(let i=0;i<n;i++) if(b.charCodeAt(i>>3)&(1<<(i&7))) out[i]=1; }catch(e){} return out; }
function loadGame(){
  const d=store.get(SAVE_KEY,null); if(!d||d.v!==2) return false;
  if(!CLASSES[d.cls]) return false; newPlayer(d.cls,d.name); P.model=d.model||CLASS_MODELS[d.cls][0].id;
  Object.assign(P,{level:d.level,xp:d.xp,attrPts:d.attrPts,skillPts:d.skillPts,attr:d.attr,skills:new Set(d.skills),abilities:d.abilities,prof:d.prof,gold:d.gold,food:d.food,water:d.water,rest:d.rest||P.rest});
  P.bag=d.bag.filter(Boolean).map(i=>Object.assign(mkInst(i.id,i.n),{up:i.up||0})).filter(i=>ITEMS[i.id]);
  P.equip={}; for(const s of EQUIP_SLOTS){ const i=d.equip[s]; if(i&&ITEMS[i.id]) P.equip[s]=Object.assign(mkInst(i.id,1),{up:i.up||0}); }
  calcStats(); P.hp=Math.min(d.hp,P.S.maxHp); P.st=d.st; P.mp=d.mp; P.hpGhost=P.hp;
  P.pos.set(d.pos[0],d.pos[1],d.pos[2]); P.yaw=d.yaw; G.zone=d.zone||'world';
  G.hour=d.hour; G.day=d.day; G.kills=d.kills||0; G.flags=d.flags||{}; G.rep=d.rep||0; G.discovered=d.discovered||{}; G.journal=d.journal||[]; G.tracked=d.tracked; G.stats=Object.assign(G.stats,d.stats||{});
  G.fog=unpackBits(d.fog,FOG_N*FOG_N); setWeather(d.weather||'clear');
  for(const [k,q] of Object.entries(d.quests||{})) if(QUESTS[k]) Object.assign(QUESTS[k],{state:q.s,stage:q.st,prog:q.p});
  if(d.shop) for(const k in d.shop) SHOP_STOCK[k]=d.shop[k];
  if(d.horse && HORSE.rig){ HORSE.mounted=false; HORSE.pos.set(d.horse[0],groundAt(d.horse[0],d.horse[1]),d.horse[1]); HORSE.yaw=d.horse[2]; HORSE.place(); }
  for(const gr of GROUPS){ if(gr.unique && G.flags['dead_'+gr.unique]){ gr.cleared=true; } }
  applyWorldFlags(); refreshViewmodel(); return true;
}
function saveInfo(){ const d=store.get(SAVE_KEY,null); if(!d||d.v!==2) return null; if(!CLASSES[d.cls]) return null; return `${d.name} · ${CLASSES[d.cls].name} nível ${d.level} · Dia ${d.day}`; }
function clockStr(){ const h=Math.floor(G.hour), m=Math.floor((G.hour-h)*60); return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'); }

/* ---------- diálogos dos NPCs ---------- */
const greet = n => { const r=G.rep; if(r>=40) return pick(['Ah, nosso herói!','Que bom te ver de novo, amigo.']); if(r<=-30) return pick(['O que você quer?','Fale rápido.']); return pick(['Olá, viajante.','Bom te ver.','Pois não?']); };
const DLG = {
  npc:null,
  open(n){ this.npc=n; n.dialogLock=true; const node=(DIALOGS[n.id]||DIALOGS.generic)(n); this.show({name:n.name, role:n.role}, node.text, node.opts); },
  openRaw(who,text,opts){ this.npc=null; this.show(who,text,opts); },
  show(who,text,opts){
    UI.closeMenu(); UI.dialogOpen=true; $('dialog').hidden=false; $('dlg-name').textContent=who.name; $('dlg-role').textContent=who.role||'';
    $('dlg-rep').textContent = this.npc ? 'Reputação '+(G.rep>0?'+':'')+G.rep : '';
    $('dlg-text').innerHTML=text; const box=$('dlg-opts'); box.innerHTML='';
    opts.forEach((o,i)=>{ const b=document.createElement('button'); b.type='button'; b.className='dlg-opt'+(o.cls?' '+o.cls:'')+(o.tag==='Missão'||o.tag==='Concluir'?' q':'')+(o.tag==='Loja'?' shop':''); b.disabled=!!o.disabled; if(o.disabled) b.style.opacity=.45;
      b.innerHTML=`<span class="n">${i+1}</span><span>${o.t}</span>${o.tag?`<span class="tag">${o.tag}</span>`:''}`; b.addEventListener('click',()=>{ if(o.disabled) return; AUDIO.uiS(); o.fn(); }); box.appendChild(b); });
    if(document.pointerLockElement) document.exitPointerLock();
  },
  close(){ $('dialog').hidden=true; UI.dialogOpen=false; if(this.npc) this.npc.dialogLock=false; this.npc=null; UI.relock(); },
  bye(text){ return {t:text||'Até mais.', fn:()=>DLG.close()}; },
  again(n){ return ()=>DLG.open(n); }
};
const RUMORS = [
  'Dizem que o último rei de Valdren escondeu sua espada antes de morrer. Um mapa, rasgado em três. Um pedaço estaria nas próprias ruínas.',
  'Um troll mora na caverna ao pé dos Picos de Ferro. Quem passa por lá jura que ele guarda papéis velhos como tesouro.',
  'Na Torre Partida, a sudeste da fazenda, um viajante viu um baú meio enterrado nos escombros.',
  'Os mortos do cemitério só se levantam depois que o sol se põe. De dia, só um ou outro cadáver vagando.',
  'A prata fere os mortos-vivos como fogo fere a palha. O Borin sabe forjar, se tiver o minério.',
  'Se você se agachar, os bichos e os bandidos demoram mais pra te notar. Um golpe pelas costas dói o dobro.',
  'Erva-sangue cresce na floresta e na beira do lago. O cogumelo-azul gosta de sombra e de pedra velha.',
  'Na Encruzilhada aparece um mercador viajante durante o dia. Vende coisas que ninguém sabe de onde vêm.',
  'Segurar o escudo bem na hora do golpe faz o inimigo perder o equilíbrio. O Rolf chama isso de aparar.'
];
const DIALOGS = {
  generic(n){ const lines=['Dizem que o dragão sobrevoa a fortaleza nas noites sem lua.','Cuidado na estrada à noite. Os bandidos não dormem.','O Javali Dourado tem o melhor ensopado do vale.','Minha avó dizia que Valdren já foi o reino mais rico do mundo.','Você é aquele que está ajudando o Ancião? Boa sorte.'];
    return {text:greet(n)+' '+pick(lines), opts:[{t:'Algum boato?', fn:()=>DLG.openRaw({name:n.name,role:n.role}, pick(RUMORS), [{t:'Obrigado.', fn:()=>DLG.close()}])}, DLG.bye()]}; },
  aldric(n){
    const q=QUESTS.mq, st=Q_STAGE('mq'); const opts=[];
    let text = greet(n);
    if(q.state==='inactive'){ text='Forasteiro... Bem-vindo a Ponte Velha. Não são bons tempos. Há três luas a Fortaleza Sombria acordou ao norte, e com ela algo pior: um dragão. Vorthrax. Nossas caravanas não voltam e os soldados do rei sumiram.';
      opts.push({t:'O que eu posso fazer?', tag:'Missão', fn:()=>{ SYS.start('mq'); SYS.advance('mq'); DLG.openRaw({name:n.name,role:n.role},'Os últimos soldados do rei marcharam para o Campo da Última Batalha, a leste da encruzilhada. Ninguém voltou. Descubra o que aconteceu lá. E leve isto, vai precisar.',[{t:'Pode deixar.', fn:()=>{ giveItem('p_hp',2); DLG.close(); }}]); }}); }
    else if(st===1||st===2) text='Ainda não sabemos o que houve no Campo da Última Batalha. Siga a estrada para o norte até a encruzilhada e vire a leste.';
    else if(st===3){ text='Você voltou! E esse diário... é do capitão Ewan. Deixe-me ler.';
      opts.push({t:'Entregar o diário do soldado.', tag:'Missão', fn:()=>{ removeItem('q_journal',1); SYS.advance('mq'); DLG.openRaw({name:n.name,role:n.role},'"O selo de Valdren repousa com o rei morto." Malvorn... o último rei. Foi enterrado nas catacumbas sob o Cemitério dos Esquecidos, a leste daqui. Se o selo abre a fortaleza, você terá de tirá-lo das mãos de um rei morto. Vá preparado. Lá embaixo é escuro e os mortos não dormem.',[{t:'Vou descer às catacumbas.', fn:()=>DLG.close()}]); }}); }
    else if(st===4||st===5) text='As catacumbas ficam sob a cripta, no fundo do cemitério. Dizem que uma porta de ferro guarda a sala do trono. Procure a chave.';
    else if(st===6) text='O selo! Que Valdren nos perdoe. A Fortaleza fica no extremo norte, depois da encruzilhada. Use-o no portão.';
    else if(st===7) text='O dragão está no pátio da fortaleza. Quando ele erguer voo, procure abrigo. Quando cuspir fogo, saia da frente.';
    else if(st===8) text='O Coração Sombrio... Seja qual for a sua decisão, eu confio em você.';
    else if(q.state==='done') text = G.flags.ending==='dark' ? 'Eu... eu não tenho nada a dizer ao senhor da fortaleza.' : 'Ponte Velha nunca vai esquecer o que você fez.';
    opts.push({t:'Fale sobre Ponte Velha.', fn:()=>DLG.openRaw({name:n.name,role:n.role},'Ponte Velha nasceu ao redor da ponte de pedra que os construtores de Valdren deixaram. O reino caiu há trezentos anos, mas a ponte ficou. Ferreiro, taverna, capela, uma fazenda. Gente simples. Gente que não merece dragões.',[{t:'Voltar', fn:DLG.again(n)}])});
    opts.push({t:'Algum boato?', fn:()=>DLG.openRaw({name:n.name,role:n.role},pick(RUMORS),[{t:'Voltar', fn:DLG.again(n)}])});
    opts.push(DLG.bye()); return {text,opts}; },
  mirela(n){
    const opts=[{t:'Quero comprar comida e bebida.', tag:'Loja', fn:()=>{ DLG.close(); UI.openTrade('shop','tavern'); }},
      {t:G.flags.freeRoom?'Quero descansar no quarto (grátis para você).':'Alugar um quarto (10 moedas).', fn:()=>{ if(!G.flags.freeRoom){ if(P.gold<10){ floatText(null,'Moedas insuficientes','info'); return; } P.gold-=10; } G.flags.roomPaid=true; DLG.close(); rest(hoursUntil(7),true); G.flags.roomPaid=false; }}];
    let text=greet(n)+' Bem-vindo ao Javali Dourado.';
    const q=QUESTS.sq_supplies, st=Q_STAGE('sq_supplies');
    if(q.state==='inactive') opts.unshift({t:'Você parece preocupada.', tag:'Missão', fn:()=>DLG.openRaw({name:n.name,role:n.role},'Somem caixas do meu armazém. Farinha, cerveja, carne salgada. Toda semana. Ninguém de fora sabe onde guardo a chave. Pode dar uma olhada? No armazém, perto do rio... onde achar pistas.',[{t:'Vou investigar.', fn:()=>{ SYS.start('sq_supplies'); DLG.close(); }},{t:'Agora não.', fn:DLG.again(n)}])});
    if(st===0||st===1) text='Achou alguma coisa? Comece pelo armazém, do outro lado da praça.';
    if(st===2){ const exp=G.flags.jonasExposed; opts.unshift({t:exp?'Foi o Jonas. Ele vendia seus suprimentos aos bandidos.':'Não encontrei o culpado.', tag:'Concluir', fn:()=>{
      if(exp){ G.flags.freeRoom=true; P.gold+=80; giveItem('stew',3); addRep(8); }
      else { P.gold+=20; }
      SYS.advance('sq_supplies'); DLG.openRaw({name:n.name,role:n.role}, exp?'O Jonas?! Eu tratei aquele menino como filho... Obrigada. Você terá sempre um quarto aqui, de graça.':'Hm. Que pena. Tome alguma coisa pelo esforço.', [{t:'Até mais.', fn:()=>DLG.close()}]); }}); }
    opts.push({t:'Algum boato?', fn:()=>DLG.openRaw({name:n.name,role:n.role},pick(RUMORS),[{t:'Voltar', fn:DLG.again(n)}])});
    opts.push(DLG.bye()); return {text,opts}; },
  jonas(n){
    const st=Q_STAGE('sq_supplies');
    if(st===1) return {text:'Que cara é essa? Tô ocupado.', opts:[
      {t:'A bota com farinha, a tampa raspada, o livro de contas no acampamento... Foi você.', tag:'Missão', fn:()=>DLG.openRaw({name:n.name,role:n.role},'Tá bom, tá bom! Fui eu. Os bandidos pagam bem e a Mirela paga mal. Olha... tenho 100 moedas. São suas se você esquecer isso.',[
        {t:'Vou contar tudo à Mirela.', tag:'Escolha', fn:()=>{ G.flags.jonasExposed=true; addRep(5); journal('Jonas confessou. Vou contar à Mirela.'); SYS.advance('sq_supplies'); DLG.openRaw({name:n.name,role:n.role},'Então eu vou embora antes que ela chegue. Vale nenhum vai sentir minha falta.',[{t:'Adeus, Jonas.', fn:()=>{ NPC_BY.jonas.sched=[[0,'away']]; DLG.close(); }}]); }},
        {t:'Aceitar as 100 moedas e ficar quieto.', tag:'Escolha', cls:'bad', fn:()=>{ G.flags.jonasCovered=true; P.gold+=100; AUDIO.coinS(); addRep(-10); journal('Aceitei o suborno do Jonas.'); SYS.advance('sq_supplies'); DLG.close(); }}])}, DLG.bye()]};
    return DIALOGS.generic(n); },
  borin(n){
    const opts=[{t:'Mostre suas mercadorias.', tag:'Loja', fn:()=>{ DLG.close(); UI.openTrade('shop','smith'); }},
      {t:'Quero usar a forja.', fn:()=>{ DLG.close(); UI.openTrade('forge'); }}];
    let text=greet(n)+' Precisa de aço?';
    const q=QUESTS.sq_ore, st=Q_STAGE('sq_ore');
    if(q.state==='inactive') opts.unshift({t:'O fogo da forja parece fraco.', tag:'Missão', fn:()=>DLG.openRaw({name:n.name,role:n.role},'Sem ferro, sem trabalho. As carroças dos Picos de Ferro pararam de vir. Se você me trouxer cinco minérios, forjo algo bom pra você. Leve uma picareta, tenho à venda.',[{t:'Vou buscar.', fn:()=>{ SYS.start('sq_ore'); DLG.close(); }},{t:'Agora não.', fn:DLG.again(n)}])});
    if(st===1) opts.unshift({t:'Trouxe o minério.', tag:'Concluir', fn:()=>{ if(countItem('iron_ore')<5){ floatText(null,'Faltam minérios','info'); return; } DLG.openRaw({name:n.name,role:n.role},'Ferro bom! Escolha o que eu forjo pra você. E, pelo resto da vida, desconto na minha loja.',[
        {t:'Uma Espada de Ferro Forjada.', fn:()=>{ removeItem('iron_ore',5); giveItem('w_iron',1); G.flags.smithDiscount=true; SYS.advance('sq_ore'); gainXp(120); P.gold+=40; DLG.close(); }},
        {t:'Um Elmo de Ferro e Grevas.', fn:()=>{ removeItem('iron_ore',5); giveItem('h_iron',1); giveItem('b_iron',1); G.flags.smithDiscount=true; SYS.advance('sq_ore'); gainXp(120); P.gold+=40; DLG.close(); }}]); }});
    opts.push({t:'Como funciona o aprimoramento?', fn:()=>DLG.openRaw({name:n.name,role:n.role},'Traga ferro e moedas. Na forja, escolha a aba Aprimorar. Cada nível dá 10% a mais de dano ou defesa, até +5.',[{t:'Voltar', fn:DLG.again(n)}])});
    opts.push(DLG.bye()); return {text,opts}; },
  elara(n){
    const opts=[{t:'Quero ver suas poções.', tag:'Loja', fn:()=>{ DLG.close(); UI.openTrade('shop','herbal'); }},{t:'Posso usar sua mesa de alquimia?', fn:()=>{ DLG.close(); UI.openTrade('alchemy'); }}];
    let text=greet(n)+' As ervas dizem muito sobre quem as colhe.';
    const q=QUESTS.sq_herbs, st=Q_STAGE('sq_herbs');
    if(q.state==='inactive') opts.unshift({t:'Precisa de ajuda?', tag:'Missão', fn:()=>DLG.openRaw({name:n.name,role:n.role},'Com tanto ferido na estrada, minhas poções acabaram. Traga quatro ervas-sangue e dois cogumelos-azuis. A floresta tem os dois.',[{t:'Pode deixar.', fn:()=>{ SYS.start('sq_herbs'); DLG.close(); }},{t:'Agora não.', fn:DLG.again(n)}])});
    if(st===1) opts.unshift({t:'Trouxe as ervas.', tag:'Concluir', fn:()=>{ if(countItem('herb_red')<4||countItem('mush_blue')<2){ floatText(null,'Faltam ervas','info'); return; } removeItem('herb_red',4); removeItem('mush_blue',2); G.flags.recipe_hp2=true; SYS.advance('sq_herbs'); DLG.openRaw({name:n.name,role:n.role},'Perfeitas! Vou te ensinar a Poção de Vida Maior. Na minha mesa, você pode prepará-la.',[{t:'Obrigado.', fn:()=>DLG.close()}]); }});
    opts.push(DLG.bye()); return {text,opts}; },
  tomas(n){
    const opts=[]; let text=greet(n)+' A floresta anda inquieta.';
    const w=QUESTS.sq_wolves, b=QUESTS.sq_bear;
    if(w.state==='inactive') opts.push({t:'Inquieta como?', tag:'Missão', fn:()=>DLG.openRaw({name:n.name,role:n.role},'Os lobos estão vindo até a beira da estrada. Tem um Alfa negro comandando a matilha, com uma toca a oeste da floresta. Mate seis lobos e depois o Alfa. Pago bem.',[{t:'Aceito a caçada.', fn:()=>{ SYS.start('sq_wolves'); DLG.close(); }},{t:'Agora não.', fn:DLG.again(n)}])});
    if(Q_STAGE('sq_wolves')===2) opts.push({t:'O Alfa está morto.', tag:'Concluir', fn:()=>{ SYS.advance('sq_wolves'); DLG.openRaw({name:n.name,role:n.role},'Ha! Sabia que você dava conta. Pegue este amuleto. Fiz com um dente do bicho. E... se quiser uma caçada de verdade, me procure.',[{t:'Obrigado.', fn:()=>DLG.close()}]); }});
    if(w.state==='done' && b.state==='inactive') opts.push({t:'Uma caçada de verdade?', tag:'Missão', fn:()=>DLG.openRaw({name:n.name,role:n.role},'Garra-Velha. Um urso do tamanho de uma carroça, ao pé dos Picos de Ferro, a nordeste. Já matou três dos meus cães.',[{t:'Vou atrás dele.', fn:()=>{ SYS.start('sq_bear'); DLG.close(); }},{t:'Agora não.', fn:DLG.again(n)}])});
    if(Q_STAGE('sq_bear')===1) opts.push({t:'Garra-Velha caiu.', tag:'Concluir', fn:()=>{ SYS.advance('sq_bear'); DLG.openRaw({name:n.name,role:n.role},'Você é o maior caçador que este vale já viu. Fique com meu arco longo.',[{t:'Obrigado.', fn:()=>DLG.close()}]); }});
    opts.push({t:'Dicas de caça?', fn:()=>DLG.openRaw({name:n.name,role:n.role},'Agachado, os bichos demoram a te perceber. Cervos fogem, lobos andam em bando, ursos batem pesado: segure o escudo ou role para o lado. Carne crua dá enjoo. Asse numa fogueira. Com três madeiras você monta uma em qualquer lugar.',[{t:'Voltar', fn:DLG.again(n)}])});
    opts.push(DLG.bye()); return {text,opts}; },
  rolf(n){
    const opts=[]; let text = G.rep>=30? 'Herói! A guarda de Ponte Velha está às suas ordens.' : G.rep<=-30? 'Estou de olho em você, forasteiro.' : 'Alto. Ah, é você. Pode passar.';
    const q=QUESTS.sq_bandits, st=Q_STAGE('sq_bandits');
    if(q.state==='inactive') opts.push({t:'Algum problema na estrada?', tag:'Missão', fn:()=>DLG.openRaw({name:n.name,role:n.role},'Bandidos. Comandados por um tal de Garrek. Têm um acampamento a noroeste, além da floresta. Acabe com o chefe e o resto se espalha.',[{t:'Considere feito.', fn:()=>{ SYS.start('sq_bandits'); DLG.close(); }},{t:'Agora não.', fn:DLG.again(n)}])});
    if(st===1) opts.push({t:G.flags.garrekSpared?'Poupei Garrek. Ele e o bando deixaram o vale.':'Garrek está morto.', tag:'Concluir', fn:()=>{ const sp=G.flags.garrekSpared; P.gold+=sp?60:150; addRep(sp?2:6); SYS.advance('sq_bandits'); gainXp(200);
      DLG.openRaw({name:n.name,role:n.role}, sp?'Poupou? Hm. Se ele cumprir a palavra, a estrada fica livre. Não é o que eu faria, mas tome sua paga.':'Bom trabalho. A estrada vai ficar mais segura. Aqui está sua recompensa.', [{t:'Até mais.', fn:()=>DLG.close()}]); }});
    opts.push({t:'Como enfrento inimigos melhor?', fn:()=>DLG.openRaw({name:n.name,role:n.role},'Segure a defesa no instante do golpe e você apara: o inimigo perde o equilíbrio e seu próximo golpe vem com tudo. Golpe pesado quebra a guarda de quem se esconde atrás de escudo. Quando ver um "!" sobre a cabeça, saia da frente.',[{t:'Voltar', fn:DLG.again(n)}])});
    opts.push(DLG.bye()); return {text,opts}; },
  marta(n){
    const q=QUESTS.sq_rescue, st=Q_STAGE('sq_rescue'); const opts=[]; let text=greet(n);
    if(q.state==='inactive'){ text='Por favor, me ajude! Minha filha Lia foi colher amoras na floresta ontem e não voltou! Vi teias enormes perto da trilha...';
      opts.push({t:'Vou encontrá-la.', tag:'Missão', fn:()=>{ SYS.start('sq_rescue'); DLG.close(); }}); }
    else if(st>=0 && st<3) text='Por favor, traga minha Lia de volta. Ela estava perto das teias, a oeste da vila.';
    else if(st===3) opts.push({t:'Lia está em casa, sã e salva.', tag:'Concluir', fn:()=>{ SYS.advance('sq_rescue'); DLG.openRaw({name:n.name,role:n.role},'Minha menina! Obrigada, obrigada! Este anel era da minha mãe. Ele protege quem o usa. Agora é seu.',[{t:'Cuide bem dela.', fn:()=>DLG.close()}]); }});
    else if(q.state==='done') text='Lia não para de falar de você. Que os deuses te protejam.';
    opts.push(DLG.bye()); return {text,opts}; },
  lia(n){
    const st=Q_STAGE('sq_rescue');
    if(st===1) return {text:'Socorro! As aranhas! Elas estão por toda parte!', opts:[{t:'Fique atrás de mim.', fn:()=>DLG.close()}]};
    if(st===0) { SYS.advance('sq_rescue'); return {text:'Você... veio me buscar? As aranhas não me deixam sair!', opts:[{t:'Fique atrás de mim.', fn:()=>DLG.close()}]}; }
    if(st===2) return {text:'Vou seguir você. Me leva pra casa?', opts:[{t:'Vamos.', fn:()=>DLG.close()}]};
    return {text:'Obrigada por me salvar!', opts:[DLG.bye('Tchau, Lia.')]}; },
  anselm(n){
    const q=QUESTS.sq_undead, st=Q_STAGE('sq_undead'); const opts=[]; let text='Que a luz te guarde, filho.';
    if(q.state==='inactive') opts.push({t:'Algo aflige a capela?', tag:'Missão', fn:()=>DLG.openRaw({name:n.name,role:n.role},'Os mortos do Cemitério dos Esquecidos não descansam. Toda noite se levantam. Destrua oito deles e devolva a paz àquele lugar. A prata ajuda, e o fogo também.',[{t:'Darei descanso a eles.', fn:()=>{ SYS.start('sq_undead'); DLG.close(); }},{t:'Agora não.', fn:DLG.again(n)}])});
    if(st===1) opts.push({t:'Os mortos descansam.', tag:'Concluir', fn:()=>{ SYS.advance('sq_undead'); DLG.openRaw({name:n.name,role:n.role},'Ouvi os sinos tocarem sozinhos esta noite. Tome esta lâmina de prata, consagrada na capela.',[{t:'Obrigado, padre.', fn:()=>DLG.close()}]); }});
    opts.push({t:'Receber uma bênção (doar 20 moedas).', fn:()=>{ if(P.gold<20){ floatText(null,'Moedas insuficientes','info'); return; } P.gold-=20; addRep(2); addBuff({key:'bless',name:'Bênção',icon:'star',atk:.1,dur:300,color:'var(--gold-soft)'}); P.hp=P.S.maxHp; DLG.close(); }});
    opts.push(DLG.bye()); return {text,opts}; },
  odo(n){
    const q=QUESTS.sq_fish, st=Q_STAGE('sq_fish'); const opts=[{t:'O que você tem à venda?', tag:'Loja', fn:()=>{ DLG.close(); UI.openTrade('shop','fisher'); }}]; let text=greet(n)+' O lago está generoso hoje.';
    if(q.state==='inactive') opts.unshift({t:'O que houve com sua mão?', tag:'Missão', fn:()=>DLG.openRaw({name:n.name,role:n.role},'Um lúcio me mordeu, acredita? Não consigo segurar a vara. A taverna precisa de peixe. Pesque três pra mim? Vendo vara de pesca baratinho. Fique na margem, olhe para a água e aperte quando o peixe estiver na faixa verde.',[{t:'Vou pescar.', fn:()=>{ SYS.start('sq_fish'); DLG.close(); }},{t:'Agora não.', fn:DLG.again(n)}])});
    if(st===1) opts.unshift({t:'Aqui estão os peixes.', tag:'Concluir', fn:()=>{ if(countItem('fish_raw')<3) return; removeItem('fish_raw',3); G.flags.recipe_stew=true; SYS.advance('sq_fish'); DLG.openRaw({name:n.name,role:n.role},'Que beleza! E a receita do ensopado da Mirela: carne, maçã e água, numa fogueira. Não conte que fui eu.',[{t:'Segredo guardado.', fn:()=>DLG.close()}]); }});
    opts.push(DLG.bye()); return {text,opts}; },
  benedito(n){ return {text:greet(n)+' O pomar está carregado de maçãs, pode pegar umas. Mas cuidado à noite: os lobos rondam a cerca.', opts:[{t:'Algum boato?', fn:()=>DLG.openRaw({name:n.name,role:n.role},pick(RUMORS),[{t:'Voltar', fn:DLG.again(n)}])}, DLG.bye()]}; },
  viajante(n){ return {text:'Ah, um cliente com olhos de aventureiro. Tenho coisas que você não acha em vila nenhuma. O preço? Justo... para mim.', opts:[{t:'Mostre o que tem.', tag:'Loja', fn:()=>{ DLG.close(); UI.openTrade('shop','traveler'); }}, {t:'De onde vêm essas coisas?', fn:()=>DLG.openRaw({name:n.name,role:n.role},'De lugares onde ninguém mais vai. As Ruínas de Valdren, por exemplo. Dizem que uma parede ali esconde mais do que pedra. Procure uma pedra solta perto das colunas.',[{t:'Voltar', fn:DLG.again(n)}])}, DLG.bye()]}; }
};
DIALOGS.aldea1=DIALOGS.generic; DIALOGS.aldeao1=DIALOGS.generic; DIALOGS.crianca=n=>({text:pick(['Você tem uma espada de verdade?!','Quando eu crescer vou matar dragões igual você!','A Lia sumiu... você vai achar ela, né?']), opts:[DLG.bye('Tchau, Pipo.')]});

/* ---------- objetos extras: pista na margem do rio ---------- */
function extraWorld(){
  const x=14, z=riverZf(14)+6.5, y=terrainH(x,z); const b=new THREE.Mesh(new THREE.BoxGeometry(.25,.35,.55),stdMat(0x4a3420)); b.position.set(x,y+.15,z); b.rotation.y=.7; b.castShadow=true; scene.add(b);
  INTER.push({id:'clue_boot', kind:'clue', x,y:y+.4,z, r:2.4, label:'Algo na lama da margem', quest:'sq_supplies', item:'q_boot'});
}

/* ---- 09_ui.js ---- */
/* ============================================================
   INTERFACE: HUD, menus, mapa, diário, ajustes, loja/forja, títulos, controles
   ============================================================ */
const HUD = { dirty:true, bagNew:false, jourNew:false, hurt:0, buffsDirty:true, _t:{} };
const _txt={};
function setText(id,v){ v=String(v); if(_txt[id]!==v){ _txt[id]=v; const el=$(id); if(el) el.textContent=v; } }
function setScale(id,r){ const el=$(id); if(el) el.style.transform=`scaleX(${clamp(r,0,1).toFixed(4)})`; }

/* ---------- textos flutuantes, avisos, legendas ---------- */
const FLOATS=[];
function initFloats(){ for(let i=0;i<24;i++){ const el=document.createElement('div'); el.className='fl'; el.style.display='none'; $('floaters').appendChild(el); FLOATS.push({el,t:0,pos:new THREE.Vector3(),screen:false,dx:0,sy:0}); } }
function floatText(pos,text,kind){
  const f=FLOATS.find(x=>x.t<=0)||FLOATS[0]; f.t=1; f.el.textContent=text; f.el.className='fl '+(kind||''); f.el.style.display='block';
  f.screen=!pos; if(pos) f.pos.copy(pos); f.dx=(Math.random()-.5)*34; f.sy=innerHeight*(.4+Math.random()*.06);
}
const _pv=new THREE.Vector3();
function updateFloats(dt){
  for(const f of FLOATS){ if(f.t<=0) continue; f.t-=dt; if(f.t<=0){ f.el.style.display='none'; continue; }
    let x,y; if(f.screen){ x=innerWidth/2; y=f.sy; } else { _pv.copy(f.pos).project(camera); if(_pv.z>1){ f.el.style.display='none'; continue; } x=(_pv.x+1)/2*innerWidth; y=(1-_pv.y)/2*innerHeight; f.el.style.display='block'; }
    const k=1-f.t; y-=k*48; x+=f.dx*k; f.el.style.transform=`translate(${x.toFixed(0)}px,${y.toFixed(0)}px) translate(-50%,-50%)`; f.el.style.opacity=f.t<.3?f.t/.3:1; }
}
function toast(item, detail){
  const r=RAR[item.r]||RAR.common; const el=document.createElement('div'); el.className='toast'; el.style.setProperty('--rc',r.css);
  el.innerHTML=`<div class="ti">${svg(item.icon||'spark')}</div><div><div class="tn">${esc(item.name)}</div><div class="td">${detail||''}</div></div>`;
  const box=$('toasts');
  // evita repetir o mesmo aviso e mantém no máximo 2 na tela
  const key=item.name+'|'+(detail||''); if(toast.last===key && performance.now()-toast.lastT<4000) return; toast.last=key; toast.lastT=performance.now();
  box.prepend(el); while(box.children.length>2) box.lastChild.remove();
  setTimeout(()=>{ el.classList.add('out'); setTimeout(()=>el.remove(),400); },2600);
}
let sayT=0;
function say(who,text){ if(!text) return; setText('sub-who',who); setText('sub-say',text); $('subtitle').hidden=false; sayT=5.5; }
function showDiscover(kicker,name){ const box=$('discover-slot'); box.innerHTML=`<div class="discover"><div class="dk">${esc(kicker)}</div><div class="dn">${esc(name)}</div><div class="dl"></div></div>`; }

/* ---------- bússola ---------- */
const COMPASS=[];
function initCompass(){
  const box=$('compass'); const names={0:'N',45:'NE',90:'L',135:'SE',180:'S',225:'SO',270:'O',315:'NO'};
  for(let d=0; d<360; d+=15){ const el=document.createElement('div'); el.className='cm'+(d===0?' n':''); el.innerHTML=names[d]!==undefined?`<span class="lbl">${names[d]}</span>`:'<span class="tk"></span>'; box.appendChild(el); COMPASS.push({el,deg:d}); }
  HUD.qMark=document.createElement('div'); HUD.qMark.className='cm q'; HUD.qMark.innerHTML='<span class="gem"></span>'; box.appendChild(HUD.qMark);
  HUD.locMarks=LOCS.filter(l=>!l.hidden).map(l=>{ const el=document.createElement('div'); el.className='cm loc'; el.innerHTML='<span class="gem"></span>'; box.appendChild(el); return {el,l}; });
  HUD.foeMarks=[]; for(let i=0;i<6;i++){ const el=document.createElement('div'); el.className='cm foe'; el.innerHTML='<span class="gem"></span>'; box.appendChild(el); HUD.foeMarks.push(el); }
}
const bearing = (x,z) => Math.atan2(x-P.pos.x, -(z-P.pos.z))*180/Math.PI;
function updateCompass(){
  const heading=-P.yaw*180/Math.PI; const w=HUD.cw||(HUD.cw=$('compass').clientWidth||300); const ppd=w/130;
  const place=(el,deg)=>{ const d=((deg-heading+540)%360)-180; el.style.transform=`translateX(${(d*ppd).toFixed(1)}px)`; el.style.opacity=Math.abs(d)>64?0:1; };
  for(const m of COMPASS) place(m.el,m.deg);
  for(const m of HUD.locMarks){ const show=G.discovered[m.l.id] && G.zone==='world'; m.el.style.display=show?'':'none'; if(show) place(m.el,bearing(m.l.x,m.l.z)); }
  const q=G.tracked?QUESTS[G.tracked]:null; const mk=SYS.marker(q);
  if(mk && mk.zone===G.zone){ HUD.qMark.style.display=''; place(HUD.qMark,bearing(mk.x,mk.z)); setText('qt-dist', Math.round(Math.hypot(mk.x-P.pos.x,mk.z-P.pos.z))+' m'); }
  else { HUD.qMark.style.display='none'; setText('qt-dist', mk&&mk.zone!==G.zone ? (mk.zone==='dungeon'?'Nas catacumbas':'Na superfície') : ''); }
  let k=0; for(const e of ENEMIES){ if(k>=HUD.foeMarks.length) break; if(e.dead||!e.aggro||e.zone!==G.zone) continue; const el=HUD.foeMarks[k++]; el.style.display=''; place(el,bearing(e.pos.x,e.pos.z)); }
  for(;k<HUD.foeMarks.length;k++) HUD.foeMarks[k].style.display='none';
}

/* ---------- HUD por quadro ---------- */
const WICON={clear:'sun',cloudy:'cloud',rain:'rain',storm:'storm',fog:'cloud'};
let slow=0;
function updateHUD(dt){
  const S=P.S;
  setScale('hp-bar',P.hp/S.maxHp); setScale('hp-ghost',P.hpGhost/S.maxHp); setScale('st-bar',P.st/S.maxSt); setScale('mp-bar',P.mp/S.maxMp);
  setScale('h-xp',P.xp/xpNeed(P.level)); setScale('hc-hp',P.hp/S.maxHp); setScale('hc-hpg',P.hpGhost/S.maxHp); setScale('hc-mp',P.mp/S.maxMp); setScale('hc-xp',P.xp/xpNeed(P.level)); $('hc-hpw').classList.toggle('poison',P.poison>0);
  MINI.update(dt);
  $('st-wrap').classList.toggle('low',P.guardBreak>0||P.st<20); $('hp-wrap').classList.toggle('poison',P.poison>0);
  if(HUD.hurt>0){ HUD.hurt-=dt*2.5; } $('fx-hurt').style.opacity=Math.max(0,HUD.hurt).toFixed(2);
  $('fx-low').style.opacity = P.hp<S.maxHp*.25? .8 : 0;
  $('fx-water').style.opacity = P.swim? 1 : 0;
  if(G.flash>0){ G.flash-=dt; } if(!HUD.fading) $('fx-flash').style.opacity = Math.max(0,G.flash||0).toFixed(2);
  if(sayT>0){ sayT-=dt; if(sayT<=0) $('subtitle').hidden=true; }
  updateFloats(dt);
  slow-=dt; if(slow>0 && !HUD.dirty) return; slow=.2;
  setText('hp-text',`${Math.ceil(P.hp)} / ${S.maxHp}`); setText('hc-hp-t',`${Math.ceil(P.hp)} / ${S.maxHp}`); setText('hc-mp-t',`${Math.floor(P.mp)} / ${S.maxMp}`); setText('hc-lvl','Nv. '+P.level); setText('hc-pts', P.attrPts||P.skillPts?'+'+(P.attrPts+P.skillPts):'');
  setText('h-lvl','Nível '+P.level); setText('h-pts', P.attrPts||P.skillPts ? `+${P.attrPts} atrib · +${P.skillPts} hab` : '');
  setText('h-kills',G.kills); setText('h-atk',weaponDmg()); setText('h-def',S.def);
  setText('h-time',clockStr()); setText('h-day','Dia '+G.day); setText('h-gold',fmt(P.gold));
  const wi=G.zone==='dungeon'?'skull': isNight()&&WEATHER.state==='clear'?'moon':WICON[WEATHER.state]; if(HUD.wi!==wi){ HUD.wi=wi; setIcon($('h-wicon'),wi); }
  setScale('n-food-b',P.food/100); setScale('n-water-b',P.water/100);
  $('n-food').classList.toggle('crit',P.food<20); $('n-water').classList.toggle('crit',P.water<20);
  if(G.touch){ HUD.needT=(HUD.needT||0)-.2; if(HUD.needT<=0 && (P.food<20||P.water<20)){ HUD.needT=90; toast({name:P.food<20&&P.water<20?'Fome e sede':P.food<20?'Com fome':'Com sede', r:'common', icon:P.food<20?'food':'drop'},'Coma ou beba algo pela Bolsa'); } }
  const w=weight(); setText('n-weight-t', `${Math.round(w)}/${S.carry}`); $('n-weight').classList.toggle('crit', w>S.carry);
  setText('region', G.region||'');
  // missão acompanhada
  const q=G.tracked?QUESTS[G.tracked]:null;
  if(q && q.state==='active'){ $('qtrack').hidden=false; setText('qt-title',q.title); const st=q.stages[q.stage]; setText('qt-obj', st.text + (st.type==='kill'||st.type==='items'||st.type==='have'? ` (${q.prog}/${st.n||(st.items&&st.items.length)})`:'')); } else $('qtrack').hidden=true;
  setText('compass-sub', q&&q.state==='active' ? '' : G.zone==='dungeon'?'Catacumbas':'');
  // ícones rápidos
  if(HUD.dirty){
    HUD.dirty=false;
    const ic=(id,inst,fallback)=>{ const el=$(id); if(!inst){ el.classList.add('empty'); el.style.removeProperty('--rc'); el.innerHTML=svg(fallback); return; } const d=D(inst); el.classList.remove('empty'); el.style.setProperty('--rc',RAR[d.r].css); el.innerHTML=svg(d.icon)+(inst.up?`<span class="cnt">+${inst.up}</span>`:''); el.title=d.name; };
    ic('q-weapon',P.equip.weapon,'hand'); ic('q-off',P.equip.offhand||P.equip.weapon2,'shield');
    const wc=weapon()&&WCLASS[D(weapon()).wc]; const ammo=wc&&wc.ranged&&wc.ranged!=='magic'?wc.ranged:null; $('q-ammo').hidden=!ammo; if(ammo) setText('q-ammo-c',countItem(ammo));
    const pots=['p_hp','p_hp2'].reduce((s,i)=>s+countItem(i),0); setText('q-potion-c',pots); setText('t-potion-c',pots);
    const ab=ABILITIES[P.abilities[P.abilityIdx]]; if(ab){ setIcon($('q-ability').querySelector('svg'),ab.icon); setIcon($('t-ability').querySelector('svg'),ab.icon); $('t-ability').querySelector('.lb').textContent=ab.name; $('q-ability').title=ab.name; }
    $('dot-inv').hidden=!HUD.bagNew; $('dot-jour').hidden=!HUD.jourNew; $('dot-pts').hidden=!(P.attrPts||P.skillPts);
  }
  const ab=P.abilities[P.abilityIdx]; const cd=(P.abilityCd[ab]||0)/(ABILITIES[ab]?ABILITIES[ab].cd:1);
  $('q-ability-cd').style.transform=`scaleY(${clamp(cd,0,1)})`; $('t-ability-cd').style.setProperty('--cd',(clamp(cd,0,1)*100)+'%');
  if(HUD.buffsDirty){ HUD.buffsDirty=false; $('buffs').innerHTML=P.buffs.map(b=>`<div class="buff" style="--bc:${b.color}" title="${b.name}">${svg(b.icon)}<span class="tm" data-k="${b.key}"></span></div>`).join(''); }
  $('buffs').querySelectorAll('.tm').forEach(el=>{ const b=P.buffs.find(x=>x.key===el.dataset.k); if(b) el.textContent=Math.ceil(b.t)+'s'; });
  // alvo de interação
  const t=G.target; const pr=SYS.promptFor(t);
  const avisoVelho = t && t.kind==='horse' && HORSE.mounted && performance.now()-(HORSE.avisoT||0)>2000;
  if(pr && avisoVelho){ $('prompt').hidden=true; $('t-interact').hidden=false; }
  else if(pr){ $('prompt').hidden=false; setText('prompt-title',pr.title); $('prompt-title').style.color=pr.color||''; $('prompt-cmp').innerHTML=pr.sub||''; $('prompt-sub').innerHTML=(G.touch?'Toque em ✋ para ':'<kbd>E</kbd> ')+pr.act.toLowerCase(); $('t-interact').hidden=false; }
  else { $('prompt').hidden=true; $('t-interact').hidden=true; }
  // chefe
  const boss=ENEMIES.find(e=>!e.dead && e.def.boss && e.aggro && e.zone===G.zone && e.pos.distanceTo(P.pos)<60);
  if(boss){ $('boss').hidden=false; setText('boss-name',boss.def.name); setText('boss-tag', boss.hp<boss.maxHp*.3?'Enfurecido':KIND_BOSS(boss)); setScale('boss-fill',boss.hp/boss.maxHp); boss.ghost=boss.ghost>boss.hp?Math.max(boss.hp,boss.ghost-boss.maxHp*.08):boss.hp; setScale('boss-ghost',boss.ghost/boss.maxHp); }
  else $('boss').hidden=true;
  const aim=$('crosshair'); let onFoe=false; const fwd=aimDir(); for(const e of ENEMIES){ if(e.dead||e.zone!==G.zone) continue; const v=e.pos.clone().setY(e.pos.y+e.h*.6).sub(camera.position); const d=v.length(); if(d<30 && v.normalize().dot(fwd)>.985){ onFoe=true; break; } }
  aim.classList.toggle('enemy',onFoe); aim.classList.toggle('aim',P.charge>=0);
}
const KIND_BOSS = b => ({dragon:'Dragão',malvorn:'Rei das Catacumbas',troll:'Guardião da Caverna',garrek:'Chefe Bandido',wolf_alpha:'Líder da Matilha',old_bear:'Fera Lendária'})[b.type]||'Chefe';
function updateWorldBars(){
  for(const e of ENEMIES){ if(!e.bar) continue; const show=!e.dead && e.aggro && !e.def.boss && e.zone===G.zone && e.pos.distanceTo(P.pos)<28; e.bar.g.visible=show;
    if(show){ e.bar.g.position.set(e.pos.x,e.pos.y+e.h+.35,e.pos.z); e.bar.g.quaternion.copy(camera.quaternion); e.bar.fill.scale.x=Math.max(.001,e.hp/e.maxHp); } }
}

/* ---------- UI geral ---------- */
const UI = {
  open:false, dialogOpen:false, tab:'inv', tradeMode:null, shopId:null, sel:null, filter:'all', tradeTab:0, tradeSel:null,
  isOpen(){ return this.open || this.dialogOpen || !$('trade').hidden; },
  openMenu(tab){ if(!G.playing||P.dead) return; this.open=true; G.paused=true; $('menu').hidden=false; this.setTab(tab||this.tab); if(document.pointerLockElement) document.exitPointerLock(); INPUT.keys={}; P.blocking=false; P.charge=-1; AUDIO.uiS(); },
  closeMenu(){ if(!this.open) return; this.open=false; $('menu').hidden=true; (P.bag||[]).forEach(b=>b.isNew=false); HUD.bagNew=false; this.sel=null; HUD.dirty=true; if(!this.isOpen()) { G.paused=false; this.relock(); } },
  setTab(t){ this.tab=t; document.querySelectorAll('#m-tabs .tab').forEach(b=>b.classList.toggle('on',b.dataset.tab===t)); for(const v of ['inv','char','skills','map','journal','settings']) $('v-'+v).hidden=v!==t; if(t==='journal') HUD.jourNew=false; this.render(); },
  render(){ if(!this.open) return; this.renderHead(); ({inv:renderInv,char:renderChar,skills:renderSkills,map:renderMap,journal:renderJournal,settings:renderSettings})[this.tab](); },
  renderHead(){ if(!P) return; if(!CLASSES[P.cls]) P.cls='warrior'; setText('m-name',P.name+' · '+CLASSES[P.cls].name); setText('m-sub',`Nível ${P.level} · ${P.xp} / ${xpNeed(P.level)} XP`); $('m-xp').style.transform=`scaleX(${P.xp/xpNeed(P.level)})`; setText('m-atk',weaponDmg()); setText('m-def',P.S.def); setText('m-gold',fmt(P.gold)); setIcon($('m-crest'),CLASSES[P.cls].icon);
    $('tdot-char').hidden=!P.attrPts; $('tdot-skills').hidden=!P.skillPts; },
  openTrade(mode, shopId){ if(!G.playing) return; this.tradeMode=mode; this.shopId=shopId; this.tradeTab=0; this.tradeSel=null; $('trade').hidden=false; G.paused=true; if(document.pointerLockElement) document.exitPointerLock(); INPUT.keys={}; renderTrade(); },
  closeTrade(){ $('trade').hidden=true; if(!this.isOpen()){ G.paused=false; this.relock(); } },
  relock(){ if(!G.touch && G.playing && !this.isOpen() && !P.dead) lockPointer(); },
  fade(fn){ const f=$('fx-flash'); HUD.fading=true; f.style.transition='opacity .25s'; f.style.background='#000'; f.style.opacity=1; G.flash=0; setTimeout(()=>{ fn(); setTimeout(()=>{ f.style.opacity=0; setTimeout(()=>{ f.style.background=''; f.style.transition=''; HUD.fading=false; },300); },120); },260); },
  showDeath(){
    if(document.pointerLockElement) document.exitPointerLock();
    const lost=Math.floor(P.gold*.1);
    setTimeout(()=>{ hideHudForEnd(); $('endscreen').hidden=false; $('end-eye').textContent='Fim da linha'; $('end-title').className='dead'; $('end-title').textContent='Você Caiu';
      $('end-desc').textContent='As sombras do vale levaram a melhor desta vez. Você pode despertar no último lugar onde descansou, perdendo parte das moedas, ou carregar o último jogo salvo.';
      $('end-extra').innerHTML=`<div class="end-stats"><div><b>${G.kills}</b><span>Abates</span></div><div><b>${P.level}</b><span>Nível</span></div><div><b>Dia ${G.day}</b><span>No vale</span></div></div>`;
      const btns=$('end-btns'); btns.innerHTML=''; const b1=document.createElement('button'); b1.className='btn'; b1.type='button'; b1.textContent=lost>0?`Despertar (−${lost} ${lost===1?'moeda':'moedas'})`:'Despertar'; b1.onclick=()=>{ respawn(lost); };
      const b2=document.createElement('button'); b2.className='btn ghost'; b2.type='button'; b2.textContent='Carregar último salvamento'; b2.onclick=()=>{ location.hash=''; store.set('cdf_autoload',1); location.reload(); }; b2.disabled=!saveInfo();
      btns.append(b1,b2); }, 1200);
  },
  showEnding(E){
    if(document.pointerLockElement) document.exitPointerLock(); G.paused=true; hideHudForEnd();
    $('endscreen').hidden=false; $('end-eye').textContent=E.eye; $('end-title').className='win'; $('end-title').textContent=E.title; $('end-desc').textContent=E.desc;
    const done=Object.values(QUESTS).filter(q=>q.state==='done').length;
    $('end-extra').innerHTML=`<div class="end-stats"><div><b>${P.level}</b><span>Nível</span></div><div><b>${G.kills}</b><span>Abates</span></div><div><b>${done}/${Object.keys(QUESTS).length}</b><span>Missões</span></div><div><b>${G.day}</b><span>Dias</span></div><div><b>${(G.rep>0?'+':'')+G.rep}</b><span>Reputação</span></div></div>`;
    const btns=$('end-btns'); btns.innerHTML=''; const b=document.createElement('button'); b.className='btn'; b.type='button'; b.textContent='Continuar explorando'; b.onclick=()=>{ $('endscreen').hidden=true; $('hud').hidden=false; G.paused=false; UI.relock(); }; btns.append(b);
  }
};
function hideHudForEnd(){ $('hud').hidden=true; $('discover-slot').innerHTML=''; $('subtitle').hidden=true; }
function respawn(lost){
  P.gold-=lost; P.dead=false; P.hp=P.S.maxHp*.6; P.st=P.S.maxSt; P.mp=P.S.maxMp; P.poison=0; P.burnT=0; P.food=Math.max(P.food,40); P.water=Math.max(P.water,40);
  const r=P.rest||{x:2,z:124,zone:'world'}; G.zone=r.zone; P.pos.set(r.x,groundAt(r.x,r.z,99),r.z); P.vel.set(0,0,0); camera.rotation.z=0;
  for(const e of ENEMIES) { e.aggro=false; e.state='return'; }
  advanceTime(6); $('endscreen').hidden=true; $('hud').hidden=false; G.paused=false; updateGrass(P.pos.x,P.pos.z,true); UI.relock(); journal('Acordei com o corpo doendo. Alguém me trouxe de volta.');
}

/* ---------- inventário ---------- */
function slotOf(d){ return d.type==='weapon'?'weapon':d.type; }
function matchFilter(d){ const f=UI.filter; if(f==='all') return true; if(f==='armor') return ['offhand','helm','armor','boots','ring','amulet'].includes(d.type); if(f==='weapon') return d.type==='weapon'||d.type==='ammo'; if(f==='misc') return ['misc','key','quest','tool'].includes(d.type); return d.type===f; }
function renderInv(){
  $('eq-list').innerHTML = EQUIP_SLOTS.map(s=>{ const it=P.equip[s]; const sel=UI.sel&&UI.sel.where==='equip'&&UI.sel.slot===s;
    if(!it) return `<button class="eq-row empty${sel?' sel':''}" data-eq="${s}" type="button"><div class="ib">${svg(s==='weapon'||s==='weapon2'?'sword':s==='offhand'?'shield':s)}</div><div><div class="nm">Sem ${SLOT_LABEL[s].toLowerCase()}</div><div class="rr">${SLOT_LABEL[s]}</div></div><div></div></button>`;
    const d=D(it); const main= d.type==='weapon'? [weaponDmg(it),'DANO'] : d.def? [Math.round(d.def*(1+it.up*.1)),'DEFESA'] : d.crit? [d.crit+'%','CRÍTICO'] : ['',''];
    return `<button class="eq-row${sel?' sel':''}" data-eq="${s}" type="button" style="--rc:${RAR[d.r].css}"><div class="ib">${svg(d.icon)}</div><div style="min-width:0"><div class="nm">${esc(d.name)}${it.up?' +'+it.up:''}</div><div class="rr">${RAR[d.r].label} · ${SLOT_LABEL[s]}</div></div><div class="pw">${main[0]}<small>${main[1]}</small></div></button>`; }).join('');
  const w=weight(), c=P.S.carry; $('weight').className='weight'+(w>c?' over':''); $('weight').innerHTML=`<div style="display:flex;justify-content:space-between"><span>Peso</span><b>${w} / ${c}</b></div><div class="wb"><i style="transform:scaleX(${Math.min(1,w/c)})"></i></div>${w>c?'<span>Sobrecarregado: você anda devagar e não corre.</span>':''}`;
  const order={weapon:0,offhand:1,helm:2,armor:3,boots:4,ring:5,amulet:6,ammo:7,consumable:8,material:9,tool:10,key:11,quest:12,misc:13};
  const items=P.bag.filter(i=>matchFilter(D(i))).sort((a,b)=>(order[D(a).type]-order[D(b).type])||(power(b)-power(a)));
  let html=items.map(it=>{ const d=D(it); const eqSlot=EQUIP_SLOTS.includes(slotOf(d))?slotOf(d):null; const better=eqSlot && power(it)>power(P.equip[eqSlot]);
    const sel=UI.sel&&UI.sel.where==='bag'&&UI.sel.uid===it.uid;
    return `<button class="cell r-${d.r}${sel?' sel':''}" data-uid="${it.uid}" type="button" style="--rc:${RAR[d.r].css}" title="${esc(d.name)}">${svg(d.icon)}${better?'<span class="up">▲</span>':''}${it.isNew&&!better?'<span class="new"></span>':''}<span class="pw">${d.stack?'×'+it.n:it.up?'+'+it.up:''}</span></button>`; }).join('');
  const pad=Math.max(0,25-items.length)+((5-(items.length%5))%5); for(let i=0;i<Math.min(pad,30);i++) html+='<div class="cell blank"></div>';
  $('grid').innerHTML=html;
  renderDetail();
}
function selInst(){ if(!UI.sel) return null; if(UI.sel.where==='equip') return P.equip[UI.sel.slot]||null; return P.bag.find(b=>b.uid===UI.sel.uid)||null; }
function renderDetail(){
  const box=$('detail'); const it=selInst(); box.classList.toggle('empty',!it); $('inv-grid').classList.toggle('has-sel',!!it);
  if(!it){ box.innerHTML='<h3>Detalhes</h3><div class="detail-empty">Toque em um item para ver atributos e comparar com o equipado. ▲ indica um item melhor que o atual.</div>'; return; }
  const d=D(it), rc=RAR[d.r]; const fromBag=UI.sel.where==='bag'; const eqSlot=slotOf(d); const cur=fromBag&&EQUIP_SLOTS.includes(eqSlot)?P.equip[eqSlot]:null; const cd=cur?D(cur):null;
  const row=(lbl,k,suf='',mul=1)=>{ const v=Math.round((d[k]||0)*mul); const c=cd?Math.round((cd[k]||0)*(k==='dmg'||k==='def'?1+cur.up*.1:1)):null; if(!v&&!c) return ''; const dd=c===null?0:v-c; return `<div class="r"><span>${lbl}</span><b>${v}${suf}${c!==null&&dd?`<span class="cmp ${dd>0?'up':'down'}">${dd>0?'+':'−'}${Math.abs(dd)}${suf}</span>`:''}</b></div>`; };
  const wcl=d.wc?WCLASS[d.wc]:null; const k=1+it.up*.1;
  const main = d.type==='weapon'? [weaponDmg(it),'Dano'] : d.def? [Math.round(d.def*k),'Defesa'] : d.heal? ['+'+d.heal,'Vida'] : d.food? ['+'+d.food,'Fome'] : d.water? ['+'+d.water,'Sede'] : d.mana? ['+'+d.mana,'Mana'] : [d.stack?'×'+it.n:'—', TYPE_LABEL[d.type]];
  let acts='';
  if(d.type==='consumable') acts+=`<button data-act="use" type="button">Usar</button>`;
  if(fromBag && d.type==='weapon') acts+=`<button data-act="equip" type="button">Equipar</button><button data-act="equip2" type="button" class="sec">Secundária</button>`;
  else if(fromBag && EQUIP_SLOTS.includes(eqSlot)) acts+=`<button data-act="equip" type="button">Equipar</button>`;
  if(!fromBag) acts+=`<button data-act="unequip" type="button" class="sec">Remover</button>`;
  if(it.id==='wood' && it.n>=3) acts+=`<button data-act="camp" type="button">Montar fogueira</button>`;
  if(fromBag && !['quest','key'].includes(d.type)) acts+=`<button data-act="drop" type="button" class="sec">Descartar</button>`;
  acts+=`<button data-act="close" type="button" class="sec mob-only">Fechar</button>`;
  box.innerHTML=`<h3>Detalhes</h3>
    <div class="dt-head" style="--rc:${rc.css}"><div class="dt-name">${esc(d.name)}${it.up?' +'+it.up:''}</div><div class="dt-type">${rc.label} · ${wcl?wcl.label:TYPE_LABEL[d.type]}${!fromBag?' · Equipado':''}${d.stack?' · ×'+it.n:''}</div></div>
    <div class="dt-hero" style="--rc:${rc.css}"><div class="big">${main[0]}<small>${main[1]}</small></div><div class="art">${svg(d.icon)}</div></div>
    <div class="dt-stats">${row('Dano base','dmg','',k)}${row('Defesa','def','',k)}${row('Crítico','crit','%')}${row('Vida','hp')}${row('Vigor','st')}${row('Mana','mana')}${d.spell?`<div class="r"><span>Poder mágico</span><b>+${Math.round(d.spell*100)}%</b></div>`:''}${d.block?`<div class="r"><span>Bloqueio</span><b>${Math.round(d.block*100)}%</b></div>`:''}${wcl&&!wcl.ranged?`<div class="r"><span>Alcance · velocidade</span><b>${wcl.reach}m · ${(1/wcl.cd).toFixed(1)}/s</b></div>`:''}${wcl&&wcl.ranged&&wcl.ranged!=='magic'?`<div class="r"><span>Munição</span><b>${ITEMS[wcl.ranged].name} (${countItem(wcl.ranged)})</b></div>`:''}<div class="r"><span>Peso · valor</span><b>${d.w} · ${d.v} moedas</b></div></div>
    ${cd?`<div class="dt-vs">Comparando com: <b style="color:${RAR[cd.r].css}">${esc(cd.name)}</b></div>`:''}
    ${d.perk?`<div class="dt-perk">${d.perk}</div>`:''}
    <div class="dt-lore">${d.lore||''}</div>
    <div class="dt-actions">${acts}</div>`;
}
function invClick(e){
  const eq=e.target.closest('[data-eq]'), cell=e.target.closest('[data-uid]'), act=e.target.closest('[data-act]');
  if(act){ const it=selInst(); const a=act.dataset.act; if(a==='close'){ UI.sel=null; renderInv(); return; } if(!it) return;
    if(a==='use'){ useInst(it); if(!P.bag.includes(it)) UI.sel=null; }
    else if(a==='equip'||a==='equip2'){ const slot=a==='equip2'?'weapon2':undefined; equipInst(it,slot); UI.sel={where:'equip',slot:slot||slotOf(D(it))}; }
    else if(a==='unequip'){ unequip(UI.sel.slot); UI.sel={where:'bag',uid:it.uid}; }
    else if(a==='drop'){ P.bag.splice(P.bag.indexOf(it),1); UI.sel=null; HUD.dirty=true; }
    else if(a==='camp'){ makeCampfire(); return; }
    UI.renderHead(); renderInv(); return; }
  if(eq){ const s=eq.dataset.eq; if(!P.equip[s]){ UI.sel=null; UI.filter = s==='weapon'||s==='weapon2'?'weapon':'armor'; document.querySelectorAll('#filters .flt').forEach(x=>x.classList.toggle('on',x.dataset.f===UI.filter)); renderInv(); return; } UI.sel={where:'equip',slot:s}; renderInv(); return; }
  if(cell){ UI.sel={where:'bag',uid:+cell.dataset.uid}; const it=selInst(); if(it) it.isNew=false; renderInv(); }
}

/* ---------- personagem ---------- */
function renderChar(){
  const S=P.S; const a=P.attr;
  const attrs=Object.entries(ATTR).map(([k,v])=>`<div class="attr"><div><div class="an">${v.name}</div><div class="ad">${v.desc}</div></div><div class="av">${a[k]}</div><button class="plus" data-attr="${k}" type="button" ${P.attrPts?'':'disabled'} aria-label="Aumentar ${v.name}">+</button></div>`).join('');
  const kv=(rows)=>`<div class="kv">${rows.map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;
  const prof=Object.entries(PROFS).map(([k,n])=>{ const p=P.prof[k]; const need=20+p.l*p.l*12; return `<div class="pr"><span>${n}</span><div class="pb"><i style="transform:scaleX(${p.l>=10?1:p.x/need})"></i></div><b>${p.l}</b></div>`; }).join('');
  const repTxt = G.rep>=50?'Herói do vale': G.rep>=20?'Respeitado': G.rep>-20?'Desconhecido': G.rep>-50?'Malvisto':'Temido';
  $('v-char').innerHTML=`<div class="char-wrap">
    <div style="display:grid;gap:8px;align-content:start"><h3>Atributos ${P.attrPts?`<span style="color:var(--legend)">· ${P.attrPts} pontos para distribuir</span>`:''}</h3>${attrs}
      <h3 style="margin-top:10px">Reputação</h3><div class="rep"><div style="display:flex;justify-content:space-between;font-size:13px"><span>${repTxt}</span><b>${G.rep>0?'+':''}${G.rep}</b></div><div class="rb"><span class="rm" style="left:${(G.rep+100)/2}%"></span></div><div style="font-size:11px;color:var(--muted)">Afeta preços e como as pessoas te tratam.</div></div></div>
    <div style="display:grid;gap:8px;align-content:start"><h3>Combate</h3>${kv([['Vida',`${Math.ceil(P.hp)} / ${S.maxHp}`],['Vigor',S.maxSt],['Mana',S.maxMp],['Dano da arma',weaponDmg()],['Defesa',S.def+` (−${Math.round(100-10000/(100+S.def*3))}% dano)`],['Crítico',S.crit.toFixed(1)+'%'],['Bloqueio',Math.round(blockFactor()*100)+'%'],['Poder mágico','×'+S.spell.toFixed(2)],['Velocidade','×'+S.speed.toFixed(2)],['Carga',`${weight()} / ${S.carry}`]])}</div>
    <div style="display:grid;gap:8px;align-content:start"><h3>Proficiências</h3><div class="prof">${prof}</div><div style="font-size:11px;color:var(--muted)">Melhoram com o uso: golpear, atirar, conjurar, preparar poções e forjar.</div>
      <h3 style="margin-top:10px">Sobrevivência</h3>${kv([['Fome',Math.round(P.food)+'%'],['Sede',Math.round(P.water)+'%'],['Abates',G.kills],['Baús abertos',G.stats.chests],['Peixes pescados',G.stats.fish],['Itens criados',G.stats.crafted]])}</div></div>`;
}
/* ---------- habilidades ---------- */
function renderSkills(){
  const can=n=>!P.skills.has(n.id) && P.skillPts>0 && P.level>=n.lvl && (!n.req||P.skills.has(n.req));
  $('v-skills').innerHTML=`<div class="skills">${SKILL_TREE.map(b=>`<div class="branch"><h4>${b.name}</h4><div class="bd">${b.desc}</div>${b.nodes.map(n=>{ const have=P.skills.has(n.id), c=can(n), lock=!have&&!c;
      return `<button class="skill${have?' have':''}${c?' can':''}${lock?' lock':''}" data-skill="${n.id}" type="button"><div class="si">${svg(n.icon)}</div><div><div class="sn">${n.name}</div><div class="sd">${n.desc}</div><div class="sc">${have?'Aprendida':c?'Toque para aprender (1 ponto)':`Nível ${n.lvl}${n.req?' · requer '+SKILL_BY_ID[n.req].name:''}`}</div></div></button>`; }).join('')}</div>`).join('')}
    <div class="branch"><h4>Habilidades ativas</h4><div class="bd">Escolha qual usar no botão de habilidade (<kbd>F</kbd>). <kbd>V</kbd> alterna.</div>${P.abilities.map((id,i)=>{ const A=ABILITIES[id]; return `<button class="skill${i===P.abilityIdx?' have':''}" data-abil="${i}" type="button"><div class="si">${svg(A.icon)}</div><div><div class="sn">${A.name}</div><div class="sd">${A.desc}</div><div class="sc">Recarga ${A.cd}s · ${A.cost.mp?A.cost.mp+' mana':A.cost.st+' vigor'}${i===P.abilityIdx?' · selecionada':''}</div></div></button>`; }).join('')}
      <div class="bd" style="margin-top:6px">${P.skillPts} ponto(s) de habilidade disponível(is).</div></div></div>`;
}
/* ---------- mapa ---------- */
const MAPV = {zoom:1, ox:0, oy:0, base:null, size:600};
function buildMapBase(){
  const N=300, c=document.createElement('canvas'); c.width=c.height=N; const g=c.getContext('2d'); const img=g.createImageData(N,N);
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const x=-300+i*2, z=-300+j*2; const h=terrainH(x,z); const k=(j*N+i)*4; let r,gg,b;
    if(h<WATER_Y-.1){ const d=clamp(-h/4,0,1); r=40-d*15; gg=78-d*20; b=96-d*10; }
    else { const s=slopeAt(x,z); const gr=grassAt(x,z); r=88+h*1.2; gg=104+h*.5; b=70+h*.6; if(gr<.45){ r=120+h; gg=110+h*.5; b=90; } if(s>.7||h>30){ r=g2(h,120); gg=g2(h,118); b=g2(h,112); }
      const shade=clamp(1-(terrainH(x+2,z+2)-h)*.25,.6,1.3); r*=shade; gg*=shade; b*=shade; }
    img.data[k]=r; img.data[k+1]=gg; img.data[k+2]=b; img.data[k+3]=255; }
  g.putImageData(img,0,0);
  g.strokeStyle='rgba(205,180,130,.8)'; g.lineWidth=1.6; for(const r of ROADS){ g.beginPath(); r.forEach(([x,z],i)=>{ const px=(x+300)/2, pz=(z+300)/2; i?g.lineTo(px,pz):g.moveTo(px,pz); }); g.stroke(); }
  MAPV.base=c;
}
const g2=(h,b)=>Math.min(230,b+h*1.2);
function renderMap(){
  if(!MAPV.base) buildMapBase();
  const stage=$('map-stage'), cv=$('map-canvas'); const W=stage.clientWidth||600, H=stage.clientHeight||400; const S=Math.min(W,H)*MAPV.zoom; const dpr=Math.min(2,devicePixelRatio||1);
  cv.width=Math.round(S*dpr); cv.height=Math.round(S*dpr); cv.style.width=S+'px'; cv.style.height=S+'px';
  if(MAPV.center){ MAPV.ox=W/2-((P.pos.x+300)/600)*S; MAPV.oy=H/2-((P.pos.z+300)/600)*S; MAPV.center=false; }
  MAPV.ox=clamp(MAPV.ox,Math.min(0,W-S),Math.max(0,W-S)); MAPV.oy=clamp(MAPV.oy,Math.min(0,H-S),Math.max(0,H-S));
  cv.style.transform=`translate(${MAPV.ox}px,${MAPV.oy}px)`;
  const g=cv.getContext('2d'); g.setTransform(dpr,0,0,dpr,0,0); g.imageSmoothingEnabled=true; g.drawImage(MAPV.base,0,0,S,S);
  const toPx=(x,z)=>[(x+300)/600*S,(z+300)/600*S];
  // névoa
  if(!MAPV.fogC){ MAPV.fogC=document.createElement('canvas'); MAPV.fogC.width=MAPV.fogC.height=FOG_N; }
  { const fc=MAPV.fogC.getContext('2d'); const im=fc.createImageData(FOG_N,FOG_N); for(let i=0;i<FOG_N*FOG_N;i++){ im.data[i*4]=8; im.data[i*4+1]=10; im.data[i*4+2]=9; im.data[i*4+3]=G.fog[i]?0:236; } fc.putImageData(im,0,0); g.drawImage(MAPV.fogC,0,0,S,S); }
  // locais
  g.font=`600 ${Math.max(10,11*MAPV.zoom*.8)}px Inter, sans-serif`; g.textAlign='center';
  for(const l of LOCS){ if(l.hidden||!G.discovered[l.id]) continue; const [x,y]=toPx(l.x,l.z); g.fillStyle=l.kind==='danger'?'#e0574d':l.safe?'#7fc77a':'#e8d3a0'; g.save(); g.translate(x,y); g.rotate(Math.PI/4); g.fillRect(-4,-4,8,8); g.restore(); g.fillStyle='#ebe5d6'; g.strokeStyle='rgba(0,0,0,.8)'; g.lineWidth=3; g.strokeText(l.name,x,y-9); g.fillText(l.name,x,y-9); }
  // missões
  for(const q of Object.values(QUESTS)){ const mk=SYS.marker(q); if(!mk||mk.zone!=='world') continue; const [x,y]=toPx(mk.x,mk.z); g.fillStyle=q.id===G.tracked?'#e9a23b':'rgba(233,162,59,.55)'; g.beginPath(); g.arc(x,y,q.id===G.tracked?7:5,0,TAU); g.fill(); g.fillStyle='#111'; g.font='bold 10px Inter, sans-serif'; g.fillText('!',x,y+3.5); }
  // jogador
  const pp = G.zone==='world'? toPx(P.pos.x,P.pos.z) : toPx(PTS.crypt.x,PTS.crypt.z); g.save(); g.translate(pp[0],pp[1]); g.rotate(-P.yaw+Math.PI); g.fillStyle='#fff'; g.strokeStyle='#000'; g.lineWidth=1.5; g.beginPath(); g.moveTo(0,-9); g.lineTo(6,7); g.lineTo(0,3); g.lineTo(-6,7); g.closePath(); g.fill(); g.stroke(); g.restore();
  // lista lateral
  $('map-side').innerHTML=`<h3>Locais</h3>`+LOCS.filter(l=>!l.hidden).map(l=>{ const k=G.discovered[l.id]; const isQ=Object.values(QUESTS).some(q=>{ const m=SYS.marker(q); return m&&Math.hypot(m.x-l.x,m.z-l.z)<l.r; }); return `<button class="loc${k?'':' unk'}${isQ?' q':''}" type="button" data-loc="${l.id}"><span class="lg"></span>${k?l.name:'Desconhecido'}${k?`<small>${Math.round(Math.hypot(l.x-P.pos.x,l.z-P.pos.z))} m</small>`:''}</button>`; }).join('')+`<div class="legend">Losango verde: lugar seguro. Vermelho: perigo. Círculo laranja: objetivo de missão. A névoa some conforme você explora.</div>`;
}
/* ---------- diário ---------- */
let jSel=null;
function renderJournal(){
  const qs=Object.values(QUESTS).filter(q=>q.state!=='inactive').sort((a,b)=>(a.state==='done')-(b.state==='done')||(a.kind==='main'?-1:1));
  if(!jSel || !QUESTS[jSel] || QUESTS[jSel].state==='inactive') jSel = qs[0]? qs[0].id : null;
  $('j-list').innerHTML = (qs.length? qs.map(q=>`<button class="j-item${q.kind==='main'?' main':''}${q.state==='done'?' done':''}${q.id===jSel?' sel':''}" data-q="${q.id}" type="button"><span class="jk">${KIND_LABEL[q.kind]}</span><span class="jt">${q.title}</span>${q.id===G.tracked?'<span class="trk">Acompanhando</span>':''}</button>`).join('') : '<div class="detail-empty">Nenhuma missão ainda. Converse com o Ancião Aldric na praça e leia o quadro de avisos.</div>');
  const q=jSel?QUESTS[jSel]:null;
  const entries=G.journal.slice(0,30).map(e=>`<div class="entry"><time>Dia ${e.day}, ${String(e.hour).padStart(2,'0')}h</time>${esc(e.text)}</div>`).join('');
  if(!q){ $('j-detail').innerHTML=`<h2>Diário</h2><div class="entries">${entries||'<div class="detail-empty">Suas anotações aparecem aqui.</div>'}</div>`; return; }
  const objs=q.stages.slice(0, q.state==='done'?q.stages.length:q.stage+1).map((s,i)=>{ const ok=q.state==='done'||i<q.stage; const prog= !ok&&(s.type==='kill'||s.type==='have')?`${q.prog}/${s.n}`: !ok&&s.type==='items'?`${q.prog}/${s.items.length}`:''; return `<div class="obj${ok?' ok':''}"><span class="ck"></span><span>${s.text}</span><span class="pg">${prog}</span></div>`; }).join('');
  const giver=q.giver?NPC_BY[q.giver]:null; const rw=q.reward;
  $('j-detail').innerHTML=`<div class="jg">${KIND_LABEL[q.kind]}${giver?' · '+giver.name:''}</div><h2>${q.title}</h2><p>${q.desc}</p>${objs}
    ${rw?`<p style="font-size:12px;color:var(--muted)">Recompensa: ${[rw.xp?rw.xp+' XP':'',rw.gold?rw.gold+' moedas':'',...(rw.items||[]).map(([i,n])=>ITEMS[i].name+(n>1?' ×'+n:''))].filter(Boolean).join(', ')}</p>`:''}
    ${q.state==='active'&&q.id!==G.tracked?`<button class="btn sm ghost" data-track="${q.id}" type="button">Acompanhar esta missão</button>`:''}
    <h3 style="margin-top:22px">Anotações</h3><div class="entries">${entries}</div>`;
}
/* ---------- ajustes ---------- */
function renderSettings(){
  const seg=(key,opts)=>`<div class="seg">${opts.map(([v,l])=>`<button type="button" data-set="${key}" data-val="${v}" class="${String(SET[key])===String(v)?'on':''}">${l}</button>`).join('')}</div>`;
  const rng2=(key,min,max,step,fmt2)=>`<input type="range" id="set-${key}" data-range="${key}" min="${min}" max="${max}" step="${step}" value="${SET[key]}"><div style="font-size:11px;color:var(--muted);text-align:right">${fmt2(SET[key])}</div>`;
  const inGame=G.playing;
  $('v-settings').innerHTML=`<div class="settings">
    ${inGame?`<div class="set-actions"><button class="btn sm" type="button" data-cmd="coop">Multijogador${NET.live()?' · sala '+NET.code:''}</button><button class="btn sm ghost" type="button" data-cmd="horse">Chamar cavalo</button><button class="btn sm ghost" type="button" data-cmd="journal">Diário</button><button class="btn sm ghost" type="button" data-cmd="map">Mapa</button></div>`:''}
    <h3>Gráficos</h3>
    <div class="set"><div><div class="sl">Qualidade</div><div class="sh">Ultra usa a resolução máxima da tela. Se o celular esquentar ou travar, use Alta ou Média.</div></div>${seg('quality',[['low','Baixa'],['medium','Média'],['high','Alta'],['ultra','Ultra']])}</div>
    <div class="set"><div><div class="sl">Neblina e desfoque ao longe</div><div class="sh">Perto nítido; longe suavemente desfocado e enevoado. Automático: liga em Média, Alta e Ultra.</div></div>${seg('dof',[['auto','Auto'],[true,'Ligado'],[false,'Desligado']])}</div>
    <div class="set"><div><div class="sl">Campo de visão</div></div><div>${rng2('fov',60,95,1,v=>v+'°')}</div></div>
    <div class="set"><div><div class="sl">Duração do dia</div><div class="sh">Tempo real de um dia completo no jogo.</div></div>${seg('dayLen',[[480,'8 min'],[720,'12 min'],[1200,'20 min']])}</div>
    <h3>Controles</h3>
    <div class="set"><div><div class="sl">Sensibilidade da câmera</div></div><div>${rng2('sens',.3,2.5,.05,v=>'×'+(+v).toFixed(2))}</div></div>
    <div class="set"><div><div class="sl">Inverter eixo vertical</div></div>${seg('invertY',[[false,'Não'],[true,'Sim']])}</div>
    <div class="set"><div><div class="sl">Joystick de câmera (celular)</div><div class="sh">Desligado, você gira a câmera arrastando o lado direito da tela.</div></div>${seg('lookStick',[[true,'Ligado'],[false,'Desligado']])}</div>
    <div class="set"><div><div class="sl">Tamanho dos botões</div></div><div>${rng2('touchScale',.75,1.35,.05,v=>Math.round(v*100)+'%')}</div></div>
    <div class="set"><div><div class="sl">Opacidade dos botões</div></div><div>${rng2('touchAlpha',.3,1,.05,v=>Math.round(v*100)+'%')}</div></div>
    ${typeof ATUALIZA!=='undefined' && ATUALIZA.pode()?`<h3>Atualização</h3>
    <div class="set"><div><div class="sl">Atualizar sozinho</div><div class="sh">Ao abrir o jogo, se houver versão nova, ela é baixada sozinha e o Android só pede para confirmar a instalação.</div></div><div class="seg">${[[true,'Ligado'],[false,'Desligado']].map(([v,l])=>`<button type="button" data-atu="auto" data-val="${v}" class="${ATUALIZA.auto()===v?'on':''}">${l}</button>`).join('')}</div></div>
    <div class="set"><div><div class="sl">Versão instalada: ${ATUALIZA.versao()}</div><div class="sh" id="atu-estado">${ATUALIZA.estadoTxt()}</div></div><button type="button" class="btn sm" data-atu="agora">Procurar atualização</button></div>`:''}
    <h3>Som</h3>
    <div class="set"><div><div class="sl">Volume geral</div></div><div>${rng2('vol',0,1,.05,v=>Math.round(v*100)+'%')}</div></div>
    <div class="set"><div><div class="sl">Música</div></div><div>${rng2('music',0,1,.05,v=>Math.round(v*100)+'%')}</div></div>
    ${inGame?`<h3>Jogo</h3><div class="set-actions"><button class="btn sm" type="button" data-cmd="save">Salvar agora</button><button class="btn sm ghost" type="button" data-cmd="load">Carregar salvamento</button><button class="btn sm ghost" type="button" data-cmd="title">Salvar e sair para o título</button></div>`:''}
    <div class="set-actions"><button class="btn sm danger" type="button" data-cmd="wipe">Apagar jogo salvo</button></div>
    ${ASSETS.settingsHTML()}
    <h3>Atalhos</h3><div id="set-controls">${controlsHTML()}</div></div>`;
}
function applySettings(){
  store.set(SETTINGS_KEY,SET);
  const nq=QUALITY[SET.quality]; if(nq!==Q){ Q=nq; renderer.setPixelRatio(Math.min(devicePixelRatio||1,Q.pr)); if(SKY.sun){ SKY.sun.shadow.mapSize.set(Q.shadow,Q.shadow); if(SKY.sun.shadow.map){ SKY.sun.shadow.map.dispose(); SKY.sun.shadow.map=null; } } SKY.sun.castShadow=Q.shadows; camera.far=Q.view*1.5; camera.updateProjectionMatrix(); applyVegQuality(); if(GRAMA.on) GRAMA.camadas(); LIGHT_POOL.forEach((l,i)=>l.visible=i<Q.lights); }
  document.documentElement.style.setProperty('--touch-scale',SET.touchScale); document.documentElement.style.setProperty('--touch-alpha',SET.touchAlpha);
  document.body.classList.toggle('nolook',!SET.lookStick); document.body.classList.toggle('lookon',!!SET.lookStick);
  AUDIO.setVolume(SET.vol); AUDIO.setMusic(SET.music);
}
function controlsHTML(){
  if(G.touch) return `<div class="controls-grid"><div><b>Mover</b><span>Joystick esquerdo</span></div><div><b>Câmera</b><span>Joystick direito ou arrastar</span></div><div><b>Atacar</b><span>Toque · segure = pesado</span></div><div><b>Defender</b><span>Segure · na hora certa apara</span></div><div><b>Esquivar · pular</b><span>Botões à direita</span></div><div><b>Correr · agachar</b><span>Botões à esquerda</span></div><div><b>Trocar arma</b><span>Toque no ícone da arma</span></div><div><b>Menus</b><span>Ícones no topo</span></div></div>`;
  return `<div class="controls-grid"><div><b>Mover</b><kbd>WASD</kbd></div><div><b>Correr</b><kbd>Shift</kbd></div><div><b>Pular</b><kbd>Espaço</kbd></div><div><b>Agachar</b><kbd>C</kbd></div><div><b>Atacar · pesado</b><kbd>Clique · segurar</kbd></div><div><b>Defender · aparar</b><kbd>Botão direito</kbd></div><div><b>Esquivar</b><kbd>Q</kbd></div><div><b>Interagir</b><kbd>E</kbd></div><div><b>Habilidade · trocar</b><kbd>F · V</kbd></div><div><b>Poção</b><kbd>R</kbd></div><div><b>Trocar arma</b><kbd>X</kbd></div><div><b>Inventário · mapa · diário</b><kbd>I · M · J</kbd></div><div><b>Personagem · habilidades</b><kbd>P · K</kbd></div><div><b>Menu</b><kbd>Esc</kbd></div></div>`;
}

/* ---------- loja / forja / alquimia / culinária ---------- */
function renderTrade(){
  const m=UI.tradeMode; setText('tr-gold',fmt(P.gold));
  const tabs = m==='shop'? ['Comprar','Vender'] : m==='forge'? ['Receitas','Aprimorar'] : m==='alchemy'? ['Receitas'] : ['Receitas'];
  const title = m==='shop'? SHOPS[UI.shopId].name : m==='forge'? 'Forja' : m==='alchemy'? 'Mesa de Alquimia' : 'Fogueira';
  setText('tr-name',title); setText('tr-sub', m==='shop'? `Preços melhores com reputação alta (${G.rep>0?'+':''}${G.rep})` : m==='forge'? `Ferraria nível ${P.prof.smithing.l}` : m==='alchemy'? `Alquimia nível ${P.prof.alchemy.l}` : 'Asse carne e peixe');
  setIcon($('tr-crest'), m==='shop'?'coin': m==='forge'?'anvil': m==='alchemy'?'cauldron':'camp');
  $('tr-tabs').innerHTML=tabs.map((t,i)=>`<button class="tab${i===UI.tradeTab?' on':''}" data-ttab="${i}" type="button">${t}</button>`).join('');
  const list=$('tr-list'); let rows=[];
  const row=(key,d,ds,pr,ok,extra='')=>`<button class="t-row${UI.tradeSel===key?' sel':''}${ok?'':' dis'}" data-key="${key}" type="button" style="--rc:${RAR[d.r].css}"><div class="ib">${svg(d.icon)}</div><div style="min-width:0"><div class="nm">${esc(d.name)}${extra}</div><div class="ds">${ds}</div></div><div class="pr${ok?'':' no'}">${pr}</div></button>`;
  if(m==='shop' && UI.tradeTab===0){ rows=SHOP_STOCK[UI.shopId].filter(s=>s.n>0).map((s,i)=>{ const d=ITEMS[s.id]; const p=priceBuy(s.id); return row('b'+i,d,`${TYPE_LABEL[d.type]}${d.dmg?' · dano '+d.dmg:d.def?' · defesa '+d.def:''} · estoque ${s.n}`, p+' moedas', P.gold>=p); }); }
  if(m==='shop' && UI.tradeTab===1){ const buys=SHOPS[UI.shopId].buys; rows=P.bag.filter(i=>buys.includes(D(i).type)).map(i=>{ const d=D(i); return row('s'+i.uid,d,`${TYPE_LABEL[d.type]}${d.stack?' · você tem '+i.n:''}`, priceSell(i)+' moedas', true, i.up?' +'+i.up:''); }); if(!rows.length) rows=['<div class="detail-empty">Este comerciante não compra nada do que você carrega.</div>']; }
  if((m==='forge'||m==='alchemy'||m==='cook') && UI.tradeTab===0){ const R2=RECIPES[m]; rows=R2.map((r,i)=>{ const d=ITEMS[r.out]; const locked=(r.flag&&!G.flags[r.flag])||(r.needSkill&&!P.skills.has(r.needSkill))||(r.lvl&&P.prof[r.skill].l<r.lvl); const ok=canCraft(r);
    return row('r'+i,d, locked? (r.flag?'Receita ainda não aprendida': r.needSkill?'Requer a habilidade '+SKILL_BY_ID[r.needSkill].name : 'Requer '+PROFS[r.skill]+' '+r.lvl) : r.req.map(([id,n])=>`${ITEMS[id].name} ${countItem(id)}/${n}`).join(' · '), ok?'Pronto':locked?'Bloqueada':'Faltam itens', ok, r.n>1?' ×'+r.n:''); }); }
  if(m==='forge' && UI.tradeTab===1){ const all=[...EQUIP_SLOTS.map(s=>P.equip[s]).filter(Boolean),...P.bag].filter(i=>['weapon','offhand','helm','armor','boots'].includes(D(i).type)); rows=all.map(i=>{ const d=D(i); const c=upgradeCost(i); const ok=i.up<5&&countItem('iron_ore')>=c.ore&&P.gold>=c.gold; return row('u'+i.uid,d, i.up>=5?'No máximo (+5)':`+${i.up} → +${i.up+1} · ${c.ore} ferro, ${c.gold} moedas`, i.up>=5?'Máximo':'+10%', ok, i.up?' +'+i.up:''); }); }
  list.innerHTML=rows.join('');
  renderTradeSide();
}
function tradeTarget(){
  const k=UI.tradeSel; if(!k) return null; const m=UI.tradeMode; const t=k[0], v=k.slice(1);
  if(t==='b'){ const s=SHOP_STOCK[UI.shopId].filter(s=>s.n>0)[+v]; return s?{t,s,d:ITEMS[s.id]}:null; }
  if(t==='s'){ const i=P.bag.find(b=>b.uid===+v); return i?{t,i,d:D(i)}:null; }
  if(t==='r'){ const r=RECIPES[m][+v]; return r?{t,r,d:ITEMS[r.out]}:null; }
  if(t==='u'){ const i=[...EQUIP_SLOTS.map(s=>P.equip[s]).filter(Boolean),...P.bag].find(b=>b.uid===+v); return i?{t,i,d:D(i)}:null; }
}
let tradeQty=1;
function renderTradeSide(){
  const side=$('tr-side'); const T=tradeTarget(); side.classList.toggle('empty',!T); $('trade-body').classList.toggle('has-sel',!!T);
  if(!T){ side.innerHTML='<h3>Detalhes</h3><div class="detail-empty">Escolha um item da lista.</div>'; return; }
  const d=T.d, rc=RAR[d.r];
  const stats=`${d.dmg?`<div class="r"><span>Dano</span><b>${d.dmg}</b></div>`:''}${d.def?`<div class="r"><span>Defesa</span><b>${d.def}</b></div>`:''}${d.heal?`<div class="r"><span>Cura</span><b>+${d.heal}</b></div>`:''}${d.food?`<div class="r"><span>Fome</span><b>+${d.food}</b></div>`:''}${d.water?`<div class="r"><span>Sede</span><b>+${d.water}</b></div>`:''}<div class="r"><span>Peso</span><b>${d.w}</b></div>`;
  let body='', btn='';
  if(T.t==='b'){ const p=priceBuy(T.s.id); const max=Math.max(1,Math.min(T.s.n, Math.floor(P.gold/p))); tradeQty=clamp(tradeQty,1,max); body=d.stack?`<div class="qty"><button type="button" data-q="-1">−</button><b>${tradeQty}</b><button type="button" data-q="1">+</button><span style="color:var(--muted);font-size:12px">Total ${p*tradeQty} moedas</span></div>`:''; btn=`<button data-tact="buy" type="button" ${P.gold>=p*tradeQty?'':'disabled'}>Comprar</button>`; }
  if(T.t==='s'){ const p=priceSell(T.i); tradeQty=clamp(tradeQty,1,T.i.n); body=d.stack?`<div class="qty"><button type="button" data-q="-1">−</button><b>${tradeQty}</b><button type="button" data-q="1">+</button><span style="color:var(--muted);font-size:12px">Total ${p*tradeQty} moedas</span></div>`:''; btn=`<button data-tact="sell" type="button">Vender</button>`; }
  if(T.t==='r'){ body=`<div class="req">${T.r.req.map(([id,n])=>`<div><span>${ITEMS[id].name}</span><b class="${countItem(id)>=n?'ok':'no'}">${countItem(id)} / ${n}</b></div>`).join('')}</div>`; btn=`<button data-tact="craft" type="button" ${canCraft(T.r)?'':'disabled'}>${UI.tradeMode==='cook'?'Cozinhar':UI.tradeMode==='alchemy'?'Preparar':'Forjar'}</button>`; }
  if(T.t==='u'){ const c=upgradeCost(T.i); body=`<div class="req"><div><span>Minério de Ferro</span><b class="${countItem('iron_ore')>=c.ore?'ok':'no'}">${countItem('iron_ore')} / ${c.ore}</b></div><div><span>Moedas</span><b class="${P.gold>=c.gold?'ok':'no'}">${P.gold} / ${c.gold}</b></div></div>`; btn=`<button data-tact="upgrade" type="button" ${T.i.up<5&&countItem('iron_ore')>=c.ore&&P.gold>=c.gold?'':'disabled'}>Aprimorar para +${T.i.up+1}</button>`; }
  side.innerHTML=`<h3>Detalhes</h3><div class="dt-head" style="--rc:${rc.css}"><div class="dt-name">${esc(d.name)}</div><div class="dt-type">${rc.label} · ${d.wc?WCLASS[d.wc].label:TYPE_LABEL[d.type]}</div></div><div class="dt-stats">${stats}</div>${d.perk?`<div class="dt-perk">${d.perk}</div>`:''}<div class="dt-lore">${d.lore||''}</div>${body}<div class="dt-actions">${btn}<button data-tact="close" type="button" class="sec mob-only">Fechar</button></div>`;
}
function tradeAction(a){
  const T=tradeTarget(); if(a==='close'){ UI.tradeSel=null; renderTrade(); return; } if(!T) return;
  if(a==='buy'){ const p=priceBuy(T.s.id)*tradeQty; if(P.gold<p) return; P.gold-=p; T.s.n-=tradeQty; giveItem(T.s.id,tradeQty,false); AUDIO.coinS(); toast(T.d,'Comprado'+(tradeQty>1?' ×'+tradeQty:'')); if(T.s.n<=0) UI.tradeSel=null; }
  if(a==='sell'){ const p=priceSell(T.i)*tradeQty; P.gold+=p; if(T.d.stack){ T.i.n-=tradeQty; if(T.i.n<=0){ P.bag.splice(P.bag.indexOf(T.i),1); UI.tradeSel=null; } } else { P.bag.splice(P.bag.indexOf(T.i),1); UI.tradeSel=null; }
    const st=SHOP_STOCK[UI.shopId]; const ex=st.find(s=>s.id===T.i.id); if(ex) ex.n+=tradeQty; else st.push({id:T.i.id,n:tradeQty}); AUDIO.coinS(); }
  if(a==='craft'){ if(craft(T.r)) toast(T.d,'Criado'); }
  if(a==='upgrade'){ if(upgrade(T.i)) toast(T.d,'Aprimorado para +'+T.i.up); }
  tradeQty=1; HUD.dirty=true; renderTrade();
}

/* ---------- entrada: teclado, mouse, toque ---------- */
G.touch=IS_TOUCH;
function lockPointer(){ if(G.touch||G.lockFailed) return; try{ const r=canvas.requestPointerLock(); if(r&&r.catch) r.catch(()=>{ if(!G.hadLock) G.lockFailed=true; }); }catch(e){ if(!G.hadLock) G.lockFailed=true; } }
function initInput(){
  addEventListener('keydown',e=>{
    if(e.target.tagName==='INPUT') return;
    const k=e.code; if(['Space','Tab','ArrowUp','ArrowDown'].includes(k)) e.preventDefault();
    if(!$('dialog').hidden){ const n=parseInt(e.key); if(n>=1&&n<=9){ const b=$('dlg-opts').children[n-1]; if(b) b.click(); } if(k==='Escape'){ DLG.close(); } return; }
    if(!$('coop').hidden){ if(k==='Escape'||k==='KeyK') NET.close(); return; }
    if(!$('trade').hidden){ if(k==='Escape'||k==='KeyE') UI.closeTrade(); return; }
    if(UI.open){ if(k==='Escape'||(k==='KeyI'&&UI.tab==='inv')||(k==='KeyM'&&UI.tab==='map')||(k==='KeyJ'&&UI.tab==='journal')||k==='Tab') UI.closeMenu(); else if(k==='KeyI') UI.setTab('inv'); else if(k==='KeyM') UI.setTab('map'); else if(k==='KeyJ') UI.setTab('journal'); return; }
    if(!G.playing||G.paused) return;
    if(e.repeat) return;
    INPUT.keys[k]=true;
    if(FISH.active && (k==='KeyE'||k==='Space')){ FISH.press(); return; }
    switch(k){
      case 'KeyE': SYS.interact(G.target); break;
      case 'Space': jump(); break;
      case 'KeyQ': dodge(); break;
      case 'KeyC': case 'ControlLeft': toggleCrouch(); break;
      case 'KeyF': useAbility(); break;
      case 'KeyV': cycleAbility(); break;
      case 'KeyR': quickPotion(); break;
      case 'KeyX': swapWeapons(); break;
      case 'KeyI': case 'Tab': UI.openMenu('inv'); break;
      case 'KeyM': UI.openMenu('map'); MAPV.center=true; break;
      case 'KeyK': NET.open(); break;
      case 'KeyH': { const ok=HORSE.call(); if(ok) toast({name:HORSE.name, r:'rare', icon:'run'},'Seu cavalo chegou'); } break;
      case 'KeyJ': UI.openMenu('journal'); break;
      case 'KeyP': UI.openMenu('char'); break;
      case 'KeyK': UI.openMenu('skills'); break;
      case 'Escape': UI.openMenu('settings'); break;
      case 'F5': e.preventDefault(); saveGame(); break;
    }
  });
  addEventListener('keyup',e=>{ INPUT.keys[e.code]=false; });
  addEventListener('blur',()=>{ INPUT.keys={}; if(P){ P.blocking=false; } });
  document.addEventListener('pointerlockchange',()=>{ G.locked=document.pointerLockElement===canvas; if(G.locked) G.hadLock=true; else if(G.playing && !UI.isOpen() && !P.dead && G.hadLock && !G.touch && $('endscreen').hidden) UI.openMenu('settings'); });
  document.addEventListener('pointerlockerror',()=>{ if(!G.hadLock) G.lockFailed=true; });
  let drag=null;
  canvas.addEventListener('mousedown',e=>{
    if(!G.playing||G.paused||G.touch) return; AUDIO.init();
    if(e.button===2){ blockDown(); return; } if(e.button!==0) return;
    if(FISH.active){ FISH.press(); return; }
    if(G.locked){ attackPress(); return; }
    if(!G.lockFailed){ lockPointer(); return; }
    drag={x:e.clientX,y:e.clientY,moved:false}; attackPress();
  });
  addEventListener('mouseup',e=>{ if(!P) return; if(e.button===2) blockUp(); if(e.button===0){ if(drag&&drag.moved){ P.charge=-1; } else attackRelease(); drag=null; } });
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('mousemove',e=>{ if(!G.playing||G.paused||G.touch||!P) return; if(G.locked||(drag&&(e.buttons&1))){ if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6) drag.moved=true; look(e.movementX,e.movementY,.0022); } });
  addEventListener('wheel',e=>{ if(G.playing&&!G.paused&&!UI.isOpen()) cycleAbility(); },{passive:true});
  // toque
  addEventListener('touchstart',()=>enableTouch(),{passive:true,once:true});
  const sticks=[{el:$('stick-move'),st:INPUT.joy},{el:$('stick-look'),st:INPUT.look}];
  const stickUpd=(S,t)=>{ const r=S.el.getBoundingClientRect(); const cx=r.left+r.width/2, cy=r.top+r.height/2, max=r.width/2-8; let dx=t.clientX-cx, dy=t.clientY-cy; const d=Math.hypot(dx,dy); if(d>max){ dx*=max/d; dy*=max/d; } S.el.querySelector('.knob').style.transform=`translate(${dx}px,${dy}px)`; S.st.x=dx/max; S.st.y=-dy/max; };
  for(const S of sticks) S.el.addEventListener('touchstart',e=>{ e.preventDefault(); e.stopPropagation(); AUDIO.init(); const t=e.changedTouches[0]; S.st.id=t.identifier; stickUpd(S,t); },{passive:false});
  let lookTouch=null;
  canvas.addEventListener('touchstart',e=>{ AUDIO.init(); if(lookTouch!==null) return; const t=e.changedTouches[0]; lookTouch={id:t.identifier,x:t.clientX,y:t.clientY}; },{passive:true});
  addEventListener('touchmove',e=>{ for(const t of e.changedTouches){ for(const S of sticks) if(t.identifier===S.st.id) stickUpd(S,t);
      if(lookTouch && t.identifier===lookTouch.id && G.playing && !G.paused){ look(t.clientX-lookTouch.x, t.clientY-lookTouch.y, .0048); lookTouch.x=t.clientX; lookTouch.y=t.clientY; } } },{passive:true});
  const tend=e=>{ for(const t of e.changedTouches){ for(const S of sticks) if(t.identifier===S.st.id){ S.st.id=null; S.st.x=S.st.y=0; S.el.querySelector('.knob').style.transform=''; } if(lookTouch&&t.identifier===lookTouch.id) lookTouch=null; } };
  addEventListener('touchend',tend); addEventListener('touchcancel',tend);
  const tb=(id,down,up)=>{ const b=$(id); b.addEventListener('touchstart',e=>{ e.preventDefault(); e.stopPropagation(); AUDIO.init(); b.classList.add('on'); down(); },{passive:false}); const u=e=>{ e.preventDefault(); b.classList.remove('on'); up&&up(); }; b.addEventListener('touchend',u,{passive:false}); b.addEventListener('touchcancel',u,{passive:false}); };
  tb('t-attack',()=>{ if(FISH.active){ FISH.press(); return; } attackPress(); },()=>attackRelease());
  tb('t-block',blockDown,blockUp); tb('t-dodge',dodge); tb('t-jump',jump); tb('t-potion',quickPotion);
  tb('t-ability',()=>{ HUD.abHold=setTimeout(()=>{ HUD.abHold=null; cycleAbility(); },450); },()=>{ if(HUD.abHold){ clearTimeout(HUD.abHold); HUD.abHold=null; useAbility(); } });
  tb('t-interact',()=>SYS.interact(G.target)); tb('t-crouch',()=>toggleCrouch());
  tb('t-run',()=>{ if(!P) return; P.run=!P.run; if(P.run) P.crouch=false; $('t-run').classList.toggle('on',P.run); },()=>{ $('t-run').classList.toggle('on',P&&P.run); });
  $('q-weapon').style.pointerEvents='auto'; $('q-weapon').addEventListener('click',()=>swapWeapons());
  $('q-ability').style.pointerEvents='auto'; $('q-ability').addEventListener('click',()=>cycleAbility());
  // menus
  $('b-inv').addEventListener('click',()=>UI.openMenu('inv')); $('b-map').addEventListener('click',()=>{ MAPV.center=true; UI.openMenu('map'); }); $('b-jour').addEventListener('click',()=>UI.openMenu('journal'));
  $('b-menu').addEventListener('click',()=>UI.openMenu(P&&(P.attrPts||P.skillPts)?(P.attrPts?'char':'skills'):'settings'));
  $('m-close').addEventListener('click',()=>UI.closeMenu());
  $('m-tabs').addEventListener('click',e=>{ const b=e.target.closest('.tab'); if(b){ AUDIO.uiS(); UI.setTab(b.dataset.tab); if(b.dataset.tab==='map') MAPV.center=true, renderMap(); } });
  $('filters').addEventListener('click',e=>{ const b=e.target.closest('.flt'); if(!b) return; UI.filter=b.dataset.f; document.querySelectorAll('#filters .flt').forEach(x=>x.classList.toggle('on',x===b)); renderInv(); });
  $('v-inv').addEventListener('click',invClick);
  $('v-char').addEventListener('click',e=>{ const b=e.target.closest('[data-attr]'); if(!b||!P.attrPts) return; P.attr[b.dataset.attr]++; P.attrPts--; calcStats(); AUDIO.uiS(); HUD.dirty=true; UI.render(); });
  $('v-skills').addEventListener('click',e=>{ const b=e.target.closest('[data-skill]'); const a=e.target.closest('[data-abil]');
    if(a){ P.abilityIdx=+a.dataset.abil; HUD.dirty=true; renderSkills(); return; }
    if(!b) return; const n=SKILL_BY_ID[b.dataset.skill]; if(P.skills.has(n.id)||!P.skillPts||P.level<n.lvl||(n.req&&!P.skills.has(n.req))) return;
    P.skills.add(n.id); P.skillPts--; if(n.ability && !P.abilities.includes(n.ability)) P.abilities.push(n.ability); calcStats(); AUDIO.levelS(); toast({name:n.name,r:'epic',icon:n.icon},'Habilidade aprendida'); HUD.dirty=true; UI.render(); });
  $('v-journal').addEventListener('click',e=>{ const q=e.target.closest('[data-q]'), t=e.target.closest('[data-track]'); if(q){ jSel=q.dataset.q; renderJournal(); } if(t){ G.tracked=t.dataset.track; renderJournal(); HUD.dirty=true; } });
  $('v-settings').addEventListener('click',e=>{ const b=e.target.closest('[data-set]'), c=e.target.closest('[data-cmd]');
    if(b){ let v=b.dataset.val; if(v==='true') v=true; else if(v==='false') v=false; else if(!isNaN(+v)) v=+v; SET[b.dataset.set]=v; applySettings(); renderSettings(); }
    if(c){ const k=c.dataset.cmd; if(k==='coop'){ UI.closeMenu(); NET.open(); return; } if(k==='journal'){ UI.setTab('journal'); return; } if(k==='horse'){ const ok=HORSE.call(); UI.closeMenu(); toast({name:HORSE.name, r:'rare', icon:'run'}, ok===false?'Ele não consegue chegar aqui':HORSE.mounted?'Você já está montado':'Seu cavalo chegou'); return; } if(k==='map'){ UI.setTab('map'); return; } if(k==='save') saveGame(); if(k==='load'){ store.set('cdf_autoload',1); location.reload(); } if(k==='title'){ saveGame(true); location.reload(); } if(k==='wipe'){ if(c.dataset.confirm){ store.del(SAVE_KEY); c.textContent='Jogo salvo apagado'; c.disabled=true; } else { c.dataset.confirm=1; c.textContent='Toque de novo para confirmar'; } } } });
  $('v-settings').addEventListener('input',e=>{ const r=e.target.closest('[data-range]'); if(!r) return; SET[r.dataset.range]=+r.value; if(r.dataset.range==='fov'){ camera.fov=SET.fov; camera.updateProjectionMatrix(); } applySettings(); r.nextElementSibling.textContent=({sens:v=>'×'+v.toFixed(2),fov:v=>v+'°',touchScale:v=>Math.round(v*100)+'%',touchAlpha:v=>Math.round(v*100)+'%',vol:v=>Math.round(v*100)+'%',music:v=>Math.round(v*100)+'%'})[r.dataset.range](+r.value); });
  // mapa: arrastar e zoom
  const stage=$('map-stage'); let md=null;
  stage.addEventListener('pointerdown',e=>{ md={x:e.clientX,y:e.clientY,ox:MAPV.ox,oy:MAPV.oy}; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove',e=>{ if(!md) return; MAPV.ox=md.ox+e.clientX-md.x; MAPV.oy=md.oy+e.clientY-md.y; $('map-canvas').style.transform=`translate(${MAPV.ox}px,${MAPV.oy}px)`; });
  stage.addEventListener('pointerup',()=>{ md=null; renderMap(); });
  const zoom=f=>{ const st=$('map-stage'); const W=st.clientWidth, H=st.clientHeight; const S0=Math.min(W,H)*MAPV.zoom; const cx=(W/2-MAPV.ox)/S0, cy=(H/2-MAPV.oy)/S0; MAPV.zoom=clamp(MAPV.zoom*f,1,5); const S1=Math.min(W,H)*MAPV.zoom; MAPV.ox=W/2-cx*S1; MAPV.oy=H/2-cy*S1; renderMap(); };
  $('map-in').addEventListener('click',()=>zoom(1.5)); $('map-out').addEventListener('click',()=>zoom(1/1.5)); $('map-me').addEventListener('click',()=>{ MAPV.center=true; renderMap(); });
  stage.addEventListener('wheel',e=>{ e.preventDefault(); zoom(e.deltaY<0?1.25:.8); },{passive:false});
  $('map-side').addEventListener('click',e=>{ const b=e.target.closest('[data-loc]'); if(!b||!G.discovered[b.dataset.loc]) return; const l=LOC[b.dataset.loc]; const st=$('map-stage'); const S=Math.min(st.clientWidth,st.clientHeight)*MAPV.zoom; MAPV.ox=st.clientWidth/2-((l.x+300)/600)*S; MAPV.oy=st.clientHeight/2-((l.z+300)/600)*S; renderMap(); });
  // loja
  $('tr-close').addEventListener('click',()=>UI.closeTrade());
  $('tr-tabs').addEventListener('click',e=>{ const b=e.target.closest('[data-ttab]'); if(!b) return; UI.tradeTab=+b.dataset.ttab; UI.tradeSel=null; renderTrade(); });
  $('tr-list').addEventListener('click',e=>{ const b=e.target.closest('[data-key]'); if(!b) return; UI.tradeSel=b.dataset.key; tradeQty=1; renderTrade(); });
  $('tr-side').addEventListener('click',e=>{ const q=e.target.closest('[data-q]'); if(q){ tradeQty+=+q.dataset.q; renderTradeSide(); return; } const a=e.target.closest('[data-tact]'); if(a&&!a.disabled) tradeAction(a.dataset.tact); });
  $('fish-btn').addEventListener('click',()=>FISH.press());
  $('fish-btn').addEventListener('touchstart',e=>{ e.preventDefault(); FISH.press(); },{passive:false});
  addEventListener('resize',()=>{ camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight); HUD.cw=0; if(UI.open&&UI.tab==='map') renderMap(); });
}
function look(dx,dy,k){ if(!P||P.dead) return; const s=k*SET.sens; P.yaw-=dx*s; P.pitch-=dy*s*(SET.invertY?-1:1); P.pitch=clamp(P.pitch,-1.4,1.4); }
function enableTouch(){ if(G.touch && document.body.classList.contains('touch')) return; G.touch=true; document.body.classList.add('touch'); if(G.playing) $('touch').hidden=false; if(document.pointerLockElement) document.exitPointerLock(); }
function updateLookStick(dt){ const L=INPUT.look; if(L.id===null) return; const f=v=>Math.sign(v)*Math.pow(Math.abs(v),1.6); P.yaw-=f(L.x)*2.9*SET.sens*dt; P.pitch+=f(L.y)*1.8*SET.sens*dt*(SET.invertY?-1:1); P.pitch=clamp(P.pitch,-1.4,1.4); }

/* ---------- título e escolha de classe ---------- */
let chosenClass='warrior';
let chosenModel=null;
/* ---------- prévia 3D da classe (renderizador próprio, só roda com a tela aberta) ---------- */
const PREVIEW={ r:null, scene:null, cam:null, rig:null, raf:0, rot:.5, drag:null, t:0,
  init(){ if(this.r) return true; const cv=$('cls-preview'); try{ this.r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true}); }catch(e){ return false; }
    this.r.setPixelRatio(Math.min(2,window.devicePixelRatio||1)); if(this.r.outputEncoding!==undefined) this.r.outputEncoding=THREE.sRGBEncoding;
    this.scene=new THREE.Scene(); this.cam=new THREE.PerspectiveCamera(32,1,.1,50); this.cam.position.set(0,1.75,5.6); this.cam.lookAt(0,1.2,0);
    this.scene.add(new THREE.HemisphereLight(0xd8e0ff,0x2a1e14,.75)); const k=new THREE.DirectionalLight(0xffe2b0,1.2); k.position.set(2.5,4,3); this.scene.add(k); const rim=new THREE.DirectionalLight(0x8fb0ff,.7); rim.position.set(-3,2.5,-3); this.scene.add(rim);
    const ped=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.18,.18,32),stdMat(0x2b2620,{roughness:.8})); ped.position.y=-.09; this.scene.add(ped);
    const ring=new THREE.Mesh(new THREE.RingGeometry(1.08,1.16,48),new THREE.MeshBasicMaterial({color:0xc6a45e,side:THREE.DoubleSide})); ring.rotation.x=-Math.PI/2; ring.position.y=.005; this.scene.add(ring);
    const v=cv.parentElement;
    v.addEventListener('pointerdown',e=>{ this.drag={x:e.clientX,r:this.rot}; try{ v.setPointerCapture(e.pointerId); }catch(_){} });
    v.addEventListener('pointermove',e=>{ if(this.drag) this.rot=this.drag.r+(e.clientX-this.drag.x)*.012; });
    const up=()=>{ this.drag=null; }; v.addEventListener('pointerup',up); v.addEventListener('pointercancel',up);
    return true; },
  show(){
    const C=CLASSES[chosenClass]; const list=CLASS_MODELS[chosenClass]; if(!list.find(m=>m.id===chosenModel)) chosenModel=list[0].id; const m=classLook(chosenClass,chosenModel);
    $('hs-cls').textContent=C.name; $('hs-name').textContent=m.name; $('hs-sub').textContent=m.sub; $('hs-pass').textContent=C.passive?'Passiva: '+C.passive:'';
    const hex=n=>'#'+n.toString(16).padStart(6,'0');
    $('hs-models').innerHTML=list.map(x=>`<button type="button" class="hs-model${x.id===chosenModel?' sel':''}" data-model="${x.id}"><span class="sw" style="background:linear-gradient(135deg,${hex(x.look.armor)} 50%,${hex(x.look.cape!=null?x.look.cape:x.look.body)} 50%)"></span>${x.name}</button>`).join('');
    if(!this.init()) return;
    if(this.rig){ this.scene.remove(this.rig.group); }
    this.rig=createHumanoid(m.look,1); this.scene.add(this.rig.group);
    if(!this.raf){ const loop=now=>{ if($('class-select').hidden){ this.raf=0; return; } this.raf=requestAnimationFrame(loop); this.frame(); }; this.raf=requestAnimationFrame(loop); }
  },
  frame(){ const cv=this.r.domElement, w=cv.clientWidth, h=cv.clientHeight; if(!w||!h) return;
    if(cv.width!==Math.round(w*this.r.getPixelRatio())||cv.height!==Math.round(h*this.r.getPixelRatio())){ this.r.setSize(w,h,false); this.cam.aspect=w/h; this.cam.updateProjectionMatrix(); }
    this.t+=1/60; if(!this.drag) this.rot+=.006; const R=this.rig; if(R){ R.group.rotation.y=this.rot; R.group.position.y=Math.sin(this.t*1.6)*.015; humanoidPose(R,{phase:0, amp:0, dt:1/60, t:this.t}); if(R.orb) R.orb.scale.setScalar(1+Math.sin(this.t*4)*.08); }
    this.r.render(this.scene,this.cam); },
  stop(){ if(this.raf){ cancelAnimationFrame(this.raf); this.raf=0; } },
  portrait(cls,model){ if(!this.init()) return null; const L=classLook(cls,model); const rig=createHumanoid(L.look,1);
    if(this.rig) this.rig.group.visible=false; this.scene.add(rig.group); rig.group.rotation.y=.38; rig.rArm.rotation.x=-.2;
    const cam=new THREE.PerspectiveCamera(30,1,.05,20); cam.position.set(.32,2.12,1.25); cam.lookAt(0,2.02,0);
    const bg=this.scene.background; this.scene.background=new THREE.Color(0x15110d);
    this.r.setSize(160,160,false); this.r.render(this.scene,cam); const url=this.r.domElement.toDataURL('image/png');
    this.scene.background=bg; this.scene.remove(rig.group); if(this.rig) this.rig.group.visible=true; return url; }
};
function initTitle(){
  TRACKS.title();
  $('title-controls').innerHTML=controlsHTML();
  const info=saveInfo(); $('btn-continue').hidden=!info; $('save-info').textContent=info?'Salvo: '+info:'';
  $('class-grid').innerHTML=Object.entries(CLASSES).map(([k,c])=>{ const A=ABILITIES[c.ability]; const gear=Object.values(c.gear).map(id=>ITEMS[id].name).join(', ');
    return `<button class="class-card${k===chosenClass?' sel':''}" data-cls="${k}" type="button"><div class="ci">${svg(c.icon)}</div><div class="cn">${c.name}</div><div class="cd">${c.desc}</div>
      <div class="cs"><div><b>${c.attr.str}</b>FOR</div><div><b>${c.attr.agi}</b>AGI</div><div><b>${c.attr.int}</b>INT</div><div><b>${c.attr.end}</b>RES</div></div>
      <div class="cg">${gear}</div><div class="ca">Habilidade: ${A.name}. ${A.desc}</div>${c.passive?`<div class="cp">Passiva: ${c.passive}</div>`:''}</button>`; }).join('');
  $('class-grid').addEventListener('click',e=>{ const b=e.target.closest('[data-cls]'); if(!b) return; chosenClass=b.dataset.cls; chosenModel=CLASS_MODELS[chosenClass][0].id; document.querySelectorAll('.class-card').forEach(x=>x.classList.toggle('sel',x===b)); AUDIO.uiS(); PREVIEW.show(); const hs=document.querySelector('.hero-stage'); const r=hs.getBoundingClientRect(); if(r.bottom<60||r.top>innerHeight-60) hs.scrollIntoView({behavior:'smooth',block:'start'}); });
  $('hs-models').addEventListener('click',e=>{ const b=e.target.closest('[data-model]'); if(!b) return; chosenModel=b.dataset.model; AUDIO.uiS(); PREVIEW.show(); });
  $('btn-new').addEventListener('click',()=>{ AUDIO.init(); $('title-main').hidden=true; $('class-select').hidden=false; PREVIEW.show(); });
  $('btn-back').addEventListener('click',()=>{ $('title-main').hidden=false; $('class-select').hidden=true; PREVIEW.stop(); });
  $('btn-start').addEventListener('click',()=>{ AUDIO.init(); PREVIEW.stop(); startNew(chosenClass, ($('hero-name').value||'Viajante').trim().slice(0,18), chosenModel); });
  $('btn-continue').addEventListener('click',()=>{ AUDIO.init(); startLoaded(); });
  $('btn-settings').addEventListener('click',()=>{ $('menu').hidden=false; $('menu').style.zIndex=45; UI.open=true; P=P||{S:{}}; document.querySelectorAll('#m-tabs .tab').forEach(b=>b.hidden=b.dataset.tab!=='settings'); $('m-name').textContent='Ajustes'; for(const v of ['inv','char','skills','map','journal','settings']) $('v-'+v).hidden=v!=='settings'; renderSettings();
    $('m-close').onclick=()=>{ $('menu').hidden=true; $('menu').style.zIndex=''; UI.open=false; document.querySelectorAll('#m-tabs .tab').forEach(b=>b.hidden=false); $('m-close').onclick=null; }; });
}

/* ---------- minimapa redondo (norte para cima) ---------- */
const MINI={ t:0, R:70,
  update(dt){ this.t-=dt; if(this.t>0) return; this.t=.15; const cv=$('mini'); if(!cv||!P) return;
    const css=cv.clientWidth||132; const dpr=Math.min(2,window.devicePixelRatio||1); const W=Math.round(css*dpr); if(cv.width!==W){ cv.width=cv.height=W; }
    const g=cv.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,W,W); g.save(); g.beginPath(); g.arc(W/2,W/2,W/2,0,TAU); g.clip();
    const k=W/(this.R*2); // px por metro
    if(G.zone==='world'){ if(!MAPV.base) buildMapBase(); const px=(P.pos.x+300)/2, pz=(P.pos.z+300)/2, r=this.R/2;
      g.filter='sepia(.55) brightness(.62) contrast(1.15)'; g.drawImage(MAPV.base,px-r,pz-r,r*2,r*2,0,0,W,W); g.filter='none';
      if(G.fog){ /* névoa: escurece o que não foi explorado */ }
      g.fillStyle='rgba(20,14,8,.18)'; g.fillRect(0,0,W,W);
      for(const l of LOCS){ if(l.hidden) continue; const dx=(l.x-P.pos.x)*k, dz=(l.z-P.pos.z)*k; if(Math.abs(dx)>W/2||Math.abs(dz)>W/2) continue;
        // lugares: losango vazado (o ponto vermelho cheio fica só para inimigo de verdade)
        const q=3*dpr, cx=W/2+dx, cz=W/2+dz; g.strokeStyle=l.kind==='danger'?'rgba(200,150,230,.8)':'rgba(230,200,140,.8)'; g.lineWidth=1.4*dpr;
        g.beginPath(); g.moveTo(cx,cz-q); g.lineTo(cx+q,cz); g.lineTo(cx,cz+q); g.lineTo(cx-q,cz); g.closePath(); g.stroke(); } }
    else { const gr=g.createRadialGradient(W/2,W/2,0,W/2,W/2,W/2); gr.addColorStop(0,'#2a2420'); gr.addColorStop(1,'#0d0b0a'); g.fillStyle=gr; g.fillRect(0,0,W,W); }
    const dot=(x,z,c,r)=>{ const dx=(x-P.pos.x)*k, dz=(z-P.pos.z)*k; if(dx*dx+dz*dz>(W/2-4)*(W/2-4)) return; g.fillStyle=c; g.beginPath(); g.arc(W/2+dx,W/2+dz,r*dpr,0,TAU); g.fill(); };
    for(const e of ENEMIES){ if(e.dead||e.zone!==G.zone||e.def.ai==='passive'||(e.group&&!e.group.visible)) continue; dot(e.pos.x,e.pos.z,e.def.boss?'#ff3b2f':'#e0483c',e.def.boss?3.6:2.4); }
    if(typeof NET!=='undefined') for(const p of NET.peers.values()) if(p.zone===G.zone && !p.menu) dot(p.pos.x,p.pos.z,'#7fe07a',3);
    const q=G.tracked&&QUESTS[G.tracked]; const m=q&&q.state==='active'&&SYS.marker(q);
    if(m && m.zone===G.zone){ let dx=(m.x-P.pos.x)*k, dz=(m.z-P.pos.z)*k; const d=Math.hypot(dx,dz), lim=W/2-7*dpr; if(d>lim){ dx*=lim/d; dz*=lim/d; }
      g.save(); g.translate(W/2+dx,W/2+dz); g.rotate(Math.PI/4); g.fillStyle='#e8c46a'; g.strokeStyle='#1a1208'; g.lineWidth=1.5*dpr; g.fillRect(-4*dpr,-4*dpr,8*dpr,8*dpr); g.strokeRect(-4*dpr,-4*dpr,8*dpr,8*dpr); g.restore(); }
    // jogador: seta
    g.save(); g.translate(W/2,W/2); g.rotate(-P.yaw); g.fillStyle='#f3ead6'; g.strokeStyle='#000'; g.lineWidth=1.2*dpr; g.beginPath(); g.moveTo(0,-8*dpr); g.lineTo(5.5*dpr,6*dpr); g.lineTo(0,3*dpr); g.lineTo(-5.5*dpr,6*dpr); g.closePath(); g.fill(); g.stroke(); g.restore();
    const vg=g.createRadialGradient(W/2,W/2,W*.3,W/2,W/2,W/2); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.65)'); g.fillStyle=vg; g.fillRect(0,0,W,W);
    g.restore(); }
};
/* retrato do herói (renderizado uma vez com a prévia 3D) */
function makePortrait(){
  const img=$('hc-img'), ico=$('hc-ico'); if(!P) return; setIcon(ico, CLASSES[P.cls].icon);
  try{ const url=PREVIEW.portrait(P.cls,P.model); if(url){ img.src=url; img.style.display='block'; ico.style.display='none'; return; } }catch(e){}
  img.style.display='none'; ico.style.display='block';
}

$('minimap').addEventListener('click',()=>{ if(G.playing && !UI.isOpen()){ UI.openMenu('map'); MAPV.center=true; } });

/* ---- 10_main.js ---- */
/* ============================================================
   LAÇO PRINCIPAL: carregamento, ciclo dia/noite, luzes, animações, áudio
   ============================================================ */
const LIGHT_POOL=[];
const NIGHT_HERBS=[];
const _c1=new THREE.Color(), _c2=new THREE.Color(), _c3=new THREE.Color(), _v1=new THREE.Vector3();
const COLS={ topDay:new THREE.Color(0x3d6fae), topSet:new THREE.Color(0x34466e), topNight:new THREE.Color(0x060a16), topStorm:new THREE.Color(0x3a4250),
  horDay:new THREE.Color(0xc4d6da), horSet:new THREE.Color(0xe4945a), horNight:new THREE.Color(0x111a2b), horStorm:new THREE.Color(0x6b7378),
  sunDay:new THREE.Color(0xfff2d8), sunSet:new THREE.Color(0xff9a4a), fogDungeon:new THREE.Color(0x07080b), hemiDay:new THREE.Color(0xbfd8ff) };

function initLights(){
  for(let i=0;i<8;i++){ const l=new THREE.PointLight(0xffa040,0,14,1.6); l.visible=i<Q.lights; scene.add(l); LIGHT_POOL.push({l,src:null}); }
  // flores noturnas sem malha própria (flor-de-sombra)
  for(const it of INTER){ if(it.kind!=='herb'||it.node||it.mesh) continue;
    const g=new THREE.Group(); const m=new THREE.MeshStandardMaterial({color:0xa855f7, emissive:0x9333ea, emissiveIntensity:1.2});
    for(let i=0;i<5;i++){ const st=new THREE.Mesh(new THREE.CylinderGeometry(.015,.02,.45,4), MAT.leaf); const x=(Math.random()-.5)*.6, z=(Math.random()-.5)*.6; st.position.set(x,.22,z); g.add(st);
      const f=new THREE.Mesh(new THREE.IcosahedronGeometry(.08,0),m); f.position.set(x,.46,z); g.add(f); }
    const gl=glowSprite(0xb06cff,1.4,.6); gl.position.y=.45; g.add(gl);
    g.position.set(it.x,it.y,it.z); scene.add(g); it.mesh=g; NIGHT_HERBS.push(it); }
}
let lightT=0;
function updateLights(dt, night){
  lightT-=dt;
  if(lightT<=0){ lightT=.3;
    const cands=[]; for(const s of LIGHTS){ const z=s.zone||'world'; if(z!==G.zone) continue; if(s.night && night<.35) continue; if(s.flick && !s.flick.on) continue;
      const d=s.pos.distanceToSquared(camera.position); if(d>2200) continue; cands.push([d,s]); }
    cands.sort((a,b)=>a[0]-b[0]);
    LIGHT_POOL.forEach((p,i)=>{ const c=i<Q.lights?cands[i]:null; p.src=c?c[1]:null; p.l.visible=i<Q.lights; if(p.src){ p.l.position.copy(p.src.pos); p.l.color.setHex(p.src.color); p.l.distance=p.src.range; } else p.l.intensity=0; });
  }
  const t=G.t;
  for(const p of LIGHT_POOL){ if(!p.src) continue; const s=p.src; let k=1; if(s.flick) k=.82+Math.sin(t*13+s.flick.phase)*.08+Math.sin(t*7.3+s.flick.phase*2)*.1;
    const nightBoost = G.zone==='dungeon'?1.2 : .45+night*.75; p.l.intensity=s.base*k*nightBoost*.85; }
}
function updateFires(dt){
  const t=G.t;
  for(const f of FIRES){ f.g.visible=f.on; if(!f.on) continue; const d=Math.abs(f.pos.x-camera.position.x)+Math.abs(f.pos.z-camera.position.z); if(d>160) continue;
    const s=1+Math.sin(t*14+f.phase)*.12+Math.sin(t*23+f.phase)*.06; f.f1.scale.set(1,s,1); f.f2.scale.set(1,1.1+(s-1)*1.4,1); f.f1.rotation.y+=dt*2; f.gl.material.opacity=.7+Math.sin(t*11+f.phase)*.12;
    if(f.smoke && d<90){ f.sm=(f.sm||0)-dt; if(f.sm<=0){ f.sm=.35+Math.random()*.3; emitSmoke(_v1.copy(f.pos).setY(f.pos.y+.9*f.size),.8*f.size); } }
    if(d<40 && Math.random()<dt*2.5) sparks(_v1.copy(f.pos).setY(f.pos.y+.6),0xffa040,1,1.5,-2); }
}
function updateAnim(dt){
  for(let i=ANIM.length-1;i>=0;i--){ const a=ANIM[i];
    if(a.type==='spin'){ a.obj.rotation[a.axis]+=a.speed*dt*(1+SHARED_U.uWind.value*4); }
    else if(a.type==='smoke'){ if(G.zone!=='world') continue; if(Math.abs(a.pos.x-P.pos.x)+Math.abs(a.pos.z-P.pos.z)>130) continue; a.acc=(a.acc||0)+dt*a.rate; if(a.acc>=1){ a.acc=0; emitSmoke(a.pos,1.4); } }
    else if(a.type==='heart'){ if(!a.obj.visible) continue; const s=1+Math.sin(G.t*4)*.08+Math.max(0,Math.sin(G.t*8))*.06; a.obj.scale.setScalar(s); a.obj.rotation.y+=dt*.6; if(a.glow) a.glow.material.opacity=.5+Math.sin(G.t*4)*.25; }
    else if(a.type==='fade'){ if(a.t0===undefined) a.t0=a.t; a.t-=dt; const o=Math.max(0,a.t/a.t0); if(a.obj.material) a.obj.material.opacity=o; if(a.t<=0){ scene.remove(a.obj); if(a.obj.geometry) a.obj.geometry.dispose(); ANIM.splice(i,1); } }
    else if(a.type==='lift'){ const y=a.obj.position.y, dy=a.to-y; const st=Math.sign(dy)*Math.min(Math.abs(dy),a.speed*dt); a.obj.position.y+=st; if(Math.abs(dy)<.01){ a.obj.position.y=a.to; ANIM.splice(i,1); } }
  }
}
function updateDoors(dt){
  for(const d of DOORS){ const dist=Math.abs(d.pos.x-P.pos.x)+Math.abs(d.pos.z-P.pos.z); if(dist>40) continue;
    let near = Math.hypot(d.pos.x-P.pos.x,d.pos.z-P.pos.z)<2.6;
    if(!near) for(const n of NPCS){ if(!n.hidden && Math.hypot(d.pos.x-n.pos.x,d.pos.z-n.pos.z)<2) { near=true; break; } }
    const tgt=near?1:0; if(Math.abs(d.open-tgt)>.001){ const was=d.open; d.open+=Math.sign(tgt-d.open)*Math.min(Math.abs(tgt-d.open),dt*3); d.obj.rotation.y=d.base+d.open*1.45; if(was===0&&tgt===1) AUDIO.uiS(); } }
}
function updateCooldowns(dt, night){
  for(const n of NODES){ if(n.cool>0) n.cool-=dt; if(n.mesh) n.mesh.visible=n.cool<=0; }
  for(const t of TREES) if(t.cool>0) t.cool-=dt;
  for(const it of INTER) if(it.cool>0) it.cool-=dt;
  for(const it of NIGHT_HERBS) it.mesh.visible = (!it.night || night>.5) && !(it.cool>0) && G.zone==='world';
}

/* ---------- céu ---------- */
let reflT=0;
function updateSky(dt){
  const h=G.hour; const ang=(h-6)/12*Math.PI; // 6h nasce, 18h se põe
  const sunDir=_v1.set(Math.cos(ang)*.75, Math.sin(ang), .42).normalize();
  const day=smooth(-.08,.22,sunDir.y), set=Math.max(0,1-Math.abs(sunDir.y)/.28)*(sunDir.y>-.15?1:0), night=1-day;
  const storm=WEATHER.state==='storm'?1:WEATHER.cloud>.8?.6:WEATHER.cloud*.4;
  const dungeon=G.zone==='dungeon';
  const U=SKY.mesh.material.uniforms;
  _c1.copy(COLS.topNight).lerp(COLS.topDay,day).lerp(COLS.topSet,set*.5).lerp(COLS.topStorm,storm*.7*day);
  _c2.copy(COLS.horNight).lerp(COLS.horDay,day).lerp(COLS.horSet,set*.7).lerp(COLS.horStorm,storm*.75*day);
  U.top.value.copy(_c1); U.hor.value.copy(_c2); U.sunDir.value.copy(sunDir); U.night.value=night; U.storm.value=storm;
  U.sunCol.value.copy(COLS.sunDay).lerp(COLS.sunSet,set);
  const moonDir=U.moonDir.value.set(-sunDir.x,-sunDir.y*.9+.15,-sunDir.z).normalize();
  SKY.mesh.position.copy(camera.position); SKY.mesh.visible=!dungeon;
  SKY.moon.position.copy(camera.position).addScaledVector(moonDir,330); SKY.moon.visible=!dungeon && moonDir.y>-.05; SKY.moon.material.color.setScalar(.6+night*.4); if(SKY.moonHalo) SKY.moonHalo.material.opacity=.12+night*.5*(WEATHER.state==='clear'?1:.35);
  // luz do sol / lua
  const sun=SKY.sun; const lightDir = sunDir.y>-.05 ? sunDir : moonDir;
  sun.position.set(P.pos.x+lightDir.x*120, P.pos.y+Math.max(.15,lightDir.y)*120, P.pos.z+lightDir.z*120); sun.target.position.set(P.pos.x,P.pos.y,P.pos.z); sun.target.updateMatrixWorld();
  const cloudDim=1-WEATHER.cloud*.45;
  if(dungeon){ sun.intensity=0; SKY.hemi.intensity=.22; SKY.hemi.color.setHex(0x8a7cb8); SKY.hemi.groundColor.setHex(0x1a1410); SKY.amb.intensity=.32; SKY.amb.color.setHex(0x3a3550);
    scene.fog.color.copy(COLS.fogDungeon); scene.fog.density=.045; renderer.toneMappingExposure=1.25; }
  else {
    sun.intensity = sunDir.y>-.05 ? 1.9*day*cloudDim : .6*smooth(-.05,.3,moonDir.y);
    sun.color.copy(sunDir.y>-.05 ? U.sunCol.value : _c3.setHex(0x9fb4e0));
    SKY.hemi.intensity=.42+day*.26*cloudDim; SKY.hemi.color.copy(_c3.setHex(0x4a5c84).lerp(COLS.hemiDay,day)); SKY.hemi.groundColor.setHex(0x3a3020);
    SKY.amb.intensity=.14+night*.3; SKY.amb.color.setHex(night>.5?0x46557a:0x404858);
    scene.fog.color.copy(_c2).multiplyScalar(.92); scene.fog.density = (.0045 + WEATHER.fog*.014 + night*.002)*(210/Q.view);
    renderer.toneMappingExposure = 1.05 + night*.45;
  }
  scene.background.copy(dungeon?COLS.fogDungeon:_c2);
  MAT.window.emissiveIntensity = dungeon?0: night*1.6;
  // nuvens
  for(let i=0;i<SKY.clouds.length;i++){ const s=SKY.clouds[i]; const u=s.userData; s.visible=!dungeon && i<Math.min(SKY.clouds.length, Q.clouds*2+14+Math.round(WEATHER.cloud*12));
    if(!s.visible) continue; u.ox+=dt*(1.5+SHARED_U.uWind.value*20); let x=((u.ox-P.pos.x+300)%600+600)%600-300, z=((u.oz-P.pos.z+300)%600+600)%600-300;
    s.position.set(P.pos.x+x,u.y,P.pos.z+z); s.material.opacity=.72+WEATHER.cloud*.25; s.material.color.setScalar(clamp(.25+day*.75-storm*.45,.15,1)); }
  // chuva
  const raining=!dungeon && WEATHER.rain>.05; SKY.rain.visible=raining;
  if(raining){ const n=Math.floor(Q.rain*WEATHER.rain); const arr=SKY.rain.geometry.attributes.position.array; const D2=SKY.rainData; const wx=SHARED_U.uWind.value*6;
    for(let i=0;i<Q.rain;i++){ const o=i*6; if(i>=n){ arr[o]=arr[o+3]=0; arr[o+1]=arr[o+4]=-999; arr[o+2]=arr[o+5]=0; continue; }
      D2[i*4+1]-=dt*24*D2[i*4+3]; if(D2[i*4+1]<-2){ D2[i*4+1]=28; D2[i*4]=(Math.random()-.5)*60; D2[i*4+2]=(Math.random()-.5)*60; }
      const x=camera.position.x+D2[i*4], y=camera.position.y+D2[i*4+1]-8, z=camera.position.z+D2[i*4+2];
      arr[o]=x; arr[o+1]=y; arr[o+2]=z; arr[o+3]=x+wx*.08; arr[o+4]=y-.7; arr[o+5]=z; }
    SKY.rain.geometry.attributes.position.needsUpdate=true; SKY.rain.material.opacity=.25+WEATHER.rain*.3; }
  // partículas: poeira de dia, vaga-lumes à noite
  const mp=SKY.motes.geometry.attributes.position.array; SKY.motes.visible=!raining;
  SKY.motes.material.color.setHex(dungeon?0x9d8cff: night>.5?0xc8ff7a:0xe8e0b0); SKY.motes.material.size=night>.5||dungeon?.14:.07; SKY.motes.material.opacity=night>.5?.9:.45;
  SKY.moteData.forEach((m,i)=>{ m.p+=dt*m.s; let x=((m.x-P.pos.x*.0+P.pos.x)), z=m.z;
    const rx=((m.x+Math.sin(m.p)*2 - P.pos.x+25)%50+50)%50-25, rz=((m.z+Math.cos(m.p*.8)*2 - P.pos.z+25)%50+50)%50-25; x=P.pos.x+rx; z=P.pos.z+rz;
    const gy = dungeon? 0 : groundAt(x,z,P.pos.y+3); mp[i*3]=x; mp[i*3+1]=gy+.5+m.y*.6+Math.sin(m.p*1.3)*.3; mp[i*3+2]=z; });
  SKY.motes.geometry.attributes.position.needsUpdate=true;
  // água
  if(WATER){ WATER.visible=!dungeon; TEX.waterN.offset.x+=dt*.012; TEX.waterN.offset.y+=dt*.006; WATER.material.color.setHex(night>.5?0x0c1e26:0x1d4a55);
    if(cubeCam && !dungeon){ reflT-=dt; if(reflT<=0){ reflT=2.5; WATER.visible=false; VM.root.visible=false; cubeCam.position.set(P.pos.x,WATER_Y+1.5,P.pos.z); cubeCam.update(renderer,scene); WATER.visible=true; VM.root.visible=true; } } }
  SHARED_U.uWind.value = .05 + WEATHER.cloud*.04 + (WEATHER.state==='storm'?.12:0) + Math.sin(G.t*.13)*.015;
  return {day,night,storm};
}

/* ---------- áudio por estado ---------- */
let audioT=0;
function updateAudio(dt, night){
  audioT-=dt; if(audioT>0||!AUDIO.ok) return; audioT=.5;
  const dungeon=G.zone==='dungeon';
  const boss=ENEMIES.some(e=>!e.dead&&e.def.boss&&e.aggro&&e.zone===G.zone&&e.pos.distanceTo(P.pos)<60);
  const fight=ENEMIES.some(e=>!e.dead&&e.aggro&&e.zone===G.zone&&e.def.ai!=='passive'&&e.pos.distanceTo(P.pos)<32);
  let lugar=null; if(!dungeon) for(const l of LOCS){ if(l.hidden) continue; const d=Math.hypot(P.pos.x-l.x,P.pos.z-l.z); if(d<l.r*1.1){ lugar=l; break; } }
  AUDIO.music(P.dead?'night': boss?'boss': fight?'combat': dungeon?'dungeon': lugar&&lugar.safe?'vila': lugar&&lugar.kind==='danger'?'perigo': night>.5?'night':'peace');
  let fire=0; for(const f of FIRES){ if(!f.on) continue; const d=Math.hypot(f.pos.x-P.pos.x,f.pos.z-P.pos.z); if(d<14) fire=Math.max(fire,(1-d/14)*.35); }
  let water=0; if(!dungeon){ for(const [dx,dz] of [[0,0],[8,0],[-8,0],[0,8],[0,-8]]) if(inWater(P.pos.x+dx,P.pos.z+dz)) water+=.06; }
  const alt=clamp((P.pos.y-10)/40,0,1);
  AUDIO.ambient({ wind: dungeon?.04: .05+alt*.12+WEATHER.cloud*.05+(WEATHER.state==='storm'?.1:0), rain: dungeon?0:WEATHER.rain*.22, fire, water: Math.min(.22,water) });
  if(!dungeon && !fight){ const r=Math.random(); if(night<.4){ if(r<.12) AUDIO.birdS(); } else { if(r<.18) AUDIO.cricketS(); else if(r<.2) AUDIO.howlS(); } }
}

/* ---------- início de jogo ---------- */
function startNew(cls,name,model){
  store.del(SAVE_KEY);
  newPlayer(cls,name); P.model=model||CLASS_MODELS[cls][0].id;
  G.hour=8; G.day=1; G.zone='world'; G.kills=0; G.flags={}; G.rep=0; G.discovered={}; G.journal=[]; G.tracked=null; G.fog=new Uint8Array(FOG_N*FOG_N);
  P.pos.y=groundAt(P.pos.x,P.pos.z,99);
  setWeather('clear'); refreshViewmodel();
  journal('Cheguei à Vila de Ponte Velha. O Ancião Aldric mandou chamar alguém capaz de lidar com a escuridão que vem da velha fortaleza.');
  beginGame();
  setTimeout(()=>say('Ancião Aldric','Você chegou! Venha até a praça, perto do poço. Precisamos conversar.'),1400);
  setTimeout(()=>showDiscover(classLook(cls,P.model).name+' · '+P.name,'Caminho da Fortaleza'),300);
  setTimeout(()=>{ if(!G.tracked) floatText(null, G.touch?'Toque em ✋ perto das pessoas para conversar':'Aperte E perto das pessoas para conversar','info'); },4200);
}
function startLoaded(){ if(!loadGame()){ $('btn-continue').hidden=true; return; } if(!G.fog) G.fog=new Uint8Array(FOG_N*FOG_N); beginGame(); toast({name:'Jogo carregado',r:'rare',icon:'save'}, `Dia ${G.day}, ${clockStr()}`); }
function beginGame(){
  TRACKS.gameStarted();
  $('title').hidden=true; $('hud').hidden=false; G.playing=true; G.paused=false; HUD.dirty=true; HUD.buffsDirty=true;
  if(G.touch){ document.body.classList.add('touch'); $('touch').hidden=false; }
  if(G.zone==='world') P.pos.y=Math.max(P.pos.y,groundAt(P.pos.x,P.pos.z,P.pos.y+2)); else P.pos.y=Math.max(P.pos.y,.05);
  P.pitch=0; camera.rotation.set(0,P.yaw,0); camera.fov=SET.fov; camera.updateProjectionMatrix();
  try{ makePortrait(); }catch(e){}
  updateGrass(P.pos.x,P.pos.z,true); checkDiscover(); revealFog(); G.target=null; lockPointer(); AUDIO.init();
}

/* ---------- laço ---------- */
let last=performance.now(), saveT=90, slowT=0, fogT=0, tgtT=0, titleA=0;
/* ---------- DESFOQUE À DISTÂNCIA (profundidade de campo) ----------
   Perto fica nítido; ao longe vai desfocando suavemente, como numa câmera de cinema.
   Desenha a cena numa imagem, faz uma cópia borrada em meia resolução e mistura as duas
   pela distância de cada ponto. Automático: liga em Alta e Ultra. */
const DOF = {
  ok:null, w:0, h:0,
  ligado(){ const v=SET.dof; return v===true || (v==='auto' && SET.quality!=='low'); },
  init(){
    try{
      const gl=renderer.getContext(); if(!renderer.capabilities.isWebGL2 && !renderer.extensions.get('WEBGL_depth_texture')) return this.ok=false;
      const tipo = renderer.capabilities.isWebGL2 || renderer.extensions.get('OES_texture_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
      this.rt=new THREE.WebGLRenderTarget(1,1,{type:tipo, minFilter:THREE.LinearFilter, magFilter:THREE.LinearFilter, depthBuffer:true});
      this.rt.depthTexture=new THREE.DepthTexture(1,1); this.rt.depthTexture.type=THREE.UnsignedIntType;
      this.a=new THREE.WebGLRenderTarget(1,1,{type:tipo, minFilter:THREE.LinearFilter, magFilter:THREE.LinearFilter, depthBuffer:false});
      this.b=this.a.clone();
      const vs='varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }';
      // borrão separável (9 amostras)
      const blur=new THREE.ShaderMaterial({ uniforms:{t:{value:null}, tD:{value:this.rt.depthTexture}, dir:{value:new THREE.Vector2()}, cn:{value:.1}, cf:{value:500}, f0:{value:30}, f1:{value:150}}, vertexShader:vs, depthTest:false, depthWrite:false, toneMapped:false,
        // só o que está longe entra no borrão: assim a árvore de perto não "mancha" o céu e o fundo atrás dela
        fragmentShader:`#include <packing>
          uniform sampler2D t, tD; uniform vec2 dir; uniform float cn, cf, f0, f1; varying vec2 vUv;
          float pw(vec2 u){ float z=-perspectiveDepthToViewZ(texture2D(tD,u).x,cn,cf); return .02+smoothstep(f0*.6,f1*.6,z); }
          void main(){ vec3 s=vec3(0.0); float ws=0.0; float w;
            w=.2270270270*pw(vUv); s+=texture2D(t,vUv).rgb*w; ws+=w;
            vec2 o1=dir*1.3846153846, o2=dir*3.2307692308;
            w=.3162162162*pw(vUv+o1); s+=texture2D(t,vUv+o1).rgb*w; ws+=w;
            w=.3162162162*pw(vUv-o1); s+=texture2D(t,vUv-o1).rgb*w; ws+=w;
            w=.0702702703*pw(vUv+o2); s+=texture2D(t,vUv+o2).rgb*w; ws+=w;
            w=.0702702703*pw(vUv-o2); s+=texture2D(t,vUv-o2).rgb*w; ws+=w;
            gl_FragColor=vec4(s/ws,1.0); }` });
      // mistura final pela distância
      const fim=new THREE.ShaderMaterial({ uniforms:{tC:{value:this.rt.texture}, tB:{value:null}, tD:{value:this.rt.depthTexture}, cn:{value:.1}, cf:{value:500}, f0:{value:30}, f1:{value:150}, hc:{value:new THREE.Color()}, h0:{value:20}, h1:{value:200}, hk:{value:.4}},
        vertexShader:vs, depthTest:false, depthWrite:false,
        fragmentShader:`#include <packing>
          uniform sampler2D tC, tB, tD; uniform float cn, cf, f0, f1, h0, h1, hk; uniform vec3 hc; varying vec2 vUv;
          void main(){ float d=texture2D(tD,vUv).x; float z=-perspectiveDepthToViewZ(d,cn,cf);
            float k=smoothstep(f0,f1,z)*.6; vec3 c=mix(texture2D(tC,vUv).rgb, texture2D(tB,vUv).rgb, k);
            // neblina do ar: o que está longe perde cor e contraste e clareia na cor do céu (o céu em si fica como está)
            float n = d<.99999 ? smoothstep(h0,h1,z) : 0.0;
            float l = dot(c, vec3(.299,.587,.114));
            c = mix(c, vec3(l), n*.3);
            c = mix(c, hc, n*hk);
            gl_FragColor=vec4(c,1.0);
          }`, toneMapped:false }); // a cena já sai com o tom de cor aplicado (three r128)
      this.blur=blur; this.fim=fim;
      this.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2), blur); this.quad.frustumCulled=false;
      this.cena=new THREE.Scene(); this.cena.add(this.quad); this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
      return this.ok=true;
    }catch(e){ console.warn('desfoque',e); return this.ok=false; }
  },
  render(){
    if(!this.ligado() || G.zone==='dungeon') return false;
    if(this.ok===null) this.init(); if(!this.ok) return false;
    const v=renderer.getDrawingBufferSize(new THREE.Vector2()), w=v.x|0, h=v.y|0;
    const sb=IS_TOUCH?2:1; // no celular o borrão é feito em 1/4 da tela: mais leve e mais suave
    if(w!==this.w||h!==this.h){ this.w=w; this.h=h; this.rt.setSize(w,h); this.a.setSize(w>>sb,h>>sb); this.b.setSize(w>>sb,h>>sb); }
    try{
      renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(scene,camera);
      const bu0=this.blur.uniforms; bu0.cn.value=camera.near; bu0.cf.value=camera.far; bu0.f0.value=Q.view*.18; bu0.f1.value=Q.view*.95; this.quad.material=this.blur;
      this.blur.uniforms.t.value=this.rt.texture; this.blur.uniforms.dir.value.set(1.1/(w>>sb),0); renderer.setRenderTarget(this.a); renderer.render(this.cena,this.cam);
      this.blur.uniforms.t.value=this.a.texture; this.blur.uniforms.dir.value.set(0,1.1/(h>>sb)); renderer.setRenderTarget(this.b); renderer.render(this.cena,this.cam);
      const u=this.fim.uniforms, bu=this.blur.uniforms; u.tB.value=this.b.texture; u.cn.value=camera.near; u.cf.value=camera.far; u.f0.value=Q.view*.18; u.f1.value=Q.view*.95;
      u.hc.value.copy(scene.fog.color).lerp(SKY.hemi?SKY.hemi.color:scene.fog.color,.25); u.h0.value=Q.view*.15; u.h1.value=Q.view*1.1; u.hk.value=.22;
      this.quad.material=this.fim; renderer.setRenderTarget(null); renderer.render(this.cena,this.cam);
      return true;
    }catch(e){ console.warn('desfoque',e); this.ok=false; renderer.setRenderTarget(null); return false; }
  }
};
let titleSkip=0;
function frame(now){
  requestAnimationFrame(frame);
  let dt=Math.min(.05,(now-last)/1000); last=now;
  if(!WORLD.ready){ return; }
  if(G.slowmo>0){ G.slowmo-=dt; dt*=.35; }
  const frozen = !G.playing || G.paused || UI.dialogOpen || !$('trade').hidden;
  SHARED_U.uTime.value+=dt;
  if(G.playing && document.body.classList.contains('mapa-fundo')){ document.body.classList.remove('mapa-fundo'); VM.root.visible=true; }
  if(!G.playing){ // câmera de apresentação no título
    titleA+=dt*.03; G.t+=dt; const cx=Math.sin(titleA)*48, cz=112+Math.cos(titleA)*48; P_TITLE.pos.set(cx,groundAt(cx,cz,99)+16,cz);
    camera.position.copy(P_TITLE.pos); camera.lookAt(0,4,108);
    if(!P) { G.hour=17.2; P_TITLE.yaw=0; }
    const saveP=P; P=(P&&P.pos)?P:P_TITLE; updateSky(dt); updateFires(dt); updateAnim(dt); updateLights(dt,1-smooth(-.08,.22,Math.sin((G.hour-6)/12*Math.PI))); updateParticles(dt); P=saveP;
    const escolha=!$('class-select').hidden; document.body.classList.toggle('mapa-fundo',escolha);
    if(escolha){ // escolha de classe: o mapa visto do alto, girando devagar (desfocado pelo CSS)
      const a=titleA*2.2, R=55; camera.position.set(Math.sin(a)*R, 78, 50+Math.cos(a)*R); camera.lookAt(0,0,50);
      scene.fog.density*=.25; }
    VM.root.visible=!escolha; if(FP2D.el) FP2D.el.style.display='none';
    if(IS_TOUCH && (titleSkip=(titleSkip+1)%2)) return; // no título, metade dos quadros basta
    renderer.render(scene,camera); return;
  }
  if(!frozen){
    G.t+=dt;
    G.hour+=dt*24/SET.dayLen; if(G.hour>=24){ G.hour-=24; G.day++; journal('Começou o dia '+G.day+'.'); }
    if(!NET.isClient()) updateWeather(dt);
    if(INPUT.look.id!=null) updateLookStick(dt);
    updatePlayer(dt);
    for(let i=ENEMIES.length-1;i>=0;i--){ const e=ENEMIES[i]; if(!e) continue; if(e.netCtl) NET.updateNetEnemy(e,dt); else NET.runEnemy(e,dt);
      if(!e.dead && !e.netCtl && !e.group_ref && !e.def.boss && !e.aggro && (e.zone!==G.zone || Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z)>190)) removeEnemy(e); }
    LIFE.update(dt); HORSE.update(dt); METEOR.update(dt); updateNPCs(dt); updateProjectiles(dt); updateBags(dt); updateGroups(dt); updateEvents(dt); FISH.update(dt);
    tgtT-=dt; if(tgtT<=0){ tgtT=.12; G.target=SYS.findTarget(); }
    fogT-=dt; if(fogT<=0){ fogT=.5; revealFog(); checkDiscover(); SYS.check(); }
    saveT-=dt; if(saveT<=0){ saveT=90; if(!P.dead && !ENEMIES.some(e=>!e.dead&&e.aggro)) saveGame(true); }
    updateDoors(dt);
  } else if(NET.live() && G.playing){ // no co-op o mundo não para quando alguém abre o menu
    for(let i=ENEMIES.length-1;i>=0;i--){ const e=ENEMIES[i]; if(!e) continue; if(e.netCtl) NET.updateNetEnemy(e,dt); else NET.runEnemy(e,dt); }
    updateProjectiles(dt);
  }
  NET.update(dt);
  const {night}=updateSky(frozen?0:dt);
  updateLights(dt,night); updateFires(dt); updateAnim(frozen?0:dt); updateParticles(frozen?0:dt); updateCooldowns(frozen?0:dt, night);
  updateGrass(P.pos.x,P.pos.z,false); VEGM.update(P.pos.x,P.pos.z);
  updateAudio(dt,night);
  updateWorldBars();
  updateHUD(dt); if(!frozen||UI.dialogOpen) updateCompass();
  // a arte de primeira pessoa some se nada a atualizou neste quadro (montado, nadando, câmera afastada)
  if(FP2D.el){ if(!FP2D._tick || HORSE.mounted || P.swim || LIFE.tp>.3) FP2D.el.style.display='none'; FP2D._tick=false; }
  if(!DOF.render()) renderer.render(scene,camera);
}
const P_TITLE={pos:new THREE.Vector3(), yaw:0};

/* ---------- carregamento ---------- */
async function boot(){
  await ASSETS.ready;   // lista de modelos, texturas, música e vegetação (assets.js)
  try{ await VEGM.loadGLB(); }catch(e){ console.error('vegetação glb',e); }
  hydrateIcons(); initFloats(); initInput(); initTitle();
  document.documentElement.style.setProperty('--touch-scale',SET.touchScale); document.documentElement.style.setProperty('--touch-alpha',SET.touchAlpha); document.body.classList.toggle('nolook',!SET.lookStick); document.body.classList.toggle('lookon',!!SET.lookStick);
  if(IS_TOUCH) document.body.classList.add('touch-device');
  const steps=buildWorld();
  const bar=$('load-bar'), lbl=$('loading');
  for(let i=0;i<steps.length;i++){ const [name,fn]=steps[i]; lbl.firstChild.textContent=name+'…'; await new Promise(r=>setTimeout(r,16)); try{ fn(); }catch(e){ console.error('Falha em '+name, e); } bar.style.transform=`scaleX(${(i+1)/steps.length})`; }
  extraWorld(); defineGroups(); try{ LIFE.init(); }catch(e){ console.error('vida',e); } try{ HORSE.init(); }catch(e){ console.error('cavalo',e); } try{ METEOR.init(); }catch(e){ console.error('meteoro',e); } try{ MODELS.loadAll(); }catch(e){ console.error('modelos',e); } shopInit(); initParticles(); spawnNPCs(); initViewmodel(); initLights(); initCompass();
  for(const s of SKY.clouds) s.visible=true;
  G.hour=17.2; WORLD.ready=true; lbl.hidden=true; $('title-btns').hidden=false;
  window.__ready=true; try{ localStorage.removeItem('cdf_boot'); }catch(e){}
  if(ASSETS.seguro){ const d=document.createElement('div'); d.setAttribute('role','alert');
    d.style.cssText='position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:99999;max-width:min(560px,92vw);padding:10px 14px;background:rgba(20,12,8,.95);border:1px solid #c9a050;color:#f1e6cf;font:13px Inter,system-ui,sans-serif;border-radius:4px;text-align:center';
    d.textContent='O jogo fechou no último carregamento, então abriu em modo seguro (sem pacotes extras e modelos importados). Na próxima vez abre normal.';
    document.body.appendChild(d); setTimeout(()=>d.remove(),12000); }
  if(store.get('cdf_autoload',0)){ store.del('cdf_autoload'); if(saveInfo()) startLoaded(); }
}
requestAnimationFrame(frame);
boot();

/* ---- 11_net.js ---- */
/* =====================================================================
   MULTIJOGADOR COOPERATIVO
   - Sala por código (FORT-XXXX). O anfitrião (host) é o centro: os outros
     se conectam a ele pelo PeerJS (internet) e, no mesmo aparelho, por
     BroadcastChannel (abas).
   - Cada jogador vê os aliados com nome, classe, visual e barra de vida.
   - O host comanda os inimigos que ele tem por perto: posição, vida, golpes
     e flechas chegam aos outros. Golpes dos aliados vão para o host.
   - Horário e clima seguem o host. Missões e inventário são de cada um.
   ===================================================================== */
const NET = {
  mode:'offline', code:'', id:'J-'+Math.random().toString(36).slice(2,8).toUpperCase(),
  name:'', peer:null, conns:new Map(), bc:null, peers:new Map(), seq:1, seen:new Map(),
  sendT:0, enT:0, envT:0, status:'', proxies:new Map(),

  live(){ return this.mode!=='offline'; },
  isHost(){ return this.mode==='host'; },
  isClient(){ return this.mode==='client'; },

  /* ---------- transporte ---------- */
  send(msg, opts={}){
    if(!this.live()) return;
    msg.s=this.id; msg.q=this.seq++; msg.r=this.code;
    if(this.bc){ try{ this.bc.postMessage(msg); }catch(e){} }
    for(const [pid,c] of this.conns){ if(opts.except && pid===opts.except) continue; if(c.open){ try{ c.send(msg); }catch(e){} } }
  },
  relay(msg, from){ for(const [pid,c] of this.conns){ if(pid!==from && c.open){ try{ c.send(msg); }catch(e){} } } },
  dup(msg){ let set=this.seen.get(msg.s); if(!set){ set=new Set(); this.seen.set(msg.s,set); } if(set.has(msg.q)) return true; set.add(msg.q); if(set.size>400){ const it=set.values(); for(let i=0;i<200;i++) set.delete(it.next().value); } return false; },
  onMsg(msg, viaConn){
    if(!msg || msg.r!==this.code || msg.s===this.id || this.dup(msg)) return;
    if(this.isHost() && viaConn && (msg.t==='st'||msg.t==='bye')) this.relay(msg, viaConn);
    switch(msg.t){
      case 'st': this.onState(msg); break;
      case 'bye': this.dropPeer(msg.s, true); break;
      case 'en': if(this.isClient()){ this.syncEnv(msg); if(P&&G.playing) this.onEnemies(msg); } break;
      case 'hit': if(this.isHost()) this.onHit(msg); break;
      case 'pry': if(this.isHost()){ const e=this.byKey(msg.k); if(e){ e.stagger=1.4; e.state='recover'; } } break;
      case 'hurt': if(msg.to===this.id) this.onHurt(msg); break;
      case 'pj': if(this.isClient()) this.onProj(msg); break;
      case 'met': if(this.isClient() && P && G.playing) METEOR.spawn(msg.x,msg.z,true); break;
      case 'full': if(msg.to===this.id) this.fail('A sala '+this.code+' está cheia (máximo 4 jogadores).'); break;
    }
  },
  openBC(){ this.closeBC(); if(typeof BroadcastChannel==='undefined') return; try{ this.bc=new BroadcastChannel('cdf_coop_'+this.code); this.bc.onmessage=ev=>this.onMsg(ev.data,null); }catch(e){ this.bc=null; } },
  closeBC(){ if(this.bc){ try{ this.bc.close(); }catch(e){} this.bc=null; } },
  peerOpts(){ return {debug:0, config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:global.stun.twilio.com:3478'}]}}; },
  wire(conn){
    conn.on('open',()=>{ this.conns.set(conn.peer,conn); this.setStatus(this.isHost()?'Sala aberta':'Conectado ao anfitrião'); this.sendState(); this.render(); });
    conn.on('data',d=>this.onMsg(d,conn.peer));
    const gone=()=>{ this.conns.delete(conn.peer); for(const [id,p] of this.peers) if(p.conn===conn.peer) this.dropPeer(id,true);
      if(this.isClient() && this.conns.size===0){ this.setStatus('Conexão com o anfitrião perdida'); toast({name:'Multijogador', r:'common', icon:'user'},'Conexão com o anfitrião perdida'); }
      this.render(); };
    conn.on('close',gone); conn.on('error',gone);
  },

  /* ---------- sala ---------- */
  genCode(){ const ch='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s=''; for(let i=0;i<4;i++) s+=ch[Math.floor(Math.random()*ch.length)]; return 'FORT-'+s; },
  normCode(raw){ let c=(raw||'').toUpperCase().replace(/[^A-Z0-9]/g,''); if(c.startsWith('FORT')) c=c.slice(4); return c.length===4?'FORT-'+c:''; },
  loadPeer(){ if(typeof Peer!=='undefined') return Promise.resolve(true); if(this._pl) return this._pl;
    this._pl=new Promise(res=>{ const sc=document.createElement('script'); sc.src='libs/peerjs.min.js'; sc.crossOrigin='anonymous'; sc.async=true;
      sc.onload=()=>res(true); sc.onerror=()=>{ this._pl=null; res(false); }; document.head.appendChild(sc); setTimeout(()=>res(typeof Peer!=='undefined'),8000); });
    return this._pl; },
  host(){ this.setStatus('Preparando conexão…'); this.render(); this.loadPeer().then(()=>this._host()); },
  join(raw){ this.setStatus('Preparando conexão…'); this.render(); this.loadPeer().then(()=>this._join(raw)); },
  _host(){
    this.leave(true); this.mode='host'; this.code=this.genCode(); this.openBC(); this.setStatus('Abrindo sala…');
    if(typeof Peer!=='undefined'){
      try{ this.peer=new Peer('cdf2-'+this.code.toLowerCase(), this.peerOpts());
        this.peer.on('open',()=>{ this.setStatus('Sala aberta. Passe o código para os amigos.'); });
        this.peer.on('connection',conn=>{ if(this.conns.size>=3){ conn.on('open',()=>{ try{ conn.send({t:'full',to:conn.metadata&&conn.metadata.id,r:this.code,s:this.id,q:this.seq++}); }catch(e){} setTimeout(()=>conn.close(),400); }); return; } this.wire(conn); });
        this.peer.on('error',err=>{ if(err && err.type==='unavailable-id'){ this._host(); return; } this.setStatus('Sem servidor online: só funciona em abas do mesmo aparelho.'); });
        this.peer.on('disconnected',()=>{ try{ this.peer.reconnect(); }catch(e){} });
      }catch(e){ this.setStatus('Online indisponível neste navegador.'); }
    } else this.setStatus('Online indisponível (sem internet). Abas do mesmo aparelho funcionam.');
    toast({name:'Sala criada', r:'legend', icon:'user'}, 'Código '+this.code);
    this.sendState(); this.render();
  },
  _join(raw){
    const code=this.normCode(raw); if(!code){ this.setStatus('Digite um código no formato FORT-XXXX.'); this.render(); return; }
    this.leave(true); this.mode='client'; this.code=code; this.openBC(); this.setStatus('Procurando a sala '+code+'…');
    if(typeof Peer!=='undefined'){
      try{ this.peer=new Peer(this.peerOpts());
        this.peer.on('open',()=>{ const c=this.peer.connect('cdf2-'+code.toLowerCase(),{reliable:true, serialization:'json', metadata:{id:this.id}}); this.wire(c);
          setTimeout(()=>{ if(this.isClient() && this.code===code && this.conns.size===0 && this.peers.size===0) this.setStatus('Não achei a sala. Confira o código e se o anfitrião está com o jogo aberto.'); },9000); });
        this.peer.on('error',err=>{ if(err && err.type==='peer-unavailable') this.setStatus('Sala '+code+' não encontrada. O anfitrião precisa estar com a sala aberta.'); else if(this.conns.size===0) this.setStatus('Sem conexão com o servidor online. Abas do mesmo aparelho ainda funcionam.'); this.render(); });
      }catch(e){ this.setStatus('Online indisponível neste navegador.'); }
    }
    this.sendState(); this.render();
  },
  fail(text){ toast({name:'Multijogador', r:'common', icon:'user'}, text); this.leave(); this.setStatus(text); this.render(); },
  leave(silent){
    if(this.live()) this.send({t:'bye'});
    for(const id of [...this.peers.keys()]) this.dropPeer(id,false);
    for(const c of this.conns.values()){ try{ c.close(); }catch(e){} } this.conns.clear();
    if(this.peer){ try{ this.peer.destroy(); }catch(e){} this.peer=null; }
    this.closeBC();
    for(const e of ENEMIES) if(e.netCtl){ e.netCtl=false; }
    this.mode='offline'; this.code=''; this.proxies.clear(); this.seen.clear();
    if(!silent){ this.setStatus(''); this.render(); }
  },
  setStatus(s){ this.status=s; const el=$('coop-status'); if(el) el.textContent=s; },

  /* ---------- estado dos jogadores ---------- */
  myName(){ return (P&&P.name)||this.name||'Viajante'; },
  sendState(){
    if(!this.live()) return;
    if(!P||!G.playing){ this.send({t:'st', n:this.myName(), c:chosenClass, m:chosenModel||CLASS_MODELS[chosenClass][0].id, l:1, menu:1}); return; }
    this.send({t:'st', n:P.name, c:P.cls, m:P.model, l:P.level, x:+P.pos.x.toFixed(2), y:+P.pos.y.toFixed(2), z:+P.pos.z.toFixed(2), yw:+P.yaw.toFixed(2), zn:G.zone,
      hp:Math.round(P.hp), mh:P.S.maxHp, sw:P.swingT>0?1:0, bk:P.blocking?1:0, cr:P.crouch?1:0, dd:P.dead?1:0, hr:HORSE.mounted?1:0, wc:(P.equip.weapon?D(P.equip.weapon).wc:'')});
  },
  onState(m){
    let p=this.peers.get(m.s);
    if(!p){ p={id:m.s, name:m.n||'Aliado', cls:m.c, model:m.m, lvl:m.l||1, hp:100, mh:100, zone:'world', pos:new THREE.Vector3(), tgt:new THREE.Vector3(), yaw:0, tyaw:0, rig:null, label:null, bar:null, walk:0, sw:0, swT:0, menu:true, t:G.t, conn:null};
      this.peers.set(m.s,p); toast({name:p.name, r:'rare', icon:'user'}, 'Entrou na sala'); AUDIO.uiS && AUDIO.uiS(); this.sendState(); }
    if(this.isHost() && !p.conn){ for(const [pid,c] of this.conns) if(c.metadata && c.metadata.id===m.s) p.conn=pid; }
    p.t=G.t; p.name=m.n||p.name; p.lvl=m.l||p.lvl; p.menu=!!m.menu;
    if((m.c && m.c!==p.cls) || (m.m && m.m!==p.model)){ p.cls=m.c; p.model=m.m; this.dropRig(p); }
    if(m.menu){ this.dropRig(p); this.render(); return; }
    p.hp=m.hp; p.mh=m.mh||100; p.ride=!!m.hr; p.zone=m.zn||'world'; p.dead=!!m.dd; p.crouch=!!m.cr; p.block=!!m.bk;
    if(m.sw && !p.sw) p.swT=.32; p.sw=m.sw;
    p.tgt.set(m.x,m.y,m.z); p.tyaw=m.yw;
    if(!p.rig) this.makeRig(p);
    const pr=this.proxy(p); pr.pos.copy(p.tgt); pr.dead=p.dead||p.zone==='x'; pr.crouch=p.crouch; pr.swingT=p.sw?.3:0; pr.zone=p.zone;
    HUD.partyDirty=true;
  },
  proxy(p){ let x=this.proxies.get(p.id); if(!x){ x={__peer:p.id, pos:new THREE.Vector3(), vel:new THREE.Vector3(), dead:false, crouch:false, skills:new Set(), buffs:[], noiseT:0, swingT:0, blocking:false, S:{def:0,maxHp:100,crit:0}, level:1, cls:'', yaw:0, zone:'world', poison:0, burnT:0}; this.proxies.set(p.id,x); } return x; },
  makeRig(p){
    const L=classLook(p.cls||'warrior',p.model); p.rig=createHumanoid(L.look,1); p.pos.copy(p.tgt); p.rig.group.position.copy(p.pos); scene.add(p.rig.group);
    // nome flutuante (sprite com textura de canvas)
    const c=document.createElement('canvas'); c.width=256; c.height=64; const g=c.getContext('2d');
    g.font='600 26px Cinzel, Georgia, serif'; g.textAlign='center'; g.textBaseline='middle'; g.lineWidth=6; g.strokeStyle='rgba(0,0,0,.85)'; g.fillStyle='#9fe39a';
    const txt=(p.name||'Aliado').slice(0,16); g.strokeText(txt,128,26); g.fillText(txt,128,26);
    g.font='500 16px Inter, sans-serif'; g.fillStyle='#e7dcc2'; const sub=(CLASSES[p.cls]?CLASSES[p.cls].name:'')+' · Nv '+p.lvl; g.strokeText(sub,128,50); g.fillText(sub,128,50);
    const tex=new THREE.CanvasTexture(c); const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex, transparent:true, depthWrite:false, depthTest:false}));
    sp.scale.set(2.2,.55,1); sp.renderOrder=6; scene.add(sp); p.label=sp; p.labelKey=txt+sub;
    p.bar=makeWorldBar(1.1); p.bar.fill.material.color.setHex(0x5fbf5a);
  },
  dropRig(p){ if(p.hrig){ scene.remove(p.hrig.group); p.hrig=null; } if(p.rig){ scene.remove(p.rig.group); p.rig=null; } if(p.label){ scene.remove(p.label); if(p.label.material.map) p.label.material.map.dispose(); p.label=null; } if(p.bar){ scene.remove(p.bar.g); p.bar=null; } },
  dropPeer(id, announce){ const p=this.peers.get(id); if(!p) return; this.dropRig(p); this.peers.delete(id); this.proxies.delete(id); if(announce) toast({name:p.name, r:'common', icon:'user'},'Saiu da sala'); HUD.partyDirty=true; this.render(); },
  animPeers(dt){
    for(const [id,p] of this.peers){
      if(G.t-p.t>12){ this.dropPeer(id,true); continue; }
      if(!p.rig) continue;
      const vis = G.playing && p.zone===G.zone && !p.menu; p.rig.group.visible=vis; if(p.hrig && !vis) p.hrig.group.visible=false; if(p.label) p.label.visible=vis; if(p.bar) p.bar.g.visible=vis && !p.dead;
      if(!vis) continue;
      const before=p.pos.clone(); if(p.pos.distanceTo(p.tgt)>25) p.pos.copy(p.tgt); else p.pos.lerp(p.tgt,Math.min(1,dt*12));
      const mv=Math.hypot(p.pos.x-before.x,p.pos.z-before.z)/Math.max(dt,1e-3);
      p.yaw+=angDiff(p.yaw,p.tyaw+Math.PI)*Math.min(1,dt*12);
      const R=p.rig; R.group.position.copy(p.pos); R.group.position.y-= p.crouch?.35:0; R.group.rotation.y=p.yaw;
      R.group.rotation.x = p.dead ? Math.max(-Math.PI/2,R.group.rotation.x-dt*3) : 0;
      if(mv>.4){ p.walk+=dt*Math.min(9,mv)*2.1; } p.amp=(p.amp||0)+((mv>.4?Math.min(1,.45+mv/7):0)-(p.amp||0))*Math.min(1,dt*6);
      if(p.swT>0) p.swT-=dt;
      if(p.ride){ if(!p.hrig){ p.hrig=createHorse({coat:0x3a2a20, blanket:0x1e3a8a}); scene.add(p.hrig.group); p.hph=0; }
        p.hrig.group.visible=true; p.hrig.group.position.copy(p.pos); p.hrig.group.rotation.y=p.yaw; p.hph+=dt*(mv>7?mv*.85:mv*1.5); animateHorse(p.hrig,{phase:p.hph,speed:mv,t:G.t},dt);
        R.group.position.y+=1.05; R.group.position.x-=Math.sin(p.yaw)*.1; R.group.position.z-=Math.cos(p.yaw)*.1;
        humanoidPose(R,{phase:0, amp:0, dt, t:G.t, atk:p.swT>.18?'windup':p.swT>0?'strike':'', block:p.block}); R.lL.rotation.x=-.9; R.rL.rotation.x=-.9; R.lL.rotation.z=-.35; R.rL.rotation.z=.35; if(R.lL.userData.shin){ R.lL.userData.shin.rotation.x=1.3; R.rL.userData.shin.rotation.x=1.3; } }
      else { if(p.hrig) p.hrig.group.visible=false;
      humanoidPose(R,{phase:p.walk, amp:p.amp, run:mv>6, dt, t:G.t, atk:p.swT>.18?'windup':p.swT>0?'strike':'', block:p.block, crouch:p.crouch}); R.lL.rotation.z=0; R.rL.rotation.z=0; }
      const top=p.pos.y+2.75-(p.crouch?.35:0)+(p.ride?1.05:0);
      if(p.label){ p.label.position.set(p.pos.x,top+.35,p.pos.z); }
      if(p.bar){ p.bar.g.position.set(p.pos.x,top,p.pos.z); p.bar.g.quaternion.copy(camera.quaternion); p.bar.fill.scale.x=Math.max(.001,(p.hp||0)/(p.mh||100)); }
    }
  },

  /* ---------- inimigos (host comanda) ---------- */
  byKey(k){ return ENEMIES.find(e=>e.key===k && !e.dead); },
  syncable(e){ return e.key && e.def.kind!=='dragon' && !e.def.passive; },
  targetFor(e){
    if(!this.isHost() || this.peers.size===0 || e.dead) return null;
    let best=null, bd = (G.zone===e.zone && !P.dead) ? Math.hypot(P.pos.x-e.pos.x,P.pos.z-e.pos.z) : 1e9;
    const cur=e.netTgt;
    for(const pr of this.proxies.values()){ if(pr.dead || pr.zone!==e.zone) continue; const d=Math.hypot(pr.pos.x-e.pos.x,pr.pos.z-e.pos.z) - (cur===pr.__peer?4:0); if(d<bd){ bd=d; best=pr; } }
    e.netTgt=best?best.__peer:null; return best;
  },
  runEnemy(e,dt){
    const tgt=this.targetFor(e);
    if(!tgt){ updateEnemy(e,dt); return; }
    const real=P; this.realP=real; P=tgt; try{ updateEnemy(e,dt); } finally { P=real; }
  },
  sendEnemies(){
    const list=[];
    for(const e of ENEMIES){ if(!this.syncable(e)) continue;
      list.push([e.key, e.type, +e.pos.x.toFixed(2), +e.pos.z.toFixed(2), +e.group.rotation.y.toFixed(2), Math.round(e.hp), Math.round(e.maxHp), STATE_CODE[e.state]||0, e.aggro?1:0, e.dead?1:0, e.zone==='dungeon'?1:0]); }
    this.send({t:'en', l:list});
  },
  onEnemies(m){
    const seen=new Set();
    for(const [k,type,x,z,ry,hp,mh,st,ag,dead,dg] of m.l){
      seen.add(k); const zone=dg?'dungeon':'world'; let e=ENEMIES.find(o=>o.key===k);
      if(!e){ if(dead || zone!==G.zone || !FOES[type] || Math.hypot(x-P.pos.x,z-P.pos.z)>150) continue;
        const gid=k.split(':')[0]; const gr=GROUPS.find(g=>g.id===gid);
        e=spawnEnemy(type,x,z,{key:k, unique:gr&&gr.unique}); e.netGroup=gr||null; }
      if(e.dead) continue;
      if(dead){ e.netCtl=false; if(Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z)<90 && e.zone===G.zone){ e.hp=0; killEnemy(e,{net:true}); } else removeEnemy(e); this.markUnique(e); continue; }
      e.netCtl=true; e.netT=G.t; e.netPos=e.netPos||new THREE.Vector3(); e.netPos.set(x,0,z); e.netRy=ry; e.maxHp=mh; e.hp=Math.min(e.hp,hp); if(hp>e.hp+2) e.hp=hp;
      const ns=STATE_NAME[st]||'chase'; e.state=ns; e.aggro=!!ag;
    }
  },
  markUnique(e){ const gr=e.group_ref||e.netGroup; if(gr && gr.unique){ G.flags['dead_'+gr.unique]=true; } },
  updateNetEnemy(e,dt){
    if(e.dead){ updateEnemy(e,dt); return; }
    if(G.t-(e.netT||0)>2.5){ e.netCtl=false; return; }
    if(e.flash>0){ e.flash-=dt; for(const m of e.rig.mats) m.emissive.setHex(e.flash>0?0x661010:0); }
    const bx=e.pos.x, bz=e.pos.z;
    if(Math.hypot(e.netPos.x-e.pos.x,e.netPos.z-e.pos.z)>20){ e.pos.x=e.netPos.x; e.pos.z=e.netPos.z; }
    else { e.pos.x+=(e.netPos.x-e.pos.x)*Math.min(1,dt*10); e.pos.z+=(e.netPos.z-e.pos.z)*Math.min(1,dt*10); }
    e.group.rotation.y+=angDiff(e.group.rotation.y,e.netRy)*Math.min(1,dt*12);
    e.pos.y=groundAt(e.pos.x,e.pos.z,e.pos.y+1);
    const sp=Math.hypot(e.pos.x-bx,e.pos.z-bz)/Math.max(dt,1e-3);
    animateRig(e,dt,sp>.25,Math.max(e.def.spd*.3,Math.min(e.def.spd,sp)));
  },
  afterLocalHit(e,dmg,o){ if(this.isClient() && e.netCtl && o.from==='player' && !o.net) this.send({t:'hit', k:e.key, d:dmg, f:o.type==='fire'?1:0}); },
  onHit(m){ const e=this.byKey(m.k); if(!e) return; e.hp-=m.d; e.flash=.14; e.aggro=true; e.lastHit=0; if(m.f) e.burnT=Math.max(e.burnT,3);
    floatText(e.pos.clone().setY(e.pos.y+e.h+.2), m.d, 'ally'); sparks(e.pos.clone().setY(e.pos.y+e.h*.55), e.def.undead?0xd8d2c0:0x9b1c1c, 6);
    if(e.hp<=0) killEnemy(e,{net:true}); },
  sendHurt(to, raw, src, o){ this.send({t:'hurt', to, d:Math.round(raw), sx:+src.x.toFixed(2), sz:+src.z.toFixed(2), k:o.src&&o.src.key||null, h:o.heavy?1:0, a:o.aoe?1:0, f:o.fire?1:0, rg:o.ranged?1:0, po:o.src&&o.src.def&&o.src.def.poison?1:0, bu:o.src&&o.src.def&&o.src.def.burn?1:0}); },
  onHurt(m){
    if(!P||!G.playing||P.dead) return; const src=m.k?this.byKey(m.k):null;
    const res=hurtPlayer(m.d, new THREE.Vector3(m.sx,P.pos.y,m.sz), {heavy:!!m.h, aoe:!!m.a, fire:!!m.f, ranged:!!m.rg, src:src||{key:m.k}});
    if(res==='parry' && m.k){ this.send({t:'pry',k:m.k}); if(src){ src.stagger=1.4; } }
    if(res==='hit' && m.po) P.poison=Math.max(P.poison,10); if(res==='hit' && m.bu) P.burnT=Math.max(P.burnT||0,2.5);
  },
  onShoot(pr,o){ if(!this.isHost() || this.peers.size===0 || pr.from!=='enemy' || !o.owner || !o.owner.key) return;
    this.send({t:'pj', k:o.owner.key, kd:pr.kind, p:[+pr.mesh.position.x.toFixed(2),+pr.mesh.position.y.toFixed(2),+pr.mesh.position.z.toFixed(2)], v:[+pr.vel.x.toFixed(2),+pr.vel.y.toFixed(2),+pr.vel.z.toFixed(2)], d:pr.dmg, pt:pr.petrify?1:0, cl:pr.color||0}); },
  onProj(m){ if(!P||!G.playing) return; const owner=this.byKey(m.k); if(!owner && m.k) {/* inimigo fora da vista: ainda assim a flecha voa */}
    const v=new THREE.Vector3(m.v[0],m.v[1],m.v[2]); const sp=v.length()||1;
    const pr=shoot({from:'enemy', kind:m.kd, pos:new THREE.Vector3(m.p[0],m.p[1],m.p[2]), dir:v.clone().divideScalar(sp), speed:sp, dmg:m.d, owner:owner||null, petrify:!!m.pt, color:m.cl||undefined, net:true});
    if(pr) pr.vel.copy(v); },

  /* ---------- laço ---------- */
  update(dt){
    if(!this.live()) { if(this.peers.size) for(const id of [...this.peers.keys()]) this.dropPeer(id,false); return; }
    this.sendT-=dt; if(this.sendT<=0){ this.sendT=.08; this.sendState(); }
    if(this.isHost() && G.playing){
      this.enT-=dt; if(this.enT<=0){ this.enT=.12; if(this.peers.size) this.sendEnemies(); }
      this.envT-=dt; if(this.envT<=0){ this.envT=1.5; if(this.peers.size) this.send({t:'en', l:[], hr:+G.hour.toFixed(3), dy:G.day, wx:WEATHER.state}); }
    }
    this.animPeers(dt);
    this.partyT=(this.partyT||0)-dt; if(this.partyT<=0 || HUD.partyDirty){ this.partyT=.5; HUD.partyDirty=false; this.renderParty(); }
  },
  syncEnv(m){ if(m.hr==null) return; if(Math.abs(angDiff(G.hour/24*TAU,m.hr/24*TAU))>.05) G.hour=m.hr; G.day=m.dy; if(m.wx && WEATHER.state!==m.wx) setWeather(m.wx); },

  /* ---------- interface ---------- */
  renderParty(){
    const box=$('party'); if(!box) return;
    if(!this.live() || !G.playing){ box.hidden=true; return; }
    box.hidden=false;
    const rows=[`<div class="pt-head"><span>Sala ${this.code}</span><small>${this.peers.size+1} jogador${this.peers.size?'es':''}</small></div>`];
    for(const p of this.peers.values()){ const f=Math.max(0,Math.min(1,(p.hp||0)/(p.mh||100)));
      const where = p.menu?'no menu' : p.zone!==G.zone?'em outra área' : Math.round(p.pos.distanceTo(P.pos))+' m';
      rows.push(`<div class="pt-row${p.dead?' dead':''}"><div class="pt-n"><b>${esc(p.name)}</b><small>${CLASSES[p.cls]?CLASSES[p.cls].name:''} ${p.lvl} · ${where}</small></div><div class="pt-bar"><i style="transform:scaleX(${f})"></i></div></div>`); }
    if(!this.peers.size) rows.push(`<div class="pt-empty">Esperando aliados… código <b>${this.code}</b></div>`);
    box.innerHTML=rows.join('');
  },
  render(){
    const el=$('coop'); if(!el || el.hidden) return;
    const on=this.live();
    $('coop-off').hidden=on; $('coop-on').hidden=!on;
    $('coop-code').textContent=this.code; $('coop-role').textContent=this.isHost()?'Você é o anfitrião':'Você entrou na sala';
    $('coop-status').textContent=this.status;
    const rows=[`<div class="cp-row me"><b>${esc(this.myName())}</b><small>${this.isHost()?'Anfitrião':'Você'}</small></div>`];
    for(const p of this.peers.values()) rows.push(`<div class="cp-row"><b>${esc(p.name)}</b><small>${CLASSES[p.cls]?CLASSES[p.cls].name:''} · Nv ${p.lvl}${p.menu?' · escolhendo':''}</small></div>`);
    $('coop-list').innerHTML=rows.join('');
  },
  open(){ const el=$('coop'); el.hidden=false; $('coop-name').value=this.myName(); this.wasPaused=G.paused; if(G.playing){ G.paused=true; if(document.pointerLockElement) document.exitPointerLock(); INPUT.keys={}; } this.render(); },
  close(){ $('coop').hidden=true; if(G.playing){ G.paused=false; if(typeof UI!=='undefined' && !UI.isOpen()) UI.relock(); } },
  initUI(){
    this.name=store.get('cdf_coop_name','')||'';
    $('coop-name').addEventListener('input',e=>{ this.name=e.target.value.trim().slice(0,16); store.set('cdf_coop_name',this.name); if(!G.playing) $('hero-name').value=this.name||$('hero-name').value; });
    $('coop-host').addEventListener('click',()=>{ AUDIO.init(); this.host(); });
    $('coop-join').addEventListener('click',()=>{ AUDIO.init(); this.join($('coop-input').value); });
    $('coop-input').addEventListener('keydown',e=>{ if(e.key==='Enter') this.join(e.target.value); e.stopPropagation(); });
    $('coop-name').addEventListener('keydown',e=>e.stopPropagation());
    $('coop-leave').addEventListener('click',()=>{ this.leave(); toast({name:'Multijogador', r:'common', icon:'user'},'Você saiu da sala'); });
    $('coop-copy').addEventListener('click',()=>{ const t=this.code; const ok=()=>toast({name:'Código copiado', r:'rare', icon:'user'}, t);
      if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok,()=>{}); else { const a=document.createElement('textarea'); a.value=t; document.body.appendChild(a); a.select(); try{ document.execCommand('copy'); ok(); }catch(e){} a.remove(); } });
    $('coop-share').addEventListener('click',()=>{ const txt=`Bora jogar Caminho da Fortaleza comigo! Abra o jogo, toque em Multijogador e entre na sala ${this.code}`; if(navigator.share) navigator.share({text:txt}).catch(()=>{}); else location.href='https://wa.me/?text='+encodeURIComponent(txt); });
    $('coop-close').addEventListener('click',()=>this.close());
    $('btn-coop').addEventListener('click',()=>{ AUDIO.init(); this.open(); });
    $('b-coop').addEventListener('click',()=>this.open());
    window.addEventListener('beforeunload',()=>{ if(this.live()) this.send({t:'bye'}); });
  }
};
const STATE_CODE={idle:0, chase:1, windup:2, strike:3, recover:4, flee:5, return:6, aim:7, surrender:8};
const STATE_NAME=Object.fromEntries(Object.entries(STATE_CODE).map(([k,v])=>[v,k]));
NET.initUI();

/* mostra o primeiro erro na tela (ajuda a mandar print quando algo quebra) */
window.addEventListener('error',e=>{ if(window.__errShown || !e.message || /Script error/.test(e.message)) return; window.__errShown=1;
  const d=document.createElement('div'); d.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:999;background:#3a0e0c;color:#ffd9d3;border:1px solid #c33;padding:8px 10px;font:12px/1.4 monospace;pointer-events:auto';
  d.textContent='Erro: '+e.message+' · '+String(e.filename||'').split('/').pop()+' linha '+(e.lineno||'?')+' (toque para fechar)'; d.onclick=()=>d.remove(); document.body.appendChild(d); });

/* ---- 12_life.js ---- */
/* =====================================================================
   VIDA DO MUNDO: cardumes de peixes, bandos de pássaros e o corpo do
   jogador visto de cima quando ele nada (câmera em 3ª pessoa).
   ===================================================================== */
const LIFE = {
  fish:null, fishSchools:[], birds:null, flocks:[], self:null, selfKey:'', tp:0, jumpT:5,
  init(){
    // ---- peixes: corpo + cauda + barbatana, cores variadas por vértice ----
    const parts=[]; const body=new THREE.SphereGeometry(.16,10,8); body.scale(1,.75,2.4); parts.push({geo:body,color:0x6f8a92});
    const belly=new THREE.SphereGeometry(.12,8,6); belly.scale(1,.55,2.1); belly.translate(0,-.05,0); parts.push({geo:belly,color:0xd8d8c8});
    const tail=new THREE.ConeGeometry(.14,.26,4); tail.rotateX(Math.PI/2); tail.scale(.25,1,1); tail.translate(0,0,-.48); parts.push({geo:tail,color:0x50666e});
    const fin=new THREE.ConeGeometry(.06,.18,3); fin.translate(0,.14,0); parts.push({geo:fin,color:0x50666e});
    const fg=mergeGeos(parts,true);
    const fm=new THREE.MeshStandardMaterial({vertexColors:true, roughness:.35, metalness:.45});
    fm.onBeforeCompile=sh=>{ sh.uniforms.uTime=SHARED_U.uTime; sh.vertexShader='uniform float uTime;\nattribute float aPh;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x += sin(uTime*11.+aPh+transformed.z*5.)*.06*smoothstep(.1,-.5,transformed.z);'); };
    const N=36; const im=new THREE.InstancedMesh(fg,fm,N); im.frustumCulled=false; const ph=new Float32Array(N); for(let i=0;i<N;i++) ph[i]=Math.random()*TAU;
    im.geometry.setAttribute('aPh',new THREE.InstancedBufferAttribute(ph,1)); im.count=0; scene.add(im); this.fish=im;
    // cores por cardume (trutas, carpas douradas, peixe-prata)
    this.fishSchools=[0,1,2].map(i=>({x:0,z:0,ok:false,n:12,base:i*12,hue:[0xffffff,0xe8b060,0xb8c8d8][i], r:2.5+Math.random()*2, sp:.5+Math.random()*.4}));
    if(im.setColorAt){ for(let i=0;i<N;i++) im.setColorAt(i,new THREE.Color(this.fishSchools[Math.floor(i/12)].hue)); if(im.instanceColor) im.instanceColor.needsUpdate=true; }
    // ---- pássaros: corpo + 2 asas, batida das asas no shader ----
    const bp=[]; const bb=new THREE.ConeGeometry(.09,.5,5); bb.rotateX(Math.PI/2); bp.push({geo:bb,color:0x2a2622});
    for(const sd of [-1,1]){ const w=new THREE.BufferGeometry(); w.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,.12, sd*.75,0,-.05, 0,0,-.16]),3)); w.setAttribute('normal',new THREE.BufferAttribute(new Float32Array([0,1,0,0,1,0,0,1,0]),3)); w.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(6),2)); bp.push({geo:w,color:0x3a342e}); }
    const bg=mergeGeos(bp,true); const bm=new THREE.MeshStandardMaterial({vertexColors:true, side:THREE.DoubleSide, roughness:.9});
    bm.onBeforeCompile=sh=>{ sh.uniforms.uTime=SHARED_U.uTime; sh.vertexShader='uniform float uTime;\nattribute float aPh;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.y += sin(uTime*9.+aPh)*abs(transformed.x)*.9;'); };
    const BN=30; const bi=new THREE.InstancedMesh(bg,bm,BN); bi.frustumCulled=false; const bph=new Float32Array(BN); for(let i=0;i<BN;i++) bph[i]=Math.random()*TAU; bi.geometry.setAttribute('aPh',new THREE.InstancedBufferAttribute(bph,1)); scene.add(bi); this.birds=bi;
    this.flocks=[0,1,2].map(i=>({cx:0,cz:0,h:28+i*9,r:18+i*8,sp:(.12+i*.04)*(i%2?1:-1),a:Math.random()*TAU,set:false,base:i*10}));
  },
  waterAt(x,z,minDepth){ return G.zone==='world' && terrainH(x,z) < WATER_Y-minDepth && x<DX-100; },
  update(dt){
    if(!this.fish||!P) return; const d=new THREE.Object3D(); const t=G.t;
    // ---- peixes ----
    let n=0;
    for(const s of this.fishSchools){
      if(!s.ok || Math.hypot(s.x-P.pos.x,s.z-P.pos.z)>95){ s.ok=false; for(let k=0;k<14;k++){ const a=Math.random()*TAU, r=12+Math.random()*70; const x=P.pos.x+Math.cos(a)*r, z=P.pos.z+Math.sin(a)*r; if(this.waterAt(x,z,1.6) && this.waterAt(x+3,z,1.4) && this.waterAt(x-3,z-3,1.4)){ s.x=x; s.z=z; s.ok=true; break; } } }
      if(!s.ok) continue;
      for(let i=0;i<s.n;i++){ const a=t*s.sp+i/s.n*TAU*(1+(i%3)*.07); const r=s.r*(.55+.45*Math.sin(i*2.3)); let x=s.x+Math.cos(a)*r, z=s.z+Math.sin(a)*r;
        let y=WATER_Y-.55-(i%4)*.22+Math.sin(t*1.3+i)*.08;
        if(!this.waterAt(x,z,.9)){ x=s.x; z=s.z; }
        d.position.set(x,y,z); const sg=Math.sign(s.sp)||1; d.rotation.set(0,Math.atan2(-Math.sin(a)*sg, Math.cos(a)*sg),0);
        const sc=.7+((i*37)%10)/14; d.scale.setScalar(sc); d.updateMatrix(); this.fish.setMatrixAt(s.base+i,d.matrix); n=Math.max(n,s.base+i+1); }
    }
    // salto de um peixe de vez em quando
    this.jumpT-=dt; if(this.jumpT<=0){ this.jumpT=5+Math.random()*8; const s=this.fishSchools.find(q=>q.ok && Math.hypot(q.x-P.pos.x,q.z-P.pos.z)<60); if(s){ this.jump={x:s.x+(Math.random()-.5)*4,z:s.z+(Math.random()-.5)*4,t:0,a:Math.random()*TAU}; } }
    if(this.jump){ const j=this.jump; j.t+=dt; const k=j.t/.9; if(k>=1){ sparks(new THREE.Vector3(j.x+Math.cos(j.a)*1.2,WATER_Y+.05,j.z+Math.sin(j.a)*1.2),0xdcecf0,10,3,9); this.jump=null; }
      else { if(j.t<dt*1.5) sparks(new THREE.Vector3(j.x,WATER_Y+.05,j.z),0xdcecf0,8,3,9); d.position.set(j.x+Math.cos(j.a)*1.2*k,WATER_Y+Math.sin(k*Math.PI)*1.1,j.z+Math.sin(j.a)*1.2*k); d.rotation.set(-Math.cos(k*Math.PI)*.9,0,0); d.rotation.y=Math.atan2(Math.cos(j.a),Math.sin(j.a)); d.rotation.order='YXZ'; d.scale.setScalar(1.1); d.updateMatrix(); this.fish.setMatrixAt(35,d.matrix); n=36; } }
    else { d.position.set(0,-99,0); d.updateMatrix(); this.fish.setMatrixAt(35,d.matrix); }
    this.fish.count=n; this.fish.instanceMatrix.needsUpdate=true; this.fish.visible=G.zone==='world';
    // ---- pássaros (de dia; à noite somem) ----
    const night=isNight(); this.birds.visible=G.zone==='world' && !night && WEATHER.state!=='storm';
    if(this.birds.visible){ for(const f of this.flocks){
        if(!f.set || Math.hypot(f.cx-P.pos.x,f.cz-P.pos.z)>160){ const a=Math.random()*TAU; f.cx=P.pos.x+Math.cos(a)*(40+Math.random()*60); f.cz=P.pos.z+Math.sin(a)*(40+Math.random()*60); f.set=true; }
        f.cx+=Math.sin(t*.05+f.base)*dt*2; f.cz+=Math.cos(t*.04+f.base)*dt*2; f.a+=f.sp*dt;
        const gy=Math.max(WATER_Y,terrainH(f.cx,f.cz));
        for(let i=0;i<10;i++){ const row=Math.floor((i+1)/2), side=i%2?1:-1; const lag=row*.09; const a=f.a-lag*Math.sign(f.sp);
          const x=f.cx+Math.cos(a)*f.r+Math.cos(a)*side*row*.9, z=f.cz+Math.sin(a)*f.r+Math.sin(a)*side*row*.9;
          d.position.set(x,gy+f.h+Math.sin(t*.8+i)*.6+row*.3,z); const sg=Math.sign(f.sp)||1; d.rotation.set(0,Math.atan2(-Math.sin(a)*sg,Math.cos(a)*sg),-sg*.25+Math.sin(t*.7+i)*.08); d.scale.setScalar(.9+((i*13)%5)/10); d.updateMatrix(); this.birds.setMatrixAt(f.base+i,d.matrix); } }
      this.birds.instanceMatrix.needsUpdate=true; }
  },
  /* ---- corpo do jogador (visto de cima ao nadar) ---- */
  selfRig(){ const key=P.cls+'|'+P.model; if(this.self && this.selfKey===key) return this.self; if(this.self) scene.remove(this.self.group);
    this.self=createHumanoid(classLook(P.cls,P.model).look,1); this.self.group.rotation.order='YXZ'; this.selfKey=key; scene.add(this.self.group); return this.self; },
  swimCam(dt){
    const ride = HORSE.mounted && G.zone==='world' && !P.dead;
    const want = (P.swim || ride) && !P.dead ? 1 : 0; this.tp += (want-this.tp)*Math.min(1,dt*(want?3:5));
    const R = this.tp>.02 ? this.selfRig() : this.self; if(R) R.group.visible=this.tp>.02;
    if(this.tp<=.02) return;
    const fx=-Math.sin(P.yaw), fz=-Math.cos(P.yaw), t=G.t;
    if(ride && !P.swim){
      // montado: o herói sentado na sela, câmera atrás e um pouco acima (como nadando)
      R.group.position.set(P.pos.x+fx*.1, P.pos.y+1.05, P.pos.z+fz*.1); R.group.rotation.set(0, P.yaw+Math.PI, 0);
      try{ humanoidPose(R,{phase:0, amp:0, dt, t, atk:P.swingT>.18?'windup':P.swingT>0?'strike':'', block:P.blocking}); }catch(e){}
      R.lL.rotation.x=-.9; R.rL.rotation.x=-.9; R.lL.rotation.z=-.35; R.rL.rotation.z=.35; if(R.lL.userData.shin){ R.lL.userData.shin.rotation.x=1.3; R.rL.userData.shin.rotation.x=1.3; }
      const k=this.tp, back=6.2*k, up=1.3*k;
      camera.position.x-=fx*back; camera.position.z-=fz*back; camera.position.y+=up;
      const floor=groundAt(camera.position.x,camera.position.z,camera.position.y+5)+.6; if(camera.position.y<floor) camera.position.y=floor;
      camera.rotation.x = P.pitch*(1-k) + (P.pitch*.6-.2)*k;
      return;
    }
    R.lL.rotation.z=0; R.rL.rotation.z=0;
    // corpo deitado na água, braçadas e pernadas
    R.group.position.set(P.pos.x-fx*.9, WATER_Y-.42+Math.sin(t*3)*.04, P.pos.z-fz*.9); R.group.rotation.set(Math.PI/2*.92, P.yaw+Math.PI, Math.sin(t*2)*.12);
    const mv=Math.hypot(P.vel.x,P.vel.z)>.4; const sp=mv?4.2:1.6, ph=t*sp;
    R.lArm.rotation.x=-((ph)%TAU); R.rArm.rotation.x=-((ph+Math.PI)%TAU); R.lArm.rotation.z=.15; R.rArm.rotation.z=-.15;
    if(R.lArm.userData.fore){ R.lArm.userData.fore.rotation.x=-.3; R.rArm.userData.fore.rotation.x=-.3; }
    R.lL.rotation.x=Math.sin(t*sp*2)*.35; R.rL.rotation.x=-Math.sin(t*sp*2)*.35; if(R.lL.userData.shin){ R.lL.userData.shin.rotation.x=.2; R.rL.userData.shin.rotation.x=.2; }
    R.torso.rotation.y=Math.sin(ph)*.18; if(R.head) R.head.rotation.x=-.9;
    if(mv && Math.random()<dt*6) sparks(new THREE.Vector3(P.pos.x+(Math.random()-.5)*1.2, WATER_Y+.05, P.pos.z+(Math.random()-.5)*1.2),0xe6f2f5,3,2.2,8);
    // câmera atrás e acima, olhando para o nadador
    const k=this.tp, back=4.6*k, up=3.1*k;
    camera.position.x-=fx*back; camera.position.z-=fz*back; camera.position.y+=up;
    const floor=groundAt(camera.position.x,camera.position.z,camera.position.y+5)+.6; if(camera.position.y<floor) camera.position.y=floor;
    camera.rotation.x = P.pitch*(1-k) + (-.5)*k;
  }
};

/* ---- 13_horse.js ---- */
/* =====================================================================
   CAVALO: montaria detalhada com galope, sela e rédeas.
   Montar/desmontar pelo botão de interagir (E / ✋).
   ===================================================================== */
function createHorse(o={}){
  const coat=o.coat??0x6b4226, mane=o.mane??0x1c140e, sock=o.sock??0xe8e0d4;
  const g=new THREE.Group(); const mats=[]; const M=(c,op={})=>{ const m=stdMat(c,op); mats.push(m); return m; };
  const cm=M(coat,{roughness:.55,map:matTex('skin'),bumpMap:matTex('leather'),bumpScale:.004}), mm=M(mane,{roughness:.95,map:matTex('cloth')}), hoofM=M(0x2a2420,{roughness:.6}), sockM=M(sock,{roughness:.8});
  const leather=M(0x3a2416,{map:matTex('leather'),roughness:.7}), blanket=M(o.blanket??0x7a1a1a,{map:matTex('cloth'),roughness:.9}), brass=M(0xb08d57,{metalness:.9,roughness:.3});
  const add=(p,m,x,y,z)=>{ m.position.set(x,y,z); p.add(m); return m; };
  const sph=(r,m,w=16,h=12)=>new THREE.Mesh(new THREE.SphereGeometry(r,w,h),m), cyl=(a,b,h,m,s=12)=>new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,s),m);
  const body=new THREE.Group(); body.position.y=1.5; g.add(body);
  add(body,sph(.5,cm,20,14),0,0,0).scale.set(1,1.05,1.9);            // barril
  add(body,sph(.46,cm,18,14),0,.05,.72).scale.set(1.05,1.12,1.05);    // peito
  add(body,sph(.48,cm,18,14),0,.08,-.78).scale.set(1.08,1.08,1.1);    // anca
  for(const s of [-1,1]) add(body,sph(.28,cm,12,10),s*.26,-.05,.62).scale.set(.8,1.2,1);   // ombros
  // pescoço com crina
  const neck=new THREE.Group(); neck.position.set(0,.25,.95); neck.rotation.x=-.75; body.add(neck);
  add(neck,cyl(.2,.33,1.05,cm,14),0,.45,0).scale.z=1.25;
  for(let i=0;i<9;i++){ const m=add(neck,new THREE.Mesh(new THREE.BoxGeometry(.06,.18,.16),mm),0,.06+i*.11,-.3+i*.012); m.rotation.x=.25; m.position.x=(i%2?.03:-.03); }
  const head=new THREE.Group(); head.position.set(0,1.0,.05); head.rotation.x=1.55; neck.add(head);
  add(head,sph(.2,cm,14,10),0,0,0).scale.set(.95,1,1.15);
  const muz=new THREE.CylinderGeometry(.11,.17,.55,12); muz.rotateX(Math.PI/2); add(head,new THREE.Mesh(muz,cm),0,-.04,.34);
  add(head,sph(.12,M(0x2a1e18,{roughness:.7}),12,8),0,-.06,.6).scale.set(1,.85,.8);   // focinho escuro
  for(const s of [-1,1]){ add(head,sph(.032,M(0x0c0a08,{roughness:.2}),8,6),s*.16,.06,.08); const ear=add(head,new THREE.Mesh(new THREE.ConeGeometry(.045,.16,6),cm),s*.08,.2,-.08); ear.rotation.set(-.3,0,s*-.2);
    add(head,sph(.018,M(0x000000),6,4),s*.07,-.06,.64); }
  for(let i=0;i<3;i++) add(head,new THREE.Mesh(new THREE.BoxGeometry(.05,.14,.04),mm),(i-1)*.03,.2,.02).rotation.x=.5;   // topete
  // cabresto e rédeas
  const nb=add(head,new THREE.Mesh(new THREE.TorusGeometry(.15,.015,5,16),leather),0,-.03,.42); nb.scale.y=.75;
  const cb=add(head,new THREE.Mesh(new THREE.TorusGeometry(.2,.014,5,16),leather),0,.02,.02); cb.rotation.y=Math.PI/2;
  for(const s of [-1,1]) add(head,sph(.03,brass,6,5),s*.15,-.05,.45);
  // cauda em mechas
  const tail=[]; let tp=new THREE.Group(); tp.position.set(0,.3,-1.25); tp.rotation.x=-.5; body.add(tail[0]=tp);
  add(tp,cyl(.07,.06,.25,mm,8),0,-.1,0);
  for(let i=1;i<5;i++){ const s=new THREE.Group(); s.position.y=-.22; tp.add(s); tail.push(s); for(let k=0;k<4;k++){ add(s,new THREE.Mesh(new THREE.BoxGeometry(.06,.26,.05),mm),(k-1.5)*.035,-.12,(k%2)*.03); } tp=s; }
  // sela, manta, estribos, rédeas
  add(body,new THREE.Mesh(new THREE.BoxGeometry(.98,.04,.95),blanket),0,.5,-.05).rotation.x=0;
  for(const s of [-1,1]){ const fl=add(body,new THREE.Mesh(new THREE.BoxGeometry(.04,.45,.9),blanket),s*.5,.3,-.05); fl.rotation.z=s*.12; add(body,new THREE.Mesh(new THREE.BoxGeometry(.045,.04,.92),brass),s*.53,.08,-.05); }
  add(body,new THREE.Mesh(new THREE.BoxGeometry(.6,.12,.7),leather),0,.57,-.05);
  add(body,new THREE.Mesh(new THREE.BoxGeometry(.5,.2,.1),leather),0,.68,.28); add(body,new THREE.Mesh(new THREE.BoxGeometry(.55,.16,.1),leather),0,.66,-.38);
  add(body,cyl(.04,.05,.18,leather,8),0,.8,.32);
  for(const s of [-1,1]){ const st=add(body,new THREE.Mesh(new THREE.BoxGeometry(.02,.55,.04),leather),s*.36,.3,0); const sr=add(body,new THREE.Mesh(new THREE.TorusGeometry(.06,.012,5,10),brass),s*.37,.0,0); sr.rotation.y=Math.PI/2;
    const rein=add(body,cyl(.008,.008,1.25,leather,4),s*.2,.85,.85); rein.rotation.x=1.05; }
  add(body,new THREE.Mesh(new THREE.BoxGeometry(1.02,.05,.08),leather),0,-.05,.15).rotation.x=0;   // cilha
  // pernas: coxa + canela (joelho) + boleto + casco
  const legs=[];
  for(const [x,z,front] of [[-.27,.66,1],[.27,.66,1],[-.28,-.78,0],[.28,-.78,0]]){
    const L=new THREE.Group(); L.position.set(x,1.38,z); g.add(L);
    const up=add(L,cyl(front?.12:.16,front?.09:.1,.6,cm,10),0,-.28,front?0:-.04); up.rotation.x=front?0:.15;
    const K=new THREE.Group(); K.position.set(0,-.58,front?0:-.08); L.add(K);
    add(K,sph(.085,cm,10,8),0,0,0); add(K,cyl(.06,.055,.5,cm,10),0,-.27,0);
    add(K,sph(.07,cm,10,8),0,-.53,.02).scale.set(1,1.1,1.2);
    if(o.socks!==false && (x<0===!front)) add(K,cyl(.072,.085,.16,sockM,10),0,-.6,.02);
    add(K,cyl(.075,.095,.12,hoofM,10),0,-.72,.03);
    for(let i=0;i<3;i++) add(K,new THREE.Mesh(new THREE.BoxGeometry(.025,.12,.02),mm),(i-1)*.03,-.62,-.07);   // pelinho do boleto
    legs.push({L,K,front}); }
  // asas de pégaso: ossos + 3 fileiras de penas
  const wings=[];
  if(o.wings!==false){ const fw=M(o.feather??0xf1ece2,{roughness:.8,side:THREE.DoubleSide,map:matTex('cloth')}), fw2=M(o.feather2??0xd8cfc0,{roughness:.85,side:THREE.DoubleSide,map:matTex('cloth')});
    const feather=(len,w)=>{ const sh=new THREE.Shape(); sh.moveTo(0,0); sh.quadraticCurveTo(w,len*.3,w*.5,len); sh.quadraticCurveTo(0,len*1.05,-w*.3,len*.85); sh.quadraticCurveTo(-w*.4,len*.3,0,0); return new THREE.ShapeGeometry(sh,4); };
    for(const sd of [-1,1]){ const W=new THREE.Group(); W.position.set(sd*.38,.42,.42); body.add(W);
      const inner=new THREE.Group(); W.add(inner); const outer=new THREE.Group(); outer.position.x=sd*1.05; inner.add(outer);
      const b1=add(inner,cyl(.05,.07,1.1,cm,6),sd*.52,0,0); b1.rotation.z=Math.PI/2; const b2=add(outer,cyl(.035,.05,1.1,cm,6),sd*.52,0,0); b2.rotation.z=Math.PI/2;
      for(let k=0;k<9;k++){ const par=k<4?inner:outer; const x=sd*(k<4?.15+k*.27:.1+(k-4)*.24); const len=k<4?.75+k*.08:1.05+(k-4)*.13;
        for(const [row,mat,sc,dz] of [[0,fw2,.55,.06],[1,fw,1,0]]){ const f=new THREE.Mesh(feather(len*sc,.2),mat); f.rotation.set(-Math.PI/2,0,sd*(-Math.PI/2+.25)-(k-4)*.05*sd); f.position.set(x,-.01-row*.012,-.04+dz); f.scale.x=sd; par.add(f); } }
      wings.push({W,inner,outer,sd}); } }
  g.traverse(m=>{ if(m.isMesh) m.castShadow=true; });
  for(const part of [body,neck,head,...legs.map(l=>l.L),...legs.map(l=>l.K)]) mergeRigPart(part);
  return {group:g, body, neck, head, legs, tail, mats, wings};
}
function animateHorse(R, h, dt){
  // h: {phase, speed(m/s), t}
  const sp=h.speed, gallop=sp>7, trot=sp>2.5&&!gallop, moving=sp>.4;
  const amp = moving? Math.min(1,.35+sp/9) : 0; const ph=h.phase;
  const offs = gallop? [0,.35,Math.PI,Math.PI+.35] : [0,Math.PI,Math.PI,0];
  R.legs.forEach((l,i)=>{ const p=ph+offs[i]; const sw=Math.sin(p)*(.55+.25*gallop)*amp; l.L.rotation.x+=(sw-l.L.rotation.x)*Math.min(1,dt*14);
    const kb=(l.front? Math.max(0,Math.cos(p)) : Math.max(0,-Math.cos(p)))*(1.1+.4*gallop)*amp; l.K.rotation.x+=((l.front?-kb:kb)-l.K.rotation.x)*Math.min(1,dt*14); });
  const bob = moving? Math.abs(Math.sin(ph))*(gallop?.12:.05) : Math.sin(h.t*1.5)*.01;
  R.body.position.y=1.5+bob; R.body.rotation.x = gallop? Math.sin(ph)*.07 : 0;
  R.neck.rotation.x += ((moving? -.75 - (gallop? Math.sin(ph+.6)*.12:Math.sin(ph*2)*.04) : (h.graze? -.1 : -.75+Math.sin(h.t*.6)*.05)) - R.neck.rotation.x)*Math.min(1,dt*5);
  R.head.rotation.x += ((h.graze&&!moving? 2.2 : 1.55) - R.head.rotation.x)*Math.min(1,dt*4);
  if(R.wings && R.wings.length){ for(const w of R.wings){ const sd=w.sd;
      if(h.fly){ const f=Math.sin(h.t*(h.glide?2.2:6.5)); const up=h.glide? .05+f*.08 : f*.75; w.W.rotation.z+=((sd*up)-w.W.rotation.z)*Math.min(1,dt*14); w.outer.rotation.z+=((sd*(h.glide?.02:Math.sin(h.t*6.5-.8)*.45))-w.outer.rotation.z)*Math.min(1,dt*14); w.W.rotation.y+=((sd*.05)-w.W.rotation.y)*Math.min(1,dt*6); }
      else { w.W.rotation.z+=((sd*-.25)-w.W.rotation.z)*Math.min(1,dt*6); w.W.rotation.y+=((sd*-1.15)-w.W.rotation.y)*Math.min(1,dt*6); w.outer.rotation.z+=((sd*-2.4)-w.outer.rotation.z)*Math.min(1,dt*6); } } }
  if(h.fly){ R.legs.forEach((l,i)=>{ l.L.rotation.x+=((l.front?-.9:.7)-l.L.rotation.x)*Math.min(1,dt*6); l.K.rotation.x+=((l.front?-1.4:.9)-l.K.rotation.x)*Math.min(1,dt*6); }); }
  R.tail.forEach((s,i)=>{ s.rotation.x = (i===0? -.5 - (gallop?.6:0) : .15*Math.sin(h.t*2+i)+(gallop?-.08:0)); s.rotation.z = Math.sin(h.t*(moving?6:1.6)+i*.7)*(.12+.05*i); });
}
const HORSE = {
  rig:null, pos:new THREE.Vector3(), yaw:0, mounted:false, phase:0, speed:0, t:0, graze:false, grazeT:4, name:'Trovão',
  init(){ this.rig=createHorse({}); scene.add(this.rig.group); const x=16, z=132; this.pos.set(x,groundAt(x,z),z); this.yaw=Math.PI*.6; this.place(); },
  place(){ this.rig.group.position.copy(this.pos); this.rig.group.rotation.y=this.yaw; },
  near(){ return G.zone==='world' && !this.mounted && Math.hypot(this.pos.x-P.pos.x,this.pos.z-P.pos.z)<3.2; },
  toggle(){
    if(this.mounted){ if(this.flying) return; this.mounted=false; const sx=Math.cos(P.yaw), sz=-Math.sin(P.yaw); this.pos.copy(P.pos); this.yaw=P.yaw+Math.PI; P.pos.x+=sx*1.3; P.pos.z+=sz*1.3; P.pos.y=groundAt(P.pos.x,P.pos.z,P.pos.y+2); AUDIO.stepS&&AUDIO.stepS('grass'); return; }
    if(P.swim||G.zone!=='world') return;
    this.mounted=true; this.avisoT=performance.now(); P.pos.x=this.pos.x; P.pos.z=this.pos.z; P.yaw=this.yaw+Math.PI; P.crouch=false; AUDIO.uiS&&AUDIO.uiS();
    if(!G.flags.rodeHorse){ G.flags.rodeHorse=true; toast({name:'Montado em '+this.name, r:'rare', icon:'run'}, 'Empurre o joystick até a borda para galopar'); } },
  flying:false, landing:false,
  toggleFly(){ if(!this.mounted) return;
    if(!this.flying){ if(P.st<10) { floatText(null,'Sem vigor','info'); return; } this.flying=true; this.avisoT=performance.now(); this.landing=false; P.vel.y=0; P.pos.y+=1.2; P.onGround=false; G.shake=.2;
      for(let i=0;i<16;i++) sparks(P.pos.clone().add(new THREE.Vector3((Math.random()-.5)*3,.2,(Math.random()-.5)*3)),0xe8e2d0,2,4,6);
      if(!G.flags.flewHorse){ G.flags.flewHorse=true; toast({name:this.name+' abriu as asas', r:'legend', icon:'run'}, 'Olhe para cima para subir; toque de novo para pousar'); } }
    else this.landing=true; },
  flyStep(dt,m,sprint,gy){
    P.swim=false; P.onGround=false; const hs=Math.hypot(P.vel.x,P.vel.z);
    let vy = this.landing? -16 : Math.sin(P.pitch)*Math.max(hs,4)*.9*(m.f>-.1?1:0) - (hs<1?0:0);
    if(!this.landing && m.mag<.05) vy=Math.sin(P.pitch)*6;   // parado no ar: sobe/desce olhando
    P.vel.y += (vy-P.vel.y)*Math.min(1,dt*4); P.pos.y+=P.vel.y*dt;
    const ceil=170; if(P.pos.y>ceil){ P.pos.y=ceil; P.vel.y=Math.min(0,P.vel.y); }
    if(P.pos.y<=gy+.05){ P.pos.y=gy; P.vel.y=0; P.onGround=true; this.flying=false; this.landing=false; G.shake=.25; }
    else if(P.pos.y<WATER_Y+.4 && gy<WATER_Y){ P.pos.y=WATER_Y+.4; P.vel.y=Math.max(0,P.vel.y); }
    this.glide = hs>14 && Math.abs(P.vel.y)<3; },
  call(){ if(this.mounted||G.zone!=='world'||!P) return; for(let i=0;i<12;i++){ const a=P.yaw+Math.PI+i*.52, r=4+(i%3)*2; const x=P.pos.x-Math.sin(a)*r, z=P.pos.z-Math.cos(a)*r; if(inWater(x,z)||inWater(x+1,z)||Math.abs(x)>285||Math.abs(z)>285) continue; this.pos.set(x,groundAt(x,z),z); this.yaw=P.yaw; this.place(); return true; } return false; },
  update(dt){
    if(!this.rig||!P) return; this.t+=dt;
    this.rig.group.visible = G.zone==='world';
    if(this.mounted){
      if(P.dead||G.zone!=='world'||(P.swim&&!this.flying)){ this.flying=false; this.toggle(); return; }
      const v=Math.hypot(P.vel.x,P.vel.z); this.speed+= (v-this.speed)*Math.min(1,dt*6);
      this.pos.set(P.pos.x,P.pos.y,P.pos.z); this.yaw=P.yaw+Math.PI;
    } else { this.speed*=Math.max(0,1-dt*5); this.grazeT-=dt; if(this.grazeT<=0){ this.graze=!this.graze; this.grazeT=this.graze?5+Math.random()*6:3+Math.random()*4; } this.pos.y=groundAt(this.pos.x,this.pos.z,this.pos.y+2); }
    this.phase+=dt*(this.speed>7? this.speed*.85 : this.speed*1.5);
    this.place(); if(this.flying){ this.rig.group.rotation.x=-clamp(P.vel.y*.03,-.35,.35); this.rig.group.rotation.order='YXZ'; } else this.rig.group.rotation.x*=.9;
    animateHorse(this.rig,{phase:this.phase,speed:this.flying?0:this.speed,t:this.t,graze:this.graze,fly:this.flying,glide:this.glide},dt);
    document.body.classList.toggle('riding',this.mounted); document.body.classList.toggle('flying',this.flying);
  }
};

/* ---- 14_meteor.js ---- */
/* =====================================================================
   METEOROS: de vez em quando uma rocha gigante em chamas atravessa o céu
   devagar (~24 s), um círculo vermelho marca onde vai cair e, no impacto,
   uma explosão mata quem estiver perto. Deixa uma cratera com minério raro.
   ===================================================================== */
const METEOR = {
  list:[], craters:[], timer:150+Math.random()*120, geo:null, mat:null,
  init(){
    const g=new THREE.IcosahedronGeometry(1,3); const p=g.attributes.position;
    for(let i=0;i<p.count;i++){ const x=p.getX(i),y=p.getY(i),z=p.getZ(i); const n=1+NOISE.n2(x*2.3+z,y*2.3-z)*.5+NOISE.n2(x*6,z*6+y)*.12; p.setXYZ(i,x*n,y*n,z*n); } g.computeVertexNormals(); this.geo=g;
    const cracks=canvasTex(256,(c,s)=>{ c.fillStyle='#000'; c.fillRect(0,0,s,s); const r=rng(99); c.lineCap='round';
      for(let i=0;i<60;i++){ let x=r()*s,y=r()*s; c.strokeStyle=`rgba(255,${120+r()*100|0},30,${.6+r()*.4})`; c.lineWidth=1+r()*3; c.beginPath(); c.moveTo(x,y); for(let k=0;k<6;k++){ x+=(r()-.5)*40; y+=(r()-.5)*40; c.lineTo(x,y); } c.stroke(); } },1);
    this.mat=new THREE.MeshStandardMaterial({color:0x2a211c, roughness:.95, map:TEX.rock, emissive:0xffffff, emissiveMap:cracks, emissiveIntensity:1.6});
  },
  pickSpot(){
    for(let k=0;k<30;k++){ const near=Math.random()<.3; const a=Math.random()*TAU, r=near? Math.random()*14 : 35+Math.random()*90;
      const x=P.pos.x+Math.cos(a)*r, z=P.pos.z+Math.sin(a)*r; if(Math.abs(x)>270||Math.abs(z)>270||inWater(x,z)) continue;
      if(LOCS.some(l=>l.safe && Math.hypot(x-l.x,z-l.z)<l.r+28)) continue;   // nunca cai nas vilas
      return {x,z}; } return null; },
  spawn(x,z,net){
    if(!this.geo) this.init(); const gy=groundAt(x,z); const dir=Math.random()*TAU; const R=7+Math.random()*3;
    const from=new THREE.Vector3(x+Math.cos(dir)*170, gy+300, z+Math.sin(dir)*170), to=new THREE.Vector3(x,gy,z);
    const mesh=new THREE.Mesh(this.geo,this.mat); mesh.scale.setScalar(R); mesh.position.copy(from); scene.add(mesh);
    const glow=glowSprite(0xff7a20,R*6,.9); glow.material.fog=false; mesh.add(glow); glow.scale.setScalar(6);
    const ring=new THREE.Mesh(new THREE.RingGeometry(20,22.5,48),new THREE.MeshBasicMaterial({color:0xff3b2f,transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false}));
    ring.rotation.x=-Math.PI/2; ring.position.set(x,gy+.3,z); scene.add(ring);
    const inner=new THREE.Mesh(new THREE.CircleGeometry(20,48),new THREE.MeshBasicMaterial({color:0xff3b2f,transparent:true,opacity:.12,depthWrite:false})); inner.rotation.x=-Math.PI/2; inner.position.set(x,gy+.25,z); scene.add(inner);
    const light={pos:mesh.position, color:0xff7a30, base:6, range:60}; LIGHTS.push(light);
    const m={mesh,glow,ring,inner,light,from,to,t:0,dur:24,R}; this.list.push(m);
    const d=Math.round(Math.hypot(x-P.pos.x,z-P.pos.z));
    toast({name:'Meteoro no céu!', r:'legend', icon:'fire'}, d<30?'Ele vai cair aqui! Saia do círculo vermelho':'Vai cair a '+d+' m daqui');
    if(!net && NET.isHost()) NET.send({t:'met', x:+x.toFixed(1), z:+z.toFixed(1)});
  },
  update(dt){
    if(!P||!G.playing) return;
    if(G.zone==='world' && !NET.isClient()){ this.timer-=dt; if(this.timer<=0){ this.timer=240+Math.random()*240; const s=this.pickSpot(); if(s) this.spawn(s.x,s.z); } }
    for(let i=this.list.length-1;i>=0;i--){ const m=this.list[i]; m.t+=dt; const k=Math.min(1,m.t/m.dur); const e=k*k*(.6+.4*k);   // acelera no fim
      m.mesh.position.lerpVectors(m.from,m.to,e); m.mesh.rotation.x+=dt*.4; m.mesh.rotation.y+=dt*.25;
      m.ring.material.opacity=.35+.35*Math.sin(G.t*(4+k*10)); m.inner.material.opacity=.06+k*.2;
      const vel=m.to.clone().sub(m.from).normalize();
      if(G.zone==='world'){ for(let q=0;q<4;q++) flame(m.mesh.position.clone().addScaledVector(vel,-m.R*(.6+Math.random())).add(new THREE.Vector3((Math.random()-.5)*m.R,(Math.random()-.5)*m.R,(Math.random()-.5)*m.R)), vel.clone().multiplyScalar(-6).add(new THREE.Vector3(0,2,0)), m.R*(1.2+Math.random()), 1.4, q%2?0xff7a20:0xffc048);
        if(Math.random()<dt*8) emitSmoke && emitSmoke(m.mesh.position.clone().addScaledVector(vel,-m.R*2), 6); }
      const d=Math.hypot(m.mesh.position.x-P.pos.x,m.mesh.position.z-P.pos.z); if(k>.6) G.shake=Math.max(G.shake,(k-.6)*.6*Math.max(0,1-d/250));
      if(k>=1){ this.impact(m); this.list.splice(i,1); }
    }
    for(let i=this.craters.length-1;i>=0;i--){ const c=this.craters[i]; c.t+=dt;
      if(c.t<40 && G.zone==='world' && Math.random()<dt*12){ const a=Math.random()*TAU, r=Math.random()*14; flame(new THREE.Vector3(c.x+Math.cos(a)*r,c.y+.3,c.z+Math.sin(a)*r),new THREE.Vector3(0,2.5,0),1.4+Math.random()*1.6,.8); }
      if(c.t<60 && Math.random()<dt*3) emitSmoke && emitSmoke(new THREE.Vector3(c.x+(Math.random()-.5)*10,c.y+1,c.z+(Math.random()-.5)*10),4);
      c.rock.material.emissiveIntensity=Math.max(0,1.6-c.t/40); if(c.t>40 && c.light){ const j=LIGHTS.indexOf(c.light); if(j>=0) LIGHTS.splice(j,1); c.light=null; } }
  },
  impact(m){
    const p=m.to; scene.remove(m.mesh); scene.remove(m.ring); scene.remove(m.inner); const j=LIGHTS.indexOf(m.light); if(j>=0) LIGHTS.splice(j,1);
    if(G.zone==='world'){
      for(let q=0;q<5;q++) explode(p.clone().add(new THREE.Vector3((Math.random()-.5)*12,2+Math.random()*6,(Math.random()-.5)*12)),22,q%2?0xff7a20:0xffb040);
      for(let q=0;q<50;q++){ const a=Math.random()*TAU, s=10+Math.random()*25; flame(p.clone().add(new THREE.Vector3(0,2,0)), new THREE.Vector3(Math.cos(a)*s,6+Math.random()*16,Math.sin(a)*s), 3+Math.random()*4, 1.6, q%3?0xff7a20:0xffd070); }
      sparks(p.clone().add(new THREE.Vector3(0,3,0)),0x8a7a60,40,22,14);
      for(let q=0;q<14;q++) emitSmoke && emitSmoke(p.clone().add(new THREE.Vector3((Math.random()-.5)*20,3+Math.random()*8,(Math.random()-.5)*20)),10);
    }
    const dist=Math.hypot(P.pos.x-p.x,P.pos.z-p.z);
    G.shake=Math.max(G.shake, 1.6*Math.max(0,1-dist/220)); G.flash=Math.max(G.flash||0, Math.max(0,.9-dist/200));
    if(AUDIO.thunderS) AUDIO.thunderS(); if(AUDIO.hitS) AUDIO.hitS(true);
    // dano: morte certa no centro, cai com a distância
    if(G.zone==='world' && !P.dead){ if(dist<15){ P.invuln=0; hurtPlayer(99999,p,{aoe:true}); } else if(dist<34){ P.invuln=0; hurtPlayer(Math.round(160*(1-(dist-15)/19)),p,{aoe:true,fire:true}); const k=(34-dist)*1.2; P.vel.x+=(P.pos.x-p.x)/dist*k; P.vel.z+=(P.pos.z-p.z)/dist*k; P.vel.y=6; } }
    for(const e of [...ENEMIES]){ if(e.dead||e.zone!=='world') continue; const d=Math.hypot(e.pos.x-p.x,e.pos.z-p.z); if(d<34) damageEnemy(e, d<15?99999:Math.round(600*(1-(d-15)/19)), {type:'fire', from:'meteor', dir:e.pos.clone().sub(p).setY(0).normalize(), knock:4}); }
    // cratera com a rocha fumegando e minério raro
    const y=groundAt(p.x,p.z);
    const cr=new THREE.Mesh(new THREE.CircleGeometry(16,40),new THREE.MeshStandardMaterial({color:0x14100c,roughness:1,transparent:true,opacity:.9,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false}));
    cr.rotation.x=-Math.PI/2; cr.position.set(p.x,y+.06,p.z); scene.add(cr);
    const rock=new THREE.Mesh(this.geo,this.mat.clone()); rock.scale.setScalar(m.R*.55); rock.position.set(p.x,y+m.R*.2,p.z); rock.castShadow=true; scene.add(rock); COL.circle(p.x,p.z,m.R*.5,y+m.R*.7,'rock');
    for(let q=0;q<10;q++){ const a=q/10*TAU, r=12+Math.random()*4; const b=new THREE.Mesh(new THREE.DodecahedronGeometry(.6+Math.random()*1.2,0),MAT.rock); b.position.set(p.x+Math.cos(a)*r,groundAt(p.x+Math.cos(a)*r,p.z+Math.sin(a)*r)+.3,p.z+Math.sin(a)*r); b.rotation.set(Math.random(),Math.random(),Math.random()); scene.add(b); }
    const light={pos:new THREE.Vector3(p.x,y+3,p.z), color:0xff6a20, base:4, range:30}; LIGHTS.push(light);
    this.craters.push({x:p.x,y,z:p.z,t:0,rock,light});
    dropBag(p.x+m.R*.8, p.z, [['silver_ore',1,],['gem_ruby',1],['iron_ore',3]].map(([i,n])=>[i,n]), 0, 'world');
    if(dist<120) toast({name:'O meteoro caiu', r:'epic', icon:'fire'}, 'A cratera tem minério raro');
  }
};

/* ---- 15_models.js ---- */
/* =====================================================================
   MODELOS 3D (.glb)
   Cada arquivo da pasta modelos/ (ou importado no celular) entra no jogo
   pelo nome: soldado.glb vira o Guarda Sombrio, lobo.glb vira o Lobo etc.
   (a lista completa de nomes está em MODEL_OF, logo abaixo).

   Como o modelo se mexe, em ordem de preferência:
   1) Animações que vêm dentro do .glb, pelo nome: parado, andar, correr,
      atacar, defender, levar_dano, morrer, mirar, atirar, render
      (também entende os nomes em inglês: idle, walk, run, attack...).
   2) Esqueleto com os nomes do auto-rig (Hip, L_Thigh...): o jogo mexe os
      ossos com a mesma pose dos bonecos feitos por código.
   3) Sem esqueleto: o corpo inteiro balança, inclina e investe.

   Tamanho e direção: altura em metros e giro em graus, em
   modelos/ajustes.json, por exemplo {"orc": {"altura": 2.1, "giro": 90}}.
   ===================================================================== */
// nome do arquivo de cada personagem
const MODEL_OF = {
  // inimigos (FOES)
  soldier:'soldado', knight:'cavaleiro', skeleton:'esqueleto', skel_archer:'esqueleto_arqueiro', zombie:'zumbi',
  bandit:'bandido', bandit_archer:'bandido_arqueiro', garrek:'garrek', orc:'orc', orc_archer:'orc_arqueiro',
  troll:'troll', minotaur:'minotauro', cyclops:'ciclope', gorgon:'gorgona', malvorn:'malvorn', cerberus:'cerbero', hydra:'hidra',
  wolf:'lobo', wolf_alpha:'lobo_alfa', bear:'urso', old_bear:'urso_garra_velha', spider:'aranha', deer:'cervo', rabbit:'coelho', boar:'javali',
  // heróis (CLASS_MODELS)
  vanguard:'heroi_vanguarda', gladiator:'heroi_gladiador', ranger:'heroi_patrulheiro', marksman:'heroi_crepusculo',
  archmage:'heroi_arquimago', pyromancer:'heroi_piromante', clansman:'heroi_cla', berserker:'heroi_berserker',
  nightblade:'heroi_lamina_noturna', phantom:'heroi_sombra_esmeralda', crusader:'heroi_cruzado_solar', templar:'heroi_sentinela_prata',
  runeseer:'heroi_oraculo_runico', bloodsage:'heroi_sabio_cinzas',
  // moradores (NPC_DEFS)
  aldric:'aldric', mirela:'mirela', jonas:'jonas', borin:'borin', elara:'elara', tomas:'tomas', rolf:'rolf', marta:'marta',
  anselm:'anselm', odo:'odo', benedito:'benedito', viajante:'mercador', crianca:'pipo', lia:'lia'
};
// o dragão tem voo e sopro feitos por código: o modelo dele ainda precisa ser ligado à mão
const MODEL_SKIP = new Set(['dragon']);  // (o dragão usa skinDragon: o .glb vai por cima do esqueleto de código)
for(const k in FOES){ const m=MODEL_OF[k]; if(m && !FOES[k].model && !MODEL_SKIP.has(k)) FOES[k].model=m; }
for(const cls in CLASS_MODELS) for(const v of CLASS_MODELS[cls]){ const m=MODEL_OF[v.id]; if(m){ v.look.model=m; } }
for(const d of NPC_DEFS){ const m=MODEL_OF[d.id]; if(m){ d.look.model=m; } }

const MODELS = {
  ready:{}, loading:{}, failed:{},
  // ajustes que já vinham no jogo (ajustes.json e importados mandam mais)
  cfg:{ soldado:{altura:1.9, giro:-90}, cavaleiro:{altura:2.05, giro:-90, rigido:true} },
  // altura padrão dos bichos (humanoides: 1,85 m; o "scale" de cada inimigo multiplica)
  HEIGHT:{ dragao:5.8, lobo:.9, lobo_alfa:1.25, urso:1.5, urso_garra_velha:1.95, aranha:.8, cervo:1.75, coelho:.35, javali:.95, cerbero:1.8, hidra:4.2, pipo:1.2, lia:1.2 },
  conf(name){
    const c=Object.assign({altura:this.HEIGHT[name]||1.85, giro:0}, this.cfg[name], ASSETS.adjust[name]);
    if(c.height) c.altura=c.height; if(c.yaw!==undefined) c.giro=c.yaw*180/Math.PI;
    return c;
  },
  loader(){
    if(this._ld) return this._ld; const l=new THREE.GLTFLoader();
    try{ if(THREE.DRACOLoader){ const d=new THREE.DRACOLoader(); d.setDecoderPath('libs/draco/'); l.setDRACOLoader(d); } }catch(e){ console.warn('draco',e); }
    try{ if(typeof MeshoptDecoder!=='undefined') l.setMeshoptDecoder(MeshoptDecoder); }catch(e){ console.warn('meshopt',e); }
    // texturas maiores que o limite escolhido (Pacotes extras) são reduzidas ao abrir: o arquivo fica intacto
    const parse=l.parse.bind(l);
    l.parse=(buf,path,ok,err)=>{
      // modelos pesados demais (milhões de triângulos) fecham o app no celular: recusa antes de abrir
      const tri=MODELS.contaTri(buf), lim=MODELS.LIMITE_TRI;
      if(tri>lim){ const e=new Error('pesado demais: '+(tri/1e6).toFixed(1).replace('.',',')+' mi de triângulos (máx. '+Math.round(lim/1000)+' mil)'); setTimeout(()=>err&&err(e),0); return; }
      return parse(buf,path,g=>{ try{ MODELS.limitTex(g.scene||(g.scenes&&g.scenes[0])); }catch(e){ console.warn('textura',e); } ok(g); },err); };
    return this._ld=l;
  },
  LIMITE_TRI: 600000,
  // conta os triângulos lendo só o cabeçalho JSON do .glb (sem abrir a malha)
  contaTri(buf){
    try{ const dv=new DataView(buf); if(dv.getUint32(0,true)!==0x46546C67) return 0;
      const len=dv.getUint32(12,true); const j=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,len)));
      let t=0; for(const m of j.meshes||[]) for(const p of m.primitives||[]){ if(p.mode!==undefined && p.mode!==4) continue;
        const a=j.accessors[p.indices!==undefined?p.indices:p.attributes.POSITION]; t+=a?a.count/3:0; }
      return t; }catch(e){ return 0; }
  },
  limitTex(root){
    let max=+store.get('cdf_tex_max',2048); const gpu=(typeof renderer!=='undefined'&&renderer.capabilities&&renderer.capabilities.maxTextureSize)||4096;
    if(!max||max>gpu) max=gpu; if(!root) return;
    const feito=new Map();
    root.traverse(o=>{ if(!o.material) return; for(const m of [].concat(o.material)) for(const k in m){ const t=m[k]; if(!t||!t.isTexture||!t.image) continue;
      const im=t.image, w=im.width||0, h=im.height||0; if(Math.max(w,h)<=max) continue;
      let cv=feito.get(im);
      if(!cv){ const s=max/Math.max(w,h); cv=document.createElement('canvas'); cv.width=Math.max(1,Math.round(w*s)); cv.height=Math.max(1,Math.round(h*s));
        cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height); feito.set(im,cv); try{ if(im.close) im.close(); }catch(e){} }
      t.image=cv; t.needsUpdate=true; } });
  },
  // carrega os modelos de personagens que existem (os de cenário são lidos por quem usa)
  loadAll(){ const chars=new Set(Object.values(MODEL_OF)); chars.add('dragao'); for(const k in FOES) if(FOES[k].model) chars.add(FOES[k].model);
    for(const n of ASSETS.models()) if(chars.has(n)) this.load(n); },
  // tira a textura de cor (a maior) de dentro de um .glb: usado nas placas de chão
  async texture(name){
    try{ const buf=await ASSETS.buffer(name); const gltf=await new Promise((res,rej)=>this.loader().parse(buf,'',res,rej));
      let best=null, area=0; gltf.scene.traverse(o=>{ if(!o.isMesh) return; for(const m of [].concat(o.material)){ const im=m&&m.map&&m.map.image; if(im){ const a=(im.width||0)*(im.height||0); if(a>area){ area=a; best=im; } } } });
      if(!best) ASSETS.errors[name]='o .glb não tem textura de cor';
      return best;
    }catch(err){ console.error('textura',name,err); ASSETS.errors[name]=String(err&&err.message||err).slice(0,80); return null; }
  },
  load(name){
    if(!name||this.ready[name]||this.loading[name]||this.failed[name]) return;
    if(!ASSETS.has(name) || typeof THREE.GLTFLoader==='undefined'){ this.failed[name]=true; return; }
    this.loading[name]=true;
    ASSETS.buffer(name)
      .then(buf=>new Promise((res,rej)=>this.loader().parse(buf,'',res,rej)))
      .then(gltf=>{ this.prepare(name,gltf); this.ready[name]=gltf; this.loading[name]=false; delete ASSETS.errors[name]; this.swapExisting(name); })
      .catch(err=>{ console.error('modelo',name,err); this.failed[name]=true; this.loading[name]=false; ASSETS.errors[name]=String(err&&err.message||err).slice(0,80); });
  },
  // nomes das animações aceitos para cada situação
  CLIPS:{
    parado:['parado','idle','stand','breath','respir'], andar:['andar','walk','caminh'], correr:['correr','run','sprint','galop','trot'],
    atacar:['atacar','attack','golpe','slash','swing','punch','morder','bite','pancada','rabada','strike'], defender:['defender','block','defend','guard','escudo'],
    levar_dano:['levar_dano','dano','hit','damage','hurt','impact','react'], morrer:['morrer','death','die','dead','dying','morte'],
    mirar:['mirar','aim','draw'], atirar:['atirar','shoot','fire','cast','cuspir','throw','invocar'], render:['render','ajoelhar','surrender','kneel'],
    // dragão
    voar:['voar','fly','flying','voo','flap'], planar:['planar','glide','soar'], decolar:['decolar','takeoff','take_off'], pousar:['pousar','land'],
    cuspir_fogo:['cuspir_fogo','cuspir','breath','fogo','fire'], morder:['morder','bite'], rabada:['rabada','tail']
  },
  matchClips(anims){
    const out={}; const norm=s=>String(s).toLowerCase().replace(/^.*[|:]/,'').normalize('NFD').replace(/[̀-ͯ]/g,'');
    for(const st in this.CLIPS){ const al=this.CLIPS[st];
      let c=anims.find(a=>norm(a.name)===st) || anims.find(a=>al.some(w=>norm(a.name)===w)) || anims.find(a=>al.some(w=>norm(a.name).includes(w)));
      if(c) out[st]=c; }
    // animação única sem nome conhecido: usa como "andar/parado"
    if(!Object.keys(out).length && anims.length){ out.parado=anims[0]; out.andar=anims[0]; }
    return out;
  },
  prepare(name,gltf){
    const c=this.conf(name); gltf.scene.updateMatrixWorld(true);
    const box=new THREE.Box3().setFromObject(gltf.scene); const h=box.max.y-box.min.y||1;
    let skinned=false, bones=0; gltf.scene.traverse(o=>{ if(o.isSkinnedMesh) skinned=true; if(o.isBone) bones++; });
    const clips=this.matchClips(gltf.animations||[]);
    const auto=['Hip','L_Thigh','R_Thigh','L_Upperarm','R_Upperarm'].every(n=>gltf.scene.getObjectByName(n));
    const mode = Object.keys(clips).length ? 'clips' : (auto && skinned && !c.rigido) ? 'bones' : 'rigid';
    gltf.userData={scale:c.altura/h, yaw:(c.giro||0)*Math.PI/180, minY:box.min.y, mode, clips};
    gltf.scene.traverse(o=>{ if(o.isMesh){ const m=o.material; if(m){ m.envMapIntensity=.8; if(m.map) m.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy()); } } });
    console.info('modelo', name, mode, Object.keys(clips).join(',')||'-', bones+' ossos');
  },
  has(name){ return !!this.ready[name]; },
  // monta um "rig" compatível com o resto do jogo
  rig(name, sc=1){
    const gltf=this.ready[name]; const u=gltf.userData;
    const g=new THREE.Group(); g.scale.setScalar(sc); const body=new THREE.Group(); g.add(body); const inner=new THREE.Group(); inner.rotation.y=u.yaw; inner.scale.setScalar(u.scale); inner.position.y=-u.minY*u.scale; body.add(inner);
    const root=THREE.SkeletonUtils? THREE.SkeletonUtils.clone(gltf.scene) : gltf.scene.clone(true); inner.add(root);
    const mats=[]; const bones={};
    root.traverse(o=>{ if(o.isBone) bones[o.name]=o;
      if(o.isMesh){ o.castShadow=true; o.receiveShadow=false; o.frustumCulled=false;
        const one=m=>{ const k=m.clone(); if(typeof cubeRT!=='undefined' && cubeRT && 'envMap' in k) k.envMap=cubeRT.texture; if(k.emissive) mats.push(k); return k; };
        o.material=Array.isArray(o.material)? o.material.map(one) : one(o.material); } });
    const bind={}; for(const k in bones){ bind[k]={q:bones[k].quaternion.clone(), p:bones[k].position.clone()}; }
    const order=['Hip','Waist','Spine01','Spine02','NeckTwist01','Head','L_Thigh','L_Calf','R_Thigh','R_Calf','L_Clavicle','L_Upperarm','L_Forearm','R_Clavicle','R_Upperarm','R_Forearm'].filter(n=>bones[n]);
    // rig "virtual" no formato dos bonecos de código: humanoidPose escreve aqui e nós passamos para o modelo
    const V=()=>({rotation:{x:0,y:0,z:0}, position:{y:0}, userData:{}, add(){}, remove(){}});
    const lL=V(), rL=V(), lArm=V(), rArm=V(); lL.userData.shin=V(); rL.userData.shin=V(); lArm.userData.fore=V(); rArm.userData.fore=V();
    const torso=V(); torso.position.y=1.32; const head=V();
    const r={group:g, body, mode:u.mode, rigid:u.mode==='rigid', kind:'gltf', model:name, root, bones, bind, order, scale:u.scale, lL, rL, lArm, rArm, torso, head, mats, height:this.conf(name).altura*sc+.15, phase:0};
    if(u.mode==='clips'){ r.mixer=new THREE.AnimationMixer(root); r.actions={}; for(const st in u.clips) r.actions[st]=r.mixer.clipAction(u.clips[st]); r.state=''; }
    return r;
  },
  // escolhe a animação do .glb pela situação do personagem
  pickState(r,o){
    const A=r.actions, ok=s=>!!A[s];
    let s='parado';
    if(r.dead) s='morrer';
    else if(o.stagger) s='levar_dano';
    else if(o.surrender) s='render';
    else if(o.atk) s = o.aim && ok('atirar') ? 'atirar' : 'atacar';
    else if(o.aim) s='mirar';
    else if(o.block) s='defender';
    else if((o.amp||0)>.2) s = o.run ? 'correr' : 'andar';
    const back={levar_dano:'parado', render:'parado', atirar:'atacar', mirar:'parado', defender:'parado', correr:'andar', andar:'parado', atacar:'parado'};
    while(!ok(s) && back[s]) s=back[s];
    return ok(s)? s : null;
  },
  dies(r){ return r && r.mode==='clips' && !!r.actions.morrer; },
  // toca a animação s (troca suave) e avança o tempo
  play(r, s, dt, amp){
    if(s && s!==r.state){ const a=r.actions[s]; const prev=r.actions[r.state];
      const once = s==='morrer'||s==='pousar'||s==='decolar';
      a.reset(); a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat, Infinity); a.clampWhenFinished = once;
      a.fadeIn(s==='atacar'||s==='levar_dano'?.08:.22).play(); if(prev) prev.fadeOut(.2); r.state=s; }
    if((s==='andar'||s==='correr') && amp) r.actions[s].timeScale = Math.max(.6, Math.min(1.6, amp*1.2));
    r.mixer.update(Math.min(.1, dt||.016));
  },
  // primeira animação da lista que o .glb tiver
  first(r, list){ for(const s of list) if(r.actions[s]) return s; return null; },
  // dragão: o esqueleto de código continua (voo, sopro, mordida); o .glb é só o visual
  skinDragon(R){
    if(R.glb) return; const m=this.rig('dragao', 1);
    R.group.traverse(o=>{ if(o.isMesh && o!==R.mouthGlow) o.visible=false; });
    R.group.add(m.group); R.glb=m; R.mats.push(...m.mats);
  },
  dragonPose(R, e, dt){
    const m=R.glb; if(!m || m.mode!=='clips'){ return; }
    const st=e.state, p=e.pos, sp = R._lp ? Math.hypot(p.x-R._lp.x, p.z-R._lp.z)/Math.max(dt,1e-3) : 0; R._lp={x:p.x, z:p.z};
    const L = e.dead ? ['morrer'] :
      st==='breath' ? ['cuspir_fogo','atirar','atacar'] : st==='bite' ? ['morder','atacar'] : st==='tail' ? ['rabada','atacar'] :
      st==='takeoff' ? ['decolar','voar','andar'] : st==='land' ? ['pousar','voar','parado'] :
      (st==='fly'||e.flying) ? ['voar','planar','andar','parado'] : (sp>.5 ? ['andar','parado'] : ['parado','andar']);
    this.play(m, this.first(m,L), dt, 1);
  },
  applyPose(r, o={}){
    if(r.mode==='clips'){ const s=this.pickState(r,o); this.play(r, s, o.dt, o.amp); return; }
    if(r.rigid){ // modelo sem esqueleto: o corpo inteiro balança, inclina e investe
      const bob=r.torso.position.y-1.32, sw=r.lL.rotation.x, ra=r.rArm.rotation.x; const atk = ra<-1.5 ? 'up' : ra>-.5 && ra<-.2 && r.torso.rotation.x>.15 ? 'hit' : '';
      r.body.position.y=Math.max(-.05,bob)*1.4; r.body.rotation.order='YXZ';
      r.body.rotation.z=sw*.09;                                  // gingado de um lado para o outro ao andar
      r.body.rotation.x= atk==='up'? -.16 : atk==='hit'? .3 : r.torso.rotation.x*.6;   // inclina para trás no preparo e para frente no golpe
      r.body.rotation.y= r.torso.rotation.y*.7;
      r.body.position.z= atk==='hit'? .35 : 0;
      return; }
    const B=r.bones, Z=this._Z||(this._Z=new THREE.Vector3(0,0,1)), Y=this._Y||(this._Y=new THREE.Vector3(0,1,0)), X=this._X||(this._X=new THREE.Vector3(1,0,0));
    for(const n of r.order){ B[n].quaternion.copy(r.bind[n].q); }
    const tmp=this._t||(this._t=new THREE.Quaternion()), pq=this._p||(this._p=new THREE.Quaternion()), d=this._d||(this._d=new THREE.Quaternion());
    const parentQ=(bone)=>{ pq.identity(); const chain=[]; for(let p=bone.parent; p && p!==r.root; p=p.parent) chain.unshift(p); for(const p of chain) pq.multiply(p.quaternion); return pq; };
    const rot=(name,axis,ang)=>{ const b=B[name]; if(!b||!ang) return; const P=parentQ(b); d.setFromAxisAngle(axis,ang); tmp.copy(P).invert().multiply(d).multiply(P); b.quaternion.premultiply(tmp); };
    const tw=r.torso.rotation.y, ln=r.torso.rotation.x;
    rot('Spine01',Y,tw*.5); rot('Spine01',Z,-ln*.5); rot('Spine02',Y,tw*.5); rot('Spine02',Z,-ln*.5);
    rot('Head',Z,-r.head.rotation.x); rot('Head',Y,r.head.rotation.y);
    rot('L_Thigh',Z,-r.lL.rotation.x); rot('L_Thigh',X,r.lL.rotation.z); rot('L_Calf',Z,-r.lL.userData.shin.rotation.x);
    rot('R_Thigh',Z,-r.rL.rotation.x); rot('R_Thigh',X,r.rL.rotation.z); rot('R_Calf',Z,-r.rL.userData.shin.rotation.x);
    rot('L_Upperarm',Z,-r.lArm.rotation.x); rot('L_Upperarm',X,-r.lArm.rotation.z); rot('L_Forearm',Z,-r.lArm.userData.fore.rotation.x);
    rot('R_Upperarm',Z,-r.rArm.rotation.x); rot('R_Upperarm',X,-r.rArm.rotation.z); rot('R_Forearm',Z,-r.rArm.userData.fore.rotation.x);
    if(B.Hip){ B.Hip.position.copy(r.bind.Hip.p); B.Hip.position.y += (r.torso.position.y-1.32)/r.scale; }
  },
  // troca os bonecos já existentes pelo modelo assim que ele carrega
  swapExisting(name){
    for(const e of ENEMIES){ if(e.dead || !e.def.model || e.def.model!==name || e.rig.kind==='gltf') continue;
      const nr=this.rig(name, e.def.scale||1); for(const c of [...e.group.children]) if(!c.userData.keep) e.group.remove(c); nr.group.remove(nr.body); e.group.add(nr.body); nr.group=e.group; e.rig=nr; e.h=nr.height; }
    // moradores (o grupo deles fica na cena e guarda a posição)
    if(typeof NPCS!=='undefined') for(const n of NPCS){ if(!n.look || n.look.model!==name || n.rig.kind==='gltf') continue;
      const nr=this.rig(name, n.scale||1); for(const c of [...n.group.children]) if(!c.userData.keep) n.group.remove(c); nr.group.remove(nr.body); n.group.add(nr.body); nr.group=n.group; n.rig=nr; }
    if(name==='dragao') for(const e of ENEMIES) if(e.rig && e.rig.kind==='dragon') this.skinDragon(e.rig);
    // prévia da tela de classes
    if(typeof PREVIEW!=='undefined' && PREVIEW.rig && PREVIEW.show) try{ PREVIEW.show(); }catch(e){}
  }
};
