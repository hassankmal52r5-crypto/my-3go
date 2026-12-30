/* my-3go features: the feature blocks that used to sit at the end of the core script, moved out
   whole and in the same order. Classic script, loaded right after app-core.js, so it runs exactly
   where it ran before: same closures, same globals, no behaviour change. */
/*FEAT:base*/
window.HTB=[];
(function(){const _h=home;home=function(){_h();const b=HTB.map(f=>f()).join("");if(!b)return;const d=app.querySelector(".dockbg");if(d)d.insertAdjacentHTML("beforeend",b)}})();
/* ---- counts in Arabic ----

   A count of lectures is a phrase, not a number with a noun after it: one lecture, two lectures, three
   to ten, eleven and up each take a different word. Every place that prints a count of lectures or
   questions goes through here, so the same count reads the same everywhere. */
window.__arN=function(n,one,two,few,many){
 n=Math.max(0,Math.round(n||0));
 if(n===1)return one;
 if(n===2)return two;
 if(n>=3&&n<=10)return few.replace("%",String(n));
 return many.replace("%",String(n))};
window.__lecPhrase=function(n){
 return window.__arN(n,"محاضرة واحدة","محاضرتين","% محاضرات","% محاضرة")};
window.__qPhrase=function(n){
 return window.__arN(n,"سؤال واحد","سؤالين","% أسئلة","% سؤال")};

/* ---- achievements, per subject ----

   Three per subject, derived from the same rule the profile counts with (window.lecDone), so the two
   can never disagree. Nothing is stored as a counter: what he has earned is recomputed from the store
   each time, and the only thing kept is which unlocks he has already been shown, so the banner fires
   once and not on every open. */
var ACH_KEY="my3go.ach.seen";
function achSeen(){try{return JSON.parse(localStorage.getItem(ACH_KEY)||"{}")||{}}catch(e){return {}}}
function achSaveSeen(v){try{localStorage.setItem(ACH_KEY,JSON.stringify(v))}catch(e){}}
window.__achList=function(){
 var out=[],keys=[];
 try{keys=subjKeys()}catch(e){keys=Object.keys(SUBJECTS||{})}
 for(var i=0;i<keys.length;i++){
  var s=keys[i],L=[];try{L=builtLecs(s)}catch(e){L=[]}
  var done=0;for(var j=0;j<L.length;j++){if(window.lecDone&&window.lecDone(L[j]))done++}
  var n=L.length||((SUBJECTS[s]||{}).titles||[]).length||0;
  out.push({subj:s,name:((SUBJECTS[s]||{}).name)||s,done:done,total:n,
   got:[done>=5?"five":null,done>=Math.ceil(n/2)&&n>1?"half":null,done>=n&&n>0?"all":null].filter(Boolean)});
 }
 return out};
/* The rows of the hall, built in one place so the screen and the profile's count cannot drift apart.

   Every achievement is always drawn, including one whose count the subject has not reached yet: it
   sits locked with its number and opens by itself the moment the count gets there. MRI has two
   lectures today and its «خلصت 5 محاضرات» row shows 0 / 5, locked; the day MRI has five lectures
   finished that row opens on its own, with no edit here. Nothing is written by hand - the state of
   every row is read from the same finished-lecture rule the profile counts with. */
window.__achRows=function(r){
 var halfNeed=Math.ceil(r.total/2);
 return [["five","خلصت 5 محاضرات",r.done>=5,Math.min(r.done,5),5],
         ["half","خلصت نص المادة",r.done>=halfNeed&&r.total>1,Math.min(r.done,halfNeed),halfNeed],
         ["all","خلصت المادة كلها",r.done>=r.total&&r.total>0,r.done,r.total]];
};
window.__achFire=function(){
 /* exam mode is quiet: the banner waits rather than firing over a revision session. The unlock is
    not consumed while it waits - nothing is marked seen here - so it arrives the moment the mode
    goes off, which is when he is back to the app as it was. */
 if(window.__examQuiet&&window.__examQuiet())return;
 var seen=achSeen(),fresh=null;
 var list=window.__achList();
 list.forEach(function(r){r.got.forEach(function(g){var k=r.subj+":"+g;if(!seen[k]){seen[k]=1;if(!fresh)fresh={subj:r.subj,name:r.name,kind:g}}})});
 if(fresh)achSaveSeen(seen);
 if(fresh)window.__achBanner(fresh);
};

window.__achBanner=function(a){
 try{
  var ic='<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">'
   +(a.kind==="five"?'<rect x="3.2" y="7.4" width="12.6" height="12.4" rx="2.4"/><path d="M7.6 7.4V5.6a2.4 2.4 0 0 1 2.4-2.4h8.4a2.4 2.4 0 0 1 2.4 2.4v8.4a2.4 2.4 0 0 1-2.4 2.4h-1.8"/><path d="M6.8 13.6l2 2 3.6-3.8"/>'
     :a.kind==="half"?'<circle cx="12" cy="12" r="8.4"/><path d="M12 3.6a8.4 8.4 0 0 1 0 16.8z" fill="currentColor" stroke="none"/>'
     :'<path d="M7.2 4.6h9.6v4.2a4.8 4.8 0 0 1-9.6 0z"/><path d="M7.2 5.6H4.6v1.6a3 3 0 0 0 3 3M16.8 5.6h2.6v1.6a3 3 0 0 1-3 3"/><path d="M12 13.6v3.2M8.6 20.4h6.8"/>')+'</svg>';
  var label=a.kind==="five"?"خلصت 5 محاضرات":a.kind==="half"?"خلصت نص المادة":"خلصت المادة كلها";
  var b=document.createElement("div");b.id="achbn";
  b.style.cssText="position:fixed;left:12px;right:12px;top:58px;z-index:900;display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:15px;background:linear-gradient(180deg,rgba(124,58,237,.97),rgba(91,33,182,.97));box-shadow:0 8px 26px -8px rgba(124,58,237,.85);color:#fbf7ff;transform:translateY(-14px);opacity:0;transition:opacity .35s,transform .35s";
  /* One row, so it cannot sit on the tabs or the card. The label never wraps, and the subject name
     follows it on the same line rather than breaking across two: a name broken mid-way reads as a
     typo. The way into the hall is the chevron on its own, a real tap target, not the tail of a
     sentence. */
  b.innerHTML='<span style="display:flex;width:32px;height:32px;border-radius:10px;align-items:center;justify-content:center;background:rgba(255,255,255,.18);flex:0 0 auto">'+ic+'</span>'
   +'<span style="flex:1;min-width:0;font:700 12.5px/1.25 inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+label+' · '+a.name+'</span>'
   +'<button id="achbnGo" type="button" aria-label="قاعة المشاهير" style="flex:0 0 auto;width:34px;height:34px;border-radius:11px;border:0;background:rgba(255,255,255,.18);color:#fbf7ff;font:700 17px/1 inherit">›</button>';
  var go=b.querySelector("#achbnGo");
  if(go)go.onclick=function(ev){try{if(ev&&ev.stopPropagation)ev.stopPropagation();b.remove();window.__hallScreen()}catch(e){}};
  document.body.appendChild(b);
  setTimeout(function(){b.style.opacity="1";b.style.transform="translateY(0)"},30);
  setTimeout(function(){b.style.opacity="0";b.style.transform="translateY(-14px)";setTimeout(function(){b.remove()},400)},4200);
 }catch(e){}
};

window.__hallScreen=function(){
 /* the banner is what opened the hall, so opening the hall dismisses it: it must never sit on top of
    the thing it just opened */
 try{var bn=document.getElementById("achbn");if(bn)bn.remove()}catch(e){}
 var list=window.__achList();
 var ic=function(k,on){var p=k==="five"?'<rect x="3.2" y="7.4" width="12.6" height="12.4" rx="2.4"/><path d="M7.6 7.4V5.6a2.4 2.4 0 0 1 2.4-2.4h8.4a2.4 2.4 0 0 1 2.4 2.4v8.4a2.4 2.4 0 0 1-2.4 2.4h-1.8"/><path d="M6.8 13.6l2 2 3.6-3.8"/>'
  :k==="half"?'<circle cx="12" cy="12" r="8.4"/><path d="M12 3.6a8.4 8.4 0 0 1 0 16.8z" fill="currentColor" stroke="none"/>'
  :'<path d="M7.2 4.6h9.6v4.2a4.8 4.8 0 0 1-9.6 0z"/><path d="M7.2 5.6H4.6v1.6a3 3 0 0 0 3 3M16.8 5.6h2.6v1.6a3 3 0 0 1-3 3"/><path d="M12 13.6v3.2M8.6 20.4h6.8"/>';
  return '<svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">'+p+'</svg>'};
 var h='<h3>🏛 قاعة المشاهير</h3>';
 list.forEach(function(r){
  var rows=window.__achRows?window.__achRows(r):[];
  /* Every piece of a row carries its own class, so the felt is a style and not an inline string:
     the group, the subject band, its title, the subject total, the row, its icon tile, its label
     and its counter. The inline values stay as the layout the row falls back to if the stylesheet
     never arrives. */
  h+='<div class="hallgrp s-'+r.subj+'" style="margin-top:18px"><div class="hallhead" style="display:flex;align-items:center;gap:8px;font:800 12.5px/1 inherit">'
   +'<span class="hallname">'+r.name+'</span><span class="halltot" dir="ltr" style="font:700 11.5px/1 inherit">'+r.done+' / '+r.total+'</span></div>';
  rows.forEach(function(x){
   var on=x[2];
   h+='<div class="hallrow'+(on?' on':'')+'" style="display:flex;align-items:center;gap:10px;padding:9px 11px">'
    +'<span class="hallic" style="width:30px;height:30px;border-radius:10px;display:flex;align-items:center;justify-content:center;background:'+(on?'var(--hall-sc,#7c3aed)':'rgba(148,163,184,.22)')+';color:'+(on?'#0b0718':'#8b93a7')+'">'+ic(x[0],on)+'</span>'
    +'<span class="halllb" style="flex:1;font:700 12.5px/1.2 inherit;opacity:'+(on?'1':'.6')+'">'+x[1]+'</span>'
    +'<span class="hallct" dir="ltr" style="font:700 11.5px/1 inherit">'+x[3]+' / '+x[4]+'</span></div>';
  });
  h+='</div>';
 });
 /* The sheet ends with a spacer sized from the pomodoro button itself - its height plus a gap -
    so the last rows come to rest above the button instead of under it. The button is never moved,
    hidden or resized for this: the hall's own space grows, not the button's. Measured from the live
    element, so if the button's size ever changes the spacer follows it. */
 var pmH=48;try{var _pb=document.querySelector("#pm-pill");if(_pb){var _pr=_pb.getBoundingClientRect();if(_pr.height)pmH=Math.round(_pr.height)}}catch(e){}
 h+='<div style="height:'+(pmH+42)+'px"></div>';
 ovOpen("hallov",'<div class="fbar"><button class="fback" onclick="__bkSheet(\'hallov\')" aria-label="رجوع">'+ic2('back')+'</button></div>'+h);
};
function ic2(n){try{return ic(n)}catch(e){return ""}}
/* the check runs a few times a minute rather than being wired into every answering path: it is a
   read of the store and a compare against what he has already been shown, so it costs nothing, and
   it cannot be missed by a path someone adds later */
try{setInterval(function(){try{window.__achFire()}catch(e){}},4000)}catch(e){}

window.ovOpen=function(id,html){let o=document.getElementById(id);if(!o){o=document.createElement("div");o.id=id;o.className="fov";document.body.appendChild(o)}o.innerHTML=`<div class="fcard">${html}</div>`;o.onclick=function(e){if(e.target===o)o.remove()};return o};
window.ovClose=function(id){const o=document.getElementById(id);if(o)o.remove()};
/* One step back, the same row on every overlay. Five overlays already carried a .fbar row with a
   .fback button at the top of the card; the rest had none, so the only way out was the button at
   the bottom of a long scroll. The markup here is the same row, the same button, the same place. */
window.ovBack=function(id){return '<div class="fbar"><button class="fback" onclick="ovClose(\''+id+'\')" aria-label="رجوع">'+ic2('back')+'</button></div>'};
/* The back button of a sheet, and one press is one step up. It asks the trail in sc.js first, so the
   sheet is closed together with the history entry it was given and the screen he came from is the
   one that shows; a sheet that was never given an entry falls back to its own close. Without this,
   a sheet whose entry had been spent closed on screen and left a dead press behind it - the next
   press took him out of the app instead of back. */
window.__bkSheet=function(id){
 try{if(window.__bkStep)return window.__bkStep()}catch(e){}
 try{if(window.ovClose)window.ovClose(id)}catch(e){}
 return false};
/* The lab is a screen, not a sheet, and two sheets are open under this row, while the trail gives
   one press one entry. So the pair leaves as one step: neither sheet takes its entry back (the trail
   is told to hold them), the settings sheet's entry is taken back once, and the lab is drawn on the
   entry that is left - the profile's - which the trail relabels into the lab's. Drawing the lab in
   the same press instead relabels the settings' entry and leaves the profile's behind it, spent:
   the press after the lab then re-draws home instead of leaving the app. */
window.__labFromSettings=function(){
 try{if(window.__bkHold)window.__bkHold(2)}catch(e){}
 try{if(window.ovClose){window.ovClose('setov');window.ovClose('profov')}}catch(e){}
 var done=false;
 function go(){if(done)return;done=true;try{goLab()}catch(e){}}
 try{addEventListener('popstate',go,{once:true})}catch(e){}
 try{history.back()}catch(e){return go()}
 setTimeout(go,300)};                       /* the traversal never landed: draw the lab anyway */
/*END*/

