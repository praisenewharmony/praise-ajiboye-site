// Reading room: small interactions inside the essays. No data is stored or sent anywhere.
(function(){var d=document,$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
  var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  // reading progress
  var bar=d.getElementById('prog'),art=d.querySelector('.essay');
  if(bar&&art){var tk=false,upd=function(){tk=false;var r=art.getBoundingClientRect(),h=r.height-innerHeight*.6,p=h>0?Math.min(1,Math.max(0,-r.top/h)):1;bar.style.width=(p*100)+'%';bar.style.transform='none'};
    addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(upd)}},{passive:true});upd()}
  // figures come alive when they scroll into view
  var figs=$$('.fig');
  if('IntersectionObserver' in window&&!calm){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{threshold:.3});figs.forEach(function(f){io.observe(f)})}
  else figs.forEach(function(f){f.classList.add('on')});
  // numbers count up the first time they are seen
  function count(el){var to=parseFloat(el.getAttribute('data-n')),dec=+(el.getAttribute('data-dec')||0),suf=el.getAttribute('data-suf')||'',t0=null;
    function step(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/1300),e=1-Math.pow(1-p,3);el.textContent=(to*e).toFixed(dec)+suf;if(p<1)requestAnimationFrame(step)}
    requestAnimationFrame(step)}
  if('IntersectionObserver' in window&&!calm){var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){$$('[data-n]',e.target).forEach(count);io2.unobserve(e.target)}})},{threshold:.3});$$('.fig.num').forEach(function(f){io2.observe(f)})}
  // two-view toggles
  $$('.fig[data-fig=tog]').forEach(function(f){$$('.seg2 button',f).forEach(function(b){b.addEventListener('click',function(){f.setAttribute('data-state',b.getAttribute('data-s'));$$('.seg2 button',f).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')})})})});
  // steppers
  $$('.fig[data-fig=steps]').forEach(function(f){var bs=$$('.steps button',f),ps=$$('.spanel',f),touched=false;
    function go(i){bs.forEach(function(b,k){b.setAttribute('aria-selected',k===i?'true':'false')});ps.forEach(function(p,k){p.hidden=k!==i})}
    bs.forEach(function(b,i){b.addEventListener('click',function(){touched=true;go(i)})});
    if(f.getAttribute('data-auto')&&!calm){var n=0;setInterval(function(){if(touched||!f.classList.contains('on')||d.hidden)return;n=(n+1)%bs.length;go(n)},2800)}});
  // flip cards
  $$('.flipc').forEach(function(b){b.addEventListener('click',function(){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true')})});
  // below the waterline
  $$('.below li button').forEach(function(b){b.setAttribute('aria-expanded','false');b.addEventListener('click',function(){var o=b.parentNode.classList.toggle('open');b.setAttribute('aria-expanded',o?'true':'false')})});
  // readiness checklist
  $$('.fig[data-fig=check]').forEach(function(f){var cs=$$('input',f),m=f.querySelector('.meter i'),v=f.querySelector('.verdict');
    var say=['No answers yet. An idea is not a plan.','One answer. Keep going before you build.','Two answers. Buying may still be the practical choice.','Three answers. One open question is still a risk.','All four answered. Now it is a responsibility you can carry.'];
    function upd(){var n=cs.filter(function(c){return c.checked}).length;m.style.width=(n/cs.length*100)+'%';v.textContent=say[n]}
    cs.forEach(function(c){c.addEventListener('change',upd)});upd()});
})();
