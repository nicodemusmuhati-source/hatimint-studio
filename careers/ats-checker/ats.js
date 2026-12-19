// The page around engine.js: opens the file in this browser, shows the report. Nothing is uploaded.
(function(){
  var $=function(i){return document.getElementById(i)},LIB='/careers/ats-checker/lib/',f=$('af'),inp=$('a1'),pick=null,busy=false;
  function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!==undefined)n.textContent=x;return n}
  function err(t){$('ae').textContent=t}
  function choose(x){err('');if(!x)return;pick=null;$('an').hidden=true;if(/\.(jpe?g|png|heic|webp)$/i.test(x.name))return err('That is a picture, and screening software cannot read pictures. Please choose the PDF or Word file.');if(/\.(doc|pages|odt|rtf)$/i.test(x.name))return err('Please save that file as a PDF or .docx first, then choose it here.');if(!/\.(pdf|docx|txt)$/i.test(x.name))return err('Please choose a PDF, .docx or .txt file.');if(x.size>15e6)return err('That file is larger than 15 MB. Please choose a smaller copy.');pick=x;$('an').textContent=x.name;$('an').hidden=false}
  inp.addEventListener('change',function(){choose(inp.files[0]);inp.value=''});
  var up=$('au');['dragover','dragleave','drop'].forEach(function(v){up.addEventListener(v,function(e){e.preventDefault();up.classList.toggle('on',v==='dragover');if(v==='drop')choose(e.dataTransfer.files[0])})});
  function script(u){return new Promise(function(a,b){if(window.mammoth)return a();var s=document.createElement('script');s.src=u;s.onload=a;s.onerror=b;document.head.append(s)})}
  async function read(x){
    var buf=await x.arrayBuffer();
    if(/\.txt$/i.test(x.name))return{lines:new TextDecoder().decode(buf).split(/\r?\n/)};
    if(/\.docx$/i.test(x.name)){await script(LIB+'mammoth.browser.min.js?v=1');
      var h=(await mammoth.convertToHtml({arrayBuffer:buf},{convertImage:mammoth.images.imgElement(function(){return Promise.resolve({src:''})})})).value,d=new DOMParser().parseFromString(h,'text/html'),L=[];
      d.querySelectorAll('br').forEach(function(b){b.replaceWith('\n')});
      d.body.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li').forEach(function(n){if(n.matches('li')){var c=n.cloneNode(true);c.querySelectorAll('ul,ol').forEach(function(q){q.remove()});L.push('• '+c.textContent.trim())}else if(!n.closest('li'))n.textContent.split('\n').forEach(function(q){L.push(q)})});
      return{lines:L,tables:d.querySelectorAll('table').length}}
    var P=await import(LIB+'pdf.min.mjs');P.GlobalWorkerOptions.workerSrc=LIB+'pdf.worker.min.mjs';
    var doc=await P.getDocument({data:new Uint8Array(buf),isEvalSupported:false}).promise,out={lines:[],columns:false,pages:doc.numPages};
    for(var i=1;i<=Math.min(doc.numPages,12);i++){var p=await doc.getPage(i),r=HMATS.pdfPage((await p.getTextContent()).items,p.view[2]-p.view[0]);out.lines=out.lines.concat(r.lines,['']);out.columns=out.columns||r.columns;if(i===1)out.big=r.big}
    doc.destroy();return out}
  function chips(id,list){var u=$(id);u.textContent='';list.forEach(function(x){u.append(el('li','',x))});u.parentNode.hidden=!list.length}
  function show(r,name,sample){
    $('rb').hidden=!!r.unreadable;$('ru').hidden=!r.unreadable;
    var w=$('rw'),say;
    if(r.unreadable){say='The free ATS check could not read my CV.'}
    else{
      var s=r.score;$('rs').textContent=s;$('rg').style.setProperty('--v',s);
      $('rh').textContent=s>=70&&r.groups[0].pct<75?'Good writing, but the layout may confuse software.':s>=85?'Strong. Software can read this CV.':s>=70?'Good, with a few things to fix.':s>=50?'Readable, but it is holding you back.':'This CV needs work before you apply.';
      $('rn').textContent=name+(r.pages?', '+r.pages+(r.pages===1?' page':' pages'):'')+', '+r.words+' words';
      var b=$('rc');b.textContent='';r.groups.forEach(function(g){var l=el('li'),t=el('div','rl');t.append(el('span','',g.t),el('b','',g.pct+'%'));var k=el('div','rk');k.append(el('i'));k.firstChild.style.width=g.pct+'%';l.append(t,k);b.append(l)});
      var x=$('rf');x.textContent='';r.fixes.forEach(function(c){var l=el('li');l.append(el('b','',c.t),el('p','',c.fix));x.append(l)});$('rfw').hidden=!r.fixes.length;
      var o=$('ro');o.textContent='';r.groups.forEach(function(g){g.items.forEach(function(c){if(c.state==='ok'&&c.t)o.append(el('li','',c.t))})});
      $('rm').hidden=!r.match;if(r.match){$('rp').textContent=r.match.pct+'%';chips('rmh',r.match.hit);chips('rmm',r.match.miss)}
      var d=$('rd');d.textContent='';[['Name',r.found.name],['Email',r.found.email],['Phone',r.found.phone],['Sections',r.found.sections.join(', ')]].forEach(function(q){var v=el('div');v.append(el('dt','',q[0]),el('dd','',q[1]||'Not found'));d.append(v)});
      $('rt').textContent=r.text.replace(/\n{3,}/g,'\n\n').trim();
      say='I would like a CV revamp. My CV scored '+s+' out of 100 on the free ATS check.'+(r.match?' It matched '+r.match.pct+'% of the job advert.':'');
    }
    if(sample)say='I would like a CV revamp.';
    w.href='https://wa.me/254702337830?text='+encodeURIComponent('Hello HatiMint Careers, '+say);
    window.hmCV=sample?null:pick;
    $('res').hidden=false;$('rtop').focus({preventScroll:true});$('res').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
  }
  async function go(x,sample){
    if(busy)return;busy=true;err('');var b=$('ag');b.disabled=true;b.textContent='Reading your CV…';
    try{var d=await read(x);show(HMATS.analyse(d,$('a2').value),sample?'Sample CV':x.name,sample)}
    catch(e){err(e&&e.name==='PasswordException'?'That PDF is locked with a password. Employers cannot open it either, so please save a copy without one.':'We could not open that file. Please save the CV again as a PDF or .docx and choose the new copy.')}
    busy=false;b.disabled=false;b.textContent='Check my CV'}
  f.addEventListener('submit',function(e){e.preventDefault();if(!pick){err('Please choose your CV first.');inp.focus();return}go(pick)});
  $('as').addEventListener('click',function(){fetch('/careers/samples/cv/HatiMint_Sample_Registered_Nurse_LightBlue.pdf').then(function(r){return r.blob()}).then(function(b){go(new File([b],'Sample CV.pdf'),true)}).catch(function(){err('The sample did not load. Please try again.')})});
  $('ra').addEventListener('click',function(){$('res').hidden=true;f.scrollIntoView({block:'center'});inp.focus({preventScroll:true})});
})();
