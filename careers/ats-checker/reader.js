// Opens a PDF, Word or text file in this browser and returns its lines for engine.js.
(function(){
  var LIB='/careers/ats-checker/lib/';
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
    var doc=await P.getDocument({data:new Uint8Array(buf),isEvalSupported:false}).promise,out={lines:[],columns:false,pages:doc.numPages},G=[];
    for(var i=1;i<=Math.min(doc.numPages,12);i++){var p=await doc.getPage(i),r=HMATS.pdfPage((await p.getTextContent()).items,p.view[2]-p.view[0]);out.lines=out.lines.concat(r.lines,['']);G.push(r);out.columns=out.columns||r.columns;if(i===1)out.big=r.big}
    // With side-by-side columns, the writing is judged in the order a person reads it: the main column of every page, then the other.
    if(out.columns){var cut=0,A=[],B=[];G.forEach(function(r){cut=r.cut||cut;if(!cut){var f=G.filter(function(q){return q.cut})[0];cut=f.cut}var q=r.split(cut);A=A.concat(q.main,['']);B=B.concat(q.side,[''])});out.flow=A.concat(B)}
    doc.destroy();return out}
  window.HMREAD=read;
  // A job description chosen as a file: its text goes into the advert box, where it can be checked and edited.
  window.HMJOB=function(inp,box,say){inp.addEventListener('change',async function(){var x=inp.files[0];inp.value='';if(!x)return;
    if(!/\.(pdf|docx|txt)$/i.test(x.name))return say('Please use a PDF, .docx or .txt file for the job description, or paste its text into the box.');
    say('Reading the job description…');
    try{var d=await read(x),o=[];d.lines.forEach(function(l){l=l.trim();var p=o[o.length-1];if(p&&l&&/^[a-z(&]/.test(l)&&!/[.:]$/.test(p))o[o.length-1]=p+' '+l;else o.push(l)});var t=o.join('\n').replace(/\n{3,}/g,'\n\n').trim();
      if(t.split(/\s+/).length<15)return say('We found almost no text in that job description. It may be a picture, so please paste the text into the box.');
      box.value=t;box.dispatchEvent(new Event('input',{bubbles:true}));say('Added from '+x.name+'. You can edit the text above.')}
    catch(e){say('We could not open that job description. Please paste its text into the box.')}})};
})();
