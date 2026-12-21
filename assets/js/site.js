(function(){
  var d=document,root=d.documentElement;
  root.removeAttribute('data-theme');
  // mark the current page in the menus
  var here=(d.body.className.match(/p-([a-z-]+)/)||[])[1]||'home';
  [].forEach.call(d.querySelectorAll('.links a,.mnav a'),function(a){var p=a.getAttribute('data-p');if(p==null)return;var on=(p||'home')===here;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  // gentle parallax on the hero cards
  var row=d.querySelector('.h7row'),reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(row&&!reduce){var cards=[].slice.call(row.children),tick=false;
    addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){var y=Math.min(scrollY,700);cards.forEach(function(c,i){var k=[.10,.05,0,.05,.10][i]||0;c.style.translate='0 '+(-y*k).toFixed(1)+'px'});tick=false})},{passive:true})}
})();
(function(){
  // presentations open in a viewer on larger screens; phones get the PDF directly
  var d=document,sec=d.getElementById('research');if(!sec||innerWidth<900)return;
  var pv=d.createElement('div');pv.className='pv';pv.setAttribute('role','dialog');pv.setAttribute('aria-modal','true');pv.setAttribute('aria-label','Presentation viewer');
  pv.innerHTML='<div class="pvbar"><b></b><span><a class="btn line" target="_blank" rel="noopener">Open in a new tab</a><button type="button" class="btn dark">Close</button></span></div><iframe title="Presentation"></iframe>';
  d.body.appendChild(pv);var fr=pv.querySelector('iframe'),ti=pv.querySelector('b'),nt=pv.querySelector('a'),cl=pv.querySelector('button'),last=null;
  function close(){pv.classList.remove('on');fr.removeAttribute('src');d.documentElement.style.overflow='';if(last)last.focus()}
  sec.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href$=".pdf"]');if(!a||e.metaKey||e.ctrlKey)return;e.preventDefault();last=a;
    var card=a.closest('article'),h=card&&card.querySelector('h3');ti.textContent=h?h.textContent:'Presentation';nt.href=a.href;fr.src=a.href+'#view=FitH';pv.classList.add('on');d.documentElement.style.overflow='hidden';cl.focus()});
  cl.addEventListener('click',close);pv.addEventListener('click',function(e){if(e.target===pv)close()});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&pv.classList.contains('on'))close()});
})();
(function(){
  // ---------- charts drawn from the numbers on the page ----------
  var d=document,reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,NS='http://www.w3.org/2000/svg';
  function num(t){var m=String(t).replace(/,/g,'').match(/(\d+(?:\.\d+)?)/);return m?parseFloat(m[1]):null}
  function svg(w,h,inner){return '<svg viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" role="presentation">'+inner+'</svg>'}
  var draws=[];
  [].forEach.call(d.querySelectorAll('.chart'),function(c){
    var g=c.querySelector('.cg'),cv=c.querySelector('.cv');if(!g||!cv)return;var v=num(cv.textContent);if(v==null)return;
    if(c.classList.contains('k-ring')){var p=Math.max(0,Math.min(100,v)),C=2*Math.PI*46;
      g.innerHTML=svg(112,112,'<circle class="ring-bg" cx="56" cy="56" r="46" fill="none" stroke-width="12"/><circle class="ring-fg" cx="56" cy="56" r="46" fill="none" stroke-width="12" stroke-linecap="round" transform="rotate(-90 56 56)" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+C.toFixed(1)+'"/>');
      draws.push([c,function(){g.querySelector('.ring-fg').style.strokeDashoffset=(C*(1-p/100)).toFixed(1)}]);
    }else if(c.classList.contains('k-dial')){var deg=Math.max(0,Math.min(60,v))*6,r=46,a=(deg-90)*Math.PI/180,x=56+r*Math.cos(a),y=56+r*Math.sin(a);
      g.innerHTML=svg(112,112,'<circle class="ring-bg" cx="56" cy="56" r="46" fill="none" stroke-width="12"/><path class="ring-fg dial-arc" d="M56 10 A46 46 0 '+(deg>180?1:0)+' 1 '+x.toFixed(1)+' '+y.toFixed(1)+'" fill="none" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/><line class="dial-hand" x1="56" y1="56" x2="56" y2="24" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="56" cy="56" r="4" fill="currentColor"/>');
      draws.push([c,function(){g.querySelector('.dial-arc').style.strokeDashoffset='0';g.querySelector('.dial-hand').style.transform='rotate('+deg+'deg)'}]);
    }else if(c.classList.contains('k-shift')){var up=c.classList.contains('k-up'),after=up?100+v:100-v,max=Math.max(100,after),H=92,hb=100/max*H,ha=Math.max(4,after/max*H);
      g.innerHTML=svg(150,112,'<rect class="sb before" x="14" width="46" rx="4" y="92" height="0" data-h="'+hb.toFixed(1)+'"/><rect class="sb now" x="84" width="46" rx="4" y="92" height="0" data-h="'+ha.toFixed(1)+'"/><text class="st" x="37" y="108" text-anchor="middle">Before</text><text class="st" x="107" y="108" text-anchor="middle">Now</text>');
      draws.push([c,function(){[].forEach.call(g.querySelectorAll('.sb'),function(b){var hh=parseFloat(b.getAttribute('data-h'));b.setAttribute('height',hh);b.setAttribute('y',92-hh);b.style.height=hh+'px';b.style.y=(92-hh)+'px'})}]);
    }else{var dots='';for(var i=0;i<27;i++)dots+='<i></i>';
      g.innerHTML='<div class="cdots">'+dots+'</div>';
      draws.push([c,function(){[].forEach.call(g.querySelectorAll('i'),function(b,i){setTimeout(function(){b.classList.add('on')},reduce?0:i*38)})}]);
    }
    // count the number up
    var t=cv.firstChild;if(t&&t.nodeType===3&&!reduce){var m=t.nodeValue.match(/^([^\d]*)(\d+)(.*)$/);if(m){c._cu={t:t,pre:m[1],n:+m[2],post:m[3]};t.nodeValue=m[1]+'0'+m[3]}}
  });
  function count(o){var st=null;function f(ts){if(!st)st=ts;var k=Math.min(1,(ts-st)/1200),e=1-Math.pow(1-k,3);o.t.nodeValue=o.pre+Math.round(o.n*e)+o.post;if(k<1)requestAnimationFrame(f)}requestAnimationFrame(f)}
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(en){en.forEach(function(x){if(!x.isIntersecting)return;io.unobserve(x.target);draws.forEach(function(p){if(p[0]===x.target){p[1]();if(p[0]._cu)count(p[0]._cu)}})})},{threshold:.35});draws.forEach(function(p){io.observe(p[0])})}
  else draws.forEach(function(p){p[1]();if(p[0]._cu)p[0]._cu.t.nodeValue=p[0]._cu.pre+p[0]._cu.n+p[0]._cu.post});

  // ---------- career bars, read from the journey list ----------
  var gt=d.getElementById('gantt'),MON={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11};
  function when(s){s=s.trim().toLowerCase();if(/now|present/.test(s)){var n=new Date();return n.getFullYear()+n.getMonth()/12}var m=s.match(/([a-z]{3})[a-z]*\.?\s+(\d{4})/);return m&&MON[m[1]]!=null?+m[2]+MON[m[1]]/12:null}
  if(gt){var rows=[];[].forEach.call(d.querySelectorAll('.jl .jr'),function(r){var dd=r.querySelector('.jd'),h=r.querySelector('h3');if(!dd||!h)return;var pr=dd.textContent.split(/\s+to\s+|–|—/i);if(pr.length<2)return;var a=when(pr[0]),b=when(pr[1]);if(a==null||b==null)return;rows.push({a:a,b:b,t:h.textContent,cur:r.classList.contains('cur'),el:r})});
    if(rows.length>1){var lo=Math.floor(Math.min.apply(null,rows.map(function(r){return r.a}))),hi=Math.ceil(Math.max.apply(null,rows.map(function(r){return r.b}))),sp=hi-lo||1,html='';
      rows.forEach(function(r){html+='<div class="grow"><span></span><div class="gtrack" style="--gy:'+(100/sp).toFixed(3)+'%"><i class="gbar'+(r.cur?' cur':'')+'" style="left:'+((r.a-lo)/sp*100).toFixed(2)+'%;width:'+Math.max(1.2,(r.b-r.a)/sp*100).toFixed(2)+'%"></i></div></div>'});
      var ax='';for(var y=lo;y<=hi;y+=(sp>8?2:1))ax+='<b style="left:'+((y-lo)/sp*100).toFixed(2)+'%">'+y+'</b>';
      gt.innerHTML=html+'<div class="gaxis"><span></span><div>'+ax+'</div></div>';
      [].forEach.call(gt.querySelectorAll('.grow span'),function(s,i){s.textContent=rows[i].t});
      // bars and role cards highlight each other
      var jl=d.querySelector('.jl'),grs=[].slice.call(gt.querySelectorAll('.grow'));
      function lit(i,on){gt.classList.toggle('linking',on);if(jl)jl.classList.toggle('linking',on);grs.forEach(function(g,j){g.classList.toggle('lit',on&&j===i)});rows.forEach(function(r,j){r.el.classList.toggle('lit',on&&j===i)})}
      grs.forEach(function(g,i){g.addEventListener('mouseenter',function(){lit(i,true)});g.addEventListener('mouseleave',function(){lit(i,false)})});
      rows.forEach(function(r,i){r.el.addEventListener('mouseenter',function(){lit(i,true)});r.el.addEventListener('mouseleave',function(){lit(i,false)})});
      if('IntersectionObserver' in window){var gio=new IntersectionObserver(function(en){if(en[0].isIntersecting){gt.classList.add('in');gio.disconnect()}},{threshold:.3});gio.observe(gt)}else gt.classList.add('in')}}

  // ---------- filmstrip ----------
  var film=d.querySelector('.film');
  if(film&&!reduce){[].forEach.call(film.querySelectorAll('.filmrow'),function(r){[].slice.call(r.children).forEach(function(c){var k=c.cloneNode(true);k.setAttribute('aria-hidden','true');k.tabIndex=-1;r.appendChild(k)})});film.classList.add('run')}

  // ---------- project slideshows ----------
  [].forEach.call(d.querySelectorAll('img[data-shots]'),function(im){
    var box=im.parentNode,list=[im.getAttribute('src')].concat(im.getAttribute('data-shots').split(',').map(function(s){return s.trim()}).filter(Boolean));if(list.length<2||reduce)return;
    var els=list.map(function(src,i){var e=d.createElement('img');e.className='shot'+(i===0?' on':'');e.alt='';e.loading='lazy';e.src=src;box.appendChild(e);return e});
    var dots=d.createElement('div');dots.className='dots';dots.innerHTML=list.map(function(_,i){return '<i'+(i===0?' class="on"':'')+'></i>'}).join('');box.appendChild(dots);
    var i=0,vis=false,hov=false;box.addEventListener('mouseenter',function(){hov=true});box.addEventListener('mouseleave',function(){hov=false});
    if('IntersectionObserver' in window)new IntersectionObserver(function(en){vis=en[0].isIntersecting},{threshold:.2}).observe(box);else vis=true;
    setInterval(function(){if(!vis||hov||d.hidden)return;els[i].classList.remove('on');dots.children[i].classList.remove('on');i=(i+1)%els.length;els[i].classList.add('on');dots.children[i].classList.add('on')},3200);
  });
})();
(function(){
  var d=document,reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  // blog: filter posts by topic
  var ng=d.querySelector('#notebook .ngrid');
  if(ng&&d.body.classList.contains('p-blog')){var posts=[].slice.call(ng.querySelectorAll('.nb')),cats=[];posts.forEach(function(a){var k=a.querySelector('.nk');k=k?k.textContent.trim():'';a.setAttribute('data-cat',k);if(k&&cats.indexOf(k)<0)cats.push(k)});
    if(cats.length>1&&!window.__CMS_EDIT){var bar=d.createElement('div');bar.className='bfilt';bar.setAttribute('role','group');bar.setAttribute('aria-label','Filter posts by topic');
      ['All'].concat(cats).forEach(function(c,i){var b=d.createElement('button');b.type='button';b.textContent=c;b.setAttribute('aria-pressed',i?'false':'true');b.addEventListener('click',function(){[].forEach.call(bar.children,function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});posts.forEach(function(a){a.hidden=!(c==='All'||a.getAttribute('data-cat')===c)})});bar.appendChild(b)});
      ng.parentNode.insertBefore(bar,ng)}}
  // names marquee
  var mq=d.querySelector('.mq');
  if(mq&&!reduce){var row=mq.querySelector('.mqrow'),set=[].slice.call(row.children);for(var n=0;n<3;n++)set.forEach(function(c){var k=c.cloneNode(true);k.setAttribute('aria-hidden','true');row.appendChild(k)});mq.classList.add('run')}
  // contact form: delivers the message instead of opening an email app
  var SB='https://hpmpnpbgtdcrtqatjrci.supabase.co',KEY='sb_publishable_xfdnWLqb0QaBBbNm8BTFNQ_99TcAWU1',t0=Date.now();
  d.addEventListener('submit',function(e){var f=e.target;if(!f||f.id!=='cform')return;e.preventDefault();e.stopImmediatePropagation();
    var note=d.getElementById('cfn'),btn=f.querySelector('button[type=submit]');function say(t,c){if(note){note.textContent=t;note.className='cfn'+(c?' '+c:'')}}
    var n=f.name.value.trim(),em=f.email.value.trim(),co=f.company?f.company.value.trim():'',m=f.msg.value.trim();
    if(!n){say('Please add your name.','bad');f.name.focus();return}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){say('Please add an email address I can reply to.','bad');f.email.focus();return}
    if(m.length<5){say('Please add a message.','bad');f.msg.focus();return}
    if((f.website&&f.website.value)||Date.now()-t0<2500){say('Thank you. Your message is sent.','ok');f.reset();return}
    if(btn)btn.disabled=true;say('Sending…');
    var keep=fetch(SB+'/rest/v1/messages',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({name:n.slice(0,120),email:em.slice(0,200),company:co?co.slice(0,160):null,message:m.slice(0,5000)})}).then(function(r){return r.ok}).catch(function(){return false});
    var W3KEY='e9d502bd-199c-4355-94ee-c23a5e9de424';
    var mail=fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:W3KEY,name:n,email:em,company:co||'Not given',message:m,subject:'New message from '+n+' via praiseajiboye.com',from_name:'praiseajiboye.com',replyto:em,botcheck:''})}).then(function(r){return r.json().then(function(d){return r.ok&&d&&d.success===true})}).catch(function(){return false});
    Promise.all([mail,keep]).then(function(ok){if(!ok[0]&&!ok[1])throw new Error('send');f.reset();say('Thank you. Your message is sent, and I will reply by email.','ok');try{d.dispatchEvent(new Event('pa:sent'))}catch(e){}})
      .catch(function(){say('That did not send. Please email praisepajiboye@gmail.com instead.','bad')})
      .then(function(){if(btn)btn.disabled=false})},true);
})();
(function(){
  // ===== upgrades proposed by Antigravity (Gemini) =====
  var d=document,reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,IO='IntersectionObserver' in window;
  function $$(q,r){return [].slice.call((r||d).querySelectorAll(q))}

  // header: weightless at the top, anchored after scrolling
  var nav=d.getElementById('nav');
  if(nav){var top=null;var setTop=function(){var t=scrollY<8;if(t!==top){top=t;nav.classList.toggle('attop',t)}};setTop();addEventListener('scroll',setTop,{passive:true})}

  // highlighter sweep on headline phrases
  if(!reduce&&IO){var hio=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.remove('hlw');hio.unobserve(x.target)}})},{threshold:.6});
    $$('h1 em,h2 em,.hi').forEach(function(e){e.classList.add('hlw');hio.observe(e)});
    setTimeout(function(){$$('.hlw').forEach(function(e){var r=e.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)e.classList.remove('hlw')})},1600)}

  // screenshot lightbox: arrows to move, Esc to close, click the image to zoom
  var lb=null,lbImg,lbCap,lbCount,lbPrev,lbNext,lbX,list=[],at=0,lastFocus=null;
  function build(){lb=d.createElement('div');lb.className='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Screenshot viewer');
    lb.innerHTML='<div class="lbbar"><b aria-live="polite"></b><span><i class="lbcount" style="font-style:normal"></i><button type="button" class="lbx">Close</button></span></div><div class="lbstage"><button type="button" class="lbnav lbprev" aria-label="Previous screenshot"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><img alt=""><button type="button" class="lbnav lbnext" aria-label="Next screenshot"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>';
    d.body.appendChild(lb);lbImg=lb.querySelector('img');lbCap=lb.querySelector('b');lbCount=lb.querySelector('.lbcount');lbPrev=lb.querySelector('.lbprev');lbNext=lb.querySelector('.lbnext');lbX=lb.querySelector('.lbx');
    lbX.addEventListener('click',shut);lbPrev.addEventListener('click',function(){go(at-1)});lbNext.addEventListener('click',function(){go(at+1)});
    lbImg.addEventListener('click',function(){lb.classList.toggle('zoomed')});
    lb.addEventListener('click',function(e){if(e.target===lb||e.target.classList.contains('lbstage'))shut()});
    d.addEventListener('keydown',function(e){if(!lb.classList.contains('on'))return;
      if(e.key==='Escape'){e.preventDefault();shut()}else if(e.key==='ArrowLeft'){e.preventDefault();go(at-1)}else if(e.key==='ArrowRight'){e.preventDefault();go(at+1)}
      else if(e.key==='Tab'){var f=[lbX,lbPrev,lbNext].filter(function(b){return !b.hidden}),i=f.indexOf(d.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}})}
  function go(i){if(!list.length)return;at=(i+list.length)%list.length;lb.classList.remove('zoomed');var it=list[at];lbImg.src=it.src;lbImg.alt=it.cap;lbCap.textContent=it.cap;lbCount.textContent=list.length>1?(at+1)+' of '+list.length:'';lbPrev.hidden=lbNext.hidden=list.length<2}
  window.__paShow=function(a,b,c){show(a,b,c)};
  function show(items,i,from){if(!lb)build();list=items;lastFocus=from||d.activeElement;lb.classList.add('on');d.documentElement.style.overflow='hidden';go(i||0);lbX.focus()}
  function shut(){lb.classList.remove('on','zoomed');d.documentElement.style.overflow='';lbImg.removeAttribute('src');if(lastFocus&&lastFocus.focus)lastFocus.focus()}
  function trigger(el,label,fn){el.classList.add('lbzoom');el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label',label);
    el.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.hsp,.hsn'))return;fn()});
    el.addEventListener('keydown',function(e){if(e.target!==el)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}})}
  // project cards: every screen in the slideshow
  $$('.lmedia').forEach(function(box){var im=box.querySelector('img');if(!im)return;var art=box.closest('article'),h=art&&art.querySelector('h3'),name=h?h.textContent.trim():(im.alt||'Screenshot');
    var srcs=[im.getAttribute('src')].concat((im.getAttribute('data-shots')||'').split(',').map(function(s){return s.trim()}).filter(Boolean));
    trigger(box,'View larger: '+name,function(){var cur=0;$$('.shot',box).forEach(function(s,i){if(s.classList.contains('on'))cur=i});
      show(srcs.map(function(s,i){return{src:s,cap:i===0&&im.alt?im.alt:name}}),cur,box)})});
  // case study stage: the screens behind the thumbnails
  $$('.stage').forEach(function(st){var im=st.querySelector('img');if(!im)return;st.classList.add('lbwrap');
    trigger(im,'View larger: '+(im.alt||'screenshot'),function(){var th=st.parentNode.querySelector('.thumbs'),items=[],cur=0;
      if(th)$$('button',th).forEach(function(b,i){var t=b.querySelector('img');if(!t)return;items.push({src:t.getAttribute('src'),cap:(b.getAttribute('aria-label')||'').replace(/^Show:\s*/,'')});if(b.getAttribute('aria-current'))cur=i});
      if(!items.length)items=[{src:im.getAttribute('src'),cap:im.alt||''}];show(items,cur,im)})});

  // guided hotspots on the service desk queue
  var gal=d.getElementById('galimg');
  if(gal&&gal.parentNode.classList.contains('stage')){var stg=gal.parentNode,QUEUE='img/in-queue.jpg',
    pins=[[35.9,46,'SLA timers','Every ticket shows the time left to reply or fix, and how late it is once the deadline passes.'],
          [5.7,57.2,'Sorted by urgency','The queue is grouped into late, due today, in progress and waiting on the requester.'],
          [34.2,20.6,'Self-help and replies','Help articles and saved replies sit beside the queue, and issues solved by self-service are logged.']],
    btns=[],note=d.createElement('div');note.className='hsn';note.hidden=true;note.setAttribute('role','status');stg.appendChild(note);
    function hide(){note.hidden=true;btns.forEach(function(b){b.setAttribute('aria-expanded','false')})}
    pins.forEach(function(p,i){var b=d.createElement('button');b.type='button';b.className='hsp';b.textContent=i+1;b.style.left=p[0]+'%';b.style.top=p[1]+'%';b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Tour stop '+(i+1)+': '+p[2]);
      b.addEventListener('click',function(e){e.stopPropagation();var open=b.getAttribute('aria-expanded')==='true';hide();if(open)return;b.setAttribute('aria-expanded','true');
        note.innerHTML='';var t=d.createElement('b');t.textContent=p[2];note.appendChild(t);note.appendChild(d.createTextNode(p[3]));
        note.style.left=Math.min(p[0]+3,39)+'%';note.style.top=(p[1]+4.5)+'%';note.hidden=false});
      stg.appendChild(b);btns.push(b)});
    var sync=function(){var on=(gal.getAttribute('src')||'').indexOf(QUEUE)>-1;btns.forEach(function(b){b.hidden=!on});if(!on)hide()};sync();
    if('MutationObserver' in window)new MutationObserver(sync).observe(gal,{attributes:true,attributeFilter:['src']});
    d.addEventListener('keydown',function(e){if(e.key==='Escape')hide()});d.addEventListener('click',function(e){if(!stg.contains(e.target))hide()})}

  // copy the email address with one click
  var ICON='<svg class="cpc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg><svg class="cpk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span>Copied</span>';
  $$('a.email[href^="mailto:"],.foot .fcol a[href^="mailto:"]').forEach(function(a){var addr=a.getAttribute('href').replace(/^mailto:/,'').split('?')[0];if(!addr)return;
    var w=d.createElement('span');w.className='cpw';a.parentNode.insertBefore(w,a);w.appendChild(a);
    var b=d.createElement('button');b.type='button';b.className='cpb';b.setAttribute('aria-label','Copy email address');b.innerHTML=ICON;w.appendChild(b);var tm;
    b.addEventListener('click',function(){var ok=function(){b.classList.add('done');b.setAttribute('aria-label','Email address copied');clearTimeout(tm);tm=setTimeout(function(){b.classList.remove('done');b.setAttribute('aria-label','Copy email address')},1900)};
      var fb=function(){var t=d.createElement('textarea');t.value=addr;t.setAttribute('readonly','');t.style.cssText='position:fixed;top:0;left:0;opacity:0';d.body.appendChild(t);t.select();try{if(d.execCommand('copy'))ok()}catch(e){}d.body.removeChild(t)};
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(addr).then(ok,fb);else fb()})});

  // chapter rail on the case studies page
  if(d.body.classList.contains('p-case-studies')&&IO){var arts=$$('article.cs');
    if(arts.length>1){var rail=d.createElement('nav');rail.className='rail';rail.setAttribute('aria-label','Case studies on this page');var dots=[];
      arts.forEach(function(a){var h=a.querySelector('h3');if(!h||!a.id)return;var l=d.createElement('a');l.href='#'+a.id;var s=d.createElement('span');s.textContent=h.textContent.trim();l.appendChild(s);l.setAttribute('aria-label',h.textContent.trim());
        l.addEventListener('click',function(e){e.preventDefault();if(a._open)a._open();a.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});history.replaceState(null,'','#'+a.id)});rail.appendChild(l);dots.push([a,l])});
      d.body.appendChild(rail);
      var seen={},rio=new IntersectionObserver(function(en){en.forEach(function(x){seen[x.target.id]=x.isIntersecting});var first=null;dots.forEach(function(p){if(first==null&&seen[p[0].id])first=p[0].id});
        dots.forEach(function(p){var on=p[0].id===first;p[1].classList.toggle('on',on);if(on)p[1].setAttribute('aria-current','true');else p[1].removeAttribute('aria-current')});rail.classList.toggle('show',first!=null)},{rootMargin:'-30% 0px -55% 0px'});
      dots.forEach(function(p){rio.observe(p[0])})}}
})();
(function(){
  // ===== phone pass =====
  var d=document,mq=window.matchMedia?matchMedia('(max-width:760px)'):null,phone=!!(mq&&mq.matches);
  function $$(q,r){return [].slice.call((r||d).querySelectorAll(q))}
  // dots under the swipe rows
  $$('.life,.p-home .llib,.p-home .vgrid,.desks').forEach(function(row){var kids=[].slice.call(row.children).filter(function(k){return getComputedStyle(k).display!=='none'});if(kids.length<2)return;
    var dots=d.createElement('div');dots.className='mdots';dots.setAttribute('aria-hidden','true');kids.forEach(function(_,i){var b=d.createElement('i');if(i===0)b.className='on';dots.appendChild(b)});row.parentNode.insertBefore(dots,row.nextSibling);
    var tick=false;row.addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){tick=false;var x=row.getBoundingClientRect().left,best=0,bd=1e9;kids.forEach(function(k,i){var dx=Math.abs(k.getBoundingClientRect().left-x-parseFloat(getComputedStyle(row).paddingLeft||0));if(dx<bd){bd=dx;best=i}});
      [].forEach.call(dots.children,function(b,i){b.classList.toggle('on',i===best)})})},{passive:true})});
  if(phone){
    // long bio: two paragraphs first, the rest on request
    var bio=d.querySelector('.b-bio');
    if(bio&&bio.children.length>3){bio.classList.add('clampd');var mb=d.createElement('button');mb.type='button';mb.className='morebtn';mb.textContent='Read the rest';mb.setAttribute('aria-expanded','false');bio.appendChild(mb);
      mb.addEventListener('click',function(){var open=bio.classList.toggle('clampd')===false;mb.setAttribute('aria-expanded',open?'true':'false');mb.textContent=open?'Show less':'Read the rest'})}
    // role descriptions on the timeline
    $$('.jl .jr:not(.cur) .js').forEach(function(p){p.classList.add('clampd');if(p.scrollHeight<=p.clientHeight+2){p.classList.remove('clampd');return}
      var b=d.createElement('button');b.type='button';b.className='morebtn';b.textContent='More';b.setAttribute('aria-expanded','false');p.parentNode.insertBefore(b,p.nextSibling);
      b.addEventListener('click',function(){var open=p.classList.toggle('clampd')===false;b.setAttribute('aria-expanded',open?'true':'false');b.textContent=open?'Less':'More'})});
  }
  // swipe left and right in the screenshot viewer
  var sx=null,sy=null;
  d.addEventListener('touchstart',function(e){var lb=d.querySelector('.lb.on');if(!lb||lb.classList.contains('zoomed')||e.touches.length!==1){sx=null;return}sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
  d.addEventListener('touchend',function(e){if(sx==null)return;var lb=d.querySelector('.lb.on');if(!lb){sx=null;return}var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;sx=null;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5){var b=lb.querySelector(dx<0?'.lbnext':'.lbprev');if(b&&!b.hidden)b.click()}},{passive:true});
})();
(function(){
  // ===== depth, life and personality =====
  var d=document,reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,fine=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
  function $$(q,r){return [].slice.call((r||d).querySelectorAll(q))}

  // greeting follows the visitor's clock
  var sub=d.querySelector('.h7sub');
  if(sub&&/^Hi, /.test(sub.textContent)){var hr=new Date().getHours(),g=hr<5?'Hello, night owl.':hr<12?'Good morning.':hr<18?'Good afternoon.':'Good evening.';sub.firstChild.nodeValue=sub.firstChild.nodeValue.replace(/^Hi, /,g+' ')}

  // hero cards lean toward the pointer
  var row=d.querySelector('.h7row'),hero=d.querySelector('.hero7');
  if(row&&hero&&fine&&!reduce){var raf=0;hero.addEventListener('pointermove',function(e){if(raf)return;raf=requestAnimationFrame(function(){raf=0;var r=row.getBoundingClientRect(),x=(e.clientX-(r.left+r.width/2))/r.width,y=(e.clientY-(r.top+r.height/2))/r.height;
      row.classList.add('live');row.style.setProperty('--ry',(Math.max(-1,Math.min(1,x))*5).toFixed(2)+'deg');row.style.setProperty('--rx',(Math.max(-1,Math.min(1,y))*-3).toFixed(2)+'deg')})});
    hero.addEventListener('pointerleave',function(){row.classList.remove('live');row.style.setProperty('--ry','0deg');row.style.setProperty('--rx','0deg')})}

  // main buttons lean toward the pointer
  if(fine&&!reduce)$$('.hero7 .btn,.cta7 .btn').forEach(function(b){b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.18).toFixed(1)+'px,'+((e.clientY-r.top-r.height/2)*.28).toFixed(1)+'px)'});b.addEventListener('pointerleave',function(){b.style.transform=''})});

  // ten seconds with Praise: one line at a time
  var mq=d.querySelector('.meetq'),nx=d.getElementById('meetnext'),mn=d.getElementById('meetn');
  if(mq&&nx){var qs=$$('li',mq),qi=0,put=function(){qs.forEach(function(l,i){l.hidden=i!==qi;l.classList.toggle('in',i===qi)});if(mn)mn.textContent=(qi+1)+' of '+qs.length};
    if(qs.length>1){qi=Math.floor(Math.random()*qs.length);put();nx.addEventListener('click',function(){qi=(qi+1)%qs.length;put()})}else nx.hidden=true}

  // out of office: filter by place, open any postcard large
  var wall=d.querySelector('.pcards');
  if(wall&&$$('.pcards').length===1){var cards=$$('.pc',wall),places=[];cards.forEach(function(c){var p=c.getAttribute('data-place')||'';if(p&&places.indexOf(p)<0)places.push(p)});
    if(places.length>1){var bar=d.createElement('div');bar.className='bfilt';bar.setAttribute('role','group');bar.setAttribute('aria-label','Filter photos by place');
      ['Everywhere'].concat(places).forEach(function(p,i){var b=d.createElement('button');b.type='button';b.textContent=p;b.setAttribute('aria-pressed',i?'false':'true');
        b.addEventListener('click',function(){[].forEach.call(bar.children,function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});cards.forEach(function(c){c.hidden=!(i===0||c.getAttribute('data-place')===p)})});bar.appendChild(b)});
      wall.parentNode.insertBefore(bar,wall)}}
  function gallery(sel,capOf){var els=$$(sel);els.forEach(function(el,i){var im=el.querySelector('img');if(!im)return;el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label','View larger: '+(im.alt||'photo'));
      var open=function(){var vis=els.filter(function(x){return !x.hidden});if(window.__paShow)window.__paShow(vis.map(function(x){return{src:x.querySelector('img').getAttribute('src'),cap:capOf(x)}}),Math.max(0,vis.indexOf(el)),el)};
      el.addEventListener('click',open);el.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}})})}
  var capOf=function(x){var c=x.querySelector('figcaption');if(!c)return '';var t=c.querySelector('span'),tag=t?t.textContent.trim():'',rest=c.textContent.replace(tag,'').replace(/\s+/g,' ').trim();return tag?(rest?tag+': '+rest:tag):rest};
  gallery('.pcards .pc',capOf);gallery('.desks .dk',capOf);

  // a burst of confetti in the site's colours when a message is sent
  d.addEventListener('pa:sent',function(){if(reduce)return;var c=d.createElement('canvas');c.className='confetti7';c.setAttribute('aria-hidden','true');d.body.appendChild(c);var x=c.getContext('2d');if(!x){c.remove();return}
    var W=c.width=innerWidth,H=c.height=innerHeight,cols=['#E7DFB4','#6C6A2B','#22271E','#F8F6EE','#B9AE6A'],ps=[],t0=performance.now();
    for(var i=0;i<110;i++)ps.push({x:W/2+(Math.random()-.5)*W*.3,y:H*.62,vx:(Math.random()-.5)*13,vy:-(7+Math.random()*12),w:6+Math.random()*7,h:4+Math.random()*5,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[i%cols.length]});
    (function step(t){var k=(t-t0)/1900;x.clearRect(0,0,W,H);ps.forEach(function(p){p.vy+=.34;p.x+=p.vx;p.y+=p.vy;p.vx*=.99;p.r+=p.vr;x.save();x.globalAlpha=Math.max(0,1-k*k);x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore()});if(k<1)requestAnimationFrame(step);else c.remove()})(t0)});

  // type "why" anywhere for a small surprise
  var buf='',tm;d.addEventListener('keydown',function(e){var t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;if(e.key.length!==1||e.ctrlKey||e.metaKey||e.altKey){return}
    buf=(buf+e.key.toLowerCase()).slice(-3);if(buf!=='why')return;buf='';var el=d.querySelector('.toast7');if(!el){el=d.createElement('div');el.className='toast7';el.setAttribute('role','status');d.body.appendChild(el)}
    el.textContent='Why? Good question. The better one: how can we make it better?';requestAnimationFrame(function(){el.classList.add('on')});clearTimeout(tm);tm=setTimeout(function(){el.classList.remove('on')},4200)});
})();
(function(){
  // ===== smoothness pass =====
  var d=document,reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,IO='IntersectionObserver' in window;
  function $$(q,r){return [].slice.call((r||d).querySelectorAll(q))}

  // cards rise into place, a beat apart
  if(!reduce&&IO){var groups={},rio=new IntersectionObserver(function(en){var n=0;en.forEach(function(x){if(!x.isIntersecting)return;var e=x.target;e.style.setProperty('--i',n++);e.classList.add('risen');rio.unobserve(e);
        setTimeout(function(){e.classList.remove('rise','risen');e.style.removeProperty('--i')},1300+n*70)})},{rootMargin:'0px 0px -6% 0px'});
    $$('.dk,.lc,.lt,.mottos7,.ldoc,.rdoc,.cert,.gradpic,.meetl,.meetr,.fbrand,.fcol').forEach(function(e){if(e.classList.contains('rv')||e.closest('.rv'))return;var ox=e.parentNode?getComputedStyle(e.parentNode).overflowX:'';if(ox==='auto'||ox==='scroll')return;if(e.getBoundingClientRect().top>innerHeight*.92){e.classList.add('rise');rio.observe(e)}})}

  // safety net: anything still waiting that is already on screen is shown, whatever the observer did
  if(!reduce){var sweepT=0,sweep=function(){sweepT=0;var vh=innerHeight;$$('.rise:not(.risen)').forEach(function(e){var r=e.getBoundingClientRect();if(r.top<vh*.98&&r.bottom>0){e.classList.add('risen');setTimeout(function(){e.classList.remove('rise','risen')},1300)}});
      $$('.rv:not(.in)').forEach(function(e){var r=e.getBoundingClientRect();if(r.top<vh*.98&&r.bottom>0)e.classList.add('in')})};
    addEventListener('scroll',function(){if(!sweepT)sweepT=setTimeout(sweep,160)},{passive:true});setTimeout(sweep,1200)}

  // cards inside swipe rows are never held back
  $$('.rv').forEach(function(e){var ox=e.parentNode?getComputedStyle(e.parentNode).overflowX:'';if(ox==='auto'||ox==='scroll')e.classList.add('in')});

  // photos fade in when they arrive
  if(!reduce)$$('img[loading="lazy"]').forEach(function(im){if(im.complete)return;im.classList.add('imgwait','imgfade');var on=function(){im.classList.remove('imgwait')};im.addEventListener('load',on);im.addEventListener('error',on);setTimeout(on,6000)});

  // filtered cards ease in
  d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.bfilt button');if(!b||reduce)return;var sec=b.closest('section');if(!sec)return;
    requestAnimationFrame(function(){var n=0;$$('.pc,.nb',sec).forEach(function(c){c.classList.remove('pop');if(c.hidden)return;void c.offsetWidth;c.style.setProperty('--i',Math.min(n++,10));c.classList.add('pop')})})});

  // the next page starts loading before the click lands
  try{if(window.HTMLScriptElement&&HTMLScriptElement.supports&&HTMLScriptElement.supports('speculationrules')){var sp=d.createElement('script');sp.type='speculationrules';
      sp.textContent=JSON.stringify({prefetch:[{where:{and:[{href_matches:'/*'},{not:{href_matches:'/admin*'}},{not:{href_matches:'/*.pdf'}},{not:{href_matches:'/feed.xml'}}]},eagerness:'moderate'}]});d.head.appendChild(sp)}
    else{var done={};var warm=function(e){var a=e.target.closest&&e.target.closest('a[href^="/"]');if(!a)return;var h=a.getAttribute('href').split('#')[0];if(!h||done[h]||/\.|^\/admin/.test(h))return;done[h]=1;var l=d.createElement('link');l.rel='prefetch';l.href=h;d.head.appendChild(l)};
      d.addEventListener('pointerenter',warm,true);d.addEventListener('touchstart',warm,{passive:true,capture:true})}}catch(e){}
})();
// home: a soft light follows the pointer across the entrance wall
(function(){var h=document.querySelector('.hero7');if(!h||!window.matchMedia||matchMedia('(pointer:coarse)').matches)return;
  var l=document.createElement('div');l.className='h7light';l.setAttribute('aria-hidden','true');h.insertBefore(l,h.firstChild);var tk=false;
  h.addEventListener('pointermove',function(e){if(tk)return;tk=true;requestAnimationFrame(function(){var r=h.getBoundingClientRect();l.style.setProperty('--mx',(e.clientX-r.left)+'px');l.style.setProperty('--my',(e.clientY-r.top)+'px');tk=false})},{passive:true})})();
