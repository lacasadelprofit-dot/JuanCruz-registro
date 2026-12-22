/* Medición de las publicaciones en grupos de Facebook (21/12).
   Links con ?o=fbg_NNN (los pone la rutina en cada publicación) → regalo_eventos {tipo:'page_view', origen:'fbg_NNN'}
   y los toques de WhatsApp / Instagram → 'click_btn'. El admin (👥 Grupos FB → 📊 Actividad) los cuenta por publicación.
   También deja el código en sessionStorage 'jcc_origen' para que, si después reserva en sesiones.html, la reserva salga con ese origen.
   Se carga en index.html y comunidad.html. */
(function(){
  var URL_='https://vffmnyjjawvvctcqzkvj.supabase.co/rest/v1/regalo_eventos',KEY='sb_publishable_A1rJIiXHSg6TQYT2gKQHUw_UTwmS76t';
  var o='';
  try{
    var q=(new URLSearchParams(location.search).get('o')||'').trim().toLowerCase();
    if(/^fbg_[a-z0-9]{1,12}$/.test(q)){o=q;sessionStorage.setItem('jcc_origen',q);}
    else{var s=sessionStorage.getItem('jcc_origen')||'';if(/^fbg_/.test(s))o=s;}
  }catch(e){}
  if(!o)return;
  var pag=(location.pathname.replace(/^\/|\.html$/g,'')||'inicio');
  function ev(tipo){
    var idioma='es';try{idioma=localStorage.getItem('jcc_lang')||'es';}catch(e){}
    var d=new Date().toISOString();
    try{fetch(URL_,{method:'POST',keepalive:true,headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json',Prefer:'return=minimal'},
      body:JSON.stringify({data:{tipo:tipo,origen:o,pagina:pag,idioma:idioma,fecha:d.slice(0,10),mes:d.slice(0,7),ts:d}})}).catch(function(){});}catch(e){}
  }
  // una visita por código y por sesión (aunque recorra varias páginas)
  try{var k='fbg_pv_'+o;if(!sessionStorage.getItem(k)){sessionStorage.setItem(k,'1');ev('page_view');}}catch(e){ev('page_view');}
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
    if(/wa\.me|whatsapp\.com|instagram\.com/.test(a.href))ev('click_btn');
  },true);
})();
