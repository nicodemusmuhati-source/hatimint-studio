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
    var doc=await P.getDocument({data:new Uint8Array(buf),isEvalSupported:false}).promise,out={lines:[],columns:false,pages:doc.numPages};
    for(var i=1;i<=Math.min(doc.numPages,12);i++){var p=await doc.getPage(i),r=HMATS.pdfPage((await p.getTextContent()).items,p.view[2]-p.view[0]);out.lines=out.lines.concat(r.lines,['']);out.columns=out.columns||r.columns;if(i===1)out.big=r.big}
    doc.destroy();return out}
  window.HMREAD=read;
})();