/*FEAT:exam*/
(function(){
 var ON="my3go.exam.on";
 function on(){try{return localStorage.getItem(ON)==="1"}catch(e){return false}}
 window.__examOn=on;
 function store(){S.lab=S.lab||{};if(!Array.isArray(S.lab.examList))S.lab.examList=[];return S.lab}
 window.__examList=function(){return store().examList};
 window.__examSet=function(v){try{localStorage.setItem(ON,v?"1":"0")}catch(e){}try{render()}catch(e){}try{window.__examScreen()}catch(e){}};
 function entry(s){var L=store().examList;for(var i=0;i<L.length;i++)if(L[i].s===s)return L[i];return null}
 window.__examAdd=function(s){var L=store().examList;if(entry(s))return;L.push({s:s,d:""});save();window.__examScreen()};
 window.__examDel=function(s){var L=store().examList;store().examList=L.filter(function(x){return x.s!==s});save();try{render()}catch(e){}window.__examScreen()};
 /* the date is kept as YYYY-MM-DD and typed in Latin digits, because a native date picker prints
    the phone's own digits and the app has no Arabic-Indic digit anywhere. Eight digits in any order
    of dashes is enough; anything that is not a real date is refused and the old value stays. */
 window.__examIso=function(v){
  var t=String(v==null?"":v).replace(/[^0-9]/g,"");
  if(t.length!==8)return "";
  var y=+t.slice(0,4),m=+t.slice(4,6),d=+t.slice(6,8);
  if(y<2020||y>2100||m<1||m>12||d<1||d>31)return "";
  var dt=new Date(Date.UTC(y,m-1,d));
  if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==m-1||dt.getUTCDate()!==d)return "";
  return t.slice(0,4)+"-"+t.slice(4,6)+"-"+t.slice(6,8);
 };
 window.__examDays=function(iso){
  var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso||""));if(!m)return null;
  var t=String(dkey()).split("-");
  return Math.round((Date.UTC(+m[1],+m[2]-1,+m[3])-Date.UTC(+t[0],+t[1]-1,+t[2]))/864e5);
 };
 window.__examDateSet=function(s,v){
  var e=entry(s);if(!e)return;
  var raw=String(v==null?"":v).trim();
  var nm=(SUBJECTS[s]&&SUBJECTS[s].name)||s;
  if(!raw){e.d="";window.__examErr="";save();try{render()}catch(e2){}window.__examScreen();return}
  var iso=window.__examIso(raw);
  if(!iso){
   /* a date that is not a date says so, in place, and the old one stays: nothing computes a negative
      count and nothing is silently thrown away */
   window.__examErr="تاريخ "+nm+" مش مفهوم · اكتبه كده: 2027-01-10 (سنة-شهر-يوم، أرقام إنجليزي)";
   window.__examScreen();return;
  }
  window.__examErr="";
  e.d=iso;
  save();try{render()}catch(e2){}window.__examScreen()
 };
 window.__examState=function(s){
  if(!on())return {state:"off"};
  /* An empty list locks nothing: the mode only starts setting subjects aside once he has put one in
     it. Until then every subject behaves as it did before the mode existed. */
  if(!store().examList.length)return {state:"off"};
  /* The mode is the list. A subject that is in it is open whatever its date: the date is a countdown,
     not a lock. A subject that is not in it is what the mode sets aside. */
  var e=entry(s);
  if(!e)return {state:"locked",date:"",out:1};
  var d=e.d,t=dkey();
  if(!d)return {state:"open",date:""};
  var n=Math.round((new Date(d+"T00:00:00")-new Date(t+"T00:00:00"))/864e5);
  return {state:"open",date:d,days:n};
 };
 window.__examLocked=function(s){
  var e=entry(s),d=e?e.d:"",nm=(SUBJECTS[s]&&SUBJECTS[s].name)||s;
  /* A subject the mode sets aside is set aside, not sealed. The mode is meant to keep a subject out of
     the way, never to take the app away from him: the sheet always carries the way in, and taking it
     leaves the mode on and opens that subject without putting it in the list. */
  var why=e
   ?(d?'الامتحان كان <span dir="ltr" style="unicode-bidi:isolate">'+d+'</span> · المادة دي خرجت من وضع الامتحان.':'المادة دي في وضع الامتحان من غير تاريخ.')
   :'المادة دي مش في وضع الامتحان.';
  ovOpen("exov",ovBack("exov")+'<h3>'+ic('lock')+' '+nm+'</h3><p dir="rtl" style="margin:6px 0 2px">'+why+'</p><p class="small" dir="rtl">التحكم كله في الإعدادات · وضع الامتحان.</p><button class="fb" onclick="window.__examForce&&window.__examForce(\''+s+'\')">افتحها على أي حال</button> <button class="fb" style="background:#64748b" onclick="ovClose(\'exov\')">تمام</button>');
 };
 var _lk=window.lecLocked;
 window.lecLocked=function(l){
  try{
   var s=String(l).replace(/\d+$/,''),st=window.__examState(s);
   if(st.state==="open")return false;          /* in the list: open, whatever the date */
   if(st.state==="locked")return true;         /* set aside by the mode: the sheet is the way in */
  }catch(e){}
  return _lk.apply(this,arguments);
 };
 function msToMidnight(){var n=new Date(),m=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1,0,0,5,0);return Math.max(1000,m-n.getTime())}
 function arm(){clearTimeout(window.__examT);window.__examT=setTimeout(function(){try{render()}catch(e){}arm()},msToMidnight())}
 arm();
})();
/*END*/
/*FEAT:settings*/
(function(){
 /* One sheet, opened by the gear that took the theme switch's place in the header. The theme switch
    moved in here whole: same control, same behaviour, same aria state. Nothing else in the app is
    touched by opening it. */
 window.__examScreen=function(){
  var exOn=!!window.__examOn(),L=window.__examList?window.__examList():[];
  var sw=function(v,fn){return '<button class="setseg" style="border:0;background:none;padding:0" onclick="event.stopPropagation();'+fn+'" aria-label="مفتاح"><span style="display:inline-flex;width:52px;height:28px;border-radius:999px;background:'+(v?"#7c3aed":"#cbd5e1")+';align-items:center;padding:2px;justify-content:'+(v?"flex-end":"flex-start")+';box-sizing:border-box"><span style="width:24px;height:24px;border-radius:50%;background:#fff;display:block"></span></span></button>'};
  /* the top of the sheet, built by examnet.js: the way back to normal and the promise that goes with
     it, before the list. Absent, the sheet is exactly what it was. */
  var rows=(window.__xnExamHead?window.__xnExamHead():'');
  rows+='<div class="setrow"><div><div class="sl">مفعّل</div><div class="sd">'+(exOn?'وضع الامتحان شغّال':'وضع الامتحان مقفول')+'</div></div><div class="sv">'+sw(exOn,"window.__examSet("+(!exOn)+")")+'</div></div>';
  rows+='<div class="setrow settap" onclick="window.__examAddPick()"><div><div class="sl">إضافة مادة</div><div class="sd">اختار المادة واكتب تاريخ امتحانها</div></div><div class="sv"><span class="setplus">+</span></div></div>';
  if(window.__examErr)rows+='<div class="setrow" style="border-bottom:0"><div><div class="sd" style="color:#dc2626;font-weight:800">'+window.__examErr+'</div></div></div>';
  for(var i=0;i<L.length;i++){
   var it=L[i],nm=(SUBJECTS[it.s]&&SUBJECTS[it.s].name)||it.s;
   var d=it.d,n=(d&&window.__examDays)?window.__examDays(d):null;
   var st=!d?'اكتب التاريخ بتاع الامتحان':(n===null?'تاريخ مش مفهوم':(n<0?'الامتحان كان <span dir="ltr" style="unicode-bidi:isolate">'+d+'</span>':(n===0?'امتحان النهاردة':(n===1?'باقي يوم':(n===2?'باقي يومين':'باقي '+n+' يوم')))));
   rows+='<div class="setrow"><div><div class="sl">'+nm+'</div><div class="sd">'+st+'</div></div><div class="sv">'
    +'<input type="text" inputmode="numeric" dir="ltr" maxlength="10" value="'+d+'" placeholder="YYYY-MM-DD" onchange="window.__examDateSet(\''+it.s+'\',this.value)" style="font:700 12px/1 inherit;font-variant-numeric:tabular-nums;padding:7px 8px;width:104px;text-align:center;border-radius:10px;border:1px solid rgba(124,58,237,.35);background:transparent;color:inherit">'
    +'<button class="setx" onclick="event.stopPropagation();window.__examDel(\''+it.s+'\')" aria-label="شيل">'+ic('cross')+'</button></div></div>';
  }
  if(!L.length)rows+='<div class="setrow"><div><div class="sd">مفيش مواد في وضع الامتحان. أي مادة مش في القائمة دي بتفتح بالترتيب العادي.</div></div></div>';
  ovOpen("exov2",'<h3>'+ic('lock')+' وضع الامتحان</h3>'+rows+'<div class="fbar"><button class="fback" onclick="ovClose(\'exov2\')" aria-label="رجوع">'+ic('back')+'</button></div>');
 };
 window.__examAddPick=function(){
  var keys=Object.keys(SUBJECTS||{}),have={},L=window.__examList();
  for(var i=0;i<L.length;i++)have[L[i].s]=1;
  var h='<h3>'+ic('clipboard')+' إضافة مادة</h3>';
  for(var j=0;j<keys.length;j++){var k=keys[j];if(have[k])continue;h+='<button class="setnav" onclick="window.__examAdd(\''+k+'\')"><span>'+((SUBJECTS[k]&&SUBJECTS[k].name)||k)+'</span><span class="sd" style="margin:0">أضف</span></button>'}
  h+='<div class="fbar"><button class="fback" onclick="ovClose(\'exov3\')" aria-label="رجوع">'+ic('back')+'</button></div>';
  ovOpen("exov3",h);
 };
 window.__vibOn=function(){try{return localStorage.getItem("my3go.vib")!=="0"}catch(e){return true}};
 window.__vibSet=function(v){try{localStorage.setItem("my3go.vib",v?"1":"0")}catch(e){}if(v&&window.__m3goBuzz)try{window.__m3goBuzz(30)}catch(e){}window.__settingsOpen()};
 window.__pomoScreen=function(){
  var c=window.__pomoCfgGet?window.__pomoCfgGet():{focus:25,short:5,rounds:4};
  var row=function(lab,id,v,min,max){return '<div class="setrow"><div><div class="sl">'+lab+'</div></div><div class="sv"><input class="setnum" id="'+id+'" type="number" min="'+min+'" max="'+max+'" value="'+v+'" style="font:800 15px/1 inherit;width:74px;text-align:center;padding:9px 6px;border-radius:12px;border:1px solid rgba(124,58,237,.35);background:transparent;color:inherit"></div></div>'};
  ovOpen("pomoov",ovBack("pomoov")+'<h3>'+ic('tomato')+' البومودورو</h3><p class="small" dir="rtl">نفس القيم اللي الفقاعة العايمة بتقرأها، فالتغيير بيسري على الجلسة الجديدة.</p>'
   +row('مدة الشغل (دقيقة)','pmF',c.focus,5,90)+row('مدة الراحة (دقيقة)','pmS',c.short,1,30)+row('عدد الجلسات','pmR',c.rounds,1,12)
   +'<div id="pmMsg" class="sd" style="text-align:center;margin-top:6px"></div>'
   +'<div class="setfoot"><button class="fb" onclick="(function(){var r=window.__pomoCfgSet(document.getElementById(\'pmF\').value,document.getElementById(\'pmS\').value,document.getElementById(\'pmR\').value);document.getElementById(\'pmMsg\').textContent=\'اتحفظ · \'+r.focus+\' / \'+r.short+\' / \'+r.rounds})()">حفظ</button></div>');
 };
 function backupText(){
  var out={app:"my-3go",kind:"backup",at:new Date().toISOString(),build:(window.__STAMP||""),store:{},local:{}};
  try{out.store=S}catch(e){}
  try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&(k.indexOf("my3go")===0||k.indexOf("m3go.")===0))out.local[k]=localStorage.getItem(k)}}catch(e){}
  return JSON.stringify(out);
 }
 window.__dataScreen=function(){
  ovOpen("dataov",'<h3>'+ic('upload')+' البيانات</h3><p class="small" dir="rtl">نسخة واحدة فيها كل حاجة: تقدمك وإعداداتك. تنزل ملف على الجهاز، وترجع منه في أي وقت أو على جهاز تاني.</p>'
   +'<button class="setnav" onclick="window.__exportBackup()"><span>'+ic('upload')+' صدّر نسخة</span><span class="sd" style="margin:0">ملف JSON</span></button>'
   +'<label class="setnav" style="margin-top:9px;cursor:pointer"><span>'+ic('refresh')+' ارجع من ملف</span><span class="sd" style="margin:0">اختار النسخة</span><input type="file" accept=".json,application/json" style="display:none" onchange="window.__restoreFile(this)"></label>'
   +'<div id="dataMsg" class="sd" style="text-align:center;margin-top:8px"></div>'
   +'<div class="fbar"><button class="fback" onclick="ovClose(\'dataov\')" aria-label="رجوع">'+ic('back')+'</button></div>');
 };
 window.__exportBackup=function(){
  var body=backupText(),name="my3go-backup-"+dkey()+".json",m=document.getElementById("dataMsg");
  var ok=function(t){if(m){m.textContent=t;m.style.color="#16a34a"}};
  try{var n=window.My3goNative;if(n&&n.shareFile){var r=n.shareFile(name,"application/json",body);ok(r==="ok"?"اتصدّر · "+name:"مشكلة: "+r);return}}catch(e){}
  try{var b=new Blob([body],{type:"application/json"}),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(u);a.remove()},1500);ok("اتصدّر · "+name)}catch(e){if(m){m.textContent="مشكلة: "+e;m.style.color="#dc2626"}}
 };
 window.__restoreFile=function(inp){
  var f=inp&&inp.files&&inp.files[0],m=document.getElementById("dataMsg");if(!f)return;
  var r=new FileReader();
  r.onload=function(){
   try{var d=JSON.parse(String(r.result||""));if(!d||d.app!=="my-3go"||!d.store)throw new Error("الملف مش نسخة من التطبيق");
    if(!confirm("الاسترجاع هيكتب على التقدم الحالي. نكمل؟"))return;
    try{S=d.store;save()}catch(e){}
    try{for(var k in (d.local||{}))localStorage.setItem(k,d.local[k])}catch(e){}
    if(m){m.textContent="اتسترجع · هيعيد التحميل";m.style.color="#16a34a"}
    setTimeout(function(){location.reload()},700);
   }catch(e){if(m){m.textContent="مشكلة: "+e.message;m.style.color="#dc2626"}}
  };
  r.readAsText(f);
 };
 window.__pfGet=function(){try{return JSON.parse(localStorage.getItem("my3go.profile")||"{}")}catch(e){return {}}};
 var DEF_AV='avatar-default.jpg';
 window.__pfAvatar=function(){var p=window.__pfGet();var src=p.pic||DEF_AV;
  return '<img class="pfimg" src="'+src+'" alt="" onerror="this.style.display=\'none\'">'};
 /* The way into the hall.

    The hall already exists and always did; what it did not have was a door. Its only entry was the
    chevron on the unlock banner, and that banner shows each unlock exactly once, lives four seconds
    and is gone for good - so once he had been shown his unlocks, the hall could not be opened again
    at all. This row is the door: the same .setnav row the settings sheet uses for its own jumps, in
    the profile beside the count it belongs to.

    The count is read from the same __achRows the hall itself draws from, so the row and the hall can
    never disagree, and it counts the rows the hall would draw rather than the ones he has touched.
    That is why a device with nothing earned reads 0 / 18 and not 0 / 0: the denominator is what the
    hall holds, not what he has started. */
 function achRow(){
  var got=0,total=0;
  try{
   var L=window.__achList?window.__achList():[];
   for(var i=0;i<L.length;i++){
    var rows=window.__achRows?window.__achRows(L[i]):[];
    for(var j=0;j<rows.length;j++){total++;if(rows[j][2])got++}
   }
  }catch(e){}
  var cnt=total>0
   ?'<span class="sd" style="margin:0;direction:ltr;font:700 11.5px/1 inherit;white-space:nowrap">'+got+' / '+total+'</span>'
   :'<span class="sd" style="margin:0">افتح</span>';
  /* The hall opens over the profile, it does not replace it: one press of back puts him on the
     profile again, which is the screen he came from. Closing the profile here is what used to
     spend its history entry and leave the hall standing on the home screen. */
  return '<button class="setnav" type="button" onclick="window.__hallScreen()"><span>🏛 قاعة المشاهير</span>'+cnt+'</button>';
 }
 window.__profileScreen=function(){
  var p={};try{p=JSON.parse(localStorage.getItem("my3go.profile")||"{}")}catch(e){}
  /* The count is computed here, from the lectures the app knows and the one derived rule for
     "finished". It used to call lids(), which lives inside the Radi-dex block's own closure: the call
     threw, the catch swallowed it, and the profile printed 0 for every device no matter what he had
     finished. Nothing outside this block owns this number. */
  var done=0;try{var L=Object.keys(DATA||{}).filter(function(l){return /^[a-z]+\d+$/.test(l)});
   L.forEach(function(l){if(window.lecDone(l))done++})}catch(e){}
  var boss=0;try{boss=(window.bossStat?window.bossStat().n:0)}catch(e){}
  var streak=0;try{streak=(window.__streak?window.__streak():0);if(!streak)streak=((S.chest&&S.chest.streak)||0)}catch(e){}
  var pic='<img class="pfimg pfbig" src="'+(p.pic||DEF_AV)+'" alt="">';
  /* Same rule as the hall row: the gear opens the settings over the profile instead of closing it,
     so the settings sheet gets a history entry of its own and its back button lands on the profile. */
  ovOpen("profov",'<div class="fbar"><button class="fgear" onclick="window.__settingsOpen()" aria-label="الإعدادات">'+ic('gear')+'</button><button class="fback" onclick="ovClose(\'profov\')" aria-label="رجوع">'+ic('back')+'</button></div>'+pic
   +'<div class="setrow"><div><div class="sl">الاسم</div></div><div class="sv"><input id="pfN" type="text" oninput="window.__pfName(this.value)" value="'+(p.name||"").replace(/"/g,"&quot;")+'" placeholder="اسمك" class="pfname" style="font:700 14px/1 inherit;width:170px;text-align:right"></div></div>'
   +'<div class="setrow"><div><div class="sl">محاضرات خلصتها</div></div><div class="sv"><b>'+done+'</b></div></div>'
   +achRow()
   +'<div class="pfblocks">'+(window.__pfBlocks?window.__pfBlocks():'')+'</div>'
   +'<div class="setrow"><div><div class="sl">البوس</div><div class="sd">أسئلة غلطت فيها ولسه محتاجة مراجعة</div></div><div class="sv"><b>'+boss+'</b></div></div>'
   +'<div class="setrow"><div><div class="sl">ستريك الأيام</div></div><div class="sv"><span class="stfl">'+ic('flame')+'</span><b>'+streak+'</b></div></div>'
);
 };
 /* one tap, a notification five seconds later. In a plain browser the bridge is not there, so the
   row does nothing at all: no alert, no noise, no error. */
window.__notifTest=function(){
 /* notify.js owns this now: same probe on the Android bridge, and on the web it asks for
    permission and fires through the service worker instead of doing nothing. */
 try{ if(window.__notifyTest){window.__notifyTest();return}
  if(window.My3goNotify&&window.My3goNotify.test){window.My3goNotify.test();return}
 }catch(e){}
};
window.__pfName=function(v){clearTimeout(window.__pfNameT);window.__pfNameT=setTimeout(function(){
 var p={};try{p=JSON.parse(localStorage.getItem("my3go.profile")||"{}")}catch(e){}
 p.name=String(v||"");try{localStorage.setItem("my3go.profile",JSON.stringify(p))}catch(e){}
 try{render()}catch(e){}},250)};
window.__profileSave=function(){
  var p={};try{p=JSON.parse(localStorage.getItem("my3go.profile")||"{}")}catch(e){}
  p.name=(document.getElementById("pfN")||{}).value||"";
  try{localStorage.setItem("my3go.profile",JSON.stringify(p))}catch(e){}
  window.__profileScreen();
 };
 window.__profilePic=function(inp){
  var f=inp&&inp.files&&inp.files[0];if(!f)return;
  var img=new Image(),rd=new FileReader();
  rd.onload=function(){img.onload=function(){
   var c=document.createElement("canvas"),n=160;c.width=n;c.height=n;
   var g=c.getContext("2d"),m=Math.min(img.width,img.height),sx=(img.width-m)/2,sy=(img.height-m)/2;
   g.drawImage(img,sx,sy,m,m,0,0,n,n);
   var data=c.toDataURL("image/jpeg",0.72);
   var p={};try{p=JSON.parse(localStorage.getItem("my3go.profile")||"{}")}catch(e){}
   p.pic=data;try{localStorage.setItem("my3go.profile",JSON.stringify(p))}catch(e){}
   window.__profileScreen();
  };img.src=rd.result};
  rd.readAsDataURL(f);
 };
 window.__settingsOpen=function(){
  var night=document.documentElement.getAttribute("data-theme")==="night";
  var thm='<button class="thmsw" type="button" role="switch" aria-checked="'+night+'" onclick="window.__theme.toggle();setTimeout(window.__settingsOpen,80)" aria-label="بدّل بين الليل والنهار"><span class="e moon">\u263e</span><span class="e sun">\u2600</span><span class="knob"><span class="ksun">\u2600</span><span class="kmoon">\u263e</span></span></button>';
  var exOn=!!(window.__examOn&&window.__examOn());
  var mkSw=function(on,fn){return '<button class="fsw'+(on?' on':'')+'" type="button" role="switch" aria-checked="'+(on?'true':'false')+'" onclick="event.stopPropagation();'+fn+'" aria-label="مفتاح"><span class="k"></span></button>'};
  var swExam=mkSw(exOn,'window.__examSet('+(!exOn)+')');
  var pc=(typeof window.__pomoCfgGet==='function')?window.__pomoCfgGet():{focus:25,short:5,rounds:4};
  var exN=(typeof window.__examList==='function')?window.__examList().length:0;
  var vibOn=(typeof window.__vibOn==='function')?!!window.__vibOn():true;
  var rvOn=!!(window.__nmOn&&window.__nmOn("rival")),apOn=!!(window.__nmOn&&window.__nmOn("autopsy"));
  var swRival=mkSw(rvOn,'window.__nmSet(\'rival\','+(!rvOn)+');window.__settingsOpen()');
  var swAutopsy=mkSw(apOn,'window.__nmSet(\'autopsy\','+(!apOn)+');window.__settingsOpen()');
  var swVib=mkSw(vibOn,'window.__vibSet('+(!vibOn)+')');
  var h='<h3>'+ic('gear')+' الإعدادات</h3>'
   +'<div class="setrow"><div><div class="sl">الليل والنهار</div><div class="sd">'+(night?"ليلي دلوقتي · التبديل التلقائي شغّال زي ما هو":"نهاري دلوقتي · التبديل التلقائي شغّال زي ما هو")+'</div></div><div class="sv">'+thm+'</div></div>'
   +'<button class="setnav" onclick="window.__labFromSettings()"><span>'+ic('lab')+' المعمل</span><span class="sd" style="margin:0">افتح</span></button>'
   +'<button class="setnav" onclick="window.__hallScreen()"><span>🏛 قاعة المشاهير</span><span class="sd" style="margin:0">افتح</span></button>'
   +'<div class="setrow"><div><div class="sl">المنافس</div></div><div class="sv">'+swRival+'</div></div>'
   +'<div class="setrow"><div><div class="sl">تشريح الغلط</div></div><div class="sv">'+swAutopsy+'</div></div>'
   +(window.__notifySettingsRow?window.__notifySettingsRow():'')
   +'<div class="setrow settap" onclick="window.__examScreen()"><div><div class="sl">وضع الامتحان</div><div class="sd">'+(exOn?('شغّال'+(exN?' · '+exN+' مادة في القائمة':' · مفيش مواد')):(exN?(exN+' مادة في القائمة'):'مفيش مواد · أضف مادة'))+'</div></div><div class="sv"><span class="setdiv"></span>'+swExam+'</div></div>'
   +(window.__xnSettingsRow?window.__xnSettingsRow():'')
   +'<div class="setrow settap" onclick="window.__pomoScreen()"><div><div class="sl">البومودورو</div><div class="sd">مدة الشغل · الراحة · عدد الجلسات</div></div><div class="sv"><span class="sd" style="margin:0;direction:ltr">'+pc.focus+' / '+pc.short+' / '+pc.rounds+'</span></div></div>'
   +'<div class="setrow"><div><div class="sl">الاهتزاز</div><div class="sd">'+(window.__vibOn&&window.__vibOn()?"شغّال":"مقفول")+'</div></div><div class="sv">'+swVib+'</div></div>'
   +'<button class="setnav" onclick="window.__dataScreen()"><span>'+ic('upload')+' البيانات · نسخة واسترجاع</span><span class="sd" style="margin:0">صدّر أو ارجع من ملف</span></button>';
  /* The floating pomodoro button is fixed over the sheet's bottom corner, so the sheet carries the
     same spacer the hall carries - the button's own height plus a gap, measured from the live button
     - and its last rows come to rest above it instead of under it. The button is never moved, hidden
     or resized for this: the sheet's space grows, not the button's. */
  var pmH=48;try{var _pb=document.querySelector("#pm-pill");if(_pb){var _pr=_pb.getBoundingClientRect();if(_pr.height)pmH=Math.round(_pr.height)}}catch(e){}
  h+='<div style="height:'+(pmH+42)+'px"></div>';
  ovOpen("setov",'<div class="fbar"><button class="fback" onclick="__bkSheet(\'setov\')" aria-label="رجوع">'+ic('back')+'</button></div>'+h);
 };
})();
/*END*/
/*FEAT:chest*/
(function(){
 function C(){if(!S.chest)S.chest={};const c=S.chest;if(!c.got)c.got={};["n","streak","prot","hint","xp"].forEach(k=>{if(!c[k])c[k]=0});if(!c.last)c.last="";return c}
 function x2(){return (C().x2||0)>Date.now()}
 function terms(){return Object.keys(GLOS).filter(k=>GLOS[k]&&GLOS[k][0])}
 function pickWord(){const c=C(),all=terms(),un=all.filter(k=>!c.got[k]);const pool=un.length?un:all;return pool[Math.floor(Math.random()*pool.length)]}
 function toast(t){let e=document.getElementById("xptoast");if(!e){e=document.createElement("div");e.id="xptoast";document.body.appendChild(e)}e.textContent=t;e.className="on";clearTimeout(e._t);e._t=setTimeout(()=>{e.className=""},1600)}
 window.addXP=function(n){const c=C(),g=n*(x2()?2:1);c.xp+=g;save();toast("+"+g+" XP"+(x2()?" ×2":""))};
 const PR={
  xp2:{e:"⚡",t:"XP ×2 لمدة ساعة",d:"كل XP بتاخده في الساعة الجاية بيتضاعف (إجابة صح في الدكتور أو الكويز أو التسميع)."},
  prot:{e:"🛡️",t:"حماية الستريك",d:"لو فاتك يوم واحد في فتح الصندوق، الستريك مش هيتصفر مرة واحدة."},
  hint:{e:"💡",t:"تلميح مجاني",d:"في سؤال الدكتور، دوس 💡 يشيل إجابة غلط واحدة. واحد لكل سؤال."},
  word:{e:"📖",t:"كلمة علمية",d:"كلمة من قاموس محاضراتك بمعناها."}
 };
 function roll(){const c=C();let ids=["xp2","prot","hint","word"];if(c.prot>=1)ids=ids.filter(x=>x!=="prot");if(c.hint>=3)ids=ids.filter(x=>x!=="hint");
  for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
  return ids.slice(0,3).map(id=>id==="word"?{id:id,w:pickWord()}:{id:id})}
 function prizeLine(p){const d=PR[p.id];return p.id==="word"&&p.w?`<div style="font-size:19px;font-weight:800;direction:ltr">${p.w}</div><div style="font-size:17px">${GLOS[p.w][0]}</div>${GLOS[p.w][1]?`<div style="color:var(--muted);font-size:12.5px;direction:ltr">${GLOS[p.w][1]}</div>`:""}`:`<div style="font-size:16px;font-weight:800">${d.t}</div><div style="color:var(--muted);font-size:12.5px;margin-top:4px">${d.d}</div>`}
 function foot(){const c=C(),have=Object.keys(c.got).filter(x=>GLOS[x]).length;
  /* the XP and the day streak come from the app's own totals, not from this box's counters, so the
     box and the level card print the same two numbers from the same source */
  const xpTotal=(window.__xpTotal?window.__xpTotal():c.xp);
  const dayStreak=(window.__streak?window.__streak():c.streak);
  return `<div style="margin-top:12px;font-size:12.5px;color:var(--muted)">⭐ ${xpTotal} XP${x2()?" · ×2 شغال":""} · 🛡️ ${c.prot} · 💡 ${c.hint} · 📖 ${have}/${terms().length} · أيام ورا بعض: ${dayStreak}</div>`}
 function done(p,fresh){const d=PR[p.id];ovOpen("chestov",ovBack("chestov")+`<h3>${ic('gift')} صندوق النهارده</h3><div class="big">${d.e}</div>${prizeLine(p)}${fresh?"":`<div style="font-size:12.5px;color:var(--muted);margin-top:6px">دا اللي اخترته النهارده</div>`}${foot()}<button class="fb" onclick="ovClose('chestov')">تمام</button>`)}
 window.chestClaim=function(i){const c=C(),o=window.__chOpts;if(!o||c.last===dkey())return;const p=o[i],t=dkey(),y=dback(1);
  if(c.last===y)c.streak++;else if(c.last===dback(2)&&c.prot>0){c.prot--;c.streak++}else c.streak=1;
  c.last=t;c.n++;c.pick=p;
  if(p.id==="xp2")c.x2=Date.now()+3600000;else if(p.id==="prot")c.prot=1;else if(p.id==="hint")c.hint++;else{c.got[p.w]=(c.got[p.w]||0)+1}
  save();done(p,true);if(cur===null)render()};
 window.chestOpen=function(){const c=C(),t=dkey();
  if(c.last===t&&!c.pick&&c.today&&GLOS[c.today])c.pick={id:"word",w:c.today};
  if(c.last===t&&c.pick){done(c.pick,false);return}
  const o=window.__chOpts=roll();
  ovOpen("chestov",ovBack("chestov")+`<h3>${ic('gift')} صندوق النهارده</h3><div style="color:var(--muted);margin-bottom:10px">اختار واحدة من التلاتة</div>${o.map((p,i)=>`<button class="chpick" onclick="chestClaim(${i})"><span class="big" style="font-size:34px">${p.id==="word"?"📖":PR[p.id].e}</span><b>${PR[p.id].t}</b></button>`).join("")}${foot()}<button class="fb" onclick="ovClose('chestov')">بعدين</button>`)};
 /* XP hooks */
 (function(){
  const oa=window.ans;if(oa)window.ans=function(sid,i){const q=DATA[sid].quiz[qi],was=qlock;oa(sid,i);if(!was&&q&&i===q.a)addXP(10)};
  const od=window.labDocAns;if(od)window.labDocAns=function(i){const DR=window.__DR&&window.__DR(),was=DR&&DR.lock,it=DR&&DR.q[DR.k];od(i);if(!was&&it&&i===it.a)addXP(10)};
  const orr=window.recallAns;if(orr)window.recallAns=function(sid,ok){orr(sid,ok);if(ok)addXP(5)};
 })();
 /* free hint in the Doctor quiz: removes one wrong option, once per question */
 let busy=false;
 function hintSync(){const DR=window.__DR&&window.__DR();if(busy||!DR||!DR.q||DR.done)return;const c=C(),it=DR.q[DR.k];if(!it)return;
  const opts=[...document.querySelectorAll("#app .opt")];if(!opts.length||opts.length!==it.o.length)return;
  busy=true;try{
   DR.hid=DR.hid||{};const h=DR.hid[DR.k];
   if(h!=null&&opts[h])opts[h].style.display="none";
   if(!DR.lock&&h==null&&c.hint>0&&!document.getElementById("hintb")){const b=document.createElement("button");b.id="hintb";b.className="btn hintb";b.textContent="💡 تلميح ("+c.hint+")";
    b.onclick=function(){const w=it.o.map((_,i)=>i).filter(i=>i!==it.a);DR.hid[DR.k]=w[Math.floor(Math.random()*w.length)];c.hint--;save();b.remove();hintSync()};
    opts[opts.length-1].insertAdjacentElement("afterend",b)}
   if((DR.lock||h!=null)&&document.getElementById("hintb"))document.getElementById("hintb").remove();
  }finally{busy=false}}
 new MutationObserver(hintSync).observe(document.getElementById("app"),{childList:true,subtree:true});
})();
/*END*/


