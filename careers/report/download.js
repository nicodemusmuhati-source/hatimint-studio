// Turns the report on screen, edits included, into a PDF file and downloads it. Made on this device.
(function(){
  var LIB='/careers/report/lib/',T='#1F6F78',N='#14213D',S='#8FD3C1',M='#E6F4EF',L='#cfe3db',W=515,ready;
  function load(){return ready||(ready=new Promise(function(a,b){var s=document.createElement('script');s.src=LIB+'pdfmake.min.js?v=1';s.onload=a;s.onerror=function(){ready=null;b()};document.head.append(s)}).then(async function(){
    var F=['DMSans_400Regular','DMSans_700Bold','DMSans_400Regular_Italic','Fraunces_700Bold'],v={};
    await Promise.all(F.map(async function(n){var b=new Uint8Array(await (await fetch(LIB+n+'.ttf?v=2')).arrayBuffer()),t='';for(var i=0;i<b.length;i+=8192)t+=String.fromCharCode.apply(null,b.subarray(i,i+8192));v[n+'.ttf']=btoa(t)}));
    pdfMake.vfs=v;pdfMake.fonts={DM:{normal:F[0]+'.ttf',bold:F[1]+'.ttf',italics:F[2]+'.ttf',bolditalics:F[1]+'.ttf'},Fr:{normal:F[3]+'.ttf',bold:F[3]+'.ttf',italics:F[3]+'.ttf',bolditalics:F[3]+'.ttf'}}}))}
  var svg={};// The seal with today's date inside it, in red ink, as on receipts.
  async function dated(){var m=new Image();m.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(await art('/careers/report/seal.svg'));await new Promise(function(a,b){m.onload=a;m.onerror=b});var c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=640;x.drawImage(m,0,0,640,640);try{await document.fonts.load('700 30px "DM Sans"')}catch(e){}x.fillStyle='#C0282D';x.globalAlpha=.92;x.font='700 30px "DM Sans",sans-serif';x.textAlign='center';try{x.letterSpacing='3px'}catch(e){}x.fillText(new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}).replace('Sept','Sep').toUpperCase(),320,392);return c.toDataURL('image/png')}
  async function art(u){return svg[u]||(svg[u]=await (await fetch(u)).text())}
  // Inline text, keeping bold words and line breaks.
  function runs(n,b){var o=[];n.childNodes.forEach(function(c){if(c.nodeType===3){var t=c.data.replace(/[\u2010\u2011]/g,'-').replace(/\s+/g,' ');if(t)o.push({text:t,bold:b})}else if(c.nodeName==='BR')o.push({text:'\n'});else if(c.nodeType===1){if(/^(DIV|P)$/.test(c.nodeName)&&o.length)o.push({text:'\n'});o=o.concat(runs(c,b||/^(B|STRONG|TH|DT)$/.test(c.nodeName)))}});return o}
  function hasList(n){return n.querySelector&&n.querySelector('ul,ol')}
  function flow(n){var o=[],line=[];function end(){if(line.length){o.push({text:line,margin:[0,0,0,4]});line=[]}}n.childNodes.forEach(function(c){if(c.nodeType===1&&(/^(UL|OL)$/.test(c.nodeName)||hasList(c))){end();o=o.concat(/^(UL|OL)$/.test(c.nodeName)?[list(c)]:flow(c))}else if(c.nodeType===1&&/^(DIV|P)$/.test(c.nodeName)){end();line=runs(c);end()}else{var d=document.createElement('span');d.append(c.cloneNode(true));line=line.concat(runs(d))}});end();return o}
  function list(n){var q={margin:[0,2,0,8]};q[n.nodeName==='OL'?'ol':'ul']=[].filter.call(n.children,function(l){return l.textContent.trim()}).map(function(l){return{text:runs(l),margin:[0,0,0,4]}});return q}
  function bar(p){return{svg:'<svg xmlns="http://www.w3.org/2000/svg" width="180" height="8"><rect width="180" height="8" rx="4" fill="#d3e8e0"/><rect width="'+Math.max(1,p*1.8)+'" height="8" rx="4" fill="'+T+'"/></svg>',margin:[0,4,0,0]}}
  function table(n){
    var h=n.tHead?[].map.call(n.tHead.rows[0].cells,function(c){return{text:c.textContent,bold:true}}):null,b=[].map.call(n.tBodies[0].rows,function(r){return[].map.call(r.cells,function(c){var i=c.querySelector('.bar i');return i?bar(parseFloat(i.style.width)):{text:runs(c),bold:c.matches('.pr,.mk')}})}),k=b[0].length,f=h?h[0].text:'',w=f==='Priority'?[48,'*','*']:f==='What your CV says'?(k===5?['*',26,42,56,152]:['*',28,44,190]):f==='The job asks for'?(k===4?['*',52,52,178]:['*',62,205]):f==='Your first CV said'?['*',200,120]:f==='Your CV says'?['*',235]:f==='Who reads it'?(k===4?[105,'*',44,96]:[105,'*',96]):f==='A strong summary'?(k===3?['*',70,60]:['*',60]):f==='What we measured'?['*',62,62,52]:f==='Keyword'&&k===4?['*',80,60,60]:k===3&&!h?['*',180,36]:['*',88,88];
    return{table:{headerRows:h?1:0,dontBreakRows:true,keepWithHeaderRows:1,widths:w.slice(0,k),body:(h?[h]:[]).concat(b)},layout:{hLineWidth:function(i,t){return i===0?0:(h&&i===1?1.2:.6)},vLineWidth:function(){return 0},hLineColor:function(i){return h&&i===1?T:L},paddingLeft:function(i){return i?8:0},paddingRight:function(){return 4},paddingTop:function(){return 5},paddingBottom:function(){return 5}},margin:[0,4,0,10]}}
  function box(inner,m){return{table:{widths:['*'],dontBreakRows:true,body:[[{stack:inner,margin:[10,8,10,8]}]]},layout:{defaultBorder:false,fillColor:function(){return M}},margin:m||[0,8,0,8]}}
  var rule=function(){return{canvas:[{type:'line',x1:0,y1:0,x2:W,y2:0,lineWidth:2,lineColor:S}],margin:[0,12,0,12]}};
  async function walk(n){
    var out=[];
    for(const c of n.children){var t=c.nodeName;
      if(c.matches('.cv')){var sc=c.querySelector('text').textContent,d=c.querySelectorAll('dd'),k=2*Math.PI*70;
        out.push({columns:[{width:'*',stack:[{svg:await art('/careers/img/logo.svg'),width:150,margin:[0,0,0,18]},{text:c.querySelector('h1').textContent,font:'Fr',fontSize:27,margin:[0,0,0,10]}].concat([].map.call(c.querySelectorAll('dt'),function(q,i){return{columns:[{width:88,text:q.textContent,bold:true},{width:'*',text:d[i].textContent}],margin:[0,0,0,3]}}))},
          {width:118,svg:'<svg xmlns="http://www.w3.org/2000/svg" width="118" height="118" viewBox="0 0 168 168"><circle cx="84" cy="84" r="70" fill="none" stroke="#d3e8e0" stroke-width="15"/><circle cx="84" cy="84" r="70" fill="none" stroke="'+T+'" stroke-width="15" stroke-dasharray="'+(k*sc/100)+' '+k+'" transform="rotate(-90 84 84)"/><text x="84" y="92" text-anchor="middle" font-family="Fr" font-size="50" fill="'+N+'">'+sc+'</text><text x="84" y="113" text-anchor="middle" font-family="DM" font-size="14" fill="'+N+'">out of 100</text></svg>'}]},rule())}
      else if(c.matches('.off'))continue;
      else if(c.matches('.note'))out.push(box([{text:c.querySelector('b').textContent,bold:true,margin:[0,0,0,3]}].concat(flow(c.querySelector('[contenteditable]')))));
      else if(c.matches('.asp')){var ps=c.querySelectorAll('p'),pc=parseFloat(c.querySelector('.bar i').style.width);out.push({table:{widths:['*'],dontBreakRows:true,body:[[{margin:[10,9,10,7],stack:[{columns:[{width:'*',text:c.querySelector('h3').textContent,font:'Fr',fontSize:13},{width:'auto',text:runs(c.querySelector('.ah b'),true)}]},{svg:'<svg xmlns="http://www.w3.org/2000/svg" width="490" height="6"><rect width="490" height="6" rx="3" fill="#d3e8e0"/><rect width="'+pc*4.9+'" height="6" rx="3" fill="'+T+'"/></svg>',margin:[0,5,0,7]}].concat([].map.call(ps,function(p){return{text:runs(p),margin:[0,0,0,4]}}))}]]},layout:{hLineColor:function(){return L},vLineColor:function(){return L}},margin:[0,0,0,9]})}
      else if(c.matches('.ba'))out.push({table:{widths:['*','*','*'],body:[[].map.call(c.children,function(q,i){return{stack:[{text:q.querySelector('b').textContent,font:'Fr',fontSize:27},{text:q.lastChild.textContent}],alignment:'center',margin:[0,8,0,8],fillColor:i===2?M:null}})]},layout:{hLineColor:function(){return S},vLineColor:function(){return S}},margin:[0,0,0,10]});
      else if(c.matches('.end'))out.push({unbreakable:true,stack:[rule(),{columns:[{width:'*',stack:[].map.call(c.querySelectorAll('p'),function(p){return{text:runs(p),fontSize:p.matches('.sm')?8.5:10.5,color:p.matches('.sm')?'#4a5a6b':N,margin:[0,p.matches('.sm')?6:0,24,2]}})},{width:88,image:await dated()}]}]});
      else if(c.matches('.txt')){var q=await walk(c);if(q.length)q[0].pageBreak='before';out=out.concat(q)}
      else if(t==='H2')out.push({text:c.textContent,style:'h2',headlineLevel:1});
      else if(t==='H3')out.push({text:c.textContent,bold:true,fontSize:12,margin:[0,8,0,4],headlineLevel:1});
      else if(t==='TABLE')out.push(table(c));
      else if(t==='PRE')out.push({text:c.textContent,fontSize:8.6,lineHeight:1.25,color:'#2b3850'});
      else if(t==='UL'||t==='OL')out.push(list(c));
      else if(c.matches('.scr'))out=out.concat(await walk(c));
      else if(c.matches('.lead'))out.push({text:runs(c),fontSize:12.5,margin:[0,0,0,6]});
      else if(hasList(c))out=out.concat(flow(c));
      else if(c.textContent.trim())out.push({text:runs(c),margin:[0,0,0,6]})}
    return out}
  window.HMPDF=async function(article,name,only){
    await load();var body=await walk(article);
    var def={pageSize:'A4',pageMargins:[40,42,40,46],info:{title:name,author:'HatiMint Career and Professional Services'},defaultStyle:{font:'DM',fontSize:10.5,lineHeight:1.25,color:N},styles:{h2:{font:'Fr',fontSize:18,margin:[0,18,0,7]}},content:body,
      pageBreakBefore:function(n,rest){return n.headlineLevel===1&&n.startPosition&&n.startPosition.top>690},
      footer:function(i,k){return{text:'HatiMint Career and Professional Services  ·  www.hatimintstudio.com/careers  ·  '+i+' of '+k,alignment:'center',fontSize:8,color:'#4a5a6b',margin:[0,14,0,0]}}};
    var blob=await new Promise(function(a,b){try{pdfMake.createPdf(def).getBlob(a)}catch(e){b(e)}});if(only)return blob;var u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download=name+'.pdf';document.body.append(l);l.click();l.remove();setTimeout(function(){URL.revokeObjectURL(u)},6e4)};
})();
