/* Praise Labs project pages. The calculation functions below are ported unchanged from each
   project's domain.mjs. State lives in this tab only: nothing is sent or stored anywhere. */
(function(){
'use strict';
var lp=document.querySelector('.lp');if(!lp)return;
var $=function(q,r){return (r||lp).querySelector(q)},$$=function(q,r){return [].slice.call((r||lp).querySelectorAll(q))};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var usd=function(n){return (n<0?'-':'')+'$'+Math.abs(n).toLocaleString('en-US')};
function pressed(group,btn){$$('button',group).forEach(function(b){b.setAttribute('aria-pressed',String(b===btn))})}

/* ---- reading level ---- */
(function(){
  var sw=$('.lp-level');if(!sw)return;var bs=$$('button',sw);
  function set(deep,scroll){lp.classList.toggle('quick',!deep);bs.forEach(function(b){b.setAttribute('aria-pressed',String((b.dataset.level==='deep')===deep))});
    if(scroll){var t=deep?$('.lp-deep'):$('.lp-quick');if(t)t.scrollIntoView({block:'start'})}}
  bs.forEach(function(b){b.addEventListener('click',function(){set(b.dataset.level==='deep',true)})});
  var h=location.hash.slice(1),inDeep=h&&document.getElementById(h)&&document.getElementById(h).closest('.lp-deep');
  set(!!inDeep,false);if(inDeep)document.getElementById(h).scrollIntoView();
  $$('a[href*="#"]').forEach(function(a){a.addEventListener('click',function(){var id=a.getAttribute('href').split('#')[1],el=id&&document.getElementById(id);if(el&&el.closest('.lp-deep'))set(true,false)})});
})();

/* ---- architecture steps ---- */
$$('.lp-steps').forEach(function(g){
  var out=document.getElementById(g.dataset.out),bs=$$('button',g);
  function show(b){pressed(g,b);out.innerHTML='<p><strong>'+esc(b.dataset.t)+'</strong></p><p>'+esc(b.dataset.d)+'</p>'}
  bs.forEach(function(b){b.addEventListener('click',function(){show(b)})});if(bs[0])show(bs[0]);
});

/* ---- role explorer over the API table ---- */
$$('.lp-roles').forEach(function(box){
  var seg=$('.seg',box),note=$('.rolenote',box);
  function set(b){pressed(seg,b);var role=b.dataset.role,ok=0,no=0;
    $$('tbody tr',box).forEach(function(tr){var allow=tr.dataset.roles==='all'||tr.dataset.roles.split(' ').indexOf(role)>-1;tr.classList.toggle('deny',!allow);
      tr.lastElementChild.textContent=allow?'Allowed':'403 refused';allow?ok++:no++});
    note.textContent=b.textContent+': '+ok+' routes allowed, '+no+' refused by the server.'}
  $$('button',seg).forEach(function(b){b.addEventListener('click',function(){set(b)})});set($('button',seg));
});

/* ---- illustrative value calculator ---- */
$$('.lp-calc').forEach(function(c){
  var out=document.getElementById(c.dataset.out),ins=$$('input',c);
  function run(){var v=ins.map(function(i){return Math.max(0,Number(i.value)||0)});
    var hours=v[0]*v[1]/60,val=hours*v[2];
    out.innerHTML='<span class="num">'+(Math.round(hours*10)/10).toLocaleString('en-US')+'</span> hours a month, about <span class="num">'+usd(Math.round(val))+'</span> of capacity'}
  ins.forEach(function(i){i.addEventListener('input',run)});run();
});

/* ---- small svg line chart ---- */
function lines(series,labels,opt){
  opt=opt||{};var W=Math.max(300,Math.min(640,opt.w||640)),H=W<420?200:230,L=46,R=10,T=12,B=26,max=0;
  series.forEach(function(s){s.data.forEach(function(v){if(v>max)max=v})});max=max||1;
  var n=series[0].data.length,x=function(i){return L+(W-L-R)*(n===1?.5:i/(n-1))},y=function(v){return T+(H-T-B)*(1-v/max)};
  var g='';for(var k=0;k<=4;k++){var v=max*k/4;g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="currentColor" stroke-opacity=".14"/><text x="'+(L-6)+'" y="'+(y(v)+4)+'" text-anchor="end">'+(opt.fmt?opt.fmt(v):Math.round(v))+'</text>'}
  var step=Math.max(1,Math.ceil(n/6));labels.forEach(function(l,i){if(i%step===0||i===n-1&&n<8)g+='<text x="'+x(i)+'" y="'+(H-6)+'" text-anchor="middle">'+esc(l)+'</text>'});
  series.forEach(function(s){var d=s.data.map(function(v,i){return (i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)}).join(' ');
    g+='<path d="'+d+'" fill="none" stroke="'+s.color+'" stroke-width="2.2"'+(s.dash?' stroke-dasharray="5 5"':'')+'/>'});
  return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(opt.label||'Chart')+'" style="width:100%;height:auto;display:block">'+g+'</svg>'}
function legend(items){return '<p class="muted" style="font-size:14px;margin:6px 0 0">'+items.map(function(i){return '<span style="display:inline-block;width:18px;height:0;border-top:3px '+(i.dash?'dashed':'solid')+' '+i.color+';vertical-align:middle;margin-right:6px"></span>'+esc(i.name)}).join('<span style="display:inline-block;width:18px"></span>')+'</p>'}
var css=function(v){return getComputedStyle(lp).getPropertyValue(v).trim()};

/* =================== NEXUS AI =================== */
if(lp.dataset.lab==='nexus')(function(){
  var targets={Critical:60,High:240,Medium:480,Low:1440},owners=['Unassigned','Morgan','Kim','Patel'],order={Critical:0,High:1,Medium:2,Low:3};
  function classify(text,impact,urgency){
    var cat='Applications',reason='General application or workflow issue.';
    if(/suspicious|phish|malware|compromise|unauthori|breach|ransom/i.test(text)){cat='Security';reason='Possible security event. Escalate for specialist review.'}
    else if(/vpn|wifi|wi-fi|network|internet/i.test(text)){cat='Network';reason='Connectivity issue. Check scope and affected users.'}
    else if(/password|mfa|sign.in|login|permission|access|account/i.test(text)){cat='Identity';reason='Verify identity and authorization before any access change.'}
    else if(/laptop|printer|monitor|keyboard|device|computer/i.test(text)){cat='Endpoint';reason='Device issue. Check the equipment and support coverage.'}
    var score=impact+urgency;var priority=cat==='Security'?'Critical':score>=6?'Critical':score>=5?'High':score>=3?'Medium':'Low';
    return {cat:cat,priority:priority,reason:reason+' Impact + urgency: '+score+'/6.',source:'rules-v1'};
  }
  var fixtures=[['Suspicious sign-in','Unexpected authentication prompt.',1,3,'Security','Critical'],['VPN unavailable','Remote team cannot establish a connection.',2,3,'Network','High'],['Provision laptop','Prepare assigned laptop.',1,2,'Endpoint','Medium'],['Password reset','After phone change.',1,2,'Identity','Medium'],['Printer driver not responding','One user unable to print.',1,1,'Endpoint','Low'],['Finance drive permission','Access requested.',1,1,'Identity','Low'],['Scheduling application error','All locations affected.',3,3,'Applications','Critical'],['Potential phishing email','One message reported.',1,1,'Security','Critical'],['Wi-Fi disconnect','Several team members.',2,2,'Network','Medium'],['Monitor flickers','One device.',1,1,'Endpoint','Low'],['MFA approval needed','Cannot finish login.',2,2,'Identity','Medium'],['Report export stuck','Urgent daily report.',2,3,'Applications','High'],['Strange email attachment','Unknown sender.',1,2,'Security','Critical'],['Screen frozen','Cannot move pointer.',1,2,'Endpoint','Medium']];
  var ages=[38,188,240,90,350,1350,80,9,500,55,65,300];
  var tickets=fixtures.slice(0,12).map(function(f,i){var c=classify(f[0]+' '+f[1],f[2],f[3]);return {id:201+i,title:f[0],cat:c.cat,priority:c.priority,owner:owners[i%4],status:i%5===3?'Resolved':i%3===1?'In progress':'Open',age:ages[i]}});
  var next=213,role='operator',audit=[];
  var sla=function(t){return t.status==='Resolved'?'Resolved':targets[t.priority]<=t.age?'Breached':targets[t.priority]-t.age<=60?'At risk':'Within target'};
  var ptag={Critical:'bad',High:'warn',Medium:'',Low:''},stag={Breached:'bad','At risk':'warn','Within target':'good',Resolved:''};
  var ti=$('#nx-title'),de=$('#nx-detail'),out=$('#nx-out'),msg=$('#nx-msg'),imp=2,urg=2;
  function current(){return classify(ti.value+' '+de.value,imp,urg)}
  function show(){var c=current();out.innerHTML='<span class="k">category </span><b>'+c.cat+'</b><br><span class="k">priority </span><b>'+c.priority+'</b><br><span class="k">reason   </span>'+esc(c.reason)+'<br><span class="k">source   </span>'+c.source+'<br><span class="k">saved    </span>no. A person decides what happens next.'}
  function queue(){
    var list=tickets.slice().sort(function(a,b){return order[a.priority]-order[b.priority]||b.id-a.id});
    var act=list.filter(function(t){return t.status!=='Resolved'});
    $('#nx-kpi').innerHTML='<div><b class="num">'+act.length+'</b><span>Active</span></div><div><b class="num">'+act.filter(function(t){return t.priority==='Critical'}).length+'</b><span>Critical</span></div><div><b class="num">'+act.filter(function(t){return sla(t)==='Breached'}).length+'</b><span>Past target</span></div><div><b class="num">'+(list.length-act.length)+'</b><span>Resolved</span></div>';
    $('#nx-queue').innerHTML=list.map(function(t){var s=sla(t);return '<tr><td class="num">'+t.id+'</td><td>'+esc(t.title)+'<br><span class="muted" style="font-size:13px">'+t.cat+', '+esc(t.owner)+'</span></td><td><span class="tag '+ptag[t.priority]+'">'+t.priority+'</span></td><td><span class="tag '+stag[s]+'">'+s+'</span></td><td><select data-id="'+t.id+'" aria-label="Status of ticket '+t.id+'">'+['Open','In progress','Resolved'].map(function(x){return '<option'+(x===t.status?' selected':'')+'>'+x+'</option>'}).join('')+'</select></td></tr>'}).join('');
    $('#nx-audit').innerHTML=audit.length?audit.slice().reverse().map(function(a){return '<li>'+esc(a)+'</li>'}).join(''):'<li class="muted">No changes yet in this tab.</li>';
  }
  function say(t,bad){msg.textContent=t;msg.className='msg '+(bad?'bad':'good')}
  $$('#nx-imp button').forEach(function(b){b.addEventListener('click',function(){imp=+b.dataset.v;pressed($('#nx-imp'),b);show()})});
  $$('#nx-urg button').forEach(function(b){b.addEventListener('click',function(){urg=+b.dataset.v;pressed($('#nx-urg'),b);show()})});
  [ti,de].forEach(function(e){e.addEventListener('input',show)});
  $$('#nx-chips button').forEach(function(b){b.addEventListener('click',function(){var f=fixtures[+b.dataset.i];ti.value=f[0];de.value=f[1];imp=f[2];urg=f[3];pressed($('#nx-imp'),$('#nx-imp [data-v="'+imp+'"]'));pressed($('#nx-urg'),$('#nx-urg [data-v="'+urg+'"]'));show()})});
  $$('#nx-role button').forEach(function(b){b.addEventListener('click',function(){role=b.dataset.role;pressed($('#nx-role'),b);say('Acting as '+b.textContent+'.',false)})});
  $('#nx-save').addEventListener('click',function(){
    if(role==='viewer')return say('403. The viewer role is read only, so the ticket was not saved.',true);
    if(!ti.value.trim()||!de.value.trim())return say('400. Title and details are both required.',true);
    var c=current();tickets.push({id:next,title:ti.value.trim().slice(0,150),cat:c.cat,priority:c.priority,owner:'Unassigned',status:'Open',age:0});
    audit.push(role+' created ticket '+next);say('201. Ticket '+next+' saved as '+c.cat+', '+c.priority+', unassigned.',false);next++;queue()});
  $('#nx-queue').addEventListener('change',function(e){var s=e.target;if(!s.dataset.id)return;var t=tickets.filter(function(x){return x.id==s.dataset.id})[0];
    if(role==='viewer'){say('403. The viewer role is read only.',true);return queue()}
    if(t.status==='Resolved'&&s.value!=='Resolved'&&role!=='admin'){say('403. Only an administrator may reopen a resolved ticket.',true);return queue()}
    t.status=s.value;audit.push(role+' updated ticket '+t.id+' to '+t.status);say('200. Ticket '+t.id+' is now '+t.status+'.',false);queue()});
  var rows=fixtures.map(function(f){var c=classify(f[0]+' '+f[1],f[2],f[3]),ok=c.cat===f[4]&&c.priority===f[5];return {f:f,c:c,ok:ok}});
  var pass=rows.filter(function(r){return r.ok}).length;
  $('#nx-fix').innerHTML=rows.map(function(r){return '<tr class="'+(r.ok?'':'miss')+'"><td>'+esc(r.f[0])+'<br><span class="muted" style="font-size:13px">'+esc(r.f[1])+'</span></td><td>'+r.f[4]+', '+r.f[5]+'</td><td>'+r.c.cat+', '+r.c.priority+'</td><td>'+(r.ok?'<span class="tag good">Match</span>':'<span class="tag bad">Miss</span>')+'</td></tr>'}).join('');
  $('#nx-fixsum').textContent=pass+' of '+rows.length+' match on both category and priority. Calculated in your browser just now.';
  show();queue();
})();

/* =================== GOVERNAI =================== */
if(lp.dataset.lab==='govern')(function(){
  var score=function(x){return Math.round(x.data*30/3+x.impact*35/3+x.transfer*20/2+x.oversight*15/2)};
  var tier=function(n){return n>=65?'High':n>=35?'Moderate':'Low'};
  var names={data:['Public','Internal','Confidential','Highly sensitive'],impact:['None','Assistive','Material','High impact'],transfer:['None','Limited','Unrestricted'],oversight:['Full review','Partial review','No review']};
  var cols={data:'#19745c',impact:'#8a5518',transfer:'#3e6fa8',oversight:'#aa3f4d'},lab={data:'Data sensitivity',impact:'Decision impact',transfer:'External sharing',oversight:'Human oversight gap'};
  var seed=[['Policy knowledge assistant','People Operations',1,1,0,0,'Approved'],['Candidate screening','HR',3,3,1,2,'Needs review'],['Clinical note drafting','Clinical Operations',3,3,2,1,'On hold'],['Meeting summaries','Administration',1,1,1,0,'Approved'],['IT request classifier','Technology',1,2,0,0,'Needs review'],['Marketing copy assistant','Communications',0,0,0,0,'Approved']];
  var cases=seed.map(function(r,i){return {id:i+1,name:r[0],owner:r[1],score:score({data:r[2],impact:r[3],transfer:r[4],oversight:r[5]}),status:r[6],by:'sample'}});
  var hist=[],next=7,actor='you';
  var f=function(){var o={};['data','impact','transfer','oversight'].forEach(function(k){o[k]=+$('#gv-'+k).value});return o};
  var ttag={High:'bad',Moderate:'warn',Low:'good'},stag={Approved:'good','On hold':'warn','Needs review':''};
  function card(){var x=f(),n=score(x),t=tier(n),con={data:x.data*10,impact:x.impact*35/3,transfer:x.transfer*10,oversight:x.oversight*7.5};
    $('#gv-score').textContent=n;$('#gv-tier').innerHTML='<span class="tag '+ttag[t]+'">'+t+' risk</span>';
    $('#gv-bar').innerHTML=Object.keys(con).map(function(k){return '<i style="width:'+con[k]+'%;background:'+cols[k]+'"></i>'}).join('');
    $('#gv-key').innerHTML=Object.keys(con).map(function(k){return '<dt><i style="background:'+cols[k]+'"></i>'+lab[k]+'</dt><dd class="num">'+(Math.round(con[k]*10)/10)+'</dd>'}).join('');
    ['data','impact','transfer','oversight'].forEach(function(k){$('#gv-'+k+'-v').textContent=names[k][x[k]]});
    $('#gv-rule').textContent=n>=65?'At 65 or above, approval is blocked. The case can only be placed on hold for specialist review.':'Below 65 an independent reviewer may approve or hold. The score is a prompt for review, not permission.'}
  function reg(){
    $('#gv-reg').innerHTML=cases.slice().sort(function(a,b){return b.score-a.score||b.id-a.id}).map(function(c){var t=tier(c.score);return '<tr><td>'+esc(c.name)+'<br><span class="muted" style="font-size:13px">'+esc(c.owner)+(c.by==='you'?', submitted by you':'')+'</span></td><td class="num">'+c.score+' <span class="tag '+ttag[t]+'">'+t+'</span></td><td><span class="tag '+stag[c.status]+'">'+c.status+'</span></td></tr>'}).join('');
    var sel=$('#gv-case'),keep=sel.value;sel.innerHTML=cases.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)+' ('+c.score+', '+c.status+')</option>'}).join('');if(keep)sel.value=keep;
    $('#gv-hist').innerHTML=hist.length?hist.slice().reverse().map(function(h){return '<li><strong>'+h.d+'</strong>, '+esc(h.n)+'. '+esc(h.r)+'</li>'}).join(''):'<li class="muted">No decisions recorded in this tab yet.</li>'}
  function say(el,t,bad){el.textContent=t;el.className='msg '+(bad?'bad':'good')}
  $$('.gv-f input').forEach(function(i){i.addEventListener('input',card)});
  $('#gv-submit').addEventListener('click',function(){var n=$('#gv-name').value.trim(),o=$('#gv-owner').value.trim(),m=$('#gv-msg');
    if(!n||!o)return say(m,'400. Use case name and accountable owner are required.',true);
    var s=score(f());cases.push({id:next,name:n.slice(0,150),owner:o.slice(0,150),score:s,status:'Needs review',by:'you'});
    say(m,'201. Saved with a server-calculated score of '+s+'. Status: needs review.',false);$('#gv-case').value='';reg();$('#gv-case').value=next;next++});
  $$('#gv-actor button').forEach(function(b){b.addEventListener('click',function(){actor=b.dataset.a;pressed($('#gv-actor'),b)})});
  function decide(d){var m=$('#gv-dmsg'),c=cases.filter(function(x){return x.id==$('#gv-case').value})[0],r=$('#gv-reason').value.trim();
    if(r.length<10)return say(m,'400. A rationale of at least 10 characters is required.',true);
    if(c.by==='you'&&actor==='you')return say(m,'403. A submitter cannot review their own case.',true);
    if(d==='Approved'&&c.score>=65)return say(m,'409. High-risk cases must remain on hold for specialist review.',true);
    if(c.status===d)return say(m,'409. Record already has this status.',true);
    c.status=d;hist.push({d:d,n:c.name,r:r});say(m,'200. '+d+' recorded. The decision history only ever grows.',false);reg()}
  $('#gv-approve').addEventListener('click',function(){decide('Approved')});
  $('#gv-hold').addEventListener('click',function(){decide('On hold')});
  card();reg();
})();