/*FEAT:dex*/
(function(){
 let TC=null;
 function termsFor(){if(TC)return TC;TC={};const ks=Object.keys(GLOS).filter(k=>k.length>3&&GLOS[k]&&GLOS[k][0]);
  Object.keys(DATA).forEach(function(lid){const t=JSON.stringify(DATA[lid]).toLowerCase(),sc=[];
   ks.forEach(function(k){let n=0,i=-1;while((i=t.indexOf(k,i+1))>-1&&n<50)n++;if(n)sc.push([k,n])});
   sc.sort((a,b)=>b[1]-a[1]);TC[lid]=sc.slice(0,8).map(x=>x[0])});return TC}
 function lids(){return Object.keys(DATA).filter(l=>/^[a-z]+\d+$/.test(l)).sort((a,b)=>{const m=/^([a-z]+)(\d+)$/,x=m.exec(a),y=m.exec(b);const O=['ct','bio','np','photo','tech'];return x[1]===y[1]?x[2]-y[2]:(O.indexOf(x[1])-O.indexOf(y[1]))})}
 window.dexOpen=function(){
  const L=lids(),T=termsFor();let n=0;
  const cards=L.map(function(lid){const dn=window.lecDone(lid),m=/^([a-z]+)(\d+)$/.exec(lid),sj=SUBJECTS[m[1]]?(SUBJECTS[m[1]].short||m[1]):m[1];if(dn)n++;
   return `<button class="dxc ${dn?"on":"off"}" ${dn?`onclick="dexCard('${lid}')"`:""}><span class="dxi">${dn?ic("check"):ic("lock")}</span><b>${sj} ${m[2]}</b><small>${dn?T[lid].length+" كلمات":"خلّص المحاضرة"}</small></button>`}).join("");
  const c=S.chest,w=c?Object.keys(c.got).filter(k=>GLOS[k]).length:0;
  ovOpen("dexov",ovBack("dexov")+`<h3>${ic('dna')} Radi-dex</h3><div style="font-size:14px;color:var(--muted);margin-bottom:8px">كارت لكل محاضرة بتخلصها · ${n} من ${L.length} · كلمات الصندوق: ${w}</div><div class="dxg">${cards}</div>`);
 };
 window.dexCard=function(lid){const T=termsFor()[lid],d=DATA[lid];
  ovOpen("dexov",ovBack("dexov")+`<h3>${ic('dna')} ${d.name}</h3><div style="font-size:12.5px;color:var(--muted);margin-bottom:8px;direction:ltr">${d.lec}</div>${T.map(k=>`<div class="dxt"><b style="direction:ltr;display:block">${k}</b>${GLOS[k][0]}<small style="display:block;direction:ltr;color:var(--muted)">${GLOS[k][1]||""}</small></div>`).join("")||"مافيش كلمات"}<button class="fb" onclick="dexOpen()">رجوع</button>`)};
})();
/*END*/

