/* ── Juan Cruz Consciencia · PRECIOS Y SEÑAS EN VIVO (Admin → Agenda → 💲 Precios) ──
   Los HTML y v2_i18n.js traen los precios "base" (los de abajo). Este script lee los precios
   guardados en el admin (rpc precios_web, configuracion 'cfg_precios_web', SQL 69) y cambia
   en pantalla cada precio base por el nuevo, en ES / PT / EN y en los links de WhatsApp.
   Si la base no responde o no hay nada guardado, queda lo que dice el HTML.
   Va DESPUÉS de v2_i18n.js (la traducción busca los textos originales).
   La seña del Mes Energético es la misma que la de Barras. El precio tachado del Mes
   es 3 Barras + 1 Proceso y el "Ahorrás" sale de ahí. */
(function(){
  const SUPA_URL='https://vffmnyjjawvvctcqzkvj.supabase.co',SUPA_KEY='sb_publishable_A1rJIiXHSg6TQYT2gKQHUw_UTwmS76t',CK='jcc_precios_v1';
  const BASE={barras:300,proceso:400,mes:1000,clase:330,senia_barras:[150,35,45000],senia_proceso:[200,45,60000]};
  const num=v=>{const n=+v;return Number.isFinite(n)&&n>0?n:null;};
  const f=n=>Math.round(n).toLocaleString('de-DE');           // 1000 → 1.000
  let P=null;                                                  // precios vigentes (completos)

  function armar(d){
    if(!d||typeof d!=='object')return null;
    const o={};let algo=false;
    ['barras','proceso','mes','clase'].forEach(k=>{const n=num(d[k]);o[k]=n??BASE[k];if(n!=null)algo=true;});
    ['senia_barras','senia_proceso'].forEach(k=>{const a=Array.isArray(d[k])?d[k]:[];o[k]=BASE[k].map((b,i)=>{const n=num(a[i]);if(n!=null)algo=true;return n??b;});});
    if(!algo)return null;
    o.antes=3*o.barras+o.proceso;o.ahorro=Math.max(0,o.antes-o.mes);
    return o;
  }
  const RX=/(Ahorrás|Você economiza|You save) R\$ ?300(?![\d.])|R\$ ?1\.300(?![\d.])|R\$ ?1\.000(?![\d.])|R\$ ?400(?![\d.])|R\$ ?300(?![\d.])|R\$ ?200(?![\d.])|R\$ ?150(?![\d.])|USD ?330(?![\d.])|USD ?45(?![\d.])|USD ?35(?![\d.])|\$ ?60\.000|\$ ?45\.000/g;
  function cambiar(s){
    if(!P||!s||!/R\$|USD|\$ ?\d/.test(s))return s;
    return s.replace(RX,(m,ah)=>{
      if(ah)return ah+' R$ '+f(P.ahorro);
      const v=m.replace(/\s/g,'');
      return ({'R$1.300':'R$ '+f(P.antes),'R$1.000':'R$ '+f(P.mes),'R$400':'R$ '+f(P.proceso),'R$300':'R$ '+f(P.barras),
        'R$200':'R$ '+f(P.senia_proceso[0]),'R$150':'R$ '+f(P.senia_barras[0]),'USD330':'USD '+f(P.clase),
        'USD45':'USD '+f(P.senia_proceso[1]),'USD35':'USD '+f(P.senia_barras[1]),
        '$60.000':'$ '+f(P.senia_proceso[2]),'$45.000':'$ '+f(P.senia_barras[2])})[v]??m;
    });
  }
  /* cada nodo recuerda su texto original, así se puede volver a aplicar con otros precios */
  const TXT=new WeakMap(),ATR=new WeakMap();
  function pasada(){
    if(!P||!document.body)return;
    const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;return !p||/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(p.tagName)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}});
    const cambios=[];
    while(w.nextNode()){
      const n=w.currentNode,r=TXT.get(n),orig=r&&r.set===n.nodeValue?r.orig:n.nodeValue;
      const nuevo=cambiar(orig);
      if(nuevo!==n.nodeValue||r)cambios.push([n,orig,nuevo]);
    }
    /* primero la traducción anota los textos originales (con el precio base), después se cambian */
    if(window.v2marcar)cambios.forEach(([n])=>window.v2marcar(n.parentElement));
    cambios.forEach(([n,orig,nuevo])=>{TXT.set(n,{orig,set:nuevo});if(n.nodeValue!==nuevo)n.nodeValue=nuevo;});
    document.querySelectorAll('a[href*="wa.me"]').forEach(a=>{
      const h=a.getAttribute('href'),r=ATR.get(a),orig=r&&r.set===h?r.orig:h;
      let nuevo=orig;
      try{const u=new URL(orig,location.href),t=u.searchParams.get('text');if(t!=null){const c=cambiar(t);if(c!==t){u.searchParams.set('text',c);nuevo=u.toString();}}}catch(e){}
      ATR.set(a,{orig,set:nuevo});if(nuevo!==h)a.setAttribute('href',nuevo);
    });
    /* señas que usa el formulario de reserva (Pix): sesiones.html y aliado.html */
    const S=window.V2_SENIA;
    if(S){
      const sb=[P.senia_barras[0],P.senia_barras[1],f(P.senia_barras[2])],sp=[P.senia_proceso[0],P.senia_proceso[1],f(P.senia_proceso[2])];
      ['barras','mes_energetico'].forEach(k=>{if(S[k])S[k].splice(0,3,...sb);});
      if(S.proceso_cuerpos)S.proceso_cuerpos.splice(0,3,...sp);
    }
  }
  let prog=0;const programar=()=>{if(prog)return;prog=setTimeout(()=>{prog=0;pasada();},30);};
  function usar(d){
    const o=armar(d);
    if(!o){if(P){P=null;}return;}
    P=o;pasada();
  }
  /* 1) lo último que se vio (para que no parpadee), 2) lo de la base */
  try{const c=JSON.parse(localStorage.getItem(CK)||'null');if(c)usar(c);}catch(e){}
  document.addEventListener('v2lang',programar);
  if(document.body)new MutationObserver(programar).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['href']});
  if(!window.supabase)return;
  const sb=window.__sbV2=window.__sbV2||supabase.createClient(SUPA_URL,SUPA_KEY);
  sb.rpc('precios_web').then(({data,error})=>{
    if(error||!data||typeof data!=='object')return;
    try{localStorage.setItem(CK,JSON.stringify(data));}catch(e){}
    if(!armar(data)&&P){location.reload();return;}   // se borraron los precios: volver a lo del HTML
    usar(data);
  }).catch(()=>{});
})();
