// Invoices and receipts for HatiMint Studio. The form, records and PDFs come from /careers/cv-maker/books.js. A client is kept from their first invoice on.
(function(){
  var $=function(i){return document.getElementById(i)},cur='',list=[];
  function el(t,p,kids){var n=document.createElement(t);Object.keys(p||{}).forEach(function(k){if(k==='on')Object.keys(p.on).forEach(function(e){n.addEventListener(e,p.on[e])});else if(k in n&&k!=='list')n[k]=p[k];else n.setAttribute(k,p[k])});[].concat(kids||[]).forEach(function(c){if(c!=null)n.append(c)});return n}
  function btn(t,fn,c){return el('button',{type:'button',className:c||'',textContent:t,on:{click:fn}})}
  function say(t){$('say').textContent=t||'';$('say').hidden=!t}
  function give(b,n){var u=URL.createObjectURL(b),a=el('a',{href:u,download:n});document.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},6e4)}
  function box(t,kids){$('dh').textContent=t;$('db').replaceChildren.apply($('db'),kids.concat([el('div',{className:'row'},[btn('Close',function(){$('dlg').close()})])]));if(!$('dlg').open)$('dlg').showModal()}
  // Starting texts. Everything can be changed on the form.
  var SERVICES=[{n:'Website',item:'Website Package',amount:15000,points:['Website design with several pages, for phones and computers','Domain name purchase','Hosting','Website management']},{n:'Brand identity',item:'Brand Identity Design',points:['Logo design','Letterhead and business card design','Stamp and seal design']},{n:'Professional portfolio',item:'Professional Portfolio',points:['Portfolio website with project pages, for phones and computers','PDF version to send or print']},{n:'Print',item:'Design and Print',points:['Artwork design','Printing']},{n:'Branded wear',item:'Branded Wear',points:['Artwork and logo placement','Printing or embroidery']},{n:'Branded gifts',item:'Branded Gifts',points:['Artwork and logo placement','Printing']},{n:'Digital marketing',item:'Digital Marketing',points:['Social media posts and designs']},{n:'Events',item:'Event Branding',points:['Design and print for the event']},{n:'Something else',item:'',points:[]}];
  function fresh(){return'S'+Array.from(crypto.getRandomValues(new Uint8Array(12)),function(x){return x.toString(16).padStart(2,'0')}).join('')}
  function fill(){var w=$('who');w.replaceChildren.apply(w,(list.some(function(c){return c.id===cur})?[]:[el('option',{value:cur},'New client')]).concat(list.map(function(c){return el('option',{value:c.id},c.name)})));w.value=cur}
  function open(id){cur=id||fresh();fill();HMBOOK.draw({id:cur,d:{name:'',city:'',phone:'',email:''},services:SERVICES,made:load,el:el,btn:btn,say:say,give:give,box:box},$('money'))}
  async function load(){var a=await fetch('/careers/cv-maker/books/studio');if(a.status===401)return location.reload();if(!a.ok)throw 0;var seen={};list=[];(await a.json()).docs.forEach(function(r){if(!seen[r.cv]){seen[r.cv]=1;list.push({id:r.cv,name:r.name})}});fill()}
  $('who').addEventListener('change',function(){say('');open($('who').value)});$('new').addEventListener('click',function(){say('');open('')});
  load().then(function(){open('')}).catch(function(){$('money').replaceChildren(el('p',{},'The records could not be loaded. Reload the page and try again.'))});
})();