/*FEAT:weak*/
(function(){
 let W=null,tmr=null;
 function pool(){const r=[];Object.keys(DATA).forEach(function(l){if(!DATA[l].quiz)return;DATA[l].quiz.forEach(function(q,i){const o=shufQo(q,l+"|q|"+i);r.push({lid:l,k:l+"|q|"+i,q:q.q,o:o.o,a:o.a,w:q.w})})});return r}
 function pick(){const srs=(S.lab&&S.lab.srs)||{},all=pool();
  const weak=all.filter(x=>srs[x.k]&&srs[x.k].w>0).sort((a,b)=>{const A=srs[a.k],B=srs[b.k];return (B.w/B.a-A.w/A.a)||(A.b-B.b)});
  let out=weak.slice(0,10),fill=0;
  if(out.length<10){const rest=all.filter(x=>!out.includes(x));for(let i=rest.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]]}
   fill=10-out.length;out=out.concat(rest.slice(0,fill))}
  return {q:out,weak:Math.min(10,weak.length),fill:fill}}
 function show(){
  if(!W)return;const left=Math.max(0,Math.ceil((W.end-Date.now())/1000));
  if(W.k>=W.q.length||left<=0){return fin()}
  const it=W.q[W.k];
  ovOpen("weakov",ovBack("weakov")+`<div style="display:flex;justify-content:space-between;font-weight:800"><span>${W.k+1}/10</span><span id="wkt" style="color:${left<=10?"#dc2626":"inherit"}">⏱️ ${left}</span><span>✅ ${W.c}</span></div><div style="margin:10px 0;font-weight:700;direction:ltr;text-align:left">${it.q}</div>${it.o.map((o,i)=>`<button class="opt" style="width:100%;direction:ltr;text-align:left;margin:5px 0" onclick="weakAns(${i})">${o}</button>`).join("")}`);
  const ov=document.getElementById("weakov");if(ov)ov.onclick=null;
  if(W.lock)arm()}
 /* the next question comes from the one advance path in tapadv.js: the 60-second clock this round
    runs on is the surface itself and stays, but nothing moves on by itself any more - he taps */
 function arm(){const w=W,k=W&&W.k;if(!w||!window.__tapAdv)return;
  window.__tapAdv.set(function(){if(W!==w||w.k!==k||!w.lock)return;if(!document.getElementById("weakov"))return;w.lock=false;w.k++;show()})}
 function tick(){const e=document.getElementById("wkt");if(!W||!e){return}const left=Math.max(0,Math.ceil((W.end-Date.now())/1000));e.textContent="⏱️ "+left;if(left<=10)e.style.color="#dc2626";if(left<=0&&!W.lock)fin()}
 window.weakAns=function(i){if(!W||W.lock)return;const it=W.q[W.k],ok=i===it.a;W.lock=true;if(ok){W.c++;addXP(10)}else W.miss.push(it);
  if(window.labRec)labRec(it.k,ok);logAct("q",ok,it.lid);
  const bs=[...document.querySelectorAll("#weakov .opt")];bs.forEach((b,j)=>{b.disabled=true;if(j===it.a)b.classList.add("ok");else if(j===i)b.classList.add("bad")});
  arm()};
 function fin(){clearInterval(tmr);const w=W;W=null;if(!w)return;const n=w.k;
  ovOpen("weakov",ovBack("weakov")+`<h3>⏱️ خلصت</h3><div class="big">${w.c}/${w.q.length}</div><div style="color:var(--muted);font-size:12.5px">جاوبت ${n} سؤال${w.c===w.q.length?" · كلهم صح":""}</div>${w.miss.length?`<div style="text-align:right;margin-top:10px;font-weight:700">اللي غلطت فيه:</div>`+w.miss.map(it=>`<div class="dxt" style="direction:ltr;text-align:left">${it.q}<br><b>${ic('check')} ${it.o[it.a]}</b></div>`).join(""):""}<button class="fb" onclick="weakStart()">كمان مرة</button> <button class="fb" style="background:#64748b" onclick="ovClose('weakov')" aria-label="رجوع">'+ic('back')+'</button>`)}
 window.weakStart=function(){const p=pick();if(!p.q.length)return;
  W={q:p.q,k:0,c:0,miss:[],lock:false,end:Date.now()+60000};clearInterval(tmr);tmr=setInterval(tick,250);
  const note=p.fill?`<div style="font-size:12.5px;color:var(--muted);margin:8px 0">عندك ${p.weak} سؤال ضعيف متسجل. كملنا ${p.fill} من أسئلة عشوائية.</div>`:`<div style="font-size:12.5px;color:var(--muted);margin:8px 0">10 أسئلة من أضعف أسئلتك.</div>`;
  ovOpen("weakov",ovBack("weakov")+`<h3>⏱️ أضعف 10 في دقيقة</h3>${note}<div style="margin:10px 0">عندك 60 ثانية تجاوب 10 أسئلة.</div><button class="fb" onclick="window.__weakGo()">يلا</button> <button class="fb" style="background:#64748b" onclick="weakStop()">إلغاء</button>`)};
 window.__weakGo=function(){if(!W)return;W.end=Date.now()+60000;show()};
 window.weakStop=function(){clearInterval(tmr);W=null;ovClose("weakov")};
})();
/*END*/

/*FEAT:heat*/
(function(){
 function stat(lid){const srs=(S.lab&&S.lab.srs)||{};let a=0,w=0;for(const k in srs){if(k.indexOf(lid+"|")===0){a+=srs[k].a||0;w+=srs[k].w||0}}return {a:a,w:w}}
 function col(s){if(!s.a)return "#e2e8f0";const r=1-s.w/s.a;const h=Math.round(r*120);return "hsl("+h+",70%,"+(r>.5?"62%":"66%")+")"}
 window.heatOpen=function(){
  let rows="";
  ['ct','bio','np','photo','tech'].forEach(function(sj){const d=SUBJECTS[sj];let cells="";
   d.titles.forEach(function(t,i){const lid=sj+(i+1);if(!DATA[lid]){cells+=`<span class="hcell" class="hcell" style="opacity:.5">${i+1}</span>`;return}
    const s=stat(lid);if(window.lecLocked(lid)){cells+=`<span class="hcell" style="background:#e2e8f0;opacity:.6">${ic("lock")}</span>`;return}cells+=`<button class="hcell" style="background:${col(s)}" onclick="ovClose('heatov');goLec('${lid}')" aria-label="${d.short} ${i+1}">${i+1}</button>`});
   rows+=`<div class="hrow2"><b>${d.short||sj}</b><div class="hcells">${cells}</div></div>`});
  ovOpen("heatov",ovBack("heatov")+`<h3>${ic('heat')} خريطة قوتك</h3><div style="font-size:12.5px;color:var(--muted);margin-bottom:8px">اللون من إجاباتك المسجلة في الدكتور والأسئلة: أخضر = بتجاوب صح، أحمر = بتغلط، رمادي = لسّا مافيش إجابات. دوس على رقم يفتح المحاضرة.</div>${rows}<div style="display:flex;gap:8px;justify-content:center;font-size:11px;margin-top:10px"><span class="hcell sm" style="background:#e2e8f0"></span>مفيش <span class="hcell sm" style="background:hsl(0,70%,66%)"></span>ضعيف <span class="hcell sm" style="background:hsl(60,70%,66%)"></span>نص نص <span class="hcell sm" style="background:hsl(120,70%,62%)"></span>جوي</div>`)};
})();
/*END*/


/* 🍅 Pomodoro (floating, offline, persisted) — wall-clock based, survives background/lock.
   Single instance per page (guarded by window.__pomoV2). Remaining time is always computed from
   the stored end timestamp, never from a counter that only ticks while the page is visible. */
(function(){
if(window.__pomoV2)return;window.__pomoV2=true;
var PK="my3go.pomo.v1",CFGK="my3go.pomo.cfg",FOCUS=25*60e3,SHORT=5*60e3,LONG=15*60e3,ROUNDS=4;
function applyCfg(){try{var c=JSON.parse(localStorage.getItem(CFGK)||"{}");if(c.focus>0)FOCUS=c.focus*60e3;if(c.short>0)SHORT=c.short*60e3;if(c.rounds>0)ROUNDS=Math.round(c.rounds)}catch(e){}}
applyCfg();
window.__pomoCfgGet=function(){return {focus:Math.round(FOCUS/60e3),short:Math.round(SHORT/60e3),rounds:ROUNDS}};
window.__pomoCfgSet=function(f,sh,r){f=Math.max(5,Math.min(90,parseInt(f,10)||25));sh=Math.max(1,Math.min(30,parseInt(sh,10)||5));r=Math.max(1,Math.min(12,parseInt(r,10)||4));
 try{localStorage.setItem(CFGK,JSON.stringify({focus:f,short:sh,rounds:r}))}catch(e){}applyCfg();
 try{if(!st){try{paint()}catch(e){}}}catch(e){}
 return {focus:f,short:sh,rounds:r};};
var st=null;try{st=JSON.parse(localStorage.getItem(PK)||"null")}catch(e){st=null}
if(st&&(!st.mode||(st.paused?typeof st.remain!=="number":typeof st.endsAt!=="number")))st=null;
function save(){try{localStorage.setItem(PK,JSON.stringify(st))}catch(e){}}
function $(id){return document.getElementById(id)}
function mmss(ms){ms=Math.max(0,ms);var s=Math.ceil(ms/1000),m=Math.floor(s/60);return (m<10?"0":"")+m+":"+((s%60)<10?"0":"")+(s%60)}
function beep(f){try{var ac=beep.ac||(beep.ac=new (window.AudioContext||window.webkitAudioContext)());if(ac.resume)ac.resume();var o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.0001,ac.currentTime);g.gain.exponentialRampToValueAtTime(.22,ac.currentTime+.04);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.55);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.6)}catch(e){}}
var pillEl=null;
/* Where the bubble sits: which side it snapped to, and how far down as a ratio of the free
   height. Saved in the same store as the rest of his state, so it survives lectures and restarts. */
function pmUI(){
 try{ if(typeof S!=="undefined"&&S){
  if(!S.pomoPos||typeof S.pomoPos.y!=="number"||(S.pomoPos.side!=="left"&&S.pomoPos.side!=="right"))S.pomoPos={side:"right",y:0.86};
  return S.pomoPos } }catch(e){}
 return {side:"right",y:0.86};
}
function pmSavePos(){try{if(typeof save==="function")save()}catch(e){}}
/* the lecture view is the one with a lecture open (the tab row under its header) */
function inLecture(){
 try{
  if(typeof cur!=="undefined"&&cur&&typeof DATA!=="undefined"&&DATA&&DATA[cur])return true;
  return !!document.querySelector("#app .tabs, #app .tabbar");
 }catch(e){return false}
}
/* the band the bubble may use: below the header, above the bottom bar, inset from both edges */
function pmBounds(){
 var W=document.documentElement.clientWidth||390, H=window.innerHeight||800, size=48, inset=12;
 var top=inset, bot=H-inset;
 try{
  var h=document.getElementById("hdr");
  if(h){var hr=h.getBoundingClientRect(); if(hr.height)top=Math.max(top,Math.round(hr.bottom)+8)}
  /* the tab row under the header is part of the top: the bubble never covers Learn/Notes/... */
  var tr=document.querySelector("#app .tabs, #app .tabbar");
  if(tr){var rr=tr.getBoundingClientRect(); if(rr.height&&rr.top<H*0.45)top=Math.max(top,Math.round(rr.bottom)+8)}
  /* a sheet covers the page: the bars it would dodge are behind it, and the sheet leaves its own
     bottom corner free, so the bubble takes the page corner instead of climbing over the sheet */
  var sheet=null;
  try{sheet=document.querySelector("#rvScrim,#crScrim,.fov")}catch(e){}
  var bars=sheet?[]:document.querySelectorAll(".tabbar,.tabs,.bottomnav,.dockbg");
  for(var i=0;i<bars.length;i++){var br=bars[i].getBoundingClientRect();
   if(br.height&&br.top>H*0.55)bot=Math.min(bot,Math.round(br.top)-14)}
 }catch(e){}
 try{var vv=window.visualViewport;
  if(vv&&vv.height){var vis=Math.round(vv.offsetTop+vv.height)-8; if(vis<bot)bot=vis;}}catch(e){}
 if(bot-size<top)bot=top+size;
 return {W:W,H:H,size:size,inset:inset,top:top,bot:bot};
}
function pmBubblePaint(){
 if(!pillEl)return;
 var u=pmUI(), b=pmBounds();
 var span=Math.max(1,b.bot-b.size-b.top);
 var y=b.top+Math.max(0,Math.min(1,u.y))*span;
 /* The timer is pinned bottom right, clear of the bottom bar and of the card column, so it can
    never sit over a section header or the language switch. The stored side/height no longer moves
    it; the slide is kept only so a saved timer still opens where the user expects it to be seen. */
 var bx=u.side==="left"?b.inset:Math.round(b.W-16-b.size);
 /* The timer lives in its own opaque strip at the bottom of the screen: the content column ends
    at the strip's top edge, so no scroll position can put the bubble on top of text. */
 /* it floats just above the bottom bar, in the free band, so the six tabs and their labels
    are never covered at any scroll position */
 var by=Math.round(b.bot-b.size);
 if(by<b.top)by=b.top;
 pillEl.style.top=by+"px";
 pillEl.style.left=bx+"px";
}
/* a rotation or a narrow phone changes the viewport, and the timer is pinned in viewport pixels:
   without this it keeps the coordinates of the width it was first drawn at and can sit off screen */
/* the timer fades while the page is moving so it is never sitting on a header mid-scroll, and
   comes back to full strength once the page has been still for 600 ms */
(function(){var t=0;function onScroll(){try{if(!pillEl||!pillEl.classList.contains("pm-bub"))return;
  if(!pillEl.classList.contains("pm-scrolling"))pillEl.classList.add("pm-scrolling");
  clearTimeout(t); t=setTimeout(function(){try{pillEl.classList.remove("pm-scrolling")}catch(e){}},600);
 }catch(e){}}
 window.addEventListener("scroll",onScroll,{passive:true});
 document.addEventListener("scroll",onScroll,{passive:true,capture:true});
})();
window.addEventListener("resize",function(){try{pmBubblePaint()}catch(e){}});
window.addEventListener("orientationchange",function(){setTimeout(function(){try{pmBubblePaint()}catch(e){}},250)});
/* a sheet or an overlay opens on its own, at any moment, and the bubble has to move with it: while
   a sheet covers the page the bubble takes the page's bottom corner instead of the bar it would
   otherwise dodge, and it has to do that the moment the sheet appears, not on the next scroll */
