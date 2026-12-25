// The HatiMint design store. Each design turns the same CV data into a pdfmake document, so the preview, the thumbnails and the download are one and the same.
(function(){
  var R='/careers/report/lib/',C='/careers/cv-maker/lib/',vfs={},lib;
  var FONT={DM:[R+'DMSans_400Regular',R+'DMSans_700Bold',R+'DMSans_400Regular_Italic'],Source:[C+'SourceSans3_400Regular',C+'SourceSans3_700Bold',C+'SourceSans3_400Regular_Italic'],Garamond:[C+'EBGaramond_400Regular',C+'EBGaramond_700Bold',C+'EBGaramond_400Regular_Italic'],Lora:[C+'Lora_400Regular',C+'Lora_700Bold',C+'Lora_400Regular'],Mont:[C+'Montserrat_700Bold',C+'Montserrat_700Bold',C+'Montserrat_700Bold'],Fraunces:[R+'Fraunces_700Bold',R+'Fraunces_700Bold',R+'Fraunces_700Bold']};
  var COLOURS={sky:['Light blue','#4F7FAF','#D7E6F5','#EEF4FA','#8FB3DA'],slate:['Slate blue','#3E5C76','#E9EFF4'],navy:['Soft navy','#1F2E4D','#E6ECF4','#E6ECF4','#8593B5'],sage:['Sage','#4F6B5C','#EAF0EC'],teal:['Mint teal','#1F6F78','#E6F1F1'],stone:['Stone','#6B6256','#F2EFEA'],sand:['Sand','#7A5C14','#F5F0E4'],plum:['Dusty plum','#6A4C5C','#F3EDF0'],charcoal:['Charcoal','#333A42','#EEF0F2']};
  var STORE=[
    // The three versions every client receives.
    {id:'horizon',n:'Light Blue',f:'On our website: the nurse, engineer, graduate and PE teacher samples',ic:1,tags:1,big:1,k:'side',side:'right',head:'band',hf:'Lora',bf:'DM',col:'sky',h:'rule',chips:1,rc:1,black:1,base:1},
    {id:'anchor',n:'Navy',f:'On our website: the Olivia Rose Bennett, accountant and developer samples',ic:1,k:'side',side:'left',mono:1,hf:'Mont',bf:'Source',col:'navy',h:'rule',caps:1,rc:1,gold:1,base:1},
    {id:'plain',n:'Plain ATS',f:'On our website: the ATS version of every sample',k:'one',head:'left',hf:'Source',bf:'Source',col:'charcoal',h:'rule',ats:1,base:1},
    // Two columns
    {id:'signet',n:'Signet',f:'Spaced capitals, fine lines and a personal seal',k:'side',side:'left',head:'sig',sig:1,line:1,ic:1,rc:1,sw:158,hf:'Garamond',bf:'Garamond',col:'charcoal',h:'over',size:1.1},
    {id:'canopy',n:'Canopy',f:'Name across the top, side notes below a fine line',k:'side',side:'right',head:'center',line:1,hf:'Lora',bf:'Source',col:'sage',h:'rule'},
    {id:'keystone',n:'Keystone',f:'A tinted column that frames your story',k:'side',side:'left',head:'band',hf:'Fraunces',bf:'Source',col:'sand',h:'rule'},
    {id:'linen',n:'Linen',f:'Photo or initials on the right, soft and modern',k:'side',side:'right',mono:1,hf:'Fraunces',bf:'DM',col:'stone',h:'plain',tags:1},
    {id:'harbour',n:'Harbour',f:'Bold name, wide side column for skills and training',k:'side',side:'right',head:'split',sw:184,hf:'Mont',bf:'Source',col:'slate',h:'mark'},
    {id:'atrium',n:'Atrium',f:'Elegant and formal, with a quiet left column',k:'side',side:'left',head:'center',line:1,hf:'Garamond',bf:'Garamond',col:'plum',h:'rule',size:1.1},
    {id:'cedar',n:'Cedar',f:'Left column with skill tags and clear bars',k:'side',side:'left',mono:1,hf:'Lora',bf:'DM',col:'sage',h:'bar',tags:1},
    {id:'pavilion',n:'Pavilion',f:'A full-width header over two balanced columns',k:'side',side:'right',head:'band',sw:196,hf:'Mont',bf:'DM',col:'teal',h:'rule',caps:1,rc:1},
    {id:'lantern',n:'Lantern',f:'Warm serif headings and a slim left column',k:'side',side:'left',head:'left',sw:146,hf:'Fraunces',bf:'Source',col:'charcoal',h:'mark'},
    {id:'veranda',n:'Veranda',f:'A floating panel on the right with skill tags',k:'side',side:'right',mono:1,panel:1,hf:'Lora',bf:'DM',col:'teal',h:'under',tags:1,ic:1},
    {id:'alcove',n:'Alcove',f:'A rounded panel on the left and warm headings',k:'side',side:'left',mono:1,panel:1,hf:'Fraunces',bf:'Source',col:'sand',h:'lead',ic:1},
    {id:'boulevard',n:'Boulevard',f:'Initials beside the name, then two wide columns',k:'side',side:'right',head:'seal',sw:204,hf:'Mont',bf:'DM',col:'slate',h:'under'},
    {id:'gable',n:'Gable',f:'Open and airy, with no shading at all',k:'side',side:'left',head:'split',line:1,hf:'DM',bf:'DM',col:'charcoal',h:'lead'},
    {id:'mosaic',n:'Mosaic',f:'Solid section labels and skill tags under a wide header',k:'side',side:'right',head:'band',hf:'Mont',bf:'Source',col:'plum',h:'pill',tags:1},
    {id:'orchard',n:'Orchard',f:'A bar of colour on top and a bookish serif',k:'side',side:'left',head:'center',line:1,topbar:1,hf:'Garamond',bf:'Garamond',col:'sage',h:'lead',size:1.1},
    // One column
    {id:'meridian',n:'Meridian',f:'Classic and centred, for formal employers',k:'one',head:'center',hf:'Garamond',bf:'Garamond',col:'charcoal',h:'twin',size:1.12},
    {id:'timeline',n:'Timeline',f:'Dates on the left, so the path is clear',k:'rail',head:'left',hf:'DM',bf:'DM',col:'teal',h:'plain'},
    {id:'statement',n:'Statement',f:'Puts the philosophy in the spotlight',k:'one',head:'split',box:1,hf:'Fraunces',bf:'DM',col:'plum',h:'rule'},
    {id:'ledger',n:'Ledger',f:'Neat labels beside each section',k:'label',head:'left',hf:'Mont',bf:'Source',col:'stone',h:'none'},
    {id:'quill',n:'Quill',f:'Warm headings with a small mark',k:'one',head:'left',hf:'Fraunces',bf:'DM',col:'teal',h:'mark'},
    {id:'scholar',n:'Scholar',f:'Education first, for teachers and academics',k:'one',head:'center',hf:'Lora',bf:'Garamond',col:'navy',h:'rule',edu:1,size:1.1},
    {id:'compact',n:'Compact',f:'Skills up front and more on every page',k:'one',head:'split',hf:'Source',bf:'Source',col:'slate',h:'bar',grid:1,size:.97},
    {id:'margin',n:'Margin',f:'A slim band of colour down the edge',k:'one',head:'left',edge:1,hf:'Fraunces',bf:'DM',col:'sage',h:'under'},
    {id:'marquee',n:'Marquee',f:'A wide tinted header with contact icons',k:'one',head:'band',ic:1,big:1,rc:1,black:1,hf:'Lora',bf:'DM',col:'sky',h:'lead',size:.95},
    {id:'crest',n:'Crest',f:'Initials or a photo beside the name, with gold lines',k:'one',head:'seal',hf:'Mont',bf:'Source',col:'navy',h:'rule',caps:1,rc:1,gold:1},
    {id:'chapter',n:'Chapter',f:'Solid labels that make each part easy to find',k:'one',head:'strip',hf:'Mont',bf:'Source',col:'teal',h:'pill'},
    {id:'cameo',n:'Cameo',f:'A fine border around a centred, classic page',k:'one',head:'center',frame:1,hf:'Garamond',bf:'Garamond',col:'plum',h:'lead',size:1.1},
    {id:'pathway',n:'Pathway',f:'Dates on the left under a contact strip',k:'rail',head:'strip',topbar:1,hf:'Fraunces',bf:'Source',col:'stone',h:'lead'}];
  function script(u){return new Promise(function(a,b){var s=document.createElement('script');s.src=u;s.onload=a;s.onerror=b;document.head.append(s)})}
  async function fonts(names){
    if(!window.pdfMake)await (lib=lib||script(R+'pdfmake.min.js?v=1'));
    await Promise.all(names.map(function(n){return Promise.all(FONT[n].map(async function(u){var k=u.split('/').pop()+'.ttf';if(vfs[k])return;var b=new Uint8Array(await (await fetch(u+'.ttf?v=2')).arrayBuffer()),t='';for(var i=0;i<b.length;i+=8192)t+=String.fromCharCode.apply(null,b.subarray(i,i+8192));vfs[k]=btoa(t);try{var ff=new FontFace('hm'+k.replace(/\W/g,''),b.buffer);await ff.load();document.fonts.add(ff)}catch(e){}}))}));
    pdfMake.vfs=vfs;pdfMake.fonts={};Object.keys(FONT).forEach(function(n){var q=FONT[n].map(function(u){return u.split('/').pop()+'.ttf'});if(q.every(function(k){return vfs[k]}))pdfMake.fonts[n]={normal:q[0],bold:q[1],italics:q[2],bolditalics:q[1]}})}
  var pen;function wide(t,k,size){pen=pen||document.createElement('canvas').getContext('2d');pen.font='100px hm'+(k+'.ttf').replace(/\W/g,'');return pen.measureText(t).width*size/100}
  // Small line icons for place, phone, email and link.
  var ICON={city:'<path d="M20 10c0 5-5.500 10.200-7.400 11.800a1 1 0 0 1-1.200 0C9.500 20.200 4 15 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',phone:'<path d="M22 16.900v3a2 2 0 0 1-2.200 2 19.800 19.800 0 0 1-8.600-3.100 19.500 19.500 0 0 1-6-6A19.800 19.800 0 0 1 2.100 4.200 2 2 0 0 1 4.100 2h3a2 2 0 0 1 2 1.700c.1 1 .4 1.900.7 2.800a2 2 0 0 1-.5 2.100L8.100 9.900a16 16 0 0 0 6 6l1.300-1.300a2 2 0 0 1 2.100-.4c.9.3 1.800.6 2.800.7a2 2 0 0 1 1.700 2z"/>',email:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-9 5.700a2 2 0 0 1-2 0L2 7"/>',link:'<path d="M10 13a5 5 0 0 0 7.500.5l3-3a5 5 0 0 0-7-7l-1.700 1.700"/><path d="M14 11a5 5 0 0 0-7.500-.5l-3 3a5 5 0 0 0 7 7l1.700-1.700"/>'};
  var icon=function(k,c,w){return{svg:'<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g fill="none" stroke="'+c+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+ICON[k]+'</g></svg>',width:w}};
  // Plain, consistent characters: every font has them and every ATS can read them.
  function tidy(t){return String(t==null?'':t).replace(/[\u2010\u2011\u00ad]/g,function(c){return c==='\u00ad'?'':'-'}).replace(/[\u00a0\u2000-\u200a\u202f\u205f]/g,' ').replace(/[\u200b-\u200f\u2060\ufeff]/g,'').replace(/\u2212/g,'-').replace(/[\u201c\u201d]/g,'"').replace(/\u2018/g,'\u2019').replace(/(^|[\s(])(\d{1,2})\s?-\s?(\d{1,2})(?=[\s,.;)]|$)/g,'$1$2\u2013$3').replace(/\b((?:19|20)\d\d)\s?-\s?((?:19|20)\d\d)\b/g,'$1\u2013$2').replace(/ {2,}/g,' ').replace(/[^\n\x20-\u024f\u1e80-\u1ef9\u2010-\u2027\u2039\u203a\u20a0-\u20bf\u2122\u2192]/g,'')}
  function deep(x){if(typeof x==='string')return x.slice(0,5)==='data:'?x:tidy(x);if(Array.isArray(x))return x.map(deep);if(x&&typeof x==='object'){var o={};Object.keys(x).forEach(function(k){o[k]=deep(x[k])});return o}return x}
  var has=function(x){return Array.isArray(x)?x.some(function(y){return typeof y==='string'?y.trim():y&&Object.keys(y).some(function(k){return Array.isArray(y[k])?has(y[k]):String(y[k]||'').trim()})}):!!String(x||'').trim()},clean=function(l){return (l||[]).filter(function(x){return String(x).trim()})};
  var dates=function(j){return [j.f,j.to].filter(function(x){return x&&x.trim()}).join(' – ')};
  function build(d,D,colour,k,opt,tight){
    var g=tight||1,HD=function(k){return head(d,k)};
    var P=COLOURS[colour]||COLOURS[D.col],A=D.ats?'#111111':P[1],T=P[2],T2=P[3]||P[2],LN=P[4]||P[1],ink=D.ats?'#111111':'#1d2430',soft=D.ats?'#222222':'#4a5362',s=(D.size||1)*k,z=function(n){return Math.round(n*s*100)/100},W=595,PH=opt&&opt.high||841.89,mx=D.k==='side'?38:46,base=z(10),sideW=D.sw||(D.side==='left'?158:164),gold=D.gold&&A==='#1F2E4D';
    var full=W-mx*2,mainW=D.k==='side'?full-sideW-(D.line?12:26):D.k==='rail'?full-100:D.k==='label'?full-112:full;
    function H(t,w,side){
      if(D.k==='rail'&&!side)w=full;
      var tx={text:D.caps||side||D.h==='plain'||D.k==='label'?t.toUpperCase():t,font:side&&D.ic&&D.hf==='Lora'?D.bf:D.hf,bold:D.black&&!side?D.hf!=='Lora':true,color:D.black?'#111111':A,fontSize:z(side?(D.ic?8.6:9):D.big?15:D.caps||D.h==='plain'?10.6:D.ats?11.5:13.4),characterSpacing:D.ats?0:D.ic&&(side||D.caps)?.8:(D.caps||side||D.h==='plain')?.35:0};
      if(D.ats)tx.text=t.toUpperCase();
      var ln=function(y,lw,c){return{canvas:[{type:'line',x1:0,y1:y,x2:w,y2:y,lineWidth:lw,lineColor:c||(gold&&!side?'#C9A961':A)}]}},m=[0,0,0,z(5)];
      if(D.h==='bar'&&!side)return{table:{widths:['*'],body:[[Object.assign(tx,{fontSize:z(10.6),margin:[6,2,0,2]})]]},layout:{defaultBorder:false,fillColor:function(){return T},paddingTop:function(){return 1},paddingBottom:function(){return 1}},margin:m};
      if(D.h==='mark'&&!side)return{columnGap:0,columns:[{width:13,canvas:[{type:'rect',x:0,y:z(4.5),w:7,h:7,r:1.5,color:A}]},Object.assign(tx,{width:'*'})],margin:m};
      if(D.h==='twin'&&!side)return{stack:[ln(0,.6),Object.assign(tx,{alignment:'center',margin:[0,3,0,2]}),ln(0,.6)],margin:m};
      if(D.h==='plain')return{stack:[tx],margin:m};
      if(D.h==='over')return{stack:[{canvas:[{type:'line',x1:0,y1:0,x2:w,y2:0,lineWidth:.8,lineColor:A}],margin:[0,0,0,z(side?7:8)]},Object.assign(tx,{text:t.toUpperCase(),bold:false,fontSize:z(side?11:13.5),characterSpacing:side?.9:1.15})],margin:[0,0,0,z(side?5:6)]};
      if(D.h==='under')return{stack:[tx,{canvas:[{type:'rect',x:0,y:0,w:side?18:26,h:z(2.2),r:1,color:gold?'#C9A961':A}],margin:[0,2,0,1]}],margin:m};
      if(D.h==='pill'&&!side)return{columnGap:0,columns:[{width:'auto',table:{body:[[Object.assign(tx,{text:t.toUpperCase(),color:'#FFFFFF',fontSize:z(9.6),characterSpacing:.4,margin:[6,1.5,6,1.5]})]]},layout:{defaultBorder:false,fillColor:function(){return A},paddingTop:function(){return 1},paddingBottom:function(){return 1}}},{width:'*',text:''}],margin:m};
      if(D.h==='lead'){var tw=wide(tx.text,FONT[tx.font][1].split('/').pop(),tx.fontSize)+tx.text.length*(tx.characterSpacing||0)+9;if(w-tw>14)return{columnGap:0,columns:[{width:tw,stack:[Object.assign(tx,{noWrap:true})]},{width:'*',canvas:[{type:'line',x1:0,y1:tx.fontSize*.72,x2:w-tw,y2:tx.fontSize*.72,lineWidth:.8,lineColor:LN}]}],margin:m}}
      return{stack:[tx,Object.assign(ln(2,side?.8:D.gold?1.5:1,D.ats?'#111111':side?LN:gold?'#C9A961':LN),{margin:[0,D.ic?2:1,0,0]})],margin:m}}
    var gap=z((D.id==='compact'?8:11)*g),li=function(t){return{unbreakable:true,columnGap:0,columns:[{width:z(10),text:'•',color:D.ats?ink:A},{width:'*',text:t}],margin:[0,0,0,z(2.2*g)]}};
    // Keeps a heading with the first thing under it.
    function sec(t,items,w,side){items=items.filter(Boolean);if(!items.length)return[];return[{unbreakable:true,stack:[Object.assign(H(t,w,side),{id:'s:'+t}),items[0]]}].concat(items.slice(1),[{text:'',fontSize:.1,margin:[0,0,0,gap]}])}
    function job(j,w,side){
      var b=clean(j.b).map(li),dt=dates(j),head;
      if(side)head=[{text:j.t,bold:true,color:ink},{text:[j.o,dt].filter(Boolean).join(', '),italics:true,color:soft,margin:[0,0,0,z(2.5)]}];
      else if(D.k==='rail'||D.ats)head=[{text:j.t,bold:true,fontSize:z(10.8),color:ink},{text:D.ats?[j.o,dt].filter(Boolean).join(' | '):j.o,italics:!D.ats,color:soft,margin:[0,0,0,z(2.5)]}];
      else head=[{columnGap:0,columns:[{width:'*',text:j.t,bold:true,fontSize:z(10.9),color:ink},{width:'auto',text:D.gold?dt.toUpperCase():dt,noWrap:true,bold:true,fontSize:z(9.2),color:gold?'#7A5C14':D.black?ink:A,margin:[8,z(1),0,0]}]},{text:j.o,italics:true,color:soft,margin:[0,0,0,z(2.5)]}];
      var first={unbreakable:true,stack:head.concat(b.slice(0,1))},rest=b.slice(1),end={text:'',fontSize:.1,margin:[0,0,0,z(5*g)]};
      if(D.k!=='rail'||side)return[first].concat(rest,[end]);
      return[{unbreakable:true,columns:[{width:100,text:dt,fontSize:z(9),bold:true,color:A,margin:[0,z(1.5),8,0]},{width:'*',stack:first.stack}]}].concat(rest.map(function(x){return{columnGap:0,columns:[{width:100,text:''},x]}}),[end])}
    var flat=function(l){return l.reduce(function(a,b){return a.concat(b)},[])},ind=function(x){return D.k==='rail'?{columnGap:0,columns:[{width:100,text:''},{width:'*',stack:[x]}]}:x};
    var contact=clean([d.city,d.phone,d.email,d.link]),S={};
    var eduL=(d.edu||[]).filter(function(e){return has([e])});
    var edu=function(side){return eduL.map(function(e){return side?{unbreakable:true,stack:[{text:e.t,bold:true},{text:clean([e.o,e.y]).join(', '),color:soft}],margin:[0,0,0,z(5)]}:D.ats?{text:[{text:e.t,bold:true},' | '+clean([e.o,e.y]).join(' | ')],margin:[0,0,0,z(3)]}:ind({columnGap:0,columns:[{width:'*',text:[{text:e.t,bold:true},e.o?', '+e.o:'']},{width:'auto',text:e.y||'',color:A,bold:true,fontSize:z(9.4),margin:[8,0,0,0]}],margin:[0,0,0,z(3.5)]})})};
    // Skills as a quiet list with hairlines between them.
    var row=function(t){return{unbreakable:true,stack:[{text:t,margin:[0,0,0,z(2.6)]},{canvas:[{type:'line',x1:0,y1:0,x2:sideW-14,y2:0,lineWidth:.5,lineColor:'#C9CED4'}]}],margin:[0,0,0,z(4*g)]}};
    var chip=function(t){return{table:{body:[[{text:t,margin:[4,1.5,4,1.5]}]]},layout:{hLineColor:function(){return A},vLineColor:function(){return A},hLineWidth:function(){return .7},vLineWidth:function(){return .7},fillColor:function(){return'#FFFFFF'},paddingLeft:function(){return 1},paddingRight:function(){return 1},paddingTop:function(){return 0},paddingBottom:function(){return 0}},margin:[0,0,0,z(3.4*g)]}};
    // Rounded tag, sized to its words.
    var tag=function(t){var fs=z(8.9),k=FONT[D.bf][0].split('/').pop(),max=sideW-26-13,w=0,L=[''];t.trim().split(/\s+/).forEach(function(x){var q=(L[L.length-1]+' '+x).trim();if(wide(q,k,fs)>max&&L[L.length-1])L.push(x);else L[L.length-1]=q});L.forEach(function(x){w=Math.max(w,wide(x,k,fs))});var lh=fs*1.24,hh=lh*L.length+z(6);
      return{unbreakable:true,stack:[{canvas:[{type:'rect',x:0,y:0,w:Math.min(w+13,sideW-26),h:hh,r:3.2,color:'#FFFFFF',lineColor:LN,lineWidth:.8}]},{stack:L.map(function(x){return{text:x,fontSize:fs,lineHeight:1,noWrap:true,margin:[0,0,0,lh-fs*1.3]}}),relativePosition:{x:6.5,y:-hh+z(2.6)}}],margin:[0,0,0,z(Math.max(3.8,5*g))]}};
    var people=function(side){var l=(d.refl||[]).filter(function(x){return has([x])});if(!l.length)return has(d.refs)?[side?{text:d.refs}:ind({text:d.refs})]:[];
      if(D.ats)return l.map(function(x){return{text:[{text:x.n,bold:true},[''].concat(clean([x.r,x.o,x.c])).join(' | ')],margin:[0,0,0,z(3)]}});
      var c=l.map(function(x){return{width:'*',unbreakable:true,stack:[{text:x.n,bold:true}].concat(clean([x.r,x.o,x.c]).map(function(t){return{text:t,color:soft}})),margin:[0,0,0,z(5)]}});if(side)return c;var o=[];for(var i=0;i<c.length;i+=2)o.push(ind({columnGap:14,columns:[c[i],c[i+1]||{width:'*',text:''}]}));return o};
    var lines=function(l){return clean(l).map(li)},inl=function(l){return ind({text:clean(l).join(D.ats?' | ':'  ·  '),margin:[0,0,0,z(2)]})},two=function(l){l=clean(l);var n=D.grid?3:2,c=[],q=Math.ceil(l.length/n);for(var i=0;i<n;i++)c.push({width:'*',stack:l.slice(i*q,i*q+q).map(li)});return ind({columns:c,columnGap:12})};
    var extra=[['certs',HD('certs')],['tools',HD('tools')],['awards',HD('awards')],['langs',HD('langs')]].concat(more(d).map(function(x){return[x.id,HD(x.id)]}));
    // Builds one section, either for the wide column or for the side column.
    var sw=sideW-(D.line?14:26),L=layout(d,D),X={};extra.forEach(function(x){X[x[0]]=x[1]});
    var mk=function(k,side){var w=side?sw:mainW;
      if(k==='summary'){if(!has(d.summary))return[];if(side)return sec(HD('summary'),[{text:sumt(d)}],w,1);var q=sec(HD('summary'),[D.box?{table:{widths:['*'],body:[[{text:sumt(d),margin:[9,7,9,7]}]]},layout:{defaultBorder:false,fillColor:function(){return T}}}:ind({text:sumt(d)})],w);if(D.box)q[0].stack[1].margin=[0,2,0,0];return q}
      if(k==='jobs')return has(d.jobs)?sec(HD('jobs'),flat(d.jobs.filter(function(j){return has([j])}).map(function(j){return job(j,mainW)})),mainW):[];
      if(k==='projects')return has(d.projects)?sec(HD('projects'),d.projects.filter(function(p){return has([p])}).map(function(p){var t={text:[{text:p.t+(p.t&&!/[.:]$/.test(p.t)?'. ':' '),bold:true},p.d],margin:[0,0,0,z(4)]};return side?t:ind(t)}),w,side):[];
      if(k==='vol')return has(d.vol)?sec(HD('vol'),flat(d.vol.filter(function(j){return has([j])}).map(function(j){return job(j,w,side)})),w,side):[];
      if(k==='edu')return eduL.length?sec(HD('edu'),edu(side?1:0),w,side):[];
      if(k==='refs')return sec(HD('refs'),people(side?1:0),w,side);
      if(k==='web'){if(!has(d.web))return[];return sec(HD('web'),d.web.map(function(x){var a={text:x.t,link:x.u,decoration:'underline',color:D.ats?ink:A};return side?{text:D.ats?[a,{text:'  '+x.s,link:x.u,color:soft}]:[a],margin:[0,0,0,z(4)]}:li({text:D.ats?[a,{text:': '+x.s,link:x.u}]:[a]})}),w,side)}
      if(k==='skills'){if(!has(d.skills))return[];return sec(HD('skills'),side?(D.sig?clean(d.skills).map(row):D.tags?clean(d.skills).map(tag):D.chips?clean(d.skills).map(chip):lines(d.skills)):[D.ats?inl(d.skills):two(d.skills)],w,side)}
      if(!has(d[k]))return[];if(side)return sec(X[k],lines(d[k]),w,1);var l=clean(d[k]);return sec(X[k],k==='certs'||k==='awards'||/^x\d+$/.test(k)?(D.ats||l.length<4?l.map(function(t){return ind(li(t))}):[two(l)]):[inl(l)],mainW)};
    var body=function(side){return L.order.filter(function(k){return !!L.side[k]===!!side}).map(function(k){return mk(k,side)})};
    var name={text:D.caps||D.ats?(d.name||'').toUpperCase():d.name||'',font:D.hf,bold:D.hf!=='Lora',color:D.ats||D.black?ink:A,fontSize:z(D.ats?20:D.k==='side'&&D.mono?23:D.hf==='Mont'?24:27),lineHeight:1.05},role={text:D.rc?(d.role||'').replace(/\s*\|\s*/g,'  ·  ').toUpperCase():d.role||'',bold:!D.black,characterSpacing:D.rc?.5:0,color:gold?'#7A5C14':soft,fontSize:z(D.rc?8.8:10.8),margin:[0,z(3),0,0]};
    var ct=function(al,sep){return{text:contact.join(sep||(D.ats?' | ':'   ·   ')),fontSize:z(9.4),color:soft,alignment:al,margin:[0,z(4),0,0]}},rule=function(lw){return{id:'rule1',canvas:[{type:'line',x1:0,y1:0,x2:full,y2:0,lineWidth:lw,lineColor:A}],margin:[0,z(9),0,z(11)]}};
    var who=[['city',d.city],['phone',d.phone],['email',d.email],['link',d.link]].filter(function(x){return x[1]&&x[1].trim()});
    var cols=function(){return{columnGap:z(15),columns:who.map(function(x){return{width:'auto',columnGap:z(4.5),columns:[Object.assign(icon(x[0],'#111111',z(9.6)),{margin:[0,z(1.2),0,0]}),{width:'auto',text:x[1],noWrap:true,fontSize:z(9.3),color:'#111111'}]}}).concat([{width:'*',text:''}]),margin:[0,z(10),0,0]}};
    var down=function(x){return{columnGap:z(5),columns:[Object.assign(icon(x[0],A,z(9.6)),{margin:[0,z(1.2),0,0]}),{width:'*',stack:(x[0]==='phone'?x[1].split(' / '):[x[1]]).map(function(t){return{text:x[0]==='phone'?t.replace(/ /g,'\u00a0'):t}})}],margin:[0,0,0,z(4.5)]}};
    var seal=function(q){return '<svg xmlns="http://www.w3.org/2000/svg" width="'+q+'" height="'+q+'" viewBox="0 0 66 66"><circle cx="33" cy="33" r="31" fill="none" stroke="'+A+'" stroke-width="1.6"/><text x="33" y="40" text-anchor="middle" font-family="Mont" font-size="19" fill="'+A+'">'+(d.name||'').trim().split(/\s+/).map(function(w){return w[0]||''}).join('').slice(0,3).toUpperCase().replace(/[<&]/g,'')+'</text></svg>'};
    var top=[],bandH=0,mainCol,content,ph=!D.ats&&d.photo?function(w,m){return{image:d.photo,width:w,height:w,margin:m||[0,0,0,0]}}:null;
    if(D.head==='band'){bandH=z(D.big?112:104);if(D.big){name.fontSize=z(29);role.margin=[0,z(7),0,0];role.color='#111111';role.characterSpacing=.9}var cline=D.ic&&who.length?cols():ct('left');top=[ph?{columnGap:0,columns:[{width:'*',stack:[name,role,cline]},Object.assign(ph(z(76)),{margin:[12,z(-9),0,0],width:z(76)})]}:{stack:[name,role,cline]}];if(ph)top[0].columns[0].width='*'}
    else if(D.head==='center')top=[ph?Object.assign(ph(z(70),[0,0,0,z(6)]),{alignment:'center'}):null,Object.assign(name,{alignment:'center'}),Object.assign(role,{alignment:'center'}),ct('center'),D.k==='side'?rule(1):{text:'',fontSize:.1,margin:[0,0,0,z(11)]}];
    else if(D.head==='split')top=[{columnGap:ph?14:0,columns:(ph?[ph(z(64))]:[]).concat([{width:'*',stack:[name,role]},{width:'auto',stack:contact.map(function(c){return{text:c,alignment:'right',fontSize:z(9.4),color:soft,margin:[0,0,0,1.5]}}),margin:[12,z(4),0,0]}])},rule(1.4)];
    else if(D.head==='left')top=[ph?{columnGap:0,columns:[{width:'*',stack:[name,role,ct('left')]},ph(z(68),[12,0,0,0])]}:{stack:[name,role,ct('left')]},D.ats?{text:'',fontSize:.1,margin:[0,0,0,z(9)]}:rule(1)];
    else if(D.head==='sig'){
      // The seal: first and last initials on either side of a slanted line, inside two fine rings.
      var ini=(d.name||'').replace(/[<&]/g,'').trim().split(/\s+/).filter(Boolean),i1=(ini[0]||' ')[0].toUpperCase(),i2=ini.length>1?ini[ini.length-1][0].toUpperCase():'',sg='<svg xmlns="http://www.w3.org/2000/svg" width="76" height="76" viewBox="0 0 76 76"><circle cx="38" cy="38" r="36.500" fill="none" stroke="'+A+'" stroke-width="1"/><circle cx="38" cy="38" r="32.500" fill="none" stroke="'+A+'" stroke-width=".5"/><text x="'+(i2?27:38)+'" y="'+(i2?38:46)+'" text-anchor="middle" font-family="Garamond" font-size="25" fill="'+A+'">'+i1+'</text>'+(i2?'<path d="M26 56 50 20" stroke="'+A+'" stroke-width=".8"/><text x="49" y="55" text-anchor="middle" font-family="Garamond" font-size="25" fill="'+A+'">'+i2+'</text>':'')+'</svg>';
      Object.assign(name,{text:(d.name||'').toUpperCase(),bold:false,characterSpacing:1.9,fontSize:z((d.name||'').length>22?21:25)});Object.assign(role,{bold:false,characterSpacing:.5,fontSize:z(9.4),margin:[0,z(6),0,0]});
      top=[{columnGap:16,columns:[{width:'*',stack:[name,role].concat(D.k==='side'?[]:[ct('left')]),margin:[0,z(16),0,0]},ph?ph(z(80)):{svg:sg,width:z(76)}]},{id:'rule1',text:' ',fontSize:1,lineHeight:1,margin:[0,z(14),0,z(8)]}]}
    else if(D.head==='seal')top=[{columnGap:z(16),columns:[ph?ph(z(66)):{svg:seal(z(58)),width:z(58)},{width:'*',stack:[name,role,ct('left')]}]},rule(gold?1.4:1)];
    else if(D.head==='strip')top=[{stack:[name,role]},{table:{widths:['*'],body:[[Object.assign(ct('left'),{color:ink,margin:[8,3,8,3]})]]},layout:{defaultBorder:false,fillColor:function(){return T}},margin:[0,z(9),0,z(13)]}];
    if(D.head==='strip'&&ph)top[0]={columnGap:0,columns:[{width:'*',stack:[name,role]},ph(z(58),[12,0,0,0])]};
    top=top.filter(Boolean);if(D.head==='band'&&D.k!=='side'&&!(opt&&opt.letter))top.push({text:'',fontSize:.1,margin:[0,0,0,z(34)]});
    if(opt&&opt.letter){
      var q=d.letter||{},para=function(t,m,x){return Object.assign({text:t,margin:[0,0,0,z(m)]},x||{})};
      content=top.concat(D.head==='band'?[{text:'',fontSize:.1,margin:[0,0,0,z(g<.5?24:34)]}]:[{text:'',fontSize:.1,margin:[0,0,0,z(6)]}],[para(q.date||'',12)],clean([q.to,q.org]).map(function(t,i,l){return para(t,i===l.length-1?12:1,{bold:i===0})}),[para(q.greeting||'Dear Hiring Manager,',9)],q.subject?[para(q.subject,9,{bold:true,color:A})]:[],String(q.body||'').split(/\n\s*\n/).filter(function(t){return t.trim()}).map(function(t){return para(t.trim(),9-(1-(tight||1))*5,{lineHeight:1.34-(1-(tight||1))*.3})}).concat(q.cutnote?[para([{text:q.cutnote,italics:true,color:'#1F5FA8'}],9-(1-(tight||1))*5,{lineHeight:1.34-(1-(tight||1))*.3})]:[]),[{unbreakable:true,stack:[para(q.close||'Yours faithfully,',g<.5?16:24),{text:d.name||'',bold:true}]}])}
    else if(D.k==='side'){
      var sidebar=[].concat(D.sig&&who.length?sec('Contact',who.map(down),sideW-14,1):[],D.mono?[ph?ph(z(92),[0,0,0,z(16)]):{svg:seal(66),width:66,margin:[0,0,0,z(16)]}].concat(contact.length?sec('Contact',D.ic?who.map(down):contact.map(function(c){return{text:c,margin:[0,0,0,z(3)]}}),sideW-26,1):[]):[],flat(body(1)));
      mainCol={width:'*',stack:(D.mono?[name,role,{text:'',fontSize:.1,margin:[0,0,0,z(12)]}]:[]).concat(flat(body(0)))};
      var sc={width:sideW-(D.line?(D.side==='left'?10:0):12),stack:sidebar,fontSize:z(9.3),margin:D.line&&D.side==='right'?[14,0,0,0]:[0,0,0,0]};
      content=top.concat(D.head==='band'?[{text:'',fontSize:.1,margin:[0,0,0,z(30)]}]:[],[{columns:D.side==='left'?[sc,mainCol]:[mainCol,sc],columnGap:D.line?(D.side==='left'?22:12):38}])}
    else if(D.k==='label'){
      // Section names sit in their own narrow column.
      var lab=function(x){if(!x.length)return[];var h=x[0].stack[0],t=h.stack?h.stack[0]:h;t.fontSize=z(8.8);var hid=h.id;delete h.id;t.id=hid;delete t.margin;return[{canvas:[{type:'line',x1:0,y1:0,x2:full,y2:0,lineWidth:.6,lineColor:A}],margin:[0,0,0,z(7)]},{unbreakable:true,columns:[{width:100,stack:[t]},{width:'*',stack:[x[0].stack[1]]}],columnGap:12}].concat(x.slice(1).map(function(y){return y.text===''?y:{columns:[{width:100,text:''},{width:'*',stack:[y]}],columnGap:12}}))};
      var parts=function(x){var o=[],c=[];x.forEach(function(y){c.push(y);if(y.text===''&&y.margin[3]===gap){o.push(c);c=[]}});if(c.length)o.push(c);return flat(o.map(lab))};
      top.pop();content=top.concat([{text:'',fontSize:.1,margin:[0,0,0,z(11)]}],flat(body(0).map(parts)))}
    else if(D.safe){
      // Two columns that every reader can follow: short items stand side by side, and the experience always runs the full width,
      // so no text from another column can be mixed into an achievement.
      var gw=24,lw=full-196-gw,hw=(full-gw)/2,cell=function(l,r,wl,wr,tint){while(l.length&&l[l.length-1].text==='')l.pop();while(r.length&&r[r.length-1].text==='')r.pop();if(!l.length||!r.length)return l.concat(r,[{text:'',fontSize:.1,margin:[0,0,0,gap]}]);
        return[{table:{dontBreakRows:true,widths:[wl,wr],body:[[{stack:l,fillColor:tint===2?T2:undefined,margin:tint===2?[12,z(8),8,z(8)]:[0,tint?z(7):0,gw-10,0]},{stack:r,fillColor:tint===1?T2:undefined,margin:tint===1?[12,z(8),8,z(8)]:tint===2?[14,z(7),0,0]:[0,0,0,0]}]]},layout:{defaultBorder:false,paddingLeft:function(){return 0},paddingRight:function(){return 0},paddingTop:function(){return 0},paddingBottom:function(){return 0}},margin:[0,0,0,gap+z(tint?4:0)]}]};
      var sk=has(d.skills)?sec(HD('skills'),lines(d.skills),180,1):[],su=has(d.summary)?sec(HD('summary'),[{text:sumt(d)}],lw):[];
      var ed=eduL.length?sec(HD('edu'),edu(1),hw-10):[],ex={};extra.forEach(function(x){ex[x[0]]=has(d[x[0]])?sec(x[1],x[0]==='tools'||x[0]==='langs'?[inl(d[x[0]])]:lines(d[x[0]]),hw):[]});var named=(d.refl||[]).some(function(r){return r&&r.n}),rf=named?[]:sec(HD('refs'),people(1),hw-10);
      // Side by side only when the two are about the same height. Otherwise each takes the full width, so no page is left half empty.
      var pair=has(d.skills)&&has(d.summary)&&d.skills.length<=Math.max(6,Math.ceil(d.summary.length/46)+2);
      if(d.order){
        // The order HatiMint chose, read from left to right and then down. Short sections that follow each other share a row.
        var Q=L.order.filter(function(k){return k==='refs'?named||has(d.refs):has(d[k])}),short=function(k){return k&&(/^(edu|certs|tools|awards|langs)$/.test(k)||k==='refs'&&!named)},half=function(k){return k==='edu'?ed:k==='refs'?rf:ex[k]};content=top;
        for(var qi=0;qi<Q.length;qi++){var k1=Q[qi],k2=Q[qi+1];
          if(k1==='summary'&&k2==='skills'&&pair){content=content.concat(cell(su,sk,'*',196,1));qi++}
          else if(k1==='skills'&&k2==='summary'&&pair){content=content.concat(cell(sk,su,196,'*',2));qi++}
          else if(short(k1)&&short(k2)){content=content.concat(cell(half(k1),half(k2),'*',hw));qi++}
          else content=content.concat(mk(k1))}}
      else content=top.concat(pair?cell(su,sk,'*',196,1):mk('summary').concat(mk('skills')),mk('web'),mk('jobs'),mk('projects'),mk('vol'),flat(more(d).map(function(x){return mk(x.id)})),cell(ed.concat(ex.langs,rf),ex.certs.concat(ex.tools,ex.awards),'*',hw),named?mk('refs'):[])}
    else content=top.concat(flat(body(0)));
    while(content.length&&content[content.length-1].text==='')content.pop();
    // Marks the end of the text, so that one long page can be cut to the right length.
    var nm=0,mark=function(){return{text:' ',id:'end'+(++nm),fontSize:1,lineHeight:1}};if(opt&&opt.long){var lastc=content[content.length-1];if(D.k==='side'&&lastc&&lastc.columns)lastc.columns.forEach(function(c){c.stack.push(mark())});else content.push(mark())}
    return{pageSize:opt&&opt.long?{width:595.28,height:PH}:'A4',pageBreakBefore:opt?function(n){if(n.id==='rule1'&&n.startPosition)opt.hr=n.startPosition.top;if(/^s:/.test(n.id||'')&&n.startPosition)(opt.heads=opt.heads||{})[n.id.slice(2)]=n.startPosition;if(/^end\d/.test(n.id||'')&&n.startPosition)opt.bottom=Math.max(opt.bottom||0,n.startPosition.top);return false}:undefined,pageMargins:[mx,38,mx,34],info:{title:(d.name||'CV')+' - CV',author:d.name||''},defaultStyle:{font:D.bf,fontSize:base,lineHeight:(D.bf==='Garamond'?1.16:1.22)-(g<.8?.05:0),color:ink},content:content,
      background:function(i){var o=[];
        if(D.edge)o.push({type:'rect',x:0,y:0,w:14,h:PH-.1,color:LN});if(D.topbar)o.push({type:'rect',x:0,y:0,w:W,h:8,color:LN});if(D.frame)o.push({type:'rect',x:17,y:17,w:W-34,h:PH-34,lineWidth:.9,lineColor:LN});
        if(D.k==='side'&&D.panel)o.push({type:'rect',x:D.side==='left'?16:W-mx-sideW-8,y:20,w:mx+sideW-10+(D.side==='left'?2:2),h:PH-40,r:12,color:T2});
        else if(D.k==='side'&&!D.line)o.push({type:'rect',x:D.side==='left'?0:W-mx-sideW-7,y:i===1&&opt&&opt.hr||0,w:D.side==='left'?mx+sideW+5:mx+sideW+7,h:PH-.1-(i===1&&opt&&opt.hr||0),color:T2});
        if(D.k==='side'&&D.line)o.push({type:'line',x1:D.side==='left'?mx+sideW+1:W-mx-sideW+1,y1:i===1?(D.sig&&opt&&opt.hr?opt.hr-6:z(ph&&D.head==='center'?198:122)):D.sig?0:38,x2:D.side==='left'?mx+sideW+1:W-mx-sideW+1,y2:PH-36,lineWidth:.8,lineColor:A});
        if(D.k==='side'&&D.sig&&i===1)o.push({type:'line',x1:mx+sideW+1,y1:0,x2:mx+sideW+1,y2:34,lineWidth:.8,lineColor:A});
        if(D.head==='band'&&i===1){o.push({type:'rect',x:0,y:0,w:W,h:38+bandH*.82,color:T});o.push({type:'line',x1:0,y1:38+bandH*.82,x2:W,y2:38+bandH*.82,lineWidth:D.big?3.2:2.2,lineColor:LN})}
        return o.length?{canvas:o}:null},
      footer:function(i,n){if(opt)opt.pages=n;return null}}}
  var rounds={};
  function round(u){return rounds[u.length+u.slice(-60)]||(rounds[u.length+u.slice(-60)]=new Promise(function(a){var m=new Image();m.onload=function(){var c=document.createElement('canvas'),x;c.width=c.height=360;x=c.getContext('2d');x.beginPath();x.arc(180,180,179,0,7);x.clip();x.drawImage(m,0,0,360,360);a(c.toDataURL('image/png'))};m.onerror=function(){a('')};m.src=u}))}
  // The order of the sections, and which stand in the side column. d.order and d.place hold HatiMint's own choice. Without one, each design keeps its usual order.
  var KEYS=['summary','web','skills','jobs','projects','edu','certs','tools','awards','langs','vol','refs'],ASIDE={web:1,skills:1,edu:1,certs:1,tools:1,awards:1,langs:1,refs:1};
  // Section headings: the usual name, or the name HatiMint gave it. Sections can be hidden, and new ones added (keys x1, x2, ...).
  var NAMES={summary:'Professional Summary',web:'Online Profiles',skills:'Core Skills',jobs:'Professional Experience',projects:'Key Projects',edu:'Education',certs:'Certifications',tools:'Tools and Systems',awards:'Awards and Memberships',langs:'Languages',vol:'Volunteering and Community Service',refs:'References'};
  function more(d){return(Array.isArray(d.more)?d.more:[]).filter(function(x){return x&&/^x\d+$/.test(x.id)})}
  function head(d,k){var m=more(d).filter(function(x){return x.id===k})[0];if(m)return String(m.t||'').trim()||'New Section';var n=d.names&&String(d.names[k]||'').trim();return n||(k==='tools'&&String(d.toolsTitle||'').trim())||NAMES[k]}
  // Each web address becomes a short name that is a link, such as "LinkedIn Profile". ATS formats add the short address for the software.
  var SITES=[[/linkedin\./,'LinkedIn Profile'],[/github\./,'GitHub Profile'],[/behance\./,'Behance Portfolio'],[/dribbble\./,'Dribbble Portfolio'],[/orcid\./,'ORCID Record'],[/researchgate\./,'ResearchGate Profile'],[/scholar\.google\./,'Google Scholar Profile'],[/youtube\.|youtu\.be/,'YouTube Channel'],[/(^|\.)x\.com|twitter\./,'X (Twitter) Profile'],[/instagram\./,'Instagram Profile'],[/facebook\./,'Facebook Page'],[/tiktok\./,'TikTok Profile'],[/medium\.|substack\./,'Blog'],[/sites\.google\.|wixsite\.|wordpress\.|canva\.site|notion\.site|carrd\.co|weebly\.|portfolio/,'E-Portfolio']];
  function links(d){var seen={};return String(d.link||'').split(/[\s,;|]+/).filter(function(t){return/\.[a-z]{2,}/i.test(t)&&t.indexOf('@')<0}).map(function(t){var u=/^https?:\/\//i.test(t)?t:'https://'+t,h=u.replace(/^https?:\/\/(www\.)?/i,'').replace(/\/$/,''),m=SITES.filter(function(x){return x[0].test(h.split('/')[0].toLowerCase())||x[1]==='E-Portfolio'&&x[0].test(h.toLowerCase())})[0],n=m?m[1]:'Personal Website';seen[n]=(seen[n]||0)+1;return{t:seen[n]>1?n+' '+seen[n]:n,u:u,s:h}})}
  // Puts the link on a short name wherever it is printed, also inside a contact line.
  function linkify(n,lb,u){if(Array.isArray(n)){n.forEach(function(x){linkify(x,lb,u)});return}if(!n||typeof n!=='object')return;var tx=n.text;if(typeof tx==='string'&&tx.indexOf(lb)>=0){if(tx===lb){n.link=u;n.decoration='underline'}else{var p=tx.split(lb);n.text=p.reduce(function(a,x,i){return a.concat(i?[{text:lb,link:u,decoration:'underline'}]:[],x?[x]:[])},[])}}else if(Array.isArray(tx))tx.forEach(function(x,i){if(typeof x==='string'&&x.indexOf(lb)>=0)tx[i]={text:x,link:x===lb?u:undefined};linkify(tx[i],lb,u)});['stack','columns','content'].forEach(function(k){if(n[k])linkify(n[k],lb,u)});if(n.table)linkify(n.table.body,lb,u)}
  function hidden(d,k){return!!(d.hide&&d.hide[k])}
  // A copy of the CV as it is printed: hidden sections emptied, and each added section's lines under its own key.
  function shown(d,letter){d=JSON.parse(JSON.stringify(d));var L=links(d);d.web=L;d.weburl=L[0]&&L[0].u||'';d.link=letter?(L[0]&&L[0].t||''):'';KEYS.forEach(function(k){if(!hidden(d,k))return;if(k==='refs'){d.refl=[];d.refs=''}else if(k==='summary')d.summary='';else d[k]=[]});more(d).forEach(function(x){d[x.id]=hidden(d,x.id)?[]:String(x.b||'').split('\n').map(function(t){return t.replace(/^\s*[•\-*]\s*/,'').trim()}).filter(Boolean)});return d}
  function layout(d,D){
    if(!D)D=shape(STORE.filter(function(x){return x.id===d.design})[0]||STORE[0],d.format);
    var xs=more(d).map(function(x){return x.id}),ALL=KEYS.concat(xs),usual=(D.edu?['summary','web','edu','jobs','projects','skills','certs','tools','awards','langs','vol']:KEYS.slice(0,11)).concat(xs,['refs']),o=(Array.isArray(d.order)?d.order:[]).filter(function(k,i,l){return ALL.indexOf(k)>=0&&l.indexOf(k)===i}),side={},p=d.place||{};
    if(!o.length)o=usual.slice();else usual.forEach(function(k,i){if(o.indexOf(k)<0)o.splice(i,0,k)});
    if(D.k==='side')ALL.forEach(function(k){if(k!=='jobs'&&(p[k]?p[k]==='side':ASIDE[k]))side[k]=1});
    return{two:D.k==='side',left:D.side==='left',order:o,side:side}}
  // The same design as two columns, one column, or plain text for ATS.
  var kind=function(D){return D.safe?'safe':D.ats?'ats':D.k==='side'?'two':'one'};
  function shape(D,f){if(!f||f===kind(D))return D;if(f==='ats')return STORE.filter(function(x){return x.ats})[0];if(f==='safe')return Object.assign({},D.ats?shape(STORE.filter(function(x){return x.id==='horizon'})[0],'one'):shape(D,'one'),{k:'one',safe:1,grid:0,edu:0,box:0,frame:0,h:D.h==='none'?'rule':D.h});if(D.ats)return STORE.filter(function(x){return x.id===(f==='two'?'horizon':'meridian')})[0];
    if(f==='one')return Object.assign({},D,{k:'one',head:D.mono?'left':D.head,mono:0,line:0,chips:0,tags:0});return Object.assign({},D,{k:'side',side:'right',box:0,edu:0,grid:0,frame:0,h:D.h==='none'||D.h==='twin'?'rule':D.h})}
  // Figures between single angle marks are estimates the client has not confirmed. They are always shown highlighted, never as plain facts.
  // The summary, with the review note in italics when the summary has been shortened.
  function sumt(d){var t=d.summary.trim();return d.cutnote?[t,{text:' '+d.cutnote,italics:true,color:'#1F5FA8'}]:t}
  var MK=/\u2039[^\u203a]*\u203a/,bare=function(t){return String(t==null?'':t).replace(/[\u2039\u203a]/g,'')};
  function runs(t){return t.split(/(\u2039[^\u203a]*\u203a)/).filter(Boolean).map(function(x){return MK.test(x)?{text:bare(x),background:'#F6EBC3',decoration:'underline',decorationStyle:'dashed'}:bare(x)})}
  function light(n){if(Array.isArray(n)){n.forEach(light);return n}if(!n||typeof n!=='object')return n;if(typeof n.text==='string'&&/[\u2039\u203a]/.test(n.text))n.text=runs(n.text);else if(Array.isArray(n.text))n.text=n.text.reduce(function(a,x){if(typeof x==='string'&&/[\u2039\u203a]/.test(x))return a.concat(runs(x));light(x);return a.concat([x])},[]);['stack','columns','content'].forEach(function(k){if(n[k])light(n[k])});if(n.table)light(n.table.body);return n}
  // Makes the PDF, trying slightly smaller or larger text so that it fills, and does not pass, the page limit. Text never goes below about 9.4 pt.
  async function make(d,id,colour,limit,letter){
    var D=shape(STORE.filter(function(x){return x.id===id})[0]||STORE[0],d.format);if(letter&&D.k!=='one')D=shape(D,'one');await fonts([D.hf,D.bf].concat(D.mono||D.head==='seal'?['Mont']:[]));d=shown(deep(d),letter);if(window.HMCV.clean0&&window.HMCV.clean0())d=JSON.parse(JSON.stringify(d).replace(/[\u2039\u203a]/g,''));if(letter)limit=1;var lock=!!(window.HMCV.lock&&window.HMCV.lock()),rv=!letter&&MK.test(JSON.stringify([d.summary,d.jobs,d.projects,d.vol]));if(d.photo&&!D.ats)d.photo=await round(d.photo);
    // A cover letter under review keeps about 85-90% of its body, ending at a full stop where one falls in that range.
    if(letter&&window.HMCV.cutl&&window.HMCV.cutl()&&has(d.letter&&d.letter.body)){var lw=String(d.letter.body).trim().split(/(\s+)/),wn=lw.filter(function(x){return/\S/.test(x)}).length,lo=Math.floor(wn*.85),hi=Math.floor(wn*.9),c=0,cut=-1,at88=-1;for(var j=0;j<lw.length;j++){if(!/\S/.test(lw[j]))continue;c++;if(c===Math.round(wn*.88))at88=j;if(c>=lo&&c<=hi&&/[.!?]["”’]?$/.test(lw[j]))cut=j}var end=cut>=0?cut:at88;d.letter.body=lw.slice(0,end+1).join('').replace(/[,;:]$/,'').replace(/[.!?]$/,'')+'…';d.letter.cutnote='[Shortened for review. Your full cover letter is ready and will appear here as soon as your payment is complete.]'}
    // Until the client has paid in full, their copies carry about 70% of the summary (ending at a full stop where one falls between 60% and 70%).
    if(!letter&&window.HMCV.cut&&window.HMCV.cut()&&has(d.summary)){var w=String(d.summary).trim().split(/\s+/),k=Math.ceil(w.length*.7),e=-1;for(var j=Math.floor(w.length*.6);j<k;j++)if(/[.!?]$/.test(w[j]))e=j;w=w.slice(0,e>=0?e+1:k);d.summary=w.join(' ').replace(/[.!?,;:]$/,'')+'…';d.cutnote='[Shortened for review. Your full profile summary is ready and will appear here as soon as your payment is complete.]'}
    // Where the header ends in a rule, the tinted column starts under it, so the first pass only finds that line.
    var low=D.k==='side'&&(D.sig||!D.line&&!D.panel&&/^(seal|split|left|center)$/.test(D.head||''));
    var run=async function(k,t,x){if(!low)return once(k,t,x);var f=await once(k,t,Object.assign({},x,{see:1}));return once(k,t,Object.assign({},x,{hr:f.hr}))};
    var once=function(k,t,x){var o=Object.assign({letter:letter},x||{});return new Promise(function(a,b){try{var def=build(JSON.parse(JSON.stringify(d)),D,colour||D.col,k,o,t);if(letter&&d.link&&d.weburl)linkify(def.content,d.link,d.weburl);if(rv){light(def.content);def.header=function(){return{text:'REVIEW COPY. The highlighted parts are estimates. Please confirm or correct each one before this CV is used.',fontSize:7.6,bold:true,color:'#1F2E4D',alignment:'center',margin:[20,10,20,0]}}}if(rv||lock)def.watermark={text:'FOR REVIEW ONLY',font:D.hf,bold:true,color:'#14213D',opacity:.14,fontSize:82};pdfMake.createPdf(def).getBuffer(function(u){a({data:new Uint8Array(u),pages:o.pages,scale:k,bottom:o.bottom,hr:o.hr,heads:o.heads})})}catch(e){b(e)}})};
    if(d.flow==='long'&&!letter){var one=await run(1.04,1,{long:1,high:9000}),end=await run(1.04,1,{long:1,high:Math.ceil((one.bottom||800)+44)});end.long=true;end.high=Math.ceil((one.bottom||800)+44);return end}
    var sizes=[[1.08,1],[1.04,1],[1,1],[.98,.85],[.96,.7],[.94,.55]].concat(D.size>1.05?[[.89,.5]]:[]),best=null;if(letter)sizes=[[1.08,1],[1.04,1],[1,1],[1,.75],[1,.5],[1,.3],[.97,.3],[.95,.2],[.94,.1]].concat(D.size>1.05?[[.89,.4]]:[]);for(var i=0;i<sizes.length;i++){best=await run(sizes[i][0],sizes[i][1]);if(!limit||best.pages<=limit)break}
    // A last page with only a few lines looks careless: use slightly smaller text when that saves a page.
    if(best.pages>1&&best.scale>.96){for(var k=i+1;k<sizes.length&&sizes[k][0]>=.96;k++){var less=await run(sizes[k][0],sizes[k][1]);if(less.pages<best.pages){best=less;break}}}
    if(limit)best.over=best.pages>limit;return best}
  window.HMCV={names:NAMES,head:head,shown:shown,more:more,layout:layout,keys:KEYS,bare:bare,runs:runs,kind:kind,tidy:tidy,deep:deep,store:STORE,colours:COLOURS,make:make,has:has,dates:dates,clean:clean};
})();
