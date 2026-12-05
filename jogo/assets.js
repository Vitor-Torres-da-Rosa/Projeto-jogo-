'use strict';
/* =====================================================================
   ARQUIVOS DO JOGO: modelos 3D, texturas, música e vegetação
   ---------------------------------------------------------------------
   De onde vêm:
   1) Pastas do jogo: modelos/, texturas/, musica/, vegetacao/.
      A lista (arquivos.json) é gerada sozinha ao montar o app.
   2) Arquivos importados no próprio celular (Ajustes → Modelos 3D).
      Ficam guardados no aparelho e valem mais que os das pastas.

   O nome do arquivo é o nome usado no jogo:
     modelos/soldado.glb      → 'soldado'
     texturas/chao_grama.jpg  → 'chao_grama'
     musica/inicio.mp3        → 'musica_inicio'
     vegetacao/pinheiro.bin   → 'veg_pinheiro'
   ===================================================================== */
const ASSETS = {
  files:{},   // nome → caminho do arquivo que veio com o jogo
  local:{},   // nome → Blob importado no aparelho
  bytes:{},   // nome → Uint8Array já carregado (música e vegetação, lidos na hora)
  urls:{},    // nome → endereço blob: dos importados
  pack:{},    // nome → bytes dos arquivos baixados dos pacotes extras (pacotes.js)
  errors:{},  // nome → mensagem de erro ao abrir
  adjust:{},  // ajustes por modelo (modelos/ajustes.json + importados)
  PREFIX:{modelos:'', texturas:'', musica:'musica_', vegetacao:'veg_'},
  DB:'fortaleza-arquivos', STORE:'arquivos',

  key(folder, file){ return (this.PREFIX[folder]||'') + this.clean(file); },
  clean(file){ return String(file).replace(/\.[^.]+$/,'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9_]+/g,'_').replace(/^_+|_+$/g,''); },
  has(n){ return !!(this.local[n] || this.files[n]); },
  isLocal(n){ return !!this.local[n]; },
  isModel(n){ const f=this.files[n]; return this.local[n] ? this.local[n]._kind==='glb' : !!(f && /\.glb$/i.test(f)); },
  url(n){ if(this.local[n]) return this.urls[n] || (this.urls[n]=URL.createObjectURL(this.local[n])); return this.files[n] || null; },
  get(n){ return this.bytes[n] || null; },
  async buffer(n){
    if(this.local[n]) return await this.local[n].arrayBuffer();
    if(!this.files[n]) throw new Error('arquivo não encontrado');
    const r=await fetch(this.files[n]); if(!r.ok) throw new Error('HTTP '+r.status); return await r.arrayBuffer();
  },
  models(){ const s=new Set(); for(const n in this.files) if(this.isModel(n)) s.add(n); for(const n in this.local) if(this.isModel(n)) s.add(n); return [...s].sort(); },

  /* ---------- carregamento inicial ---------- */
  async start(){
    try{
      const r=await fetch('arquivos.json',{cache:'no-store'});
      if(r.ok){ const list=await r.json(); for(const folder in list) for(const f of list[folder]){ const k=this.key(folder,f);
        // mesmo nome em .glb e em foto: fica o .glb (é o original, com mais qualidade)
        if(this.files[k] && /\.glb$/i.test(this.files[k]) && !/\.glb$/i.test(f)) continue;
        this.files[k]=folder+'/'+f; } }
    }catch(e){ console.warn('arquivos.json não encontrado', e); }
    // se o app fechou no meio do carregamento passado, abre em modo seguro (sem pacotes nem importados)
    try{ this.seguro=localStorage.getItem('cdf_boot')==='1'; localStorage.setItem('cdf_boot','1'); }catch(e){}
    // pacotes extras baixados no celular (app Android): entram no lugar dos básicos,
    // menos os modelos que já vêm otimizados no app (os do pacote são pesados demais para abrir no celular)
    try{ if(!this.seguro && typeof AppPacote!=='undefined') for(const f of JSON.parse(AppPacote.lista())){ const ext=f.nome.split('.').pop();
      const folder=ext==='mp3'?'musica':ext==='glb'?'modelos':'texturas', k=this.key(folder,f.nome);
      if(this.files[k] && /\.glb$/i.test(this.files[k]) && !this.pack[k]) continue;
      if(/^chao_/.test(k) && ext==='glb') continue;
      if(f.bytes>15*1048576) continue; // originais ultra pesados: travam o celular, ficam de fora // chão: a textura do .glb vem recortada, fica a foto
      this.files[k]='pacote/'+f.nome; this.pack[k]=f.bytes; } }catch(e){ console.warn('pacotes extras', e); }
    try{ const r=await fetch('modelos/ajustes.json',{cache:'no-store'}); if(r.ok) Object.assign(this.adjust, await r.json()); }catch(e){}
    if(!this.seguro){ try{ await this.loadLocal(); }catch(e){ console.warn('arquivos do aparelho', e); } }
    // a vegetação é lida na hora pelo jogo: já deixa os bytes prontos
    const pre=Object.keys(Object.assign({},this.files,this.local)).filter(n=>n.startsWith('veg_') && !n.endsWith('_tex'));
    await Promise.all(pre.map(n=>this.buffer(n).then(b=>{ this.bytes[n]=new Uint8Array(b); }).catch(e=>console.warn('arquivo',n,e))));
    return true;
  },

  /* ---------- arquivos guardados no aparelho (IndexedDB) ---------- */
  db(){
    if(this._db) return this._db;
    return this._db=new Promise((res,rej)=>{ const q=indexedDB.open(this.DB,1);
      q.onupgradeneeded=()=>q.result.createObjectStore(this.STORE,{keyPath:'name'});
      q.onsuccess=()=>res(q.result); q.onerror=()=>rej(q.error); });
  },
  async tx(mode, fn){ const db=await this.db(); return new Promise((res,rej)=>{ const t=db.transaction(this.STORE,mode); const st=t.objectStore(this.STORE); const out=fn(st); t.oncomplete=()=>res(out&&out.result!==undefined?out.result:out); t.onerror=()=>rej(t.error); }); },
  async loadLocal(){
    const all=await this.tx('readonly', st=>st.getAll());
    for(const it of all||[]){ const b=it.blob; b._kind=it.kind; this.local[it.name]=b; if(it.adjust) this.adjust[it.name]=Object.assign({},this.adjust[it.name],it.adjust); }
  },
  // importa arquivos escolhidos no celular; devolve [{name, ok, msg}]
  async importFiles(fileList){
    const out=[];
    for(const f of fileList){
      const ext=(f.name.match(/\.([^.]+)$/)||[])[1]; const e=(ext||'').toLowerCase();
      let name=this.clean(f.name), kind=e;
      if(e==='mp3'){ if(!name.startsWith('musica_')) name='musica_'+name; }
      else if(e==='jpeg'||e==='png'){ kind='jpg'; }
      else if(e!=='glb' && e!=='jpg'){ out.push({name:f.name, ok:false, msg:'tipo não aceito (use .glb)'}); continue; }
      if(e==='glb'){ const head=new Uint8Array(await f.slice(0,4).arrayBuffer()); if(String.fromCharCode(...head)!=='glTF'){ out.push({name:f.name, ok:false, msg:'não é um .glb válido'}); continue; } }
      const blob=new Blob([f],{type:f.type||'application/octet-stream'});
      try{ await this.tx('readwrite', st=>st.put({name, kind, blob, size:f.size, date:Date.now()})); }
      catch(err){ out.push({name, ok:false, msg:'sem espaço no aparelho'}); continue; }
      blob._kind=kind; this.local[name]=blob; if(this.urls[name]){ URL.revokeObjectURL(this.urls[name]); delete this.urls[name]; }
      out.push({name, ok:true, msg:(f.size/1048576).toFixed(1)+' MB'});
    }
    return out;
  },
  async remove(name){ await this.tx('readwrite', st=>st.delete(name)); delete this.local[name]; },
  async removeAll(){ await this.tx('readwrite', st=>st.clear()); this.local={}; },

  /* ---------- tela de Ajustes → Modelos 3D ---------- */
  // lista de modelos planejados (mesmos nomes da tabela "Modelos 3D do Caminho da Fortaleza")
  CATALOG:[
    ['Inimigos', 'soldado cavaleiro esqueleto esqueleto_arqueiro zumbi bandido bandido_arqueiro garrek orc orc_arqueiro'],
    ['Criaturas e chefes', 'troll minotauro ciclope gorgona malvorn cerbero hidra dragao'],
    ['Animais', 'lobo lobo_alfa urso urso_garra_velha aranha cervo coelho javali'],
    ['Heróis', 'heroi_vanguarda heroi_gladiador heroi_patrulheiro heroi_crepusculo heroi_arquimago heroi_piromante heroi_cla heroi_berserker heroi_lamina_noturna heroi_sombra_esmeralda heroi_cruzado_solar heroi_sentinela_prata heroi_oraculo_runico heroi_sabio_cinzas'],
    ['Moradores', 'aldric mirela jonas borin elara tomas rolf marta anselm odo benedito mercador pipo lia'],
    ['Montaria', 'trovao'],
    ['Chão (textura tirada do .glb)', 'chao_grama chao_terra chao_estrada_pedra chao_rocha chao_areia chao_rocha_escura chao_lajes_castelo'],
    ['Cenário', 'pinheiro carvalho arvore_morta arvore_redonda arbusto tufo_grama pedra_media rocha_grande seixos tronco_caido toco cogumelos flor_sombra barril caixote bau fogueira poste_tocha cerca_madeira carroca poco placa_caminho tenda estandarte casa_aldeia muro_pedra lapide torre_vigia arco_ruina']
  ],
  statusOf(n){
    if(this.errors[n]) return ['erro', 'Erro: '+this.errors[n]];
    if(this.isLocal(n)) return ['imp', 'Importado no celular'];
    if(this.pack[n]) return ['ok', 'Baixado (pacote extra)'];
    if(this.files[n] && /\.glb$/i.test(this.files[n])) return ['ok', 'No jogo'];
    if(this.files[n] || this.files['veg_'+n]) return ['velho', 'Versão reduzida antiga'];
    return ['falta', 'Falta'];
  },
  settingsHTML(){
    const known=new Set(); let total=0, have=0;
    const row=n=>{ known.add(n); total++; const [k,t]=this.statusOf(n); if(k!=='falta') have++;
      return `<div class="as-row as-${k}"><span class="as-n">${n}.glb</span><span class="as-s">${t}</span>${this.isLocal(n)?`<button type="button" class="as-x" data-asset="del" data-name="${n}" aria-label="Remover ${n}">×</button>`:''}</div>`; };
    let groups=this.CATALOG.map(([g,list])=>`<details class="as-g"><summary>${g}</summary>${list.split(' ').map(row).join('')}</details>`).join('');
    const extra=this.models().filter(n=>!known.has(n));
    if(extra.length) groups=`<details class="as-g" open><summary>Outros modelos</summary>${extra.map(row).join('')}</details>`+groups;
    const nLocal=Object.keys(this.local).length;
    return `${typeof PACOTE!=='undefined'?'<h3>Pacotes extras</h3>'+PACOTE.html():''}<h3>Modelos 3D</h3>
    <div class="set as-box"><div><div class="sl">Usar meus arquivos .glb</div><div class="sh">Escolha arquivos .glb salvos no celular. Use o nome da tabela de modelos (por exemplo <b>soldado.glb</b>) e ele substitui o boneco no jogo. Também aceita músicas .mp3.</div></div>
      <div class="set-actions"><button class="btn sm" type="button" data-asset="pick">Importar arquivos</button>${nLocal?`<button class="btn sm ghost" type="button" data-asset="reload">Reiniciar para aplicar</button><button class="btn sm danger" type="button" data-asset="clear">Remover importados (${nLocal})</button>`:''}</div></div>
    <div class="as-msg" id="as-msg">${this._msg||''}</div>
    <div class="as-sum">${have} de ${total} modelos prontos</div>
    <div class="as-list">${groups}</div>`;
  },
  refreshSettings(){ if(typeof renderSettings==='function' && document.getElementById('v-settings') && !document.getElementById('v-settings').hidden) renderSettings(); },
  initUI(){
    const inp=document.createElement('input'); inp.type='file'; inp.multiple=true; inp.accept='.glb,.mp3,.jpg,.jpeg,.png,model/gltf-binary,application/octet-stream,audio/mpeg,image/*'; inp.hidden=true; document.body.appendChild(inp);
    inp.addEventListener('change', async ()=>{
      const files=[...inp.files]; inp.value=''; if(!files.length) return;
      this._msg='Importando…'; this.refreshSettings();
      const res=await this.importFiles(files);
      const ok=res.filter(r=>r.ok), bad=res.filter(r=>!r.ok);
      this._msg=(ok.length?`<b>${ok.length} importado(s):</b> ${ok.map(r=>r.name).join(', ')}. Toque em <b>Reiniciar para aplicar</b>.`:'')+(bad.length?`<br><span class="as-bad">Não deu: ${bad.map(r=>r.name+' ('+r.msg+')').join(', ')}</span>`:'');
      this.refreshSettings();
    });
    document.addEventListener('click', async e=>{
      const b=e.target.closest('[data-asset]'); if(!b) return;
      const k=b.dataset.asset;
      if(k==='pick') inp.click();
      if(k==='reload'){ try{ if(typeof saveGame==='function' && G && G.playing) saveGame(true); store.set('cdf_autoload', G && G.playing ? 1 : 0); }catch(err){} location.reload(); }
      if(k==='del'){ await this.remove(b.dataset.name); this._msg=`${b.dataset.name} removido. Toque em <b>Reiniciar para aplicar</b>.`; this.refreshSettings(); }
      if(k==='clear'){ if(!b.dataset.confirm){ b.dataset.confirm=1; b.textContent='Toque de novo para confirmar'; return; } await this.removeAll(); this._msg='Importados removidos. Toque em <b>Reiniciar para aplicar</b>.'; this.refreshSettings(); }
    });
    const st=document.createElement('style'); st.textContent=`
.as-box .set-actions{justify-content:flex-end}
.as-msg{font-size:12px;color:#9fd3a0;line-height:1.5}.as-msg:empty{display:none}.as-bad{color:var(--bad)}
.as-sum{font-size:11px;color:var(--muted);letter-spacing:.08em}
.as-list{display:grid;gap:6px}
.as-g{border:1px solid var(--line);background:rgba(0,0,0,.25)}
.as-g summary{padding:9px 12px;cursor:pointer;font-size:13px;color:var(--gold-soft)}
.as-row{display:flex;align-items:center;gap:10px;padding:6px 12px;border-top:1px solid var(--line);font-size:12px}
.as-n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.as-s{color:var(--muted);white-space:nowrap}
.as-ok .as-s{color:var(--good)}.as-velho .as-s{color:var(--warn)}.as-imp .as-s{color:var(--legend)}.as-erro .as-s{color:var(--bad);white-space:normal;text-align:right}
.as-x{width:30px;height:30px;border:1px solid var(--line-strong);background:transparent;color:var(--muted);cursor:pointer;font-size:16px}`;
    document.head.appendChild(st);
  }
};
ASSETS.ready = ASSETS.start();
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', ()=>ASSETS.initUI()); else ASSETS.initUI();