try{(new MutationObserver(function(){try{pmBubblePaint()}catch(e){}})).observe(document.body,{childList:true})}catch(e){}
try{if(window.visualViewport){window.visualViewport.addEventListener("resize",function(){try{pmBubblePaint()}catch(e){}});window.visualViewport.addEventListener("scroll",function(){try{pmBubblePaint()}catch(e){}});}}catch(e){}
function pmPlace(){
 if(!pillEl)return;
 /* the timer floats above the bottom bar on every screen: home, subjects and lectures. Nothing
    is inset for it and nothing is placed inside the header row. */
 if(pillEl.parentNode!==document.body)document.body.appendChild(pillEl);
 if(!pillEl.classList.contains("pm-bub"))pillEl.classList.add("pm-bub");
 if(pillEl.style.display==="none"||!pillEl.style.display)pillEl.style.display="flex";
 pmBubblePaint();
}
function pmRestoreTomato(){
 try{var t=document.querySelector('#hdr button[onclick="pomoOpen()"]');if(t)t.style.display=""}catch(e){}
}
/* drag: a tap opens the panel, a move of more than a few pixels drags the bubble instead */
function pmDrag(){
 if(!pillEl||pillEl.__pmDrag)return;pillEl.__pmDrag=1;
 var dragging=false,moved=false,sx=0,sy=0,ox=0,oy=0,t0=0;
 function pt(e){return e.touches&&e.touches[0]?e.touches[0]:e}
 function down(e){
  if(!pillEl.classList.contains("pm-bub"))return;
  var t=pt(e),r=pillEl.getBoundingClientRect();
  dragging=true;moved=false;sx=t.clientX;sy=t.clientY;ox=r.left;oy=r.top;t0=Date.now();
  /* no preventDefault here: cancelling pointerdown is what stops the click from ever firing */
 }
 function move(e){
  if(!dragging)return;
  var t=pt(e),dx=t.clientX-sx,dy=t.clientY-sy;
  if(!moved&&Math.abs(dx)<7&&Math.abs(dy)<7)return;
  moved=true;
  var b=pmBounds();
  var x=Math.max(b.inset-8,Math.min(b.W-b.size-b.inset+8,ox+dx));
  var y=Math.max(b.top,Math.min(b.bot-b.size,oy+dy));
  pillEl.style.left=Math.round(x)+"px";pillEl.style.top=Math.round(y)+"px";
  if(e.cancelable)e.preventDefault();
 }
 function up(){
  if(!dragging)return;
  dragging=false;
  if(!moved){
   /* a tap: open the timer panel. Done here rather than in a click handler, because the
      pointer handlers above own the gesture. */
   if(Date.now()-t0<900)try{togglePanel()}catch(e){}
   return;
  }
  var b=pmBounds(),r=pillEl.getBoundingClientRect(),u=pmUI();
  u.side=(r.left+r.width/2)<(b.W/2)?"left":"right";
  var span=Math.max(1,b.bot-b.size-b.top);
  u.y=Math.max(0,Math.min(1,(r.top-b.top)/span));
  pmSavePos();pmBubblePaint();
  pillEl.__pmMovedAt=Date.now();
 }
 pillEl.addEventListener("pointerdown",down,{passive:false});
 window.addEventListener("pointermove",move,{passive:false});
 window.addEventListener("pointerup",up);
 pillEl.addEventListener("touchstart",down,{passive:false});
 window.addEventListener("touchmove",move,{passive:false});
 window.addEventListener("touchend",up);
}
function ensureDom(){
 if(pillEl&&pillEl.parentNode)return true;
 var root=document.body||document.documentElement;
 if(!root)return false;
 var css=document.createElement("style");
 css.textContent="#pm-pill{display:inline-flex;align-items:center;justify-content:center;gap:4px;flex:0 0 auto;max-width:46vw;height:28px;padding:0 9px;border:0;border-radius:999px;background:var(--sc,#3b2f8f);color:#fff;font:700 11px/1 inherit;font-family:inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;vertical-align:middle}#pm-pill.pm-hide{display:none}"+".pm-bub{position:fixed;width:48px;height:48px;border-radius:50%;padding:0;max-width:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font:800 12.5px/1.05 inherit;box-shadow:0 8px 22px rgba(40,20,120,.38);z-index:900;touch-action:none;user-select:none;-webkit-user-select:none}"+"#pm-pill.pm-bub .pm-ic{font-size:14px;line-height:1}#pm-pill.pm-bub.pm-scrolling{opacity:.35;transition:opacity .12s linear}"+"#pm-pill.pm-bub{width:48px;height:48px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0;max-width:none;font:800 12.5px/1.05 inherit;transition:opacity .18s ease}"+"#pm-pill.pm-bub .pm-t{font-variant-numeric:tabular-nums;letter-spacing:.2px}"+"#pm-pill.pm-bub.pm-idle{background:var(--sc,#6d5bd0);opacity:.94}"+"#pm-pill.pm-bub.brk{background:#166534}"
 +"#pm-pill.brk{background:#166534}#pm-pill.offer{background:var(--sc,#5b4bc4);animation:pmPulse 2s infinite}@keyframes pmPulse{50%{box-shadow:0 0 0 8px rgba(91,75,196,.18)}}"+"body[data-subj=\"np\"] #pm-pill{color:#0b1020}html[data-theme=\"night\"] #pm-pill{color:#160f2e}"
 +"#hdr .hrow{flex-wrap:nowrap;align-items:center}"+"#hdr .hrow h1{min-width:0;flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"+"#hdr .hrow>span{flex:0 0 auto;display:flex;align-items:center;gap:6px;min-width:0}"+"#pm-bd{position:fixed;inset:0;background:rgba(10,7,30,.80);backdrop-filter:blur(2px);z-index:990;display:none;touch-action:none;-webkit-tap-highlight-color:transparent}"+"#pm-panel{box-shadow:0 18px 60px rgba(20,10,60,.45);border:1px solid #ece8fb}"+"#pm-panel{position:fixed;bottom:62px;left:50%;transform:translateX(-50%);z-index:991;width:min(330px,92vw);background:#fff;border-radius:18px;box-shadow:0 10px 40px rgba(30,10,90,.28);padding:16px 18px;font-family:inherit;direction:rtl;color:#1e293b}"
 +"#pm-panel h3{margin:0 0 6px;font-size:16px;display:flex;justify-content:space-between;align-items:center;gap:10px;padding-bottom:8px;border-bottom:1px solid #eef0f6;min-height:26px}"+"#pm-panel h3 .pm-title{display:flex;align-items:center;gap:6px;min-width:0;font-weight:800}"+"#pm-panel h3 .pm-lec{display:none}"
 +"#pm-panel .pm-x{border:0;background:#f1f5f9;border-radius:50%;width:28px;height:28px;line-height:1;font-size:16px;color:#475569;cursor:pointer;flex:0 0 auto;display:flex;align-items:center;justify-content:center}"
 +"#pm-panel .pm-lec{font-size:12.5px;color:#94a3b8;font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:180px}"
 +"#pm-panel .pm-time{font-size:44px;font-weight:800;text-align:center;color:#5b4bc4;direction:ltr;margin:6px 0 2px;letter-spacing:1px}"
 +"#pm-panel .pm-time.brk{color:#16a34a}"
 +"#pm-panel .pm-sub{text-align:center;font-size:12.5px;color:#64748b;margin-bottom:10px}"
 +"#pm-panel .pm-rounds{display:flex;justify-content:center;gap:7px;margin-bottom:12px;direction:ltr}"
 +"#pm-panel .pm-rounds i{width:11px;height:11px;border-radius:50%;background:#e2e8f0}"
 +"#pm-panel .pm-rounds i.on{background:#5b4bc4}"
 +"#pm-panel .pm-btns{display:flex;gap:8px}"
 +"#pm-panel .pm-btns button{flex:1;border:0;border-radius:14px;padding:10px;font-size:14px;font-weight:700;cursor:pointer;font-family:inherit}"
 +"#pm-panel .pm-main{background:#5b4bc4;color:#fff}#pm-panel .pm-main.brk{background:#16a34a}"
 +"#pm-panel .pm-ghost{background:#eef2ff;color:#5b4bc4}"
 +"#pm-panel .pm-note{text-align:center;font-size:12.5px;color:#94a3b8;margin-top:10px}"
 +"#pm-panel .pm-stop{display:block;margin:8px auto 0;border:0;background:none;color:#cbd5e1;font-size:12.5px;cursor:pointer;text-decoration:underline}"
 +"#pm-panel{background:linear-gradient(168deg,#ffffff,#f7f4ff);border:1px solid #e9e2ff;border-radius:22px;box-shadow:0 18px 44px rgba(49,20,120,.30);padding:16px 16px 12px}"
 +"#pm-panel .pm-head{display:flex;align-items:center;gap:8px;direction:rtl;margin:0 0 10px}"
 +"#pm-panel .pm-badge{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:14px;background:linear-gradient(135deg,#fb7185,#f97316);color:#fff;box-shadow:0 6px 14px rgba(249,115,22,.30)}"
 +"#pm-panel .pm-badge .ic{width:18px;height:18px;stroke-width:1.9}"
 +"#pm-panel .pm-title{font-size:14px;font-weight:800;color:#3b0764;letter-spacing:.2px}"
 +"#pm-panel .pm-dial{margin:2px 0 12px;padding:16px 12px 14px;border-radius:18px;background:radial-gradient(120% 90% at 50% 0%,#ede9fe 0%,#f6f3ff 62%,#fdf2f8 100%);border:1px solid #e9e4ff;text-align:center}"
 +"#pm-panel .pm-dial.brk{background:radial-gradient(120% 90% at 50% 0%,#ccfbf1 0%,#f0fdfa 62%,#ecfdf5 100%);border-color:#c7f5ea}"
 +"#pm-panel .pm-time{font-size:52px;font-weight:900;line-height:1;direction:ltr;color:#5b21b6;letter-spacing:1px;font-variant-numeric:tabular-nums;text-shadow:0 2px 10px rgba(91,33,182,.12)}"
 +"#pm-panel .pm-time.brk{color:#0f766e;text-shadow:0 2px 10px rgba(13,148,136,.14)}"
 +"#pm-panel .pm-mode{margin-top:8px;font-size:12.5px;font-weight:800;color:#7c3aed}"
 +"#pm-panel .pm-mode.brk{color:#0f766e}"
 +"#pm-panel .pm-rounds{margin:0 0 14px;gap:8px}"
 +"#pm-panel .pm-rounds i{width:12px;height:12px;background:#f1ecff;border:1px solid #ddd6fe}"
 +"#pm-panel .pm-rounds i.on{background:linear-gradient(135deg,#8b5cf6,#ec4899);border-color:transparent;box-shadow:0 2px 6px rgba(139,92,246,.35)}"
 +"#pm-panel .pm-btns{gap:9px}"
 +"#pm-panel .pm-btns button{border-radius:14px;padding:12px;font-weight:800}"
 +"#pm-panel .pm-main{background:linear-gradient(135deg,#7c3aed,#ec4899);color:#fff;box-shadow:0 8px 18px rgba(124,58,237,.30)}"
 +"#pm-panel .pm-main.brk{background:linear-gradient(135deg,#10b981,#0d9488);box-shadow:0 8px 18px rgba(13,148,136,.30)}"
 +"#pm-panel .pm-ghost{background:#f5f3ff;color:#6d28d9;border:1px solid #ddd6fe}"
 +"#pm-panel .pm-note{margin-top:12px;font-size:11px;line-height:1.6;color:#8b83a8}"
 +"#pm-panel .pm-stop{margin-top:10px;color:#a78bfa;font-size:12.5px}";
 document.head.appendChild(css);
 var pill=document.createElement("button");pill.type="button";pill.id="pm-pill";pill.style.display="none";
 pill.onclick=function(){if(pill.classList.contains("pm-bub"))return;togglePanel()};pillEl=pill;pmDrag();pmPlace();
 var bd=document.createElement("div");bd.id="pm-bd";document.body.appendChild(bd);
 /* a tap anywhere outside the panel closes it, and that tap is consumed: it never reaches
    the page underneath, so it cannot scroll, open a card or hit the bubble. */
 (function(){function away(e){try{if(e){if(e.cancelable)e.preventDefault();e.stopPropagation()}}catch(x){}togglePanel(false)}
  bd.addEventListener("pointerdown",away);bd.addEventListener("touchstart",away,{passive:false});bd.addEventListener("click",function(e){try{e.preventDefault();e.stopPropagation()}catch(x){}});bd.addEventListener("touchmove",function(e){try{e.preventDefault()}catch(x){}},{passive:false});})();
 var panel=document.createElement("div");panel.id="pm-panel";panel.style.display="none";
 root.appendChild(panel);
 return true;
}
function left(){return st?(st.paused?Math.max(0,st.remain||0):Math.max(0,st.endsAt-Date.now())):0}
function advance(silent,manual){
 if(!st)return;
 if(st.mode==="focus"){
  st.done=(st.done||0)+1;
  if((st.round||1)>=ROUNDS){st.mode="long";st.endsAt=Date.now()+LONG}
  else{st.round=Math.min(ROUNDS,(st.round||1)+1);st.mode="short";st.endsAt=Date.now()+SHORT}
 }else{
  if(st.mode==="long")st.round=1;
  st.mode="focus";st.endsAt=Date.now()+FOCUS;
 }
 st.paused=false;delete st.remain;save();paint();
 if(!silent){var m=st.mode;beep(m==="focus"?880:520);setTimeout(function(){if(st)beep(m==="focus"?1174:660)},180);__m3goBuzz([160,90,160])}
}
function start(lec){
 st={mode:"focus",endsAt:Date.now()+FOCUS,round:1,done:0,paused:false,lec:lec||""};
 lastKey="";save();paint();beep(880);
}
function togglePause(){
 if(!st)return;
 if(st.paused){st.paused=false;st.endsAt=Date.now()+(st.remain||0);delete st.remain}
 else{st.paused=true;st.remain=Math.max(0,st.endsAt-Date.now())}
 save();paint();
}
function stopAll(){st=null;lastKey="";try{localStorage.removeItem(PK)}catch(e){}paint()}
function togglePanel(forceOpen){
 if(!ensureDom())return;
 var p=$("pm-panel"),bd=$("pm-bd");
 var open=forceOpen===true?true:(forceOpen===false?false:(p.style.display==="none"));
 p.style.display=open?"block":"none";
 if(bd)bd.style.display=open?"block":"none";
 /* the floating bubble sits behind the panel and would peek out at the edge: hide it while open */
 try{if(pillEl)pillEl.style.visibility=open?"hidden":""}catch(e){}
 /* opening and closing only show or hide: the lecture, its tab and its scroll stay exactly as
    they were, so closing the panel never moves him */
 paint();
}
window.pomoOpen=togglePanel;
function lecTitle(){
 try{var h=document.querySelector("h1");var p=h&&h.parentElement&&h.parentElement.parentElement;var d=h&&hdr.querySelector("p");return d?d.textContent.trim():""}catch(e){return ""}
}
function pillTxt(){
 /* short enough to sit beside the tour button at 390 wide: the countdown and its mode only.
    The round number and the rest of the detail live in the panel the chip opens. */
 var t=mmss(left());
 if(st.mode==="focus")return (st.paused?"⏸️ ":"🍅 ")+t;
 if(st.mode==="short")return "☕ "+t;
 return "🛋️ "+t;
}
var lastKey="";
function paint(){
 if(!ensureDom())return;
 var pill=pillEl,p=$("pm-panel");
 if(!pill||!p)return;
 var open=p.style.display!=="none";
 var key=(st?(st.mode+"|"+(st.round||1)+"|"+(st.paused?1:0)+"|"+mmss(left())+"|"+(st.lec||"")):"idle")+"|"+(open?1:0)+"|"+pill.style.display+"|"+pill.className+"|"+(inLecture()?1:0);
 if(key===lastKey)return;lastKey=key;
 var inLec=inLecture();
 if(!st){
  /* no session yet: the bubble shows the length of a focus round, as it always did */
  pill.className="pm-bub pm-idle";
  pill.innerHTML='<span class="pm-ic">'+ic('tomato')+'</span><span class="pm-t">'+mmss(FOCUS)+'</span>';
  pill.style.display="flex";pmPlace();
 }else{
  var bIc=st.mode==="focus"?(st.paused?ic('pause'):ic('tomato')):(st.mode==="short"?ic('coffee'):ic('rest'));
  pill.className="pm-bub"+(st.mode==="focus"?"":" brk");
  pill.innerHTML='<span class="pm-ic">'+bIc+'</span><span class="pm-t">'+mmss(left())+'</span>';
  pill.style.display="flex";pmPlace();
 }
 if(!open)return;
 if(!st){
   p.innerHTML='<div class="pm-head"><span class="pm-badge">'+ic('tomato')+'</span><span class="pm-title">بومودورو</span></div>'
   +'<div class="pm-dial"><div class="pm-time">25:00</div><div class="pm-mode">جاهز للتركيز</div></div>'
   +'<div class="pm-rounds"><i></i><i></i><i></i><i></i></div>'
   +'<div class="pm-btns"><button class="pm-main" id="pm-start">ابدأ التركيز</button></div>'
   +'<div class="pm-note">25 دقيقة تركيز + 5 راحة · بعد 4 جولات راحة طويلة 15 دقيقة · الجولات بتكمل لوحدها لحد ما توقفها</div>';
   p.querySelector("#pm-start").onclick=function(){start(lecTitle())};
   return;
 }
 var brk=st.mode!=="focus";
 var dots="";for(var i=1;i<=ROUNDS;i++)dots+='<i class="'+(i<=st.round?"on":"")+'"></i>';
 var sub=st.mode==="focus"?(st.paused?"متوقف مؤقتًا":"جولة تركيز"):(st.mode==="short"?"راحة قصيرة":"راحة طويلة");
 var mainBtn=brk?'<button class="pm-main brk" id="pm-now">ابدأ الجولة دلوقتي</button>':'<button class="pm-main" id="pm-pause">'+(st.paused?"متابعة":"إيقاف مؤقت")+"</button>";
 p.innerHTML='<div class="pm-head"><span class="pm-badge">'+ic('tomato')+'</span><span class="pm-title">بومودورو</span></div>'
 +'<div class="pm-dial'+(brk?" brk":"")+'"><div class="pm-time'+(brk?" brk":"")+'">'+mmss(left())+'</div><div class="pm-mode'+(brk?" brk":"")+'">'+sub+'</div></div>'
 +'<div class="pm-rounds">'+dots+'</div>'
 +'<div class="pm-btns">'+mainBtn+'<button class="pm-ghost" id="pm-skip">تخطي</button></div>'
 +'<div class="pm-note">25 دقيقة تركيز + 5 راحة · بعد 4 جولات راحة طويلة 15 دقيقة · الجولات بتكمل لوحدها لحد ما توقفها</div>'
 +'<button class="pm-stop" id="pm-stop">إنهاء الجلسة</button>';
 var b;
 if(b=p.querySelector("#pm-pause"))b.onclick=togglePause;
 if(b=p.querySelector("#pm-now"))b.onclick=function(){advance(true,true);paint()};
 if(b=p.querySelector("#pm-skip"))b.onclick=function(){advance(true,true);paint()};
 if(b=p.querySelector("#pm-stop"))b.onclick=stopAll;
}
function offer(){if(st)return;if(!ensureDom())return;var pill=pillEl;pill.style.display="inline-flex";pill.className="offer";pill.textContent="🍅";pill.setAttribute("aria-label","ابدأ جولة تركيز")}
function unoffer(){if(st)return;if(!ensureDom())return;pillEl.style.display="none";pmRestoreTomato()}
window.pomoOffer=offer;window.pomoUnoffer=unoffer;
var ivId=0,lastTick=Date.now();
function tick(){
 lastTick=Date.now();
 if(st&&!st.paused){
  var n=0;
  while(st&&!st.paused&&Date.now()>=st.endsAt&&n<600){advance(n>0);n++}
 }
 paint();                // also with no session: the lecture bubble must stay visible, idle
}
function arm(){try{if(ivId)clearInterval(ivId)}catch(e){}ivId=setInterval(tick,1000)}
function init(){
 if(!ensureDom())return;
 if(st&&!st.paused){var g=0;while(st&&!st.paused&&Date.now()>=st.endsAt&&g<600){advance(true);g++}}
 paint();arm();
 if(window.requestAnimationFrame){
  var loop=function(){if(Date.now()-lastTick>=900)tick();window.requestAnimationFrame(loop)};
  try{window.requestAnimationFrame(loop)}catch(e){}
 }
 setInterval(function(){if(Date.now()-lastTick>3000){arm();tick()}},3000);
 document.addEventListener("visibilitychange",function(){tick()});
 window.addEventListener("focus",function(){tick()});
 window.addEventListener("pageshow",function(){tick()});
}
// entry hooks
var _gl=window.goLec;if(_gl)window.goLec=function(lid,t){_gl(lid,t);setTimeout(function(){if(!st)offer()},400)};
var _gh=window.goHome;if(_gh)window.goHome=function(){_gh();unoffer()};
var _gs=window.goSubj;if(_gs)window.goSubj=function(s){_gs(s);unoffer()};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();

