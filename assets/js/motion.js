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
  // ---------- motion on every page (off for reduced motion and in the admin editor) ----------
  if(!reduce&&!window.__CMS_EDIT){
    var vh=function(){return innerHeight};
    // 1. reveal as you scroll: headings, then the blocks inside each section, a beat apart
    var SEL='.shead,.chart,.scale>li,.ldoc,.vq,.nb,.bento>*,.jr,.aw,.tile,.cs,.csindex>*,.acard,.agroup,.rdoc,.rmedia,.rz-job,.rz-sk,.rzstats>li,.cert,.lc,.traits>li,.facts>li,.mottos>li,.meetl,.meetr,.fig,.eph,.pull,.ebody>h2,.cform,.cgrid>*,.kk,.chap,.tlede,.apnums>*,.apfind,.lp-sec,.lp-card,.cta7>*,.fgrid>*,.known7,.h7note,.nf>*,.morework .mw,.morework h2';
    var pend=[];
    [].forEach.call(d.querySelectorAll(SEL),function(e){
      if(e.closest('.rv,.nav,.mnav,.pal,[hidden]'))return;                       // one reveal per branch
      var par=e.parentElement;if(par&&par.scrollWidth>par.clientWidth+8)return;    // leave swipe rows alone
      var r=e.getBoundingClientRect();if(r.top<vh()*.92||(!r.width&&!r.height))return; // already on screen, or not laid out
      var sib=par?[].indexOf.call(par.children,e):0;
      e.style.setProperty('--rd',Math.min(sib,5)*70+'ms');
      e.classList.add('rv');
      if(e.matches('.pull,.meetl,.tlede'))e.classList.add('rv-x');
      else if(e.matches('.fig,.eph,.rmedia,.cform'))e.classList.add('rv-s');
      pend.push(e)});
    var rt=false;
    // phones: content is never hidden, so the cue fires just before an item scrolls in and it settles into place
    var small=window.matchMedia&&matchMedia('(max-width:700px)').matches;
    function show(){rt=false;var h=vh(),lim=small?h+140:h*.94;pend=pend.filter(function(e){if(e.getBoundingClientRect().top<lim){e.classList.add('in');return false}return true})}
    function ask(){if(!rt){rt=true;requestAnimationFrame(show);setTimeout(function(){if(rt)show()},250)}}
    if(pend.length){addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);addEventListener('load',ask);
      d.addEventListener('click',function(){setTimeout(ask,60)});ask();
      addEventListener('beforeprint',function(){pend.forEach(function(e){e.classList.add('in')});pend=[]})}
    // 2. page titles rise word by word (the home name has its own entrance)
    var h1=d.querySelector('main h1');
    if(h1&&!d.body.classList.contains('p-home')&&!h1.closest('.rv')){
      var i=0;(function walk(n){[].slice.call(n.childNodes).forEach(function(c){
        if(c.nodeType===3){var parts=c.nodeValue.split(/(\s+)/),f=d.createDocumentFragment();
          parts.forEach(function(p){if(!p)return;if(/^\s+$/.test(p)){f.appendChild(d.createTextNode(p));return}
            var w=d.createElement('span');w.className='w';var s=d.createElement('span');s.style.setProperty('--wi',i++);s.textContent=p;w.appendChild(s);f.appendChild(w)});
          n.replaceChild(f,c)}
        else if(c.nodeType===1&&!c.classList.contains('w'))walk(c)})})(h1);
      h1.classList.add('wsplit')}
    // 3. frames lean toward the pointer
    if(window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches){
      [].forEach.call(d.querySelectorAll('.lmedia,.eframe,.rmedia,.b-photo'),function(el){
        if(!el.querySelector('img'))return;el.classList.add('tilt');
        el.addEventListener('pointermove',function(ev){var r=el.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5;
          el.style.setProperty('--ty',(x*7).toFixed(2)+'deg');el.style.setProperty('--tx',(-y*6).toFixed(2)+'deg')});
        el.addEventListener('pointerleave',function(){el.style.setProperty('--ty','0deg');el.style.setProperty('--tx','0deg')})})}
  }
  // personalised link: ?company=Name
  try{var c=new URLSearchParams(location.search).get('company');
    if(c){c=c.replace(/[^A-Za-z0-9 &.,'-]/g,'').trim().slice(0,40);var fb=$('#forbar'),fn=$('#forname');
      if(c&&fb&&fn&&fb.hidden){fn.textContent=c;fb.hidden=false;var x=$('#forx');if(x)x.addEventListener('click',function(){fb.hidden=true})}}}catch(e){}
})();
