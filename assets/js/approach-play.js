// Approach page, the playful parts: a wheel of the six areas and a toolbox of skills you can drag and throw.
// All words come from the lists already on the page. Physics by Matter.js (MIT), loaded from /assets/js/vendor.
(function(){var d=document,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
  if(window.__CMS_EDIT)return;var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  var rows=$('#stack .rows');if(!rows)return;var cards=$$(':scope>li',rows);if(!cards.length)return;
  var areas=cards.map(function(li){return{name:$('h3',li).textContent.trim(),text:$('.mono',li).textContent.trim(),tags:$$('.tags span',li).map(function(s){return s.textContent.trim()})}});
  var before=$('.apfind')||rows;
  // ---------- the wheel ----------
  var row=d.createElement('div');row.className='applayrow';
  var ww=d.createElement('div');ww.className='apwheelwrap';var wheel=d.createElement('div');wheel.className='apwheel';wheel.setAttribute('aria-hidden','true');
  var seg=360/areas.length;
  areas.forEach(function(a,i){var s=d.createElement('span'),b=d.createElement('b');b.textContent=a.name.split(/,| and /)[0];s.appendChild(b);s.style.transform='rotate('+(i*seg+seg/2-90)+'deg)';wheel.appendChild(s)});
  var pin=d.createElement('i');pin.className='appin';pin.setAttribute('aria-hidden','true');
  var spin=d.createElement('button');spin.type='button';spin.className='apspin';spin.textContent='Spin';spin.setAttribute('aria-label','Spin the wheel to pick one of my areas');
  ww.appendChild(wheel);ww.appendChild(pin);ww.appendChild(spin);
  var land=d.createElement('div');land.className='apland';land.setAttribute('aria-live','polite');
  row.appendChild(ww);row.appendChild(land);before.parentNode.insertBefore(row,before);
  var rot=0,busy=false,lastI=-1;
  function show(i){var a=areas[i];land.innerHTML='';var k=d.createElement('p');k.className='k';k.textContent='The wheel says';var h=d.createElement('h3');h.textContent=a.name;var t=d.createElement('p');t.className='t';t.textContent=a.text;var g=d.createElement('div');g.className='tg';
    a.tags.forEach(function(x,n){var s=d.createElement('span');s.textContent=x;s.style.animationDelay=(n*50)+'ms';g.appendChild(s)});land.appendChild(k);land.appendChild(h);land.appendChild(t);land.appendChild(g);
    cards.forEach(function(c,n){c.classList.toggle('has',n===i)})}
  function intro(){land.innerHTML='';var k=d.createElement('p');k.className='k';k.textContent='Spin to explore';var h=d.createElement('h3');h.textContent='Six areas. One spin.';var t=d.createElement('p');t.className='t';t.textContent='Press Spin and see where it lands.';land.appendChild(k);land.appendChild(h);land.appendChild(t)}
  intro();
  spin.addEventListener('click',function(){if(busy)return;var i;do{i=Math.floor(Math.random()*areas.length)}while(i===lastI&&areas.length>1);lastI=i;
    var target=360-(i*seg+seg/2),cur=((rot%360)+360)%360,delta=((target-cur)+360)%360;rot+=360*(calm?0:4)+delta;wheel.style.transform='rotate('+rot+'deg)';
    if(calm){show(i);return}busy=true;spin.textContent='...';setTimeout(function(){busy=false;spin.textContent='Again';show(i)},4250)});
  // ---------- the toolbox ----------
  var pit=d.createElement('div');pit.className='appit';
  var total=areas.reduce(function(n,a){return n+a.tags.length},0);
  pit.innerHTML='<div class="appithead"><div><h3>The toolbox</h3><p>'+total+' things I work with. Grab one and throw it.</p></div><div class="appitbtn"><button type="button" data-a="shake">Shake it</button><button type="button" data-a="flip">Flip gravity</button><button type="button" data-a="again">Drop again</button></div></div><div class="apbox"></div><p class="apsay" role="status" aria-live="polite"></p>';
  before.parentNode.insertBefore(pit,before);
  var box=$('.apbox',pit),say=$('.apsay',pit),chips=[];
  areas.forEach(function(a,ai){a.tags.forEach(function(t){var b=d.createElement('button');b.type='button';b.className='apchip k'+(ai%6);b.textContent=t;b.setAttribute('data-area',a.name);box.appendChild(b);chips.push(b);
    b.addEventListener('click',function(){say.textContent=t+': '+a.name})})});
  if(calm||!window.Matter){box.classList.add('still');$$('.appitbtn button',pit).forEach(function(b){b.hidden=true});return}
  var M=window.Matter,E=M.Engine,B=M.Bodies,W=M.Composite,Body=M.Body,C=M.Constraint;
  var engine=E.create({enableSleeping:true}),world=engine.world,walls=[],bodies=[],running=false,started=false,raf=0;
  function size(){return{w:box.clientWidth,h:box.clientHeight}}
  function buildWalls(){walls.forEach(function(w){W.remove(world,w)});var s=size(),t=200;
    walls=[B.rectangle(s.w/2,s.h+t/2,s.w+2*t,t,{isStatic:true}),B.rectangle(-t/2,s.h/2-600,t,s.h+1600,{isStatic:true}),B.rectangle(s.w+t/2,s.h/2-600,t,s.h+1600,{isStatic:true}),B.rectangle(s.w/2,-1400,s.w+2*t,t,{isStatic:true})];W.add(world,walls)}
  function drop(){bodies.forEach(function(o){W.remove(world,o.body)});bodies=[];var s=size();engine.gravity.y=1;
    chips.forEach(function(el,i){var w=el.offsetWidth,h=el.offsetHeight,x=w/2+8+Math.random()*Math.max(1,s.w-w-16),y=-40-i*26-Math.random()*40;
      var opt={restitution:.42,friction:.35,frictionAir:.012,density:.002,angle:(Math.random()-.5)*.8},body;try{opt.chamfer={radius:Math.max(2,h*.3)};body=B.rectangle(x,y,w,h,opt)}catch(_){delete opt.chamfer;body=B.rectangle(x,y,w,h,opt)}bodies.push({el:el,body:body,w:w,h:h});W.add(world,body)})}
  function frame(){if(!running)return;E.update(engine,1000/60);var s=size();
    for(var i=0;i<bodies.length;i++){var o=bodies[i],p=o.body.position;if(p.y>s.h+300||p.x<-300||p.x>s.w+300){Body.setPosition(o.body,{x:s.w/2,y:-60});Body.setVelocity(o.body,{x:0,y:0})}
      o.el.style.transform='translate('+(p.x-o.w/2).toFixed(1)+'px,'+(p.y-o.h/2).toFixed(1)+'px) rotate('+o.body.angle.toFixed(3)+'rad)'}
    raf=requestAnimationFrame(frame)}
  function wake(){bodies.forEach(function(o){M.Sleeping.set(o.body,false)})}
  function start(){if(!started){started=true;buildWalls();drop()}if(!running){running=true;raf=requestAnimationFrame(frame)}}
  function stop(){running=false;cancelAnimationFrame(raf)}
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)start();else stop()})},{threshold:.05}).observe(box);else start();
  // drag and throw
  var grab=null;
  function pt(e){var r=box.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
  box.addEventListener('pointerdown',function(e){var el=e.target.closest('.apchip');if(!el)return;var o=bodies.filter(function(x){return x.el===el})[0];if(!o)return;wake();var p=pt(e);
    grab={o:o,c:C.create({pointA:p,bodyB:o.body,pointB:{x:p.x-o.body.position.x,y:p.y-o.body.position.y},stiffness:.12,damping:.2,length:0}),id:e.pointerId,moved:false};W.add(world,grab.c);try{el.setPointerCapture(e.pointerId)}catch(_){}});
  box.addEventListener('pointermove',function(e){if(!grab||e.pointerId!==grab.id)return;var p=pt(e);grab.c.pointA=p;grab.moved=true;e.preventDefault()});
  function release(e){if(!grab||(e&&e.pointerId!==grab.id))return;W.remove(world,grab.c);grab=null}
  box.addEventListener('pointerup',release);box.addEventListener('pointercancel',release);box.addEventListener('lostpointercapture',release);
  // buttons
  pit.addEventListener('click',function(e){var b=e.target.closest('.appitbtn button');if(!b)return;var a=b.getAttribute('data-a');wake();
    if(a==='shake')bodies.forEach(function(o){Body.setVelocity(o.body,{x:(Math.random()-.5)*26,y:-8-Math.random()*16});Body.setAngularVelocity(o.body,(Math.random()-.5)*.5)});
    if(a==='flip'){engine.gravity.y=-engine.gravity.y;b.textContent=engine.gravity.y<0?'Gravity back on':'Flip gravity'}
    if(a==='again'){drop();var f=$('.appitbtn button[data-a=flip]',pit);if(f)f.textContent='Flip gravity'}});
  var rt=0;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){if(!started)return;buildWalls();wake();var s=size();bodies.forEach(function(o){if(o.body.position.x>s.w-10)Body.setPosition(o.body,{x:s.w/2,y:o.body.position.y})})},200)});
})();
