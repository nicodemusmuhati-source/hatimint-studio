// Builds the client report on this device from engine.js. Nothing is uploaded or stored.
(function(){
  var $=function(i){return document.getElementById(i)},esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})};
  var ed=function(t,ph,tag){tag=tag||'div';return '<'+tag+' contenteditable="true" spellcheck="true" data-ph="'+esc(ph||'')+'">'+(t||'')+'</'+tag+'>'};
  var note=function(h,ph){return '<div class="note own"><b>'+h+'</b>'+ed('',ph)+'</div>'};
  var M='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
  // Jobs with months on both ends, joined up to find time in work and gaps.
  function timeline(lines){
    var re=/(?:([a-z]{3,9})\.?\s+|(\d{1,2})[\/.])((?:19|20)\d{2})\s*(?:-|–|—|to|until)\s*(?:(?:([a-z]{3,9})\.?\s+|(\d{1,2})[\/.])((?:19|20)\d{2})|(present|current|now|date|today|ongoing))/gi,out=[],m,t=lines.join('\n'),d=new Date(),now=d.getFullYear()*12+d.getMonth();
    var mon=function(w,n){return n?+n-1:M.indexOf(String(w||'').slice(0,3).toLowerCase())};
    while((m=re.exec(t))){var a=mon(m[1],m[2]),b=m[7]?0:mon(m[4],m[5]);if(a<0||a>11||b<0||b>11)continue;var s=+m[3]*12+a,e=m[7]?now:+m[6]*12+b;if(e>=s&&e<=now+1)out.push([s,e])}
    out.sort(function(x,y){return x[0]-y[0]});if(!out.length)return null;
    var total=0,gaps=[],cs=out[0][0],ce=out[0][1];out.slice(1).forEach(function(j){if(j[0]>ce+1){if(j[0]-ce>3)gaps.push([ce+1,j[0]-1]);total+=ce-cs+1;cs=j[0];ce=j[1]}else ce=Math.max(ce,j[1])});total+=ce-cs+1;
    return{jobs:out.length,total:total,gaps:gaps,last:now-ce}}
  var ym=function(n){var m=M[n%12];return m[0].toUpperCase()+m.slice(1)+' '+Math.floor(n/12)},dur=function(n){var y=Math.floor(n/12),m=n%12;return[(y?y+(y===1?' year':' years'):''),(m?m+(m===1?' month':' months'):'')].filter(Boolean).join(' and ')||'under a month'};
  function ring(s){var c=2*Math.PI*70;return '<svg class="rg" viewBox="0 0 168 168" role="img" aria-label="Score '+s+' out of 100"><circle cx="84" cy="84" r="70" fill="none" stroke="#d3e8e0" stroke-width="15"/><circle cx="84" cy="84" r="70" fill="none" stroke="#1F6F78" stroke-width="15" stroke-dasharray="'+(c*s/100)+' '+c+'" transform="rotate(-90 84 84)"/><text x="84" y="92" text-anchor="middle" font-size="50" fill="#14213D">'+s+'</text><text x="84" y="114" text-anchor="middle" font-size="14" fill="#14213D" style="font-family:DM Sans,sans-serif;font-weight:500">out of 100</text></svg>'}
  function advice(x){
    var a=[];if(x.weak.length)a.push('Replace "'+x.weak[0]+'" with the action you took.');
    if(!x.verb)a.push(x.soft?'The opening verb is mild. Say what you did yourself.':'Open with a strong action verb.');
    if(!x.number)a.push('Add a number: how many, how much, how often or how fast?');
    if(x.words>34)a.push('At '+x.words+' words it is long. Split it or cut it to about 25.');else if(x.words<7)a.push('Add the result or the scale of the work.');
    return a.join(' ')||'Strong as it is.'}
  function verdict(r){var weak=r.groups.slice().sort(function(a,b){return a.pct-b.pct})[0],say={read:'how easily software can read the file',contact:'the contact details',sections:'how the parts are labelled',writing:'the writing itself'};
    return (r.score>=85?'This CV is in strong shape.':r.score>=70?'This CV is good, and a few changes will make it stronger.':r.score>=50?'This CV can be read, but several things are holding it back.':'This CV needs work before it is sent to employers.')+' It scores '+r.score+' out of 100.'+(weak.pct<95?' The biggest gain will come from '+say[weak.id]+', which scores '+weak.pct+'%.':'')+(r.match?' It contains '+r.match.hit.length+' of the '+r.match.rows.length+' main keywords in the job advert.':'')}
  // Next steps chosen from what the report found. The coach can edit or delete any of them.
  function steps(r,n,T,role){
    var top=n||r,o=[],S=top.detail.statements,two=function(a,k){a=a.slice(0,k);return a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0]||''},has=function(x){return top.found.sections.indexOf(x)>=0};
    var add=function(w,t,p){o.push({w:w,h:'<li><b>'+esc(t)+'</b> '+esc(p)+'</li>'})},num=S.filter(function(x){return x.number}).length;
    if(n)add(10,'Start using your new CV.','Send the plain version for online applications. Keep the designed version for emails, printing and interviews.');
    else if(r.score<85)add(10,'Work through the High and Medium points first.','They will raise your score the most. HatiMint can rewrite the CV for you and show you the before and after.');
    if(top.match&&top.match.miss.length)add(9,'Close the gap with the advert.','It asks for '+two(top.match.miss,3)+'. If you have this experience, add it with an example. If not, look for a short course or say how you are learning it.');
    else if(!top.match)add(8,'Match your CV to one real job.','Choose an advert you like and send it to us. We will show you which of its keywords are missing.');
    if(S.length&&num/S.length<.6)add(8.5,'Collect your numbers.','Look through old reports, rotas and appraisals for team sizes, totals, percentages and deadlines. Aim for a number in at least 6 of every 10 statements.');
    if(T&&T.gaps.length)add(7.5,'Prepare your answer about '+ym(T.gaps[0][0])+' to '+ym(T.gaps[0][1])+'.','Say honestly what you were doing, then what you gained from it. Keep it to two sentences.');
    if(T&&T.last>3)add(8,'Show what you have done since '+ym(new Date().getFullYear()*12+new Date().getMonth()-T.last)+'.','Add training, volunteering or freelance work, so employers see you have stayed active.');
    var hit=top.match?top.match.hit.filter(function(k){return (' '+role+' ').toLowerCase().indexOf(k.toLowerCase())<0||k.indexOf(' ')>0}):[];
    if(hit.length)add(7,'Practise for the interview now.','Prepare one short story each for '+two(hit,3)+': the problem, what you did and the result. HatiMint offers mock interviews with feedback.');
    else add(5,'Practise three interview stories.','Choose your best results and explain the problem, what you did and what changed. HatiMint offers mock interviews with feedback.');
    add(6.5,role?'Write a cover letter for the '+role+' role.':'Prepare a cover letter.','Link your two strongest results to what the employer asked for, on one page.');
    if(top.fixes.some(function(f){return /LinkedIn/.test(f.t)}))add(6,'Bring LinkedIn into line.','Employers often look there next. Use the same job titles, dates and main results as your CV, then add the link to your contact details.');
    if(!has('Certifications or training'))add(5.5,'Add recent training.','List courses, licences and workshops from the last five years, with the year.');
    return '<ol>'+o.sort(function(a,b){return b.w-a.w}).slice(0,5).map(function(x){return x.h}).join('')+'</ol>'}
  function build(r,n){
    var name=$('cn').value.trim(),role=$('cr').value.trim(),top=n||r,S=r.detail.statements,ok=S.filter(function(x){return advice(x)==='Strong as it is.'}).length,T=timeline(top.detail.exp),h='',date=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
    h+='<section class="cv"><div><img src="/careers/img/logo.svg" width="488" height="130" alt="HatiMint Career and Professional Services"><h1>CV and ATS report</h1><dl><dt>Prepared for</dt><dd>'+esc(name)+'</dd>'+(role?'<dt>Target role</dt><dd>'+esc(role)+'</dd>':'')+'<dt>Date</dt><dd>'+date+'</dd></dl></div>'+ring(top.score)+'</section>';
    h+=ed(n?'Your new CV scores '+n.score+' out of 100, compared with '+r.score+' for the CV you sent us.'+(n.match&&r.match?' It now contains '+n.match.hit.length+' of the '+n.match.rows.length+' main keywords in the job advert, compared with '+r.match.hit.length+' before.':''):esc(verdict(r)),'','p').replace('<p ','<p class="lead" ');
    h+=note('From your coach','Write a personal message: what impressed you, and what matters most for this client.');
    if(n){h+='<h2>Before and after</h2><div class="ba"><div><b>'+r.score+'</b>Before</div><div><b>'+n.score+'</b>After</div><div><b>'+(n.score-r.score>=0?'+':'')+(n.score-r.score)+'</b>Change</div></div><div class="scr"><table><thead><tr><th>What we measured</th><th>Before</th><th>After</th></tr></thead><tbody>'+r.groups.map(function(g,i){return '<tr><td>'+g.t+'</td><td class="num">'+g.pct+'%</td><td class="num"><b>'+n.groups[i].pct+'%</b></td></tr>'}).join('')+[['Statements with a number',function(q){var s=q.detail.statements;return s.filter(function(x){return x.number}).length+' of '+s.length}],['Statements opening with a strong verb',function(q){var s=q.detail.statements;return s.filter(function(x){return x.verb}).length+' of '+s.length}],['Different action verbs',function(q){return Object.keys(q.detail.verbs).length}]].map(function(q){return '<tr><td>'+q[0]+'</td><td class="num">'+q[1](r)+'</td><td class="num"><b>'+q[1](n)+'</b></td></tr>'}).join('')+(r.match&&n.match?'<tr><td>Match with the job advert</td><td class="num">'+r.match.pct+'%</td><td class="num"><b>'+n.match.pct+'%</b></td></tr>':'')+'</tbody></table></div>'}
    h+='<h2>'+(n?'How your first CV scored':'Your score in detail')+'</h2><table><tbody>'+r.groups.map(function(g){return '<tr><td>'+g.t+'</td><td width="38%"><div class="bar"><i style="width:'+g.pct+'%"></i></div></td><td class="num">'+g.pct+'%</td></tr>'}).join('')+'</tbody></table>';
    if(r.fixes.length)h+='<h2>'+(n?'What we set out to fix':'Your action plan')+'</h2><p>Most important first.</p><div class="scr"><table><thead><tr><th>Priority</th><th>What we found</th><th>What to do</th></tr></thead><tbody>'+r.fixes.map(function(c){return '<tr><td class="pr">'+(c.lost>=5?'High':c.lost>=2.5?'Medium':'Low')+'</td><td>'+esc(c.t)+'</td><td>'+ed(esc(c.fix))+'</td></tr>'}).join('')+'</tbody></table></div>';
    h+=note('Coach\'s comment on the action plan','Add advice on the points above.');
    if(r.match){var q=(n||r).match;h+='<h2>Match with the job advert: '+q.pct+'%</h2><p>The main keywords in the advert, and how often each appears in '+(n?'your new CV':'your CV')+'. Add a missing one only if it is true of you.</p><div class="scr"><table><thead><tr><th>Keyword</th><th>In the advert</th><th>In '+(n?'your new CV':'your CV')+'</th></tr></thead><tbody>'+q.rows.slice().sort(function(a,b){return (a.cv>0)-(b.cv>0)}).map(function(k){return '<tr><td>'+esc(k.t)+'</td><td class="num">'+k.ad+'</td><td class="num">'+(k.cv||'<b>Missing</b>')+'</td></tr>'}).join('')+'</tbody></table></div>'}
    if(S.length)h+='<h2>'+(n?'Your first CV, line by line':'Your statements, line by line')+'</h2><p>'+ok+' of '+S.length+' are strong as they are.</p><div class="scr"><table><thead><tr><th>What your CV says</th><th>Verb</th><th>Number</th><th>Our advice</th></tr></thead><tbody>'+S.map(function(x){return '<tr><td width="46%">'+esc(x.t)+'</td><td class="mk">'+(x.verb?'Yes':'No')+'</td><td class="mk">'+(x.number?'Yes':'No')+'</td><td>'+ed(esc(advice(x)))+'</td></tr>'}).join('')+'</tbody></table></div>'+note('Coach\'s comment on the writing','Show one of their statements rewritten, or say what to change first.');
    h+='<h2>Your career timeline</h2>';
    if(T){h+='<p>Employers will count about <b>'+dur(T.total)+'</b> in work across '+T.jobs+(T.jobs===1?' dated job.':' dated jobs.')+'</p>'+(T.gaps.length?'<p>They may ask about '+(T.gaps.length===1?'this gap':'these gaps')+':</p><ul>'+T.gaps.map(function(g){return '<li>'+ym(g[0])+' to '+ym(g[1])+' ('+dur(g[1]-g[0]+1)+')</li>'}).join('')+'</ul><p>Prepare one honest sentence for each, such as study, family or travel.</p>':'<p>There are no gaps longer than three months between jobs.</p>')+(T.last>3?'<p>The most recent job ended in '+ym(Math.floor(new Date().getFullYear()*12+new Date().getMonth()-T.last))+'.</p>':'')}
    else h+='<p>Your jobs do not show a month and year at both ends, so the timeline could not be worked out. Add them in one style, such as "Mar 2021 – Present".</p>';
    h+='<h2>'+(n?'What was already working':'What is already working')+'</h2><ul>'+r.groups.map(function(g){return g.items.filter(function(c){return c.state==='ok'&&c.t}).map(function(c){return '<li>'+esc(c.t)+'</li>'}).join('')}).join('')+'</ul>';
    h+='<h2>Recommended next steps</h2>'+ed(steps(r,n,T,role),'Add your recommendations.');
    h+='<div class="txt"><h2>What the software reads</h2><p>This is the text a screening system takes from '+(n?'your new CV':'your CV')+', in the order it reads it.</p><pre>'+esc(top.text.replace(/\n{3,}/g,'\n\n').trim())+'</pre></div>';
    h+='<div class="end"><div><p><b>HatiMint Career and Professional Services</b></p><p>WhatsApp or call +254 702 337 830</p><p>sema@hatimintstudio.com</p><p>www.hatimintstudio.com/careers</p><p class="sm">Employers use many different screening systems, and none of them shares its score. This report measures what they have in common. It does not guarantee an interview.</p></div><img src="/careers/report/seal.svg" alt="HatiMint official seal" width="130" height="130"></div>';
    var A=$('r');A.innerHTML=h;A.hidden=false;$('bar').hidden=false;marks();A.scrollIntoView({block:'start'});
    document.title='HatiMint CV Report - '+name.replace(/[^\p{L}\p{N} ._-]/gu,'')}
  function marks(){document.querySelectorAll('.own').forEach(function(n){n.classList.toggle('off',!n.querySelector('[contenteditable]').textContent.trim())})}
  $('r').addEventListener('input',marks);
  // Paste as plain text, so copied styles do not enter the report.
  $('r').addEventListener('paste',function(e){if(e.target.closest('[contenteditable]')){e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))}});
  $('pr').addEventListener('click',async function(){var b=$('pr'),m=$('msg');marks();b.disabled=true;b.textContent='Preparing…';
    try{await HMPDF($('r'),document.title);m.textContent='Downloaded. Look in your Downloads folder for "'+document.title+'.pdf".'}catch(e){console.error(e);m.textContent='The download did not work. Please try again.'}
    b.disabled=false;b.textContent='Download'});
  $('f').addEventListener('submit',async function(e){e.preventDefault();var er=$('er'),b=$('go'),x=$('f1').files[0],y=$('f2').files[0];er.textContent='';
    if(!$('cn').value.trim()){er.textContent="Please add the client's name.";return $('cn').focus()}
    if(!x){er.textContent="Please choose the client's current CV.";return $('f1').focus()}
    if([x,y].some(function(q){return q&&!/\.(pdf|docx|txt)$/i.test(q.name)})){er.textContent='Please use a PDF, .docx or .txt file. Save older Word files as .docx first.';return}
    if(!$('r').hidden&&!confirm('Make a new report? Your comments on the current one will be lost.'))return;
    b.disabled=true;b.textContent='Reading…';
    try{var r=HMATS.analyse(await HMREAD(x),$('ad').value),n=y?HMATS.analyse(await HMREAD(y),$('ad').value):null;
      if(r.unreadable)er.textContent="Software cannot read the client's CV. It is probably a scan or a picture. Tell the client that, and ask for the original file.";
      else if(n&&n.unreadable)er.textContent='Software cannot read the revamped CV. Save it again as a PDF with real text.';
      else build(r,n)}
    catch(q){er.textContent='We could not open that file. Save it again as a PDF or .docx and try once more.'}
    b.disabled=false;b.textContent='Make the report'});
})();