// header height, so the gold progress line can sit on its bottom edge
(function(){var n=document.getElementById('nav');if(!n)return;var set=function(){document.documentElement.style.setProperty('--navh',n.offsetHeight+'px')};set();
  if('ResizeObserver' in window)new ResizeObserver(set).observe(n);else addEventListener('resize',set)})();
// the condensed menu: Work also lights up for its sub-pages, Blog for essays
(function(){var d=document,p=location.pathname.replace(/\/$/,''),g=/^\/(work|case-studies|approach|presentations)(\/|$)/.test(p)?'work':/^\/blog(\/|$)/.test(p)?'blog':'';
  if(!g)return;[].forEach.call(d.querySelectorAll('.links a[data-g="'+g+'"]'),function(a){a.classList.add('on');a.setAttribute('aria-current',p==='/'+g?'page':'true')})})();
// home portrait as a collage of tiles; the plain image stays in the page for search engines, the admin page and no-script visitors
(function(){var d=document,me=d.querySelector('.h7me'),img=me&&me.querySelector('img');if(!me||!img||window.__CMS_EDIT)return;
  var W=460,H=503,T=[[34,46,118,96],[0,150,152,132],[22,290,130,84],[40,382,112,112],[160,0,140,92],[160,100,140,196],[160,304,140,199],[308,26,152,110],[308,144,138,128],[308,280,152,124],[308,412,70,64],[386,412,74,84]];
  var w=d.createElement('span');w.className='mos';w.setAttribute('role','img');w.setAttribute('aria-label',img.alt||'Praise Ajiboye');
  T.forEach(function(t,i){var el=d.createElement('i');el.style.cssText='left:'+(t[0]/W*100)+'%;top:'+(t[1]/H*100)+'%;width:'+(t[2]/W*100)+'%;height:'+(t[3]/H*100)+'%;background-size:'+(W/t[2]*100)+'% '+(H/t[3]*100)+'%;background-position:'+(t[0]/(W-t[2])*100)+'% '+(t[1]/(H-t[3])*100)+'%;animation-delay:'+(120+i*70)+'ms';w.appendChild(el)});
  function paint(){var u=img.currentSrc||img.src;if(u)w.style.setProperty('--mos','url("'+u.replace(/"/g,'%22')+'")')}
  paint();img.addEventListener('load',paint);new MutationObserver(paint).observe(img,{attributes:true,attributeFilter:['src','srcset']});
  me.insertBefore(w,img);me.classList.add('mosaic')})();
// home name: line up the first letter of each word exactly, whatever font the browser ends up using
(function(){var d=document,h=d.querySelector('.hero7 h1');if(!h||window.__CMS_EDIT||h.children.length)return;var words=h.textContent.trim().split(/\s+/);if(words.length<2)return;
  h.textContent='';var spans=words.map(function(w,i){var s=d.createElement('span');s.className='h1w';s.textContent=w;if(i)h.appendChild(d.createTextNode(' '));h.appendChild(s);return s});
  // where the ink of a letter really starts, read from a drawn copy (works the same in every browser)
  function inkLeft(ch,cs){var S=400,X=100,Wd=420,Hd=520,cv=d.createElement('canvas');cv.width=Wd;cv.height=Hd;var c=cv.getContext('2d');c.font=cs.fontStyle+' '+cs.fontWeight+' '+S+'px '+cs.fontFamily;c.textBaseline='alphabetic';c.fillStyle='#000';c.fillText(ch,X,420);
    var m=c.measureText(ch);if(m.actualBoundingBoxLeft)return -m.actualBoundingBoxLeft/S;
    var px=c.getImageData(0,0,Wd,Hd).data;for(var x=0;x<Wd;x++)for(var y=0;y<Hd;y++)if(px[(y*Wd+x)*4+3]>120)return (x-X)/S;return 0}
  var hero=h.parentNode,others=[].slice.call(hero.querySelectorAll(':scope > .eb, :scope > .h7tag, :scope > .h7sub'));
  // the tagline: one sentence per line
  var tg=hero.querySelector(':scope > .h7tag');if(tg&&!tg.children.length){var parts=tg.textContent.trim().match(/[^.!?]+[.!?]+/g);if(parts&&parts.length>1){tg.textContent='';parts.forEach(function(x){var s=d.createElement('span');s.className='tl';s.textContent=x.trim();tg.appendChild(s)})}}
  function fit(){try{var cs=getComputedStyle(h);spans.forEach(function(s){s.style.marginLeft=(-inkLeft(s.textContent.charAt(0),cs)).toFixed(4)+'em'});
    others.forEach(function(el){var t=el.textContent.trim();if(t)el.style.textIndent=(-inkLeft(t.charAt(0),getComputedStyle(el))).toFixed(4)+'em'})}catch(e){}}
  fit();if(d.fonts&&d.fonts.ready)d.fonts.ready.then(fit);addEventListener('load',fit)})();
