(function(){
  var d=document,root=d.documentElement,reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s){return d.querySelector(s)}
  // theme
  var t1=$('#theme1'),t2=$('#theme2');
  function setTheme(dark,save){if(dark)root.setAttribute('data-theme','dark');else root.removeAttribute('data-theme');
    if(t1)t1.setAttribute('aria-pressed',dark?'true':'false');if(t2)t2.setAttribute('aria-checked',dark?'true':'false');
    var m=$('meta[name=theme-color]');if(m)m.setAttribute('content',dark?'#0F1113':'#F8F7F4');
    if(save){try{localStorage.setItem('theme',dark?'dark':'light')}catch(e){}}}
  function flip(){setTheme(root.getAttribute('data-theme')!=='dark',true)}
  setTheme(root.getAttribute('data-theme')==='dark',false);
  if(t1)t1.addEventListener('click',flip);if(t2)t2.addEventListener('click',flip);
  // recruiter mode tile
  var r=$('#rec2'),q=$('#qv');if(r&&q)r.addEventListener('click',function(){q.click()});
  // reading progress
  var bar=$('#prog'),tick=false;
  function prog(){var hgt=root.scrollHeight-innerHeight;bar.style.width=(hgt>0?Math.min(100,scrollY/hgt*100):0)+'%';tick=false}
  if(bar){addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(prog)}},{passive:true});prog()}
  // reveal
  if(!reduce&&'IntersectionObserver' in window){
    var els=d.querySelectorAll('.shead,.bento>*,.vq,.nb,.jr,.aw,.ov .tile');
    var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(e){if(e.getBoundingClientRect().top>innerHeight){e.classList.add('rv');io.observe(e)}});
  }
  // personalised link: ?company=Name
  try{var c=new URLSearchParams(location.search).get('company');
    if(c){c=c.replace(/[^A-Za-z0-9 &.,'-]/g,'').trim().slice(0,40);var fb=$('#forbar'),fn=$('#forname');
      if(c&&fb&&fn&&fb.hidden){fn.textContent=c;fb.hidden=false;var x=$('#forx');if(x)x.addEventListener('click',function(){fb.hidden=true})}}}catch(e){}
})();
