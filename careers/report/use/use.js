// Shows the daily totals and scores of the free ATS check.
(function(){
  var $=function(i){return document.getElementById(i)},D,n=30,more=20;
  function el(t,x){var e=document.createElement(t);if(x!==undefined)e.textContent=x;return e}
  function nice(d){return new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})}
  function mean(l){return l.length?Math.round(l.reduce(function(a,b){return a+b},0)/l.length):null}
  function row(b,l){var r=el('tr');l.forEach(function(x){r.append(el('td',x))});b.append(r)}
  function draw(){
    var from=n?new Date(Date.parse(D.today+'T00:00:00Z')-(n-1)*864e5).toISOString().slice(0,10):'',days=D.days.filter(function(x){return x.d>=from}),C=D.checks.filter(function(x){return x.d>=from}),sum=function(k,d){return days.reduce(function(a,x){return a+(x.k===k&&(!d||x.d===d)?x.c:0)},0)};
    document.querySelectorAll('.pk button').forEach(function(b){b.setAttribute('aria-pressed',+b.dataset.n===n)});
    var k=$('k');k.textContent='';[['person','people checked a CV'],['check','CVs scored'],['open','visits to the page'],['send','pressed “Send it to HatiMint”']].forEach(function(x){var v=el('div');v.append(el('dt',x[1]),el('dd',sum(x[0]).toLocaleString('en-GB')));k.append(v)});
    $('m').textContent=days.length?'':'Nobody has used it in this period yet.';$('o').hidden=!days.length;if(!days.length)return;
    var S=C.map(function(x){return x.score}),M=C.filter(function(x){return x.match!==null}).map(function(x){return x.match}),u=sum('unread'),q=sum('sample');
    $('a').textContent=(S.length?'The average score is '+mean(S)+' out of 100. The lowest is '+Math.min.apply(null,S)+' and the highest is '+Math.max.apply(null,S)+'.'+(M.length?' '+M.length+' of '+S.length+' checks included a job description, with an average match of '+mean(M)+'%.':''):'No CV has been scored yet.')+(u?' '+u+(u===1?' file':' files')+' could not be read, usually because it was a scan.':'')+(q?' The sample CV was tried '+q+(q===1?' time.':' times.'):'');
    var B=$('b');B.textContent='';var T=[['85 to 100, strong',85,100],['70 to 84, good',70,84],['50 to 69, held back',50,69],['Below 50, needs work',0,49]].map(function(t){return[t[0],S.filter(function(s){return s>=t[1]&&s<=t[2]}).length]}),top=Math.max.apply(null,T.map(function(t){return t[1]}).concat(1));
    if(S.length)T.forEach(function(t){var r=el('div');r.className='bn';var w=el('span'),i=el('i');i.style.width=t[1]/top*100+'%';if(!t[1])i.className='z';w.append(i);r.append(el('span',t[0]),w,el('b',t[1]));B.append(r)});
    var c=$('c').tBodies[0];c.textContent='';C.slice(0,more).forEach(function(x){row(c,[nice(x.d),x.score+' out of 100',x.match===null?'None given':x.match+'%'])});$('c').hidden=!C.length;$('e').textContent=C.length?'Newest first. Each line is one CV.':'No CV has been scored in this period.';$('x').hidden=C.length<=more;
    var t=$('t').tBodies[0],seen={};t.textContent='';days.forEach(function(x){if(seen[x.d])return;seen[x.d]=1;var a=mean(C.filter(function(y){return y.d===x.d}).map(function(y){return y.score}));row(t,[nice(x.d),sum('open',x.d),sum('person',x.d),sum('check',x.d),a===null?'None':a,sum('send',x.d)])})}
  document.querySelectorAll('.pk button').forEach(function(b){b.addEventListener('click',function(){if(!D)return;n=+b.dataset.n;more=20;draw()})});
  $('x').addEventListener('click',function(){more+=50;draw()});
  fetch('/careers/report/use/data').then(function(r){if(r.status===401)return location.reload();if(!r.ok)throw 0;return r.json()}).then(function(j){if(j){D=j;draw()}}).catch(function(){$('m').textContent='The numbers could not be loaded. Refresh the page to try again.'});
})();