/* ---------- the pomodoro button is not touched ----------

   It is the same button, in the same place, at the same size, on every screen - the hall open or
   closed. Nothing here hides it, moves it, shrinks it or changes its spacing.

   The overlap between the button and the hall's right-hand column is a property of the hall's own
   space, so it is handled there, in __hallScreen: the sheet carries a bottom spacer sized from the
   button so no row comes to rest under it. */

/* ---------- selection panel: translation + pronunciation (Puck) ---------- */
(function(){
var GAPI="https://generativelanguage.googleapis.com/v1beta/",TK="my3go.tr.v4",SK="my3go.saved.v1";
function jget(k,d){try{return JSON.parse(localStorage.getItem(k)||"")||d}catch(e){return d}}
function jset(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var css=document.createElement("style");
css.textContent="#sp-dim{position:fixed;inset:0;z-index:1000;background:rgba(30,27,75,.14);display:none}"
+"#sp-sheet{position:fixed;left:0;right:0;bottom:0;z-index:1001;background:#fff;border-radius:26px 26px 0 0;padding:14px 18px calc(22px + env(safe-area-inset-bottom));box-shadow:0 -10px 34px rgba(30,27,75,.28);direction:rtl;display:none;max-height:70vh;overflow:auto;max-width:560px;margin:0 auto;color:#1e1b4b;font-family:inherit}"
+"#sp-sheet .grab{width:42px;height:5px;border-radius:3px;background:#d1d5db;margin:0 auto 12px}"
+"#sp-sheet #sp-x{position:absolute;top:10px;right:10px;width:34px;height:34px;border-radius:50%;border:1px solid rgba(124,58,237,.28);background:rgba(124,58,237,.08);color:#5b21b6;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}"
+"#sp-sheet #sp-x svg{width:18px;height:18px}"
+"#sp-sheet .row{display:flex;align-items:center;justify-content:space-between;gap:10px}"
+"#sp-sheet .en{direction:ltr;font-size:20px;font-weight:800;color:#1e1b4b;text-align:left}"
+"#sp-sheet .ipa{direction:ltr;font-size:12.5px;color:#6b7280;margin-top:2px;text-align:left}"
+"#sp-sheet .ar{font-size:20px;font-weight:800;color:#5b21b6;margin:12px 0 4px;line-height:1.7}"
+"#sp-sheet .ar.s{font-size:16px}"
+"#sp-sheet .def{font-size:14px;line-height:1.7;color:#374151}"
+"#sp-sheet .src{direction:ltr;text-align:left;margin-top:8px;font-size:12.5px;color:#6b7280;line-height:1.6}"
+"#sp-sheet .play{width:54px;height:54px;border-radius:50%;border:0;background:linear-gradient(135deg,#2563eb,#7c3aed);display:flex;align-items:center;justify-content:center;box-shadow:0 6px 16px rgba(91,33,182,.4);flex:none;padding:0;cursor:pointer}"
+"#sp-sheet .wave{display:flex;gap:3px;align-items:center;height:26px}#sp-sheet .wave i{width:3px;background:#7c3aed;border-radius:2px;display:block}"
+"#sp-sheet.pl .wave i{animation:spw .7s ease-in-out infinite alternate}#sp-sheet.pl .wave i:nth-child(2n){animation-delay:.2s}#sp-sheet.pl .wave i:nth-child(3n){animation-delay:.35s}@keyframes spw{to{transform:scaleY(.35)}}"
+"#sp-sheet .pill{display:inline-flex;align-items:center;background:#eef0fb;border-radius:999px;padding:7px 12px;font-size:12.5px;font-weight:700;color:#5b21b6}"
+"#sp-sheet .b{display:block;width:100%;margin-top:14px;text-align:center;padding:11px;border:0;border-radius:14px;font-size:14px;font-weight:700;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;font-family:inherit}"
+"#sp-sheet .b.d{background:#eef0fb;color:#5b21b6}"
+"#sp-sheet .msg{font-size:14px;line-height:1.8;color:#374151;margin:14px 0 4px}"
+"#sp-sheet input{width:100%;box-sizing:border-box;margin-top:8px;padding:10px;border:1px solid #d1d5db;border-radius:14px;direction:ltr;font-size:14px}"
+"@keyframes spl{to{transform:rotate(360deg)}}#sp-sheet .ld{width:22px;height:22px;border:3px solid #ddd6fe;border-top-color:#7c3aed;border-radius:50%;animation:spl .8s linear infinite;margin:14px auto}"
+"#app .gl{position:relative;display:inline}"
+"#app .glt{position:absolute;left:50%;bottom:100%;transform:translateX(-50%);font-size:10px;line-height:1.2;color:#a09ab6;font-weight:700;white-space:nowrap;direction:rtl;pointer-events:auto;cursor:pointer;user-select:none;-webkit-user-select:none;z-index:3;letter-spacing:0;text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 2px #fff,0 0 2px #fff}"
+"#app .glx{position:absolute;font-size:10px;line-height:1.2;color:#a09ab6;font-weight:700;white-space:nowrap;direction:rtl;cursor:pointer;user-select:none;-webkit-user-select:none;z-index:4;letter-spacing:0;text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 2px #fff,0 0 2px #fff;pointer-events:auto}"

+"#app .glm{text-decoration:underline dotted #b3a9c9;text-underline-offset:2px}"
+"#sp-sheet .arpron{font-size:14px;color:#6b7280;margin-top:2px}"
+"html[data-theme=\"night\"] #sp-sheet{background:#1e1b33;color:#efeaff}"
+"html[data-theme=\"night\"] #sp-sheet .en{color:#efeaff}"
+"html[data-theme=\"night\"] #sp-sheet .ar{color:#c4b5fd}"
+"#sp-sheet .mtag{display:inline-block;font-size:11px;font-weight:700;color:#8b7fae;background:#f3f0fa;border-radius:7px;padding:2px 7px;margin-inline-start:8px;vertical-align:middle;direction:rtl}";
document.head.appendChild(css);
var dim=document.createElement("div");dim.id="sp-dim";
var sh=document.createElement("div");sh.id="sp-sheet";
function mount(){document.body.appendChild(dim);document.body.appendChild(sh)}
if(document.body)mount();else document.addEventListener("DOMContentLoaded",mount);
var SPK='<svg width="28" height="28" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
var STP='<svg width="24" height="24" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="#fff"/></svg>';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var curW=null,audio=null,open=false,tmr=null,gen=0;
function close(){open=false;gen++;dim.style.display="none";sh.style.display="none";sh.classList.remove("pl");if(audio){try{audio.pause()}catch(e){}audio=null}try{speechSynthesis.cancel()}catch(e){}
 try{var s=getSelection();if(s)s.removeAllRanges()}catch(e){}curW=null}
dim.addEventListener("click",close);dim.addEventListener("touchend",function(e){e.preventDefault();close()});
function wc(t){return t.split(/\s+/).filter(Boolean).length}
/* Offline only: translation and IPA come from dict_ar.json (bundled + service-worker cached).
   No network translation or pronunciation lookup at runtime. */
async function translate(text,word){
 var dh=dictHit(await loadDict(),text);
 if(!dh){var e=new Error("offline-miss");e.k="net";throw e}
 return {ar:dh.ar,src:dh.src,ipa:dh.ipa||"",arpron:dh.arpron||""};
}
function voice(){
 try{var v=speechSynthesis.getVoices()||[];
  var en=v.filter(function(x){return /^en[-_]US/i.test(x.lang)});
  var pick=en.find(function(x){return x.localService===true})||en[0]||v.find(function(x){return /^en/i.test(x.lang)});
  return pick||null}catch(e){return null}
}
function speak(text,btn){
 try{
  if(speechSynthesis.speaking){speechSynthesis.cancel();sh.classList.remove("pl");btn.innerHTML=SPK;return}
  var u=new SpeechSynthesisUtterance(text);u.lang="en-US";u.rate=.85;var v=voice();if(v){u.voice=v;u.lang=v.lang}
  u.onstart=function(){sh.classList.add("pl");btn.innerHTML=STP};
  u.onend=u.onerror=function(){sh.classList.remove("pl");btn.innerHTML=SPK};
  speechSynthesis.cancel();speechSynthesis.speak(u);
 }catch(e){}
}
try{speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=function(){}}catch(e){}
function play(text,btn){speak(text,btn)}
function saveItem(it){var l=jget(SK,[]);if(!l.some(function(x){return x.t.toLowerCase()===it.t.toLowerCase()}))l.unshift(it);jset(SK,l.slice(0,300))}
function errHtml(e){
 return '<div class="msg">الكلمة دي مش في القاموس الأوفلاين لسه.</div>';
}
/* One step back on the word sheet too. It had a grab handle, a dimmed area and nothing on it that
   said how to leave; the handle implies a swipe that was never wired. Same 34x34 chevron as every
   overlay, in the same corner. */
function shell(inner){sh.innerHTML='<button id="sp-x" type="button" aria-label="رجوع"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button><div class="grab"></div>'+inner;
 var sx=document.getElementById("sp-x");if(sx)sx.onclick=function(e){try{e.stopPropagation()}catch(er){}close()}}
async function show(text){
 var word=wc(text)<=4;curW=text;open=true;var g=++gen;
 dim.style.display="block";sh.style.display="block";sh.classList.remove("pl");
 var head=word?'<div class="row"><div><div class="en">'+esc(text)+'</div></div><button class="play" id="sp-play">'+SPK+'</button></div>':'';
 var ck=jget(TK,{}),key=(word?"w2|":"s2|")+text.toLowerCase(),o=ck[key];
 if(o&&(Date.now()-(o.at||0))>259200000)o=null;
 if(!o){
  var dj=await loadDict(),dh=dictHit(dj,text);
  if(dh){o={ar:dh.ar,src:dh.src,ipa:dh.ipa||"",arpron:dh.arpron||"",at:Date.now()};ck[key]=o;jset(TK,ck)}
 }
 if(!o){
  shell(head+'<div class="ld"></div>');
  try{o=await translate(text,word)}catch(e){
   if(g!==gen)return;
   shell(head+errHtml(e));bind(text,word,null);return;
  }
  if(g!==gen)return;
  o.at=Date.now();ck[key]=o;var ks=Object.keys(ck);if(ks.length>400)delete ck[ks[0]];jset(TK,ck);
 }
 if(word){
  shell(head.replace('</div></div><button','</div>'+(o.ipa?'<div class="ipa">'+esc(o.ipa)+'</div>':'')+(o.arpron?'<div class="arpron">النطق: '+esc(o.arpron)+'</div>':'')+'</div><button')+'<div class="ar">'+esc(o.ar||"")+(o.src==="m"?'<span class="mtag">ترجمة آلية</span>':"")+'</div>'+'<button class="b" id="sp-add">أضف للمصطلحات</button>');
 }else{
  var bars=[8,16,24,14,20,9,15].map(function(h){return '<i style="height:'+h+'px"></i>'}).join("");
  shell('<div class="row"><div class="pill">جملة · '+wc(text)+' كلمة</div><div style="display:flex;align-items:center;gap:10px"><div class="wave">'+bars+'</div><button class="play" id="sp-play">'+SPK+'</button></div></div><div class="ar s">'+esc(o.ar||"")+'</div><div class="src">'+esc(text)+'</div><button class="b" id="sp-add">أضف للملاحظات</button>');
 }
 bind(text,word,o);
}
function bind(text,word,o){
 var p=document.getElementById("sp-play");if(p)p.onclick=function(e){e.stopPropagation();play(text,p)};
 var a=document.getElementById("sp-add");
 if(a&&o)a.onclick=function(e){e.stopPropagation();saveItem({t:text,ar:o.ar||"",ipa:o.ipa||"",def:o.def||"",w:word?1:0,d:Date.now()});a.textContent="تمت الإضافة";a.className="b d"};
 sh.onclick=function(e){e.stopPropagation()};
}
function inApp(n){
 var el=n&&(n.nodeType===1?n:n.parentElement);if(!el)return false;
 if(el.closest("#sp-sheet,#pm-panel,#pm-pill,input,textarea,button,select"))return false;
 return !!el.closest("#app");
}
function check(){
 var s=getSelection();if(!s||s.isCollapsed||!s.rangeCount)return;
 var t=s.toString().replace(/\s+/g," ").trim();
 if(t.length<2||t.length>600||!/[A-Za-z]{2}/.test(t))return;
 if(!inApp(s.anchorNode)||!inApp(s.focusNode))return;
 if(t===curW)return;
 var card=cardOf(s.anchorNode);
 if(card){
  var words=t.split(" ").filter(Boolean);
  var kind=words.length===1?"w":(words.length===2?"p":"");
  var ok=kind!==""&&words.every(function(w){return /^[A-Za-z][A-Za-z',.;:!?-]*$/.test(w)});
  if(ok){
   var r0=s.getRangeAt(0),a=r0.startContainer,b=r0.startOffset;
   if(a.nodeType!==1){
    var occ=occOf(card,t,a,b),key=gKey(card,t,occ,kind);
    if(!gStore()[key]){try{s.removeAllRanges()}catch(e){}addGloss(t,card,occ,kind)}
    return;
   }
  }
 }
 show(t);
}
document.addEventListener("selectionchange",function(){clearTimeout(tmr);tmr=setTimeout(check,350)});
document.addEventListener("contextmenu",function(e){var el=e.target&&(e.target.nodeType===1?e.target:e.target.parentElement);if(el&&el.closest&&el.closest("#app")&&!el.closest("input,textarea"))e.preventDefault()},true);
/* ---------- inline glosses: permanent Arabic above the tapped word ---------- */
var GK="my3go.gl.v3",DK="my3go.dict.v2",dict=null,dictLoad=null;
function loadDict(){
 if(dict)return Promise.resolve(dict);
 if(dictLoad)return dictLoad;
 dictLoad=fetch("dict_ar.json?v=2").then(function(r){return r.ok?r.json():null}).then(function(j){
  if(j&&j.c&&j.m){dict=j;try{jset(DK,j)}catch(e){}}
  return dict;
 }).catch(function(){
  var c=jget(DK,null);
  if(c&&c.c&&c.m)dict=c;
  dictLoad=null;
  return dict;
 });
 return dictLoad;
}
function lemmaForms(w){
 var out=[w];
 if(w.slice(-2)==="'s")out.push(w.slice(0,-2));
 var rules=[["ies","y"],["ied","y"],["ing",""],["ing","e"],["ed",""],["ed","e"],["es",""],["s",""],["ly",""],["er",""],["est",""],["isation","ization"],["ise","ize"],["ae","e"],["oe","e"]];
 for(var i=0;i<rules.length;i++){var s=rules[i][0];if(w.length>s.length+2&&w.slice(-s.length)===s)out.push(w.slice(0,-s.length)+rules[i][1])}
 if(w.length>5&&w.slice(-3)==="ing"&&w.charAt(w.length-4)===w.charAt(w.length-5))out.push(w.slice(0,-4));
 if(w.length>4&&w.slice(-2)==="ed"&&w.charAt(w.length-3)===w.charAt(w.length-4))out.push(w.slice(0,-3));
 return out;
}
function dictHit(j,text){
 if(!j)return null;
 var w=String(text).toLowerCase().replace(/\s+/g," ").trim().replace(/^[.,;:!?()\[\]"']+|[.,;:!?()\[\]"']+$/g,"");
 var forms=lemmaForms(w);
 for(var i=0;i<forms.length;i++){
  var f=forms[i],ar=null,src=null;
  if(j.c&&j.c[f]){ar=j.c[f];src="c"}else if(j.m&&j.m[f]){ar=j.m[f];src="m"}
  if(ar){
   var pr=(j.p&&(j.p[w]||j.p[f]))||"",pp=pr.split("|");
   return {ar:ar,src:src,ipa:pp[0]||"",arpron:pp[1]||"",lemma:f};
  }
 }
 return null;
}
function gStore(){return jget(GK,{})}
function gLid(){try{return cur==null?"":String(cur)}catch(e){return ""}}
function gKey(card,word,occ,kind){var sec=card&&card.getAttribute?card.getAttribute("data-sec"):"";return gLid()+"|"+(sec||"")+"|"+(kind||"w")+"|"+String(word).toLowerCase()+"|"+(occ||0)}
function cardOf(node){var el=node&&(node.nodeType===1?node:node.parentElement);if(!el||!el.closest)return null;return el.closest("#app .card")||null}
function escRe(s){return String(s).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
function textWalker(root){return document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
 if(!n.nodeValue||!n.nodeValue.trim())return NodeFilter.FILTER_REJECT;
 var pe=n.parentElement;if(!pe||!pe.closest)return NodeFilter.FILTER_REJECT;
 if(pe.closest(".gl,.glx,button,script,style,.sechead"))return NodeFilter.FILTER_REJECT;
 return NodeFilter.FILTER_ACCEPT}})}
function matchesOf(card,word){var re=new RegExp("\\b"+escRe(word)+"\\b","gi"),out=[],w=textWalker(card),n,m;
 while((n=w.nextNode())){re.lastIndex=0;var v=n.nodeValue;while((m=re.exec(v))){out.push({node:n,index:m.index});if(re.lastIndex===m.index)re.lastIndex++}}
 return out}
function occOf(card,word,node,off){var ms=matchesOf(card,word);for(var i=0;i<ms.length;i++){if(ms[i].node===node&&ms[i].index===off)return i}return 0}
function textIndex(card){
 var w=textWalker(card),nodes=[],parts=[],pos=0,n;
 while((n=w.nextNode())){nodes.push({n:n,start:pos});parts.push(n.nodeValue);pos+=n.nodeValue.length}
 return {text:parts.join(""),nodes:nodes};
}
function idxToRange(idx,a,b){
 var st=null,en=null;
 for(var i=0;i<idx.nodes.length;i++){var x=idx.nodes[i],len=x.n.nodeValue.length;
  if(st===null&&a>=x.start&&a<=x.start+len)st={n:x.n,o:a-x.start};
  if(b>=x.start&&b<=x.start+len)en={n:x.n,o:b-x.start};
 }
 if(!st||!en)return null;
 var r=document.createRange();r.setStart(st.n,st.o);r.setEnd(en.n,en.o);return r;
}
function findPhrase(idx,txt,occ){
 var hay=idx.text.toLowerCase(),needle=txt.toLowerCase().replace(/\s+/g," ");
 var from=0,at=-1,n=0;
 while(true){var i=hay.indexOf(needle,from);if(i<0)break;n++;if(n-1===occ){at=i;break}from=i+1}
 if(at<0){needle=needle.replace(/[^a-z0-9'-]+/g," ").trim();hay=hay.replace(/[^a-z0-9'-]+/g," ");var from2=0,n2=0;at=-1;
  while(true){var j=hay.indexOf(needle,from2);if(j<0)break;n2++;if(n2-1===occ){at=j;break}from2=j+1}
  if(at<0)return null;
 }
 return idxToRange(idx,at,at+needle.length);
}
function placeGloss(card,txt,ar,kind,occ,src){
 if(card.querySelector('.glx[data-k="'+kind+'"][data-occ="'+occ+'"][data-gl="'+String(txt).toLowerCase().replace(/"/g,"")+'"]'))return true;
 var idx=textIndex(card),r=kind==="s"?sentenceRange(card,idx,txt,occ):findPhrase(idx,txt,occ);
 if(!r)return false;
 if(getComputedStyle(card).position==="static")card.style.position="relative";
 var rr=r.getBoundingClientRect(),cr=card.getBoundingClientRect();
 var el=document.createElement("i");el.className="glx"+(src==="m"?" glm":"");el.setAttribute("data-gl",String(txt).toLowerCase());
 el.setAttribute("data-occ",String(occ));el.setAttribute("data-k",kind);el.textContent=ar;
 el.setAttribute("data-w",txt);
 card.appendChild(el);
 var gw=el.offsetWidth,gh=el.offsetHeight;
 var left=rr.left-cr.left+rr.width/2-gw/2;
 left=Math.max(4,Math.min(left,card.clientWidth-gw-4));
 var top=rr.top-cr.top-gh-1;
 if(top<2)top=rr.bottom-cr.top+1;
 el.style.left=left+"px";el.style.top=top+"px";
 return true;
}
function sentenceRange(card,idx,txt,occ){
 var r=findPhrase(idx,txt,occ);if(!r)return null;
 var off=0;
 for(var i=0;i<idx.nodes.length;i++){if(idx.nodes[i].n===r.startContainer){off=idx.nodes[i].start+r.startOffset;break}}
 var t=idx.text,a=off,b=off;
 while(a>0&&!/[.!?]/.test(t.charAt(a-1)))a--;
 while(b<t.length&&!/[.!?]/.test(t.charAt(b)))b++;
 if(b<t.length)b++;
 while(a<off&&/\s/.test(t.charAt(a)))a++;
 return idxToRange(idx,a,b);
}
function paintGlosses(){
 var all=gStore(),lid=gLid();if(!lid)return;
 var keys=Object.keys(all);if(!keys.length)return;
 var pre=lid+"|",cards=[].slice.call(document.querySelectorAll("#app .card"));
 for(var i=0;i<keys.length;i++){
  var k=keys[i];if(k.indexOf(pre)!==0)continue;
  var parts=k.split("|"),sec=parts[1],kind=parts[2],word=parts[3],occ=parseInt(parts[4]||"0",10)||0;
  var ar=all[k]&&all[k].ar;if(!ar)continue;
  for(var c=0;c<cards.length;c++){
   var card=cards[c];
   if((card.getAttribute("data-sec")||"")!==sec)continue;
   var src=all[k]&&all[k].src;
   if(kind==="w"){
    if(card.querySelector('.gl[data-gl="'+String(word).replace(/"/g,"")+'"][data-occ="'+occ+'"]'))continue;
    wrapWord(card,word,ar,occ,src);
   }else{
    placeGloss(card,word,ar,kind,occ,src);
   }
  }
 }
}
function wrapWord(card,word,ar,occ,src){
 var ms=matchesOf(card,word),m=ms[occ]||ms[0];if(!m)return false;
 var sp=document.createElement("span");sp.className="gl"+(src==="m"?" glm":"");
 sp.setAttribute("data-gl",String(word).toLowerCase());sp.setAttribute("data-occ",String(occ));
 var g=document.createElement("i");g.className="glt";g.setAttribute("data-w",word);g.textContent=ar;
 try{var r=document.createRange();r.setStart(m.node,m.index);r.setEnd(m.node,m.index+word.length);r.surroundContents(sp)}catch(e){return false}
 sp.appendChild(g);return true;
}
async function lookupAr(text){
 var dh=dictHit(await loadDict(),text);
 if(!dh)throw new Error("offline-miss");
 return dh;
}
async function addGloss(text,card,occ,kind){
 var key=gKey(card,text,occ,kind),all=gStore();
 if(all[key])return false;
 var hit;try{hit=await lookupAr(text)}catch(e){return false}
 var ar=hit&&hit.ar;
 if(!ar||!/[\u0600-\u06FF]/.test(ar))return false;
 all=gStore();all[key]={ar:ar,src:hit.src||"c",t:Date.now()};
 var ks=Object.keys(all);if(ks.length>1500)delete all[ks[0]];
 jset(GK,all);paintGlosses();return true;
}
document.addEventListener("click",function(e){
 var el=e.target&&e.target.closest?e.target.closest(".glt"):null;
 if(!el)return;e.preventDefault();e.stopPropagation();
 show(el.getAttribute("data-w")||el.textContent);
},true);
/* Tap a word: single tap on English lecture text opens the offline sheet.
   Guards keep figure hotspots, table taps, buttons/links/inputs, quiz options and
   selection/glosses working exactly as before. */
function wordAtPoint(x,y){
 var node=null,off=0;
 if(document.caretRangeFromPoint){var r=document.caretRangeFromPoint(x,y);if(r){node=r.startContainer;off=r.startOffset}}
 else if(document.caretPositionFromPoint){var cp=document.caretPositionFromPoint(x,y);if(cp){node=cp.offsetNode;off=cp.offset}}
 if(!node||node.nodeType!==3)return null;
 var txt=node.nodeValue||"";
 var re=/[A-Za-z]+(?:[-'][A-Za-z]+)*/g,m;
 while((m=re.exec(txt))){
  if(off>=m.index&&off<=m.index+m[0].length){
   /* multiword term: try 3- and 2-word phrases around the tapped word */
   var words=[],mm,re2=/[A-Za-z]+(?:[-'][A-Za-z]+)*/g;
   while((mm=re2.exec(txt)))words.push({w:mm[0],i:mm.index});
   var idx=words.findIndex(function(o){return o.i===m.index});
   return {word:m[0],words:words,idx:idx,node:node};
  }
 }
 return null;
}
document.addEventListener("click",function(e){
 if(open)return;
 var el=e.target&&e.target.nodeType===1?e.target:(e.target&&e.target.parentElement);
 if(!el||!el.closest)return;
 if(el.closest("#sp-sheet,#sp-dim,button,a,input,textarea,select,label,.fhp,.fhline,tr.tap,.glt,.glx,.tabs,.opt"))return;
 var card=el.closest("#app .card");
 if(!card||card.classList.contains("subj"))return;
 var sel=getSelection();
 if(sel&&!sel.isCollapsed&&sel.toString().trim().length>1)return;
 var hit=wordAtPoint(e.clientX,e.clientY);
 if(!hit||hit.word.length<2)return;
 /* prefer a known multiword term containing the tapped word */
 loadDict().then(function(j){
  var phrase=null;
  if(j&&hit.idx>=0){
   for(var n=3;n>=2&&!phrase;n--){
    for(var s=Math.max(0,hit.idx-n+1);s<=hit.idx&&s+n<=hit.words.length;s++){
     var cand=hit.words.slice(s,s+n).map(function(o){return o.w}).join(" ");
     if(dictHit(j,cand)&&(j.c[cand.toLowerCase()]||j.m[cand.toLowerCase()])){phrase=cand;break}
    }
   }
  }
  show(phrase||hit.word);
 });
},false);
window.addEventListener("resize",function(){clearTimeout(gTmr);gTmr=setTimeout(paintGlosses,200)});
var gTmr=null;
function gWatch(){
 var app=document.getElementById("app");
 if(!app)return setTimeout(gWatch,400);
 try{new MutationObserver(function(){clearTimeout(gTmr);gTmr=setTimeout(paintGlosses,120)}).observe(app,{childList:true,subtree:true})}catch(e){}
 setTimeout(paintGlosses,300);
}
gWatch();
})();

/* ---------- search inside one subject's lectures ---------- */
/* One index per subject: the lecture notes (every block, in English and in Arabic), the terms, the
   Doctor questions and the recall questions. Built on the first search, rebuilt when the lecture
   files have finished loading. A hit opens the lecture where it lives: the notes scroll to the exact
   block and flash it, a question opens the Doctor on that question, a recall item opens the recall
   deck on it. Lectures still locked by the order rule are counted but not opened. */
var SRCH={subj:null,q:""},SRCHC={};
function srchEsc(x){return String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function srchRe(x){return String(x).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
function srchTxt(x){return String(x==null?"":x).replace(/<[^>]*>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/\s+/g," ").trim()}
function srchRows(subj){
 var stamp=window.__LEC_STATE?window.__LEC_STATE.loaded:-1;
 var c=SRCHC[subj];
 if(c&&c.stamp===stamp)return c.rows;
 var rows=[];
 builtLecs(subj).forEach(function(lid,li){
  var d=DATA[lid];if(!d)return;
  (d.sections||[]).forEach(function(sec){
   (sec.blocks||[]).forEach(function(b,bi){
    var en=srchTxt(b.en);
    if(en)rows.push({lid:lid,li:li,k:"learn",sec:sec.id,b:bi,qi:-1,t:en,ar:srchTxt([].concat(b.ar==null?"":b.ar).join(" ")),head:srchTxt(sec.title_en)||"Section",lab:"Notes"});
   });
   (sec.terms||[]).forEach(function(t){
    rows.push({lid:lid,li:li,k:"learn",sec:sec.id,b:-1,qi:-1,t:srchTxt(t[0])+" - "+srchTxt(t[1]),ar:srchTxt(t[2]),head:srchTxt(sec.title_en)||"Section",lab:"Term"});
   });
  });
  (d.quiz||[]).forEach(function(q,i){
   rows.push({lid:lid,li:li,k:"quiz",sec:"",b:-1,qi:i,t:srchTxt(q.q)+" · "+srchTxt((q.o||[]).join(" · "))+" · "+srchTxt(q.w),ar:"",head:"Question "+(i+1),lab:"Doctor"});
  });
  (d.recall||[]).forEach(function(q,i){
   rows.push({lid:lid,li:li,k:"recall",sec:"",b:-1,qi:i,t:srchTxt(q.q)+" · "+srchTxt(q.a),ar:"",head:"Recall "+(i+1),lab:"Recall"});
  });
 });
 SRCHC[subj]={stamp:stamp,rows:rows};
 return rows;
}
function srchTokens(q){return String(q||"").toLowerCase().split(/\s+/).filter(function(w){return w.length>=2})}
function srchFind(subj,q){
 var toks=srchTokens(q);if(!toks.length)return {rows:[],total:0,locked:0};
 var out=[],locked=0;
 srchRows(subj).forEach(function(r){
  var hay=(r.t+" "+r.ar+" "+r.head).toLowerCase();
  for(var i=0;i<toks.length;i++){if(hay.indexOf(toks[i])<0)return}
  if(window.lecLocked&&window.lecLocked(r.lid)){locked++;return}
  var at=r.t.toLowerCase().indexOf(toks[0]);if(at<0)at=0;
  var s0=Math.max(0,at-50);
  out.push({r:r,snip:(s0>0?"…":"")+r.t.slice(s0,s0+150)+(r.t.length>s0+150?"…":"")});
 });
 return {rows:out.slice(0,60),total:out.length,locked:locked};
}
function srchMark(snip,toks){
 var re=new RegExp("("+toks.map(srchRe).join("|")+")","ig"),h="";
 snip.split(re).forEach(function(p,i){h+=i%2?"<mark>"+srchEsc(p)+"</mark>":srchEsc(p)});
 return h;
}
function srchCard(subj){
 var on=SRCH.subj===subj;
 return '<div class="srchcard"><div class="srchbox"><span class="sic">'+ic('search')+'</span><input id="srchq" type="search" autocomplete="off" enterkeyhint="search" placeholder="Search notes &amp; questions · دوّر في المادة" value="'+(on?srchEsc(SRCH.q):"")+'" aria-label="Search this subject"><button class="srchclr" type="button" onclick="srchClear(\''+subj+'\')" aria-label="Clear">'+ic('close')+'</button></div><div id="srchres"></div></div>';
}
window.srchClear=function(subj){
 SRCH={subj:subj,q:""};
 var i=document.getElementById("srchq");if(i){i.value="";i.focus()}
 var r=document.getElementById("srchres");if(r)r.innerHTML="";
};
function srchBind(subj){
 var i=document.getElementById("srchq");if(!i)return;
 var tmr=0;
 function run(){SRCH={subj:subj,q:i.value};srchPaint(subj,i.value)}
 i.addEventListener("input",function(){clearTimeout(tmr);tmr=setTimeout(run,160)});
 i.addEventListener("keydown",function(e){if(e.key==="Enter"){clearTimeout(tmr);run();i.blur()}});
 if(SRCH.subj===subj&&SRCH.q)srchPaint(subj,SRCH.q);
}
function srchPaint(subj,q){
 var box=document.getElementById("srchres");if(!box)return;
 var toks=srchTokens(q);
 if(!toks.length){box.innerHTML=q?'<div class="srchmeta">اكتب كلمة من حرفين على الأقل.</div>':"";return}
 var res=srchFind(subj,q);
 if(!res.rows.length&&!res.locked){box.innerHTML='<div class="srchmeta">مفيش نتايج لـ «'+srchEsc(q)+'» في المادة دي.</div>';return}
 var h='<div class="srchmeta">'+res.total+' نتيجة'+(res.total>60?" (أول 60)":"")+(res.locked?" · و"+res.locked+" في محاضرات لسّا مقفولة":"")+'</div>';
 res.rows.forEach(function(x){
  var r=x.r,d=DATA[r.lid]||{};
  h+='<button class="srhit" onclick="srchOpen(\''+r.lid+'\',\''+r.k+'\',\''+r.sec+'\','+r.b+','+r.qi+')"><span class="srk">'+r.lab+'</span><div class="srl">'+srchEsc(d.lec||d.name||r.lid)+' · <b>'+srchEsc(r.head)+'</b></div><div class="srs">'+srchMark(x.snip,toks)+'</div></button>';
 });
 box.innerHTML=h;
}
window.srchOpen=function(lid,kind,sec,b,qi){
 var go=window.goLec||goLec;
 if(kind==="quiz"){
  go(lid,"quiz");
  setTimeout(function(){
   var dr=window.__DR?window.__DR():null;
   if(dr&&dr.lid===lid){
    var j=-1;dr.q.forEach(function(x,i){if(x.lid===lid&&x.i===qi)j=i});
    if(j>=0){dr.k=j;dr.done=false;dr.lock=false;dr.sel=null;dr.ans=null;if(window.docStartQ)window.docStartQ();render()}
   }
   window.scrollTo(0,0);
  },40);
  return;
 }
 if(kind==="recall"){
  go(lid,"recall");
  setTimeout(function(){rdeck=null;ri=qi;rshown=false;render();window.scrollTo(0,0)},40);
  return;
 }
 go(lid,"learn");
 srchGoto(sec,b,0);
};
function srchGoto(sec,b,n){
 var el=b>=0?document.querySelector('[data-bid="'+sec+'-'+b+'"]'):document.querySelector('[data-sec="'+sec+'"]');
 if(!el){if(n<24)setTimeout(function(){srchGoto(sec,b,n+1)},250);return}
 try{el.scrollIntoView({block:"center"})}catch(e){el.scrollIntoView()}
 el.classList.add("srchhit");
 setTimeout(function(){el.classList.remove("srchhit")},5000);
}

(function(){try{var n=window.My3goNative;if(n&&typeof n.version==='function'){var v=n.version();if(v){var e=document.getElementById('verline');if(e){e.textContent=v;var s2=document.getElementById('versep');if(s2)s2.textContent=' · '}}}}catch(e){}})();
/* The spaced-repetition gate (gate.js) owns the first screen when a lecture he has finished is due
   for review. The app is hidden here, before the first paint, so the subject picker never flashes
   behind it: gate.js takes the class off when it paints the round or decides there is nothing to
   ask, and this timer takes it off by itself if gate.js never arrives at all. */
(function(){try{
 var g=S.gate&&S.gate.lec,i,on=false,t=dkey();
 if(g)for(i in g){if(g[i]&&g[i].d&&g[i].d<=t){on=true;break}}
 if(!on)return;
 window.__GATE_PENDING=1;
 document.documentElement.className+=" gate-wait";
 setTimeout(function(){if(!window.__GATE_ON){window.__GATE_PENDING=0;document.documentElement.className=document.documentElement.className.replace(/\s*gate-wait/g,"")}},2500);
}catch(e){}})();
render();
/* A finished tour never comes back: the flag lives in the app's own store and, on its own key too,
   so a reset or a schema change to S cannot bring the tour back for someone who already sat it. */
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!planEdit&&(cur==="plan"||!cur))render()});
if("serviceWorker" in navigator&&location.protocol==="https:"){(function(){
 var tries=1;
 /* Never call update() while a worker is installing or waiting, and never tear the registration
    down over a transient browser state error: the old code unregistered every worker on any
    failure, which on a phone can drop the offline copy and then re-download it. */
 function upd(r){try{if(!r||r.installing||r.waiting)return;r.update().catch(function(){})}catch(e){}}
 function go(){
  navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(function(r){
   /* Every load asks the browser to revalidate sw.js. A phone whose worker predates a caching
      rule keeps answering a new ?v= request out of its own cache and serves the old file until a
      new worker takes over, and the browser's own check interval can be hours: that is how a
      corrected lecture sat unread behind a stale worker all morning. upd() swallows every error,
      so a load with no network cannot surface anything. */
   upd(r);
   setTimeout(function(){upd(r)},8000);
  }).catch(function(e){
   var n=e&&e.name;
   if(n==="InvalidStateError"||n==="AbortError"){setTimeout(go,1500);return}
   if(tries<1)return;tries--;
   navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(x){return x.unregister()}))}).then(function(){setTimeout(go,300)}).catch(function(){});
  });
 }
 go();
})()}try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){})}catch(e){}
function jlNet(){var el=document.getElementById("netstat");if(!el)return;var on=navigator.onLine;el.textContent=on?"online":"offline";el.style.color=on?"#16a34a":"#dc2626"}
function jlUpdate(){if(!("serviceWorker" in navigator)||!navigator.onLine)return;navigator.serviceWorker.getRegistration().then(function(r){if(r)r.update()}).catch(function(){})}
window.addEventListener("online",function(){jlNet();jlUpdate()});
window.addEventListener("offline",jlNet);
document.addEventListener("visibilitychange",function(){if(!document.hidden)jlUpdate()});
/* One rule for "is he in the middle of something a reload would take away from him", used by every
   path that reloads this page. A reload that lands while he is reading a lecture or sitting on a
   question costs him his place, and today three of them landed while he was studying. */
window.__m3last = Date.now();
try {
  ["pointerdown", "keydown", "wheel", "touchstart", "scroll"].forEach(function (ev) {
    document.addEventListener(ev, function () { window.__m3last = Date.now(); }, { passive: true, capture: true });
  });
} catch (e) {}
window.__m3idle = function () { return Date.now() - (window.__m3last || Date.now()); };
window.__m3busy = function () {
  try {
    var ae = document.activeElement;
    if (ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA" || ae.isContentEditable)) return true;
    if (document.querySelector('[contenteditable="true"]')) return true;
    if (typeof qlock !== "undefined" && qlock) return true;
    if (typeof qi !== "undefined" && qi > 0) return true;
    if (typeof tab !== "undefined" && (tab === "quiz" || tab === "recall") && typeof qscore !== "undefined" && qscore > 0) return true;
    if (window.__GATE && typeof window.__GATE.state === "function") {
      var g = window.__GATE.state();
      if (g && (g.on || g.lock)) return true;
    }
    /* a lecture is open: cur is the lecture id, not the home list, the subject list, the lab or the plan */
    if (typeof cur !== "undefined" && cur && !/^(subj:|lab|plan)/.test(String(cur))) return true;
    /* the lab run: any question in progress, answered or not yet */
    if (typeof cur !== "undefined" && cur === "lab:run") return true;
  } catch (e) {}
  return false;
};

if ("serviceWorker" in navigator) {
  (function () {
    var had = !!navigator.serviceWorker.controller, held = 0;
    function go() {
      /* the misbaha gate is his eleven taps: a reload that lands while #boot is still up resets them, so wait for the gate */
      var _b = document.getElementById("boot");
      if (_b && !_b.__off) { setTimeout(go, 1500); return; }
      var k = "jl_rl", t = +sessionStorage.getItem(k) || 0;
      if (Date.now() - t < 30000) return;
      if (window.__m3busy()) {
        /* hold it for a screen change, and never longer than three minutes once he stops */
        if (!held) held = Date.now();
        if (!(document.hidden || (window.__m3idle() >= 90000 && Date.now() - held >= 180000))) { setTimeout(go, 4000); return; }
      }
      held = 0;
      try { sessionStorage.setItem(k, String(Date.now())); } catch (e) {}
      location.reload();
    }
    navigator.serviceWorker.addEventListener("controllerchange", function () { if (had) go(); });
  })();
}
jlNet();jlUpdate();
/* The installed app must not sit on an old shell. A new deploy changes build.json, and the service
   worker only swaps caches when the browser happens to notice a new worker; on a phone that keeps
   the WebView alive, it often does not, and a shell file with no ?v= in its URL (sc.js) then answers
   from the old cache forever. So on launch: read build.json with the network cache bypassed, and if
   it names a different build, pull the shell files named in shell.json, write them into every my3go
   cache this page can see, and reload once for that build. The session key stops a reload loop. */
(function(){
  if(!navigator.onLine||!window.caches||!window.fetch)return;
  var K="my3go_boot_build";
  function newer(){
    return fetch("build.json?t="+Date.now(),{cache:"no-store"}).then(function(r){return r.ok?r.json():null}).then(function(b){
      if(!b||!b.build)return null;
      var cur=window.__BUILD||null;
      try{cur=cur||localStorage.getItem("my3go_page_build")}catch(e){}
      if(cur===b.build)return null;
      try{if(sessionStorage.getItem(K)===b.build)return null;sessionStorage.setItem(K,b.build);localStorage.setItem("my3go_page_build",b.build)}catch(e){return null}
      return b.build;
    });
  }
  newer().then(function(build){
    if(!build)return;
    return fetch("shell.json?t="+Date.now(),{cache:"no-store"}).then(function(r){return r.ok?r.json():null}).then(function(sh){
      if(!sh||!sh.files||!sh.files.length)return;
      var files=sh.files.slice();
      return files.reduce(function(chain,f){
        return chain.then(function(){
          return fetch(f+"?b="+encodeURIComponent(build)+"&t="+Date.now(),{cache:"reload"}).then(function(res){
            if(!res||!res.ok)return;
            return caches.keys().then(function(ks){
              return Promise.all(ks.filter(function(k){return k.indexOf("my3go-")===0}).map(function(k){
                return caches.open(k).then(function(c){return c.put(f,res.clone())}).catch(function(){});
              }));
            });
          }).catch(function(){});
        });
      },Promise.resolve());
    }).then(function(){
      /* never reload over the splash: a reload resets the eleven beads, so a new shell waits
         until the boot screen is gone or he has finished the beads */
      (function w(){var b=document.getElementById("boot");
       if(b&&!b.__off){setTimeout(w,1200);return}
       location.reload()})();
    });
  }).catch(function(){});
})();

