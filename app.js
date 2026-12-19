const DIFF=["Auto","Easy","Normal","Hard","Harder","Insane","Easy demon","Medium demon","Hard demon","Insane demon","Extreme demon"];
const KEY="gd-level-hub-independent-v2", $=id=>document.getElementById(id);
let levels=load(),tab="fajne",toastTimer;
function load(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch{return []}}
function save(){localStorage.setItem(KEY,JSON.stringify(levels));render()}
function uid(){return crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random()}
function esc(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function validUrl(v){try{let u=new URL(v);return ["http:","https:"].includes(u.protocol)?u.href:null}catch{return null}}
function toast(s){$("toast").textContent=s;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2200)}
function currentList(x){return tab==="fajne"?x.inFajne:tab==="progression"?x.inProgression:x.completed}
function switchTab(t){tab=t;document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===t));let c={fajne:["TWOJA KOLEKCJA","Fajne levele","Levele zapisane na Twojej liście."],progression:["TWÓJ PROGRESS","Progression","Śledź attempty i procenty swoich leveli."],completed:["GG!","Completed","Twoje ukończone levele."]}[t];$("kicker").textContent=c[0];$("heading").textContent=c[1];$("desc").textContent=c[2];$("search").value="";render()}
function render(){
 let completed=levels.filter(x=>x.completed),progress=levels.filter(x=>x.inProgression&&!x.completed),fajne=levels.filter(x=>x.inFajne&&!x.completed);
 $("all").textContent=levels.length;$("prog").textContent=progress.length;$("done").textContent=completed.length;$("attempts").textContent=levels.reduce((n,x)=>n+(+x.attempts||0),0);
 $("n-fajne").textContent=fajne.length;$("n-prog").textContent=progress.length;$("n-done").textContent=completed.length;
 let q=$("search").value.toLowerCase(),d=$("filter").value,s=$("sort").value;
 let list=levels.filter(x=>currentList(x)&&(!q||(x.name+" "+(x.author||"")+" "+(x.notes||"")).toLowerCase().includes(q))&&(!d||x.difficulty===d));
 list.sort((a,b)=>s==="name"?a.name.localeCompare(b.name):s==="percent"?(b.percent||0)-(a.percent||0):(b.created||0)-(a.created||0));
 $("list").innerHTML=list.map(x=>{let pct=Math.max(0,Math.min(100,+x.percent||0)),url=validUrl(x.youtube);return `<article class="card"><div class="cardtop"><div><h3>${esc(x.name)}</h3><div class="muted">${x.author?"by "+esc(x.author):"Autor niepodany"}</div></div><span class="pill">${esc(x.difficulty)}</span></div><div class="meta"><span>♜ ${+x.attempts||0} attempts</span><span>◷ ${pct}%</span></div><div class="track"><div class="fill" style="width:${pct}%"></div></div><div class="pct">${pct}% progress</div>${x.notes?`<p class="muted">${esc(x.notes)}</p>`:""}<div class="cardbottom"><div>${url?`<a href="${esc(url)}" target="_blank" rel="noopener">▶ YouTube</a>`:""}</div><div class="actions">${!x.completed?`<button data-act="complete" data-id="${x.id}">✓ Zaliczone</button>`:""}<button data-act="edit" data-id="${x.id}">Edytuj</button><button data-act="remove" data-id="${x.id}">Usuń z listy</button></div></div></article>`}).join("");
 $("list").style.display=list.length?"grid":"none";$("empty").style.display=list.length?"none":"block";
}
function openModal(x=null){$("form").reset();$("id").value=x?.id||"";$("modalTitle").textContent=x?"Edytuj level":"Dodaj level";$("name").value=x?.name||"";$("author").value=x?.author||"";$("difficulty").value=x?.difficulty||"Easy demon";$("attempt").value=x?.attempts??0;$("percent").value=x?.percent??0;$("youtube").value=x?.youtube||"";$("notes").value=x?.notes||"";$("modal").showModal()}
function close(){ $("modal").close() }
function submit(e){e.preventDefault();let id=$("id").value,old=levels.find(x=>x.id===id),name=$("name").value.trim(),youtube=$("youtube").value.trim();if(youtube&&!validUrl(youtube)){toast("Wpisz poprawny link http/https.");return}
 let pct=Math.min(100,Math.max(0,+$("percent").value||0)),item={id:id||uid(),name,author:$("author").value.trim(),difficulty:$("difficulty").value,attempts:Math.max(0,+$("attempt").value||0),percent:pct,youtube,notes:$("notes").value.trim(),created:old?.created||Date.now(),
 // KLUCZOWA ZMIANA: nowe wpisy trafiają WYŁĄCZNIE do aktualnej zakładki.
 inFajne:old?!!old.inFajne:tab==="fajne",inProgression:old?!!old.inProgression:tab==="progression",completed:old?!!old.completed:false};
 if(pct===100){item.completed=true;item.inFajne=false;item.inProgression=false}
 if(old)levels=levels.map(x=>x.id===id?item:x);else levels.unshift(item);close();save();toast(old?"Zapisano zmiany.":"Dodano level tylko do tej listy.")}