/* =================== PULSE =================== */
if(lp.dataset.lab==='pulse')(function(){
  var sites=['Newark','Jersey City','Elizabeth'],programs=['Mental Health','Substance Use','Care Coordination'],wd=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  var dateKey=function(d){return d.toISOString().slice(0,10)},start=new Date(Date.UTC(2026,11,19)),rows=[];
  (function seed(){var base=[21,13,9],locFactors=[1,.72,.52];
    for(var n=89;n>=0;n--){var d=new Date(start.getTime()-n*86400000),dow=d.getUTCDay();for(var l=0;l<3;l++)for(var p=0;p<3;p++){
      var seasonal=Math.sin((90-n+p*4+l*2)/5)*.13,demand=dow===0||dow===6?.44:1,slots=Math.max(2,Math.round(base[p]*locFactors[l]*demand*(1.13+seasonal))),scheduled=Math.min(slots,Math.max(1,Math.round(slots*(.83+.09*Math.sin(n*.68+l+p))))),completed=Math.max(0,Math.min(scheduled,Math.round(scheduled*(.88+.05*Math.cos(n*.77+p*2+l))))),wait=Math.round(Math.max(.8,3.4+p*1.35+l*.65+1.1*Math.sin(n*.11+p))*100)/100;
      rows.push({date:dateKey(d),dow:dow,site:sites[l],program:programs[p],slots:slots,scheduled:scheduled,completed:completed,wait:wait})}}})();
  var end=dateKey(start),scope='all',cur=[];
  function agg(list){var r={slots:0,scheduled:0,completed:0,ww:0,n:list.length};list.forEach(function(x){r.slots+=x.slots;r.scheduled+=x.scheduled;r.completed+=x.completed;r.ww+=x.completed*x.wait});
    r.attendance=r.scheduled?Math.round(r.completed/r.scheduled*1000)/10:0;r.utilization=r.slots?Math.round(r.completed/r.slots*1000)/10:0;r.wait=r.completed?Math.round(r.ww/r.completed*100)/100:0;return r}
  function draw(){
    var days=+$('#pu-days').value,site=$('#pu-site').value,program=$('#pu-prog').value,msg=$('#pu-msg');
    if(scope!=='all'){if(site!=='all'&&site!==scope){msg.textContent='403. This site is outside your access scope. Showing '+scope+' instead.';msg.className='msg bad';$('#pu-site').value=scope}else{msg.textContent='Viewer scope: every total, chart and export row is limited to '+scope+' by the query itself.';msg.className='msg'}site=scope}
    else{msg.textContent='Administrator scope: all three fictional sites.';msg.className='msg'}
    var from=dateKey(new Date(+start-(days-1)*86400000));
    cur=rows.filter(function(r){return r.date>=from&&r.date<=end&&(site==='all'||r.site===site)&&(program==='all'||r.program===program)});
    var m=agg(cur);
    $('#pu-kpi').innerHTML='<div><b class="num">'+m.completed.toLocaleString('en-US')+'</b><span>Completed visits</span></div><div><b class="num">'+m.attendance+'%</b><span>Attendance</span></div><div><b class="num">'+m.utilization+'%</b><span>Slot utilization</span></div><div><b class="num">'+m.wait+'</b><span>Average wait, days</span></div>';
    var byDay={};cur.forEach(function(r){(byDay[r.date]=byDay[r.date]||[]).push(r)});var keys=Object.keys(byDay).sort();
    var a=keys.map(function(k){return agg(byDay[k])});
    $('#pu-chart').innerHTML=lines([{data:a.map(function(x){return x.scheduled}),color:'#8dbfd8'},{data:a.map(function(x){return x.completed}),color:css('--lacc')}],keys.map(function(k){return k.slice(5)}),{label:'Scheduled and completed visits by day',w:$('#pu-chart').clientWidth})+legend([{name:'Scheduled',color:'#8dbfd8'},{name:'Completed',color:css('--lacc')}]);
    var h='<span></span>'+wd.map(function(d){return '<span>'+d.charAt(0)+'<i>'+d.slice(1)+'</i></span>'}).join('');
    programs.forEach(function(p){if(program!=='all'&&program!==p)return;h+='<span class="row">'+p+'</span>';
      for(var d=0;d<7;d++){var x=agg(cur.filter(function(r){return r.program===p&&r.dow===d})),u=x.utilization,al=Math.min(1,Math.max(.1,(u-62)/22));
        h+='<button style="background:rgba(7,139,148,'+al.toFixed(2)+');color:'+(al>.55?'#fff':'#172e40')+'" data-p="'+p+'" data-d="'+d+'" aria-label="'+p+', '+wd[d]+', '+u+' percent utilization">'+Math.round(u)+'</button>'}});
    $('#pu-heat').innerHTML=h;$('#pu-cell').textContent='Select a cell to see the counts behind its colour.';
    var chk={slots:0,scheduled:0,completed:0};for(var i=0;i<cur.length;i++){chk.slots+=cur[i].slots;chk.scheduled+=cur[i].scheduled;chk.completed+=cur[i].completed}
    var same=chk.slots===m.slots&&chk.completed===m.completed&&chk.scheduled===m.scheduled;
    $('#pu-math').innerHTML='<tr><td>Rows in this slice</td><td>'+m.n+' of 810</td></tr><tr><td>Attendance = completed / scheduled</td><td>'+m.completed.toLocaleString('en-US')+' / '+m.scheduled.toLocaleString('en-US')+' = '+m.attendance+'%</td></tr><tr><td>Utilization = completed / all slots</td><td>'+m.completed.toLocaleString('en-US')+' / '+m.slots.toLocaleString('en-US')+' = '+m.utilization+'%</td></tr><tr><td>Wait = sum(completed x wait) / completed</td><td>'+(Math.round(m.ww*100)/100).toLocaleString('en-US')+' / '+m.completed.toLocaleString('en-US')+' = '+m.wait+'</td></tr><tr><td>Second pass, row by row</td><td>'+(same?'Totals agree':'Totals differ')+'</td></tr>';
  }
  ['#pu-days','#pu-site','#pu-prog'].forEach(function(q){$(q).addEventListener('change',draw)});
  $$('#pu-scope button').forEach(function(b){b.addEventListener('click',function(){scope=b.dataset.s;pressed($('#pu-scope'),b);draw()})});
  $('#pu-heat').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var x=agg(cur.filter(function(r){return r.program===b.dataset.p&&r.dow==b.dataset.d}));
    $('#pu-cell').textContent=b.dataset.p+', '+wd[b.dataset.d]+': '+x.completed+' completed of '+x.slots+' available slots ('+x.utilization+'%) across '+x.n+' rows.'});
  $('#pu-csv').addEventListener('click',function(){var cell=function(v){var raw=String(v);if(typeof v==='string'&&/^[=+@\-\t\r]/.test(raw))raw="'"+raw;return '"'+raw.replace(/"/g,'""')+'"'};
    var out=['date,site,program,slots,scheduled,completed,wait'].concat(cur.map(function(r){return [r.date,r.site,r.program,r.slots,r.scheduled,r.completed,r.wait].map(cell).join(',')})).join('\n');
    var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([out],{type:'text/csv'}));a.download='pulse-fictional-slice.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},1000)});
  draw();
})();

/* =================== CIO LENS =================== */
if(lp.dataset.lab==='cio')(function(){
  var version='scenario-v1';
  var centers=[['Cloud & infrastructure',145000,160000,'cloud'],['Software & licensing',112000,130000,'vendor'],['Cybersecurity',63000,75000,'none'],['Hardware & endpoints',54000,80000,'none'],['Telecom & vendors',38000,55000,'vendor']].map(function(r){return {name:r[0],baseline:r[1],plan:r[2],driver:r[3]}});
  function model(centers,cloud,vendor){var rows=centers.map(function(c){var pct=c.driver==='cloud'?cloud:c.driver==='vendor'?vendor:0;var modeled=Math.round(c.baseline*(100+pct)/100);return {name:c.name,baseline:c.baseline,plan:c.plan,driver:c.driver,modeled:modeled,variance:c.plan-modeled}});
    var budget=rows.reduce(function(s,r){return s+r.plan},0),spend=rows.reduce(function(s,r){return s+r.modeled},0),remaining=budget-spend,baseline=rows.reduce(function(s,r){return s+r.baseline},0);
    var fractions=[.07,.14,.23,.32,.42,.49,.58,.66,.74,.82,.91,1];
    return {cloud:cloud,vendor:vendor,rows:rows,budget:budget,spend:spend,remaining:remaining,baseline:baseline,modelVersion:version,curve:fractions.map(function(f,i){return {month:i+1,modeled:Math.round(spend*f),plan:Math.round(budget*(i+1)/12)}})}}
  var cl=$('#ci-cloud'),ve=$('#ci-vendor'),saved=[];
  var sign=function(n){return (n>0?'+':'')+n+'%'};
  function draw(){var m=model(centers,+cl.value,+ve.value);
    $('#ci-cloud-v').textContent=sign(m.cloud);$('#ci-vendor-v').textContent=sign(m.vendor);
    var big=$('#ci-big');big.textContent=usd(Math.abs(m.remaining));big.classList.toggle('over',m.remaining<0);
    $('#ci-biglab').textContent=m.remaining<0?'over the $500,000 allocation':'remaining of the $500,000 allocation';
    $('#ci-sum').innerHTML='Modeled spend <strong class="num">'+usd(m.spend)+'</strong>. Baseline <span class="num">'+usd(m.baseline)+'</span>. Change from baseline <span class="num">'+(m.spend-m.baseline>=0?'+':'')+usd(m.spend-m.baseline)+'</span>.';
    var over=m.rows.filter(function(r){return r.variance<0});
    $('#ci-flag').textContent=over.length?'Over its own allocation: '+over.map(function(r){return r.name}).join(', ')+'.':'Every cost center is inside its own allocation.';
    $('#ci-led').innerHTML=m.rows.map(function(r){var w=Math.min(100,r.modeled/r.plan*100/1.25),mark=100/1.25;
      return '<tr><td>'+esc(r.name)+'<div class="ci-mini" title="Bar is modeled spend, line is the allocation"><i class="'+(r.variance<0?'over':'')+'" style="width:'+w.toFixed(1)+'%"></i><u style="left:'+mark+'%"></u></div></td><td>'+usd(r.baseline)+'</td><td>'+usd(r.modeled)+'</td><td>'+usd(r.plan)+'</td><td style="color:'+(r.variance<0?css('--lbad'):'inherit')+'">'+usd(r.variance)+'</td></tr>'}).join('')+
      '<tr><td><strong>Total</strong></td><td><strong>'+usd(m.baseline)+'</strong></td><td><strong>'+usd(m.spend)+'</strong></td><td><strong>'+usd(m.budget)+'</strong></td><td><strong>'+usd(m.remaining)+'</strong></td></tr>';
    $('#ci-chart').innerHTML=lines([{data:m.curve.map(function(c){return c.plan}),color:css('--lmut'),dash:true},{data:m.curve.map(function(c){return c.modeled}),color:css('--lacc')}],m.curve.map(function(c){return 'M'+c.month}),{label:'Cumulative modeled spend against an even plan',w:$('#ci-chart').clientWidth,fmt:function(v){return '$'+Math.round(v/1000)+'k'}})+legend([{name:'Even plan',color:css('--lmut'),dash:true},{name:'Modeled, illustrative schedule',color:css('--lacc')}]);
    return m}
  [cl,ve].forEach(function(i){i.addEventListener('input',draw)});
  $$('#ci-refs button').forEach(function(b){b.addEventListener('click',function(){cl.value=b.dataset.c;ve.value=b.dataset.v;draw()})});
  $('#ci-save').addEventListener('click',function(){var n=$('#ci-name').value.trim(),msg=$('#ci-msg');
    if(!n){msg.textContent='400. Give the scenario a name.';msg.className='msg bad';return}
    var m=draw();saved.push({n:n.slice(0,150),m:m});msg.textContent='201. Saved with its assumptions, totals and model version '+version+'.';msg.className='msg good';
    $('#ci-saved').innerHTML=saved.slice().reverse().map(function(s){return '<li><span>'+esc(s.n)+' <span class="muted">cloud '+sign(s.m.cloud)+', vendor '+sign(s.m.vendor)+'</span></span><span class="num">'+usd(s.m.spend)+' spend, '+usd(s.m.remaining)+' remaining</span></li>'}).join('')});
  draw();
})();
})();
