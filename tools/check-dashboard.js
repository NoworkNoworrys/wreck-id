/* Runs dashboard/index.html's own JavaScript against a stub DOM and checks that
   it renders. There is no browser available on this machine, so this is how the
   page gets verified. Run:  node tools/check-dashboard.js
   It catches the class of bug that silently killed the whole page once already:
   a ReferenceError thrown during draw() aborts the rest of the script. */
const fs=require('fs'), path=require('path');
const HTML=path.join(__dirname,'..','dashboard','index.html');
const src=fs.readFileSync(HTML,'utf8');
const pm=src.match(/<script id="payload" type="application\/json">([\s\S]*?)<\/script>/);
if(!pm) { console.error("payload script tag not found"); process.exit(1); }
const payload=pm[1].replace(/<\\\//g,'</');
const scripts=[...src.matchAll(/<script>\n([\s\S]*?)<\/script>/g)].map(m=>m[1]);
if(!scripts.length){ console.error("no inline script found"); process.exit(1); }

// ---- minimal DOM stub ----
function mkEl(id){
  return {id, _html:"", _text:"", children:[], dataset:{}, classList:{contains:()=>false,add(){},remove(){}},
    style:{}, set innerHTML(v){this._html=v;}, get innerHTML(){return this._html;},
    set textContent(v){this._text=v;}, get textContent(){return this._text;},
    setAttribute(){}, getAttribute(){return null;}, addEventListener(){}, appendChild(){},
    querySelector(sel){ return mkEl(this.id+" "+sel); },
    querySelectorAll(){ return []; },
    scrollIntoView(){}, after(){}, remove(){}, closest(){return null;},
    get nextElementSibling(){return null;}, get value(){return "";}
  };
}
const els={};
function get(id){ if(!els[id]) els[id]=mkEl(id); return els[id]; }
global.document={
  getElementById:get,
  querySelector(sel){ const m=sel.match(/#([\w-]+)/); return get(m?m[1]:sel); },
  querySelectorAll(){ return []; },
  createElement(t){ return mkEl("new:"+t); },
  addEventListener(){}, documentElement:{setAttribute(){},getAttribute(){return null;},
    style:{setProperty(){}}},
  body:mkEl("body")
};
// payload element must return the real JSON
els["payload"]=mkEl("payload"); els["payload"]._text=payload;
Object.defineProperty(els["payload"],"textContent",{get:()=>payload,set(){}});

global.window={addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}})};
global.getComputedStyle=()=>({getPropertyValue:()=>"#c2187a"});
global.localStorage={getItem:()=>null,setItem(){}};
const stubChain=new Proxy(function(){},{get:()=>stubChain,apply:()=>stubChain,construct:()=>stubChain});
global.L={map:()=>stubChain,tileLayer:()=>stubChain,layerGroup:()=>stubChain,circleMarker:()=>stubChain,
  control:stubChain, latLngBounds:()=>stubChain};
global.setTimeout=(f)=>{};

const tests = `
globalThis.__t = {};
__t.render = (f,s,q)=>{ aFilter=f; aSort=s||'name'; renderAll(q||''); 
  const el=document.querySelector('#atable tbody');
  return (el.innerHTML.match(/<tr class="trow"/g)||[]).length; };
__t.dossier = dossier; __t.W = W; __t.marks = () => Object.keys(marks).length;
__t.draw = draw;
`;
const code=scripts[scripts.length-1];
eval(code + tests);

// ---- assertions ----
const fails=[];
const body=els["#atable tbody"] || Object.values(els).find(e=>e.id&&e.id.includes("atable"));
function rowsOf(el){ return el? (el._html.match(/<tr class="trow"/g)||[]).length : -1; }

// re-run the register render directly
renderAll("");
const abodyEl = document.querySelector("#atable tbody");
const n = rowsOf(abodyEl);
console.log("register rows rendered:", n);
if(n!==147) fails.push("register rendered "+n+" rows, expected 147");

const thumbs=(abodyEl._html.match(/class="thumb"/g)||[]).length;
console.log("thumbnails in register:", thumbs);
if(thumbs!==6) fails.push("expected 6 thumbnails, got "+thumbs);

const W=JSON.parse(payload).wrecks;
const ma=W.find(w=>w.name==="MARIA ASUMPTA");
const dh=dossier(ma);
console.log("Maria Asumpta dossier: imgs=",(dh.match(/<img/g)||[]).length,
            " has circumstances block=", dh.includes("Circumstances of loss"),
            " has credit=", dh.includes("Murgatroyd49"));
if((dh.match(/<img/g)||[]).length!==2) fails.push("Maria Asumpta should show 2 photos");
if(!dh.includes("Circumstances of loss")) fails.push("circumstances block missing");

const lci=W.find(w=>w.name==="LCI(L)99");
const dl=dossier(lci);
console.log("LCI(L)99 class warning present:", dl.includes("same class, not this wreck"));
if(!dl.includes("same class, not this wreck")) fails.push("class-photo warning missing");

const un=W.find(w=>w.unnamed);
const du=dossier(un);
console.log("unnamed dossier still renders:", du.includes("Unnamed wreck"), "len", du.length);
if(!du.includes("Unnamed wreck")) fails.push("unnamed dossier broke");

// map markers — this is the path that used to throw ReferenceError
__t.draw('all');
const nMarks = __t.marks();
console.log("map markers created:", nMarks);
if(nMarks!==147) fails.push("expected 147 map markers, got "+nMarks);
__t.draw('unnamed'); console.log("after 'unnamed' filter, markers object:", __t.marks());

// filters — exercised inside the page's own scope
const counts = {
  photo:   __t.render('photo'),
  named:   __t.render('named'),
  unnamed: __t.render('unnamed'),
  shallow: __t.render('shallow'),
  all:     __t.render('all'),
};
console.log("filter counts:", counts);
if(counts.photo!==6)   fails.push("photo filter: "+counts.photo+" expected 6");
if(counts.named!==84)  fails.push("named filter: "+counts.named+" expected 84");
if(counts.unnamed!==63) fails.push("unnamed filter: "+counts.unnamed+" expected 63");
if(counts.all!==147)   fails.push("all filter: "+counts.all+" expected 147");
console.log("sort by year rows:", __t.render('all','year'));
console.log("sort by depth rows:", __t.render('all','depth'));
const sr=__t.render('all','name','rewa');
console.log("search 'rewa' rows:", sr);
if(sr!==2) fails.push("search rewa expected 2 rows, got "+sr);
const sg=__t.render('all','name','regina');
console.log("search 'regina' rows:", sg);
// 3 is correct: HMCS Regina herself, plus two records whose UKHO survey text names her
if(sg!==3) fails.push("search regina expected 3 rows, got "+sg);
__t.render('all','name','');
console.log(fails.length? "\nFAILURES:\n - "+fails.join("\n - ") : "\nALL CHECKS PASSED");
process.exit(fails.length?1:0);
