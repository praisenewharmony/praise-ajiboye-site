// Case studies: tap-through views, diagrams, before and after. Without this script every part of each study is simply shown.
(function(){var d=document,$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
  var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(window.__CMS_EDIT)return;
  var VIEWS=[['problem','The problem'],['approach','The approach'],['result','The result']];
  $$('article.cs').forEach(function(a,n){var grid=a.querySelector('.csgrid');if(!grid)return;
    var bar=d.createElement('div');bar.className='cstabs';bar.setAttribute('role','tablist');bar.setAttribute('aria-label','Parts of this case study');
    var next=d.createElement('button');next.type='button';next.className='csnext';
    function go(v,focus){a.setAttribute('data-view',v);$$('button',bar).forEach(function(b){b.setAttribute('aria-selected',b.getAttribute('data-v')===v?'true':'false')});
      var i=VIEWS.map(function(x){return x[0]}).indexOf(v);next.hidden=i<0||i>=VIEWS.length-1;if(!next.hidden)next.textContent='Next: '+VIEWS[i+1][1].toLowerCase();
      $$('.csviz',a).forEach(function(f){if(v==='approach'||v==='all')f.classList.add('on')});
      if(focus){var r=bar.getBoundingClientRect();if(r.top<70||r.top>innerHeight*.6)scrollTo({top:scrollY+r.top-90,behavior:calm?'auto':'smooth'})}}
    VIEWS.forEach(function(v,i){var b=d.createElement('button');b.type='button';b.setAttribute('role','tab');b.setAttribute('data-v',v[0]);b.innerHTML='<i>'+(i+1)+'</i>';b.appendChild(d.createTextNode(v[1]));b.addEventListener('click',function(){go(v[0])});bar.appendChild(b)});
    var all=d.createElement('button');all.type='button';all.setAttribute('role','tab');all.className='all';all.setAttribute('data-v','all');all.textContent='Show everything';all.addEventListener('click',function(){go('all')});bar.appendChild(all);
    next.addEventListener('click',function(){var i=VIEWS.map(function(x){return x[0]}).indexOf(a.getAttribute('data-view'));if(i>-1&&i<VIEWS.length-1)go(VIEWS[i+1][0],true)});
    grid.parentNode.insertBefore(bar,grid);grid.parentNode.insertBefore(next,grid.nextSibling);
    go('problem')});
  // index tiles and pagers open the study they point to
  d.addEventListener('click',function(e){var l=e.target.closest&&e.target.closest('a[href*="#cs-"]');if(!l)return;var t=d.getElementById(l.getAttribute('href').split('#')[1]);if(t&&t._open)t._open()});
  // count up the headline numbers once
  function count(el){var to=parseFloat(el.getAttribute('data-n')),suf=el.getAttribute('data-suf')||'',t0=null;if(calm||to<3){return}
    (function step(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/1200),e=1-Math.pow(1-p,3);el.textContent=Math.round(to*e)+suf;if(p<1)requestAnimationFrame(step)})(performance.now())}
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){count(e.target);io.unobserve(e.target)}})},{threshold:.6});$$('.csbig b[data-n]').forEach(function(b){io.observe(b)})}
  // rollout path: selecting a stage points at its step in the list
  $$('.csviz[data-viz=path]').forEach(function(f){var steps=$$('.steps li',f.parentNode),bs=$$('.vpath button',f);
    bs.forEach(function(b){b.setAttribute('aria-pressed','false');b.addEventListener('click',function(){var i=+b.getAttribute('data-step');bs.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});steps.forEach(function(li,k){li.classList.toggle('hot',k===i)});
      if(steps[i])steps[i].scrollIntoView({behavior:calm?'auto':'smooth',block:'center'})})})});
  // before and after
  $$('.csba').forEach(function(f){$$('.baseg button',f).forEach(function(b){b.addEventListener('click',function(){f.setAttribute('data-state',b.getAttribute('data-s'));$$('.baseg button',f).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')})})})});
  // arriving by a link to one study opens it at the top
  if(location.hash&&d.querySelector(location.hash))setTimeout(function(){var t=d.querySelector(location.hash);if(t)t.scrollIntoView({block:'start'})},60);
})();
