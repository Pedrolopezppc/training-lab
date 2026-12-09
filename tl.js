/* Training Lab independiente: guardar/compartir archivos, copia de datos en IndexedDB y modo sin conexión */
window.TL=(()=>{
const TYPES={csv:'text/csv',json:'application/json',pdf:'application/pdf',png:'image/png',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'};
const mobile=()=>matchMedia('(pointer:coarse)').matches||/iPhone|iPad|Android/i.test(navigator.userAgent);
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000);return true}
// Si el sistema no deja abrir el menú Compartir tras preparar el archivo, se pide un toque más
function askTap(file){return new Promise(res=>{const o=document.createElement('div');o.className='sheet on';o.style.zIndex=20;
  o.innerHTML='<div><h3>Archivo listo</h3><p class="mut" style="overflow-wrap:anywhere"></p><div class="row" style="margin-top:12px"><button type="button" class="ghost" data-x>Cancelar</button><button type="button" class="pri" data-y>Compartir o guardar</button></div></div>';
  o.querySelector('p').textContent=file.name;document.body.appendChild(o);const end=v=>{o.remove();res(v)};
  o.querySelector('[data-x]').onclick=()=>end(false);
  o.querySelector('[data-y]').onclick=()=>{navigator.share({files:[file]}).then(()=>end(true),e=>{if(e&&e.name==='AbortError')end(false);else{download(file,file.name);end(true)}})}})}
async function save(name,data){const ext=(name.split('.').pop()||'').toLowerCase(),type=TYPES[ext]||'application/octet-stream';
  const blob=data instanceof Blob?data:new Blob([data],{type});const file=new File([blob],name,{type:blob.type||type});
  if(mobile()&&navigator.canShare&&navigator.share){let ok=false;try{ok=navigator.canShare({files:[file]})}catch(e){}
    if(ok){try{await navigator.share({files:[file]});return true}catch(e){if(e&&e.name==='AbortError')return false;return askTap(file)}}}
  return download(blob,name)}
// copia de los datos en IndexedDB (además de localStorage) para que no se pierdan
const DB=()=>new Promise((res,rej)=>{const r=indexedDB.open('training-lab-datos',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
let tm=null,pend=null;
function mirror(S){pend=S;clearTimeout(tm);tm=setTimeout(async()=>{try{const db=await DB();const t=db.transaction('kv','readwrite');t.objectStore('kv').put(JSON.parse(JSON.stringify(pend)),'S')}catch(e){}},300)}
async function restore(){try{const db=await DB();return await new Promise(res=>{const r=db.transaction('kv').objectStore('kv').get('S');r.onsuccess=()=>res(r.result||null);r.onerror=()=>res(null)})}catch(e){return null}}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
return {save,mirror,restore}})();
