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
  if(gt){var rows=[];[].forEach.call(d.querySelectorAll('.jl .jr'),function(r){var dd=r.querySelector('.jd'),h=r.querySelector('h3');if(!dd||!h)return;var pr=dd.textContent.split(/\s+to\s+|–|—/i);if(pr.length<2)return;var a=when(pr[0]),b=when(pr[1]);if(a==null||b==null)return;rows.push({a:a,b:b,t:h.textContent,cur:r.classList.contains('cur')})});
    if(rows.length>1){var lo=Math.floor(Math.min.apply(null,rows.map(function(r){return r.a}))),hi=Math.ceil(Math.max.apply(null,rows.map(function(r){return r.b}))),sp=hi-lo||1,html='';
      rows.forEach(function(r){html+='<div class="grow"><span></span><div class="gtrack" style="--gy:'+(100/sp).toFixed(3)+'%"><i class="gbar'+(r.cur?' cur':'')+'" style="left:'+((r.a-lo)/sp*100).toFixed(2)+'%;width:'+Math.max(1.2,(r.b-r.a)/sp*100).toFixed(2)+'%"></i></div></div>'});
      var ax='';for(var y=lo;y<=hi;y+=(sp>8?2:1))ax+='<b style="left:'+((y-lo)/sp*100).toFixed(2)+'%">'+y+'</b>';
      gt.innerHTML=html+'<div class="gaxis"><span></span><div>'+ax+'</div></div>';
      [].forEach.call(gt.querySelectorAll('.grow span'),function(s,i){s.textContent=rows[i].t});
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
    Promise.all([mail,keep]).then(function(ok){if(!ok[0]&&!ok[1])throw new Error('send');f.reset();say('Thank you. Your message is sent, and I will reply by email.','ok')})
      .catch(function(){say('That did not send. Please email praisepajiboye@gmail.com instead.','bad')})
      .then(function(){if(btn)btn.disabled=false})},true);
})();