function action(act,id){let x=levels.find(v=>v.id===id);if(!x)return;if(act==="edit"){openModal(x);return}if(act==="complete"){x.completed=true;x.percent=100;x.inFajne=false;x.inProgression=false;save();toast("Przeniesiono do Completed.");return}
 // Usuwamy tylko przynależność do bieżącej listy, nie cały rekord z drugiej zakładki.
 if(!confirm(`Usunąć „${x.name}” tylko z zakładki ${tab==="fajne"?"Fajne levele":"Progression"}?`))return;
 if(tab==="fajne")x.inFajne=false;else if(tab==="progression")x.inProgression=false;else{x.completed=false}
 if(!x.inFajne&&!x.inProgression&&!x.completed)levels=levels.filter(v=>v.id!==id);
 save();toast("Usunięto tylko z bieżącej listy.")}
function init(){DIFF.forEach(d=>{let a=document.createElement("option");a.value=d;a.textContent=d;$("difficulty").append(a);let b=document.createElement("option");b.value=d;b.textContent=d;$("filter").append(b)});
 document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));["add","add2","add3"].forEach(id=>$(id).onclick=()=>openModal());$("close").onclick=$("cancel").onclick=close;$("form").onsubmit=submit;
 $("list").onclick=e=>{let b=e.target.closest("[data-act]");if(b)action(b.dataset.act,b.dataset.id)};$("search").oninput=$("filter").onchange=$("sort").onchange=render;
 $("theme").onclick=()=>document.body.classList.toggle("light");
 $("export").onclick=()=>{let a=document.createElement("a"),u=URL.createObjectURL(new Blob([JSON.stringify({version:2,levels},null,2)],{type:"application/json"}));a.href=u;a.download="gd-level-hub-backup.json";a.click();URL.revokeObjectURL(u)};
 $("import").onclick=()=>$("file").click();$("file").onchange=async e=>{try{let raw=JSON.parse(await e.target.files[0].text()),arr=Array.isArray(raw)?raw:raw.levels;if(!Array.isArray(arr))throw 0;if(confirm("Import zastąpi obecną listę. Kontynuować?")){levels=arr.map(x=>({...x,id:x.id||uid(),inFajne:typeof x.inFajne==="boolean"?x.inFajne:!x.completed,inProgression:typeof x.inProgression==="boolean"?x.inProgression:(!x.completed&&(+x.attempts||0)>0)}));save();toast("Zaimportowano backup.")}}catch{toast("Nie udało się odczytać backupu.")}e.target.value=""};
 // Migracja starego formatu: zachowaj dotychczasowe wpisy i rozdziel je wg wcześniejszego zachowania.
 let changed=false;levels=levels.map(x=>{if(typeof x.inFajne==="boolean"&&typeof x.inProgression==="boolean")return x;changed=true;return {...x,inFajne:typeof x.inFajne==="boolean"?x.inFajne:!x.completed,inProgression:typeof x.inProgression==="boolean"?x.inProgression:(!x.completed&&(+x.attempts||0)>0)}});if(changed)localStorage.setItem(KEY,JSON.stringify(levels));
 render()}
init();