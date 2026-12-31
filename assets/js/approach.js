// Approach page: counters, a skill finder and a playable route. Without this script the page shows its plain lists.
(function(){var d=document,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
  if(window.__CMS_EDIT)return;var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  var rows=$('#stack .rows');if(!rows)return;var cards=$$(':scope>li',rows),tags=$$('.tags span',rows);
  var ICON=['<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.700 19.4l1.200-6L3.400 9.300l6-.7z"/>','<circle cx="9" cy="9" r="4"/><path d="M12 12l8 8M16 16l2-2M19 19l2-2"/>','<rect x="3" y="4" width="18" height="12"/><path d="M8 20h8M12 16v4"/>','<path d="M4 10a12 12 0 0 1 16 0M7 13.500a7.500 7.500 0 0 1 10 0"/><circle cx="12" cy="17.500" r="1.500"/>','<path d="M12 3l7 3v5c0 4.500-3 8-7 10-4-2-7-5.500-7-10V6z"/><path d="M9 12l2 2 4-4"/>','<path d="M4 6h16M4 12h16M4 18h10"/><circle cx="19" cy="18" r="2"/>'];
  cards.forEach(function(li,i){var ic=d.createElement('span');ic.className='apico';ic.setAttribute('aria-hidden','true');ic.innerHTML='<svg viewBox="0 0 24 24">'+(ICON[i]||ICON[0])+'</svg>';li.insertBefore(ic,li.firstChild);
    var n=$$('.tags span',li).length,c=d.createElement('span');c.className='apcount';c.textContent=n+(n===1?' item':' items');li.appendChild(c)});
  // counters, taken from what is on the page
  var steps=$$('.approach-steps li');
  var nums=d.createElement('div');nums.className='apnums';
  [[cards.length,'areas I cover'],[tags.length,'tools and skills'],[steps.length,'steps in how I work']].forEach(function(x){var w=d.createElement('div'),b=d.createElement('b'),s=d.createElement('span');b.textContent=x[0];b.setAttribute('data-n',x[0]);s.textContent=x[1];w.appendChild(b);w.appendChild(s);nums.appendChild(w)});
  // finder
  var find=d.createElement('div');find.className='apfind';
  find.innerHTML='<label for="apq">Looking for something?</label><input id="apq" type="search" autocomplete="off" placeholder="Type a tool or skill, such as MFA"><div class="aptry" role="group" aria-label="Quick picks"></div><p class="apmsg" role="status" aria-live="polite"></p>';
  rows.parentNode.insertBefore(nums,rows);rows.parentNode.insertBefore(find,rows);
  var q=$('#apq',find),msg=$('.apmsg',find),tryb=$('.aptry',find);
  ['Budget','MFA','Intune','Backup','PowerShell','Surprise me'].forEach(function(t){var b=d.createElement('button');b.type='button';b.textContent=t;b.addEventListener('click',function(){if(t==='Surprise me'){var r=tags[Math.floor(Math.random()*tags.length)];q.value=r.textContent}else q.value=t;run(true)});tryb.appendChild(b)});
  function run(scroll){var v=q.value.trim().toLowerCase(),hits=0,first=null;
    tags.forEach(function(s){var h=v.length>1&&s.textContent.toLowerCase().indexOf(v)>-1;s.classList.toggle('hit',h);if(h){hits++;if(!first)first=s}});
    cards.forEach(function(li){var t=v.length>1&&(li.querySelector('h3').textContent+' '+li.querySelector('.mono').textContent).toLowerCase().indexOf(v)>-1;li.classList.toggle('has',t||!!li.querySelector('.hit'));if(t&&!li.querySelector('.hit'))hits++;li.classList.add('in')});
    rows.classList.toggle('finding',v.length>1);
    msg.textContent=v.length<2?'':hits?(hits+(hits===1?' match':' matches')+', highlighted in gold.'):'Nothing by that name here. Try another word.';
    if(scroll&&first&&first.getBoundingClientRect().top>innerHeight*.8)first.scrollIntoView({behavior:calm?'auto':'smooth',block:'center'})}
  q.addEventListener('input',function(){run(false)});
  // cards pop their tags when seen; numbers count up
  function count(el){var to=+el.getAttribute('data-n'),t0=null;if(calm)return;(function st(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/1100),e=1-Math.pow(1-p,3);el.textContent=Math.round(to*e);if(p<1)requestAnimationFrame(st)})(performance.now())}
  if('IntersectionObserver' in window&&!calm){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;if(e.target.hasAttribute('data-n'))count(e.target);else e.target.classList.add('in');io.unobserve(e.target)})},{threshold:.25});cards.forEach(function(c){io.observe(c)});$$('b',nums).forEach(function(b){io.observe(b)})}
  else cards.forEach(function(c){c.classList.add('in')});
  // the route: the eight steps as stops you travel through
  var lists=$$('.approach .approach-steps'),groups=$$('.approach .agroup');if(lists.length<1)return;
  var stops=[];var board=d.createElement('div');board.className='apboard';var lanes=d.createElement('div');lanes.className='aplanes';board.appendChild(lanes);
  lists.forEach(function(ol,g){var lane=d.createElement('div');lane.className='aplane';var t=d.createElement('p');t.textContent=groups[g]?groups[g].textContent:'';lane.appendChild(t);var row=d.createElement('div');row.className='apstops';lane.appendChild(row);
    $$('li',ol).forEach(function(li){var b=d.createElement('button');b.type='button';var n=stops.length;b.innerHTML='<i>'+(n+1)+'</i>';b.appendChild(d.createTextNode(li.querySelector('b').textContent));b.addEventListener('click',function(){stopPlay();go(n)});row.appendChild(b);stops.push({b:b,name:li.querySelector('b').textContent,text:li.querySelector('span').textContent,lane:t.textContent})});lanes.appendChild(lane)});
  var panel=d.createElement('div');panel.className='appanel';panel.setAttribute('aria-live','polite');board.appendChild(panel);
  var ctl=d.createElement('div');ctl.className='apctl';ctl.innerHTML='<button type="button" class="apback">Back</button><button type="button" class="apnext">Next step</button><button type="button" class="applay">Play the route</button><span class="approg"></span>';board.appendChild(ctl);
  var done=d.createElement('p');done.className='apdone';done.hidden=true;var lede=$('.approach .lede2');var last=lede?lede.textContent.trim().split('. ').pop():'';done.textContent=last||'Finished.';board.appendChild(done);
  var anchor=lists[lists.length-1];anchor.parentNode.insertBefore(board,anchor.nextSibling);d.body.classList.add('apjs');
  var cur=0,timer=null,pv=$('.apback',ctl),nx=$('.apnext',ctl),pl=$('.applay',ctl),prog=$('.approg',ctl);
  function burst(){if(calm)return;var s=d.createElement('span');s.className='apspark';for(var i=0;i<14;i++){var p=d.createElement('i'),a=Math.PI*2*i/14,r=70+Math.random()*90;p.style.setProperty('--dx',Math.cos(a)*r+'px');p.style.setProperty('--dy',Math.sin(a)*r+'px');s.appendChild(p)}done.appendChild(s);setTimeout(function(){s.remove()},1300)}
  function go(n){cur=Math.max(0,Math.min(stops.length-1,n));stops.forEach(function(s,i){s.b.classList.toggle('done',i<cur);if(i===cur)s.b.setAttribute('aria-current','step');else s.b.removeAttribute('aria-current')});
    var s=stops[cur];panel.innerHTML='';var b=d.createElement('b');b.textContent=s.name;var sp=d.createElement('span');sp.textContent=s.text;panel.appendChild(b);panel.appendChild(sp);
    pv.disabled=cur===0;nx.textContent=cur===stops.length-1?'Start again':'Next step';prog.textContent='Step '+(cur+1)+' of '+stops.length+': '+s.lane;
    var fin=cur===stops.length-1;if(fin&&done.hidden){done.hidden=false;burst()}else if(!fin)done.hidden=true}
  function stopPlay(){if(timer){clearInterval(timer);timer=null;pl.textContent='Play the route'}}
  pv.addEventListener('click',function(){stopPlay();go(cur-1)});
  nx.addEventListener('click',function(){stopPlay();go(cur===stops.length-1?0:cur+1)});
  pl.addEventListener('click',function(){if(timer){stopPlay();return}if(cur===stops.length-1)go(0);pl.textContent='Pause';timer=setInterval(function(){if(cur>=stops.length-1){stopPlay();return}go(cur+1)},2400)});
  go(0);
})();

// Operating rhythm: filter the year view by how often a routine runs
(function(){var d=document,box=d.getElementById('opsyear');if(!box)return;var t=box.querySelector('.yc-t'),bs=box.querySelectorAll('.yc-f button');
  [].forEach.call(bs,function(b){b.addEventListener('click',function(){var c=b.getAttribute('data-c');
    [].forEach.call(bs,function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    t.classList.toggle('filt',c!=='all');
    [].forEach.call(t.querySelectorAll('tbody tr'),function(r){r.classList.toggle('hit',c!=='all'&&r.getAttribute('data-c')===c)})})})})();

// Monthly report: switch between the steady month and the hard month
(function(){var d=document,box=d.getElementById('opsreport');if(!box)return;var bs=box.querySelectorAll('.rp-sw button');
  [].forEach.call(bs,function(b){b.addEventListener('click',function(){var id=b.getAttribute('data-m');
    [].forEach.call(bs,function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    [].forEach.call(box.querySelectorAll('.rp-doc'),function(a){a.hidden=a.id!==id})})})})();
