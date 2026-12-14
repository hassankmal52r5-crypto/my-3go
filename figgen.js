/* figgen.js - after the generated figure scripts load, fill any picture that is
   already on screen but has no src yet. The MutationObserver in index.html
   hydrates new nodes; this covers images inserted before FIGDATA was ready. */
(function(){
  function fill(){ try{ if(typeof hydrate==="function") hydrate(); }catch(e){} }
  fill();
  [50,300,1200,3000].forEach(function(ms){ setTimeout(fill,ms); });
})();
