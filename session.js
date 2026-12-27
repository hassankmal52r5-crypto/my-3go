/* ---------- the card session ----------
   One card at a time in the Learn tab. What he asked for, in his terms: while he studies only one
   card is on the screen and it goes away when he moves, so he is committed to the one in front of
   him; a counter says where he is ("4 of 12"), never a countdown; time survives only as an estimate
   under the session; the two edges of the card are the taps, a third of the width each, and they
   start under the title row so the title and the language switch keep their own taps; and coming
   back into the lecture lands on the card he left, not at the start.

   Nothing here redraws a card. learn() still builds every section card exactly as it did, and the
   session shows one of them inside a shell. The eight tabs are untouched and stay on screen. */
(function(){
 var KEY='my3go.sess';     /* {lecture id: card index} - the only state the session keeps */
 var SEC=40;               /* seconds per card: the single input to the estimate, nothing else */
 var mountedLid=null, toastTimer=0, lastMove=0;
 var TAP_SLOP=12;      /* px a finger may wander and still be a tap */
 var TAP_MS=700;       /* a press longer than this is not a tap */
 var MOVE_GAP=300;     /* two moves closer than this are one: a fast double tap cannot skip a card */

 function readStore(){try{var o=JSON.parse(localStorage.getItem(KEY)||'{}');return o&&typeof o==='object'?o:{}}catch(e){return {}}}
 function idxOf(lid){var v=readStore()[lid];v=v|0;return v>0?v:0}
 function setIdx(lid,i){var s=readStore();s[lid]=i;try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}

 function pipsHtml(total,i){var h='';for(var k=0;k<total;k++)h+='<i class="'+(k<=i?'on':'')+'"></i>';return h}
 function estHtml(left){
  var mins=Math.max(1,Math.round(left*SEC/60));
  return '&#8776; '+mins+' دقايق فاضلة';
 }
 /* The lecture is left exactly as the app builds it: every card stays a direct child of #app,
    in its own place, with its figures and captions where the app puts them. The session is an
    overlay: #app becomes the viewport and the pips, the counter and the two tap zones float over
    it. Nothing is wrapped, so nothing about the page's own structure changes. */
 var orig=window.learn;
 window.learn=function(sid){
  return orig.apply(this,arguments);
 };

 function cardsOf(s){return document.querySelectorAll('#app .card.sec')}
 function viewOf(s){return document.getElementById('app')}
 function topOf(s,j){var v=viewOf(s),cs=cardsOf(s);if(!v||!cs[j])return 0;
  return Math.round(cs[j].getBoundingClientRect().top-v.getBoundingClientRect().top+Math.round(v.scrollTop))}

 /* Put card j on the screen without rebuilding anything: #app scrolls to it and stops at that
    card's first and last pixel, so a finger cannot drift into the next card by accident. */
 function apply(s,j,instant){
  var cs=cardsOf(s),v=viewOf(s);if(!cs.length||!v)return;
  var n=+s.getAttribute('data-n');
  if(j<0||j>n-1)return;
  s.setAttribute('data-i',j);
  var pips=s.querySelectorAll('.sess-pips i');
  for(var k=0;k<pips.length;k++)pips[k].className=(k<=j?'on':'');
  var b=s.querySelector('.sess-line b');if(b)b.textContent=(j+1)+' of '+n;
  var est=s.querySelector('.sess-est');if(est)est.innerHTML=estHtml(n-j);
  s.__jumping=1;
  try{v.scrollLeft=0}catch(e0){}
  try{if(instant)v.scrollTop=topOf(s,j);else v.scrollTo({top:topOf(s,j),behavior:'smooth'})}catch(e){try{v.scrollTop=topOf(s,j)}catch(e2){}}
  setTimeout(function(){s.__jumping=0},instant?60:520);
 }

 function layout(s){
  var strip=document.getElementById('tabstrip');
  var top=0;
  if(strip){var r=strip.getBoundingClientRect();if(r.height)top=Math.round(r.bottom)+4}
  s.style.top=Math.max(0,top)+'px';
  var cs=cardsOf(s),ci=+s.getAttribute('data-i')||0;
  var head=cs[ci]?cs[ci].querySelector('.sechead'):null;
  var stage=document.getElementById('app');
  var z=0;
  if(head&&stage){z=Math.round(head.getBoundingClientRect().bottom-0+8)}
  try{document.documentElement.style.setProperty('--sess-top', Math.max(0,top)+'px')}catch(e){}
  s.__zoneTop=z;
  var zs=s.querySelectorAll('.sess-zone');
  for(var k=0;k<zs.length;k++){zs[k].style.top=z+'px'}
 }

 function go(d){
  var s=document.querySelector('.sess');if(!s)return;
  var now=Date.now();
  if(now-lastMove<MOVE_GAP)return;               /* one move per gesture, never two */
  var i=+s.getAttribute('data-i'),n=+s.getAttribute('data-n'),lid=s.getAttribute('data-lid');
  var j=i+d;
  if(j<0||j>n-1)return;
  lastMove=now;
  setIdx(lid,j);
  try{if(window.__m3goBuzz)window.__m3goBuzz(12)}catch(e){}
  apply(s,j,false);
 }

 function wire(s){
  var stage=document.getElementById('app');
  if(!stage||stage.__wired)return;
  stage.__wired=1;
  var card=function(){var cs=cardsOf(s);return cs[+s.getAttribute('data-i')||0]};
  var down=null;
  /* A move is a tap, not a gesture: the press has to start and end in the same place, inside the
     time of a tap, and the card must not have scrolled under the finger. A drag that begins and
     ends inside a zone scrolls the card and moves nothing. */
  stage.addEventListener('pointerdown',function(e){
   var v=viewOf(s);
   down={x:e.clientX,y:e.clientY,t:Date.now(),top:v?Math.round(v.scrollTop):0};
  },true);
  stage.addEventListener('pointercancel',function(){down=null},true);
  stage.addEventListener('click',function(e){
   var d=down;down=null;
   /* A tap on something that is itself a control - the language switch, a term chip, a figure, a
      table, a zoom button - is that control's tap and never a move. */
   var t=e.target;
   if(t&&t.closest&&t.closest('button,a,.chip,.pic,.vexp,.tblcard,table,.qa,.sess-toast'))return;
   if(!d)return;
   if(Math.abs(e.clientX-d.x)>TAP_SLOP||Math.abs(e.clientY-d.y)>TAP_SLOP)return;
   if(Date.now()-d.t>TAP_MS)return;
   var v=viewOf(s);
   if(v&&Math.round(v.scrollTop)!==d.top)return;
   var r=stage.getBoundingClientRect();
   var y=e.clientY-r.top,x=e.clientX-r.left;
   if(y<(s.__zoneTop||0))return;              /* the title row is not a zone */
   if(x>=r.width*2/3)go(1);
   else if(x<=r.width/3)go(-1);
  });
 }

 function toast(s,lid,i){
  if(i<=0||mountedLid===lid)return;
  var stage=document.getElementById('app');if(!stage)return;
  var d=document.createElement('div');
  d.className='sess-toast';d.setAttribute('dir','rtl');
  d.innerHTML='<span class="sess-dot"></span>رجعت عند كارت '+(i+1)+' · مكمّل من هنا';
  stage.appendChild(d);
  clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){try{d.remove()}catch(e){}},4200);
 }

 /* Called by renderInner right after the tab is drawn. */
 window.__sessMount=function(){
  var app=document.getElementById('app');
  var old=document.querySelector('.sess');
  if(old){try{old.remove()}catch(e){}}
  document.body.classList.remove('sess-on');
  mountedLid=null;
  if(!app)return;
  if(typeof tab!=='undefined'&&tab!=='learn')return;
  if(typeof cur==='undefined'||!cur)return;
  var cs=app.querySelectorAll('.card.sec');
  if(!cs.length)return;
  var total=cs.length, i=Math.min(idxOf(cur),total-1);
  var box=document.createElement('div');
  box.className='sess';
  box.setAttribute('data-lid',cur);box.setAttribute('data-i',i);box.setAttribute('data-n',total);
  box.innerHTML='<div class="sess-zone l" aria-hidden="true"><i class="sess-grip"></i><span class="sess-chev">&#8249;</span></div>'
   +'<div class="sess-zone r" aria-hidden="true"><i class="sess-grip"></i><span class="sess-chev">&#8250;</span></div>'
   +'<div class="sess-foot"><div class="sess-pips">'+pipsHtml(total,i)+'</div>'
   +'<div class="sess-line"><b>'+(i+1)+' of '+total+'</b><span class="sess-est" dir="rtl">'+estHtml(total-i)+'</span></div></div>';
  document.body.appendChild(box);
  document.body.classList.add('sess-on');
  layout(box);wire(box);
  var v=viewOf(box);
  if(v&&!v.__sessclamp){
   v.__sessclamp=1;
   v.addEventListener('scroll',function(){
    var s2=document.querySelector('.sess');if(!s2)return;
    if(v.scrollLeft){try{v.scrollLeft=0}catch(e0){}}
    if(s2.__jumping)return;
    var j=+s2.getAttribute('data-i')||0,c=cardsOf(s2)[j];
    if(!c)return;
    var top=topOf(s2,j),h=c.getBoundingClientRect().height,max=top+Math.max(0,h-v.clientHeight);
    if(v.scrollTop<top-1||v.scrollTop>max+1){try{v.scrollTop=v.scrollTop<top?top:max}catch(e){}}
   },{passive:true});
  }
  apply(box,i,true);
  toast(box,cur,i);
  mountedLid=cur;
 };

 /* Forget the lecture the moment a render leaves no session on the screen - going home, opening the
    subject list, switching to another tab. Without this the next entry would look like a move and
    the chip would never appear. */
 var orender=window.render;
 if(typeof orender==='function')window.render=function(){
  var r=orender.apply(this,arguments);
  try{
   var on=(typeof tab!=='undefined'&&tab==='learn'&&typeof cur!=='undefined'&&cur&&document.querySelectorAll('#app .card.sec').length);
   if(!on){
    var s0=document.querySelector('.sess');if(s0)s0.remove();
    document.body.classList.remove('sess-on');
    mountedLid=null;
   }
  }catch(e){}
  return r;
 };

 window.addEventListener('resize',function(){var s=document.querySelector('.sess');if(s)layout(s)});
 window.addEventListener('orientationchange',function(){var s=document.querySelector('.sess');if(s)layout(s)});
})();
