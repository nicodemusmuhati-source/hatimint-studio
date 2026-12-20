// Reads an employer's website for the cover letter: the page given, then the few pages that say who the employer is.
// worker/site.js fetches each page. DOMParser only reads it here: no script runs and no picture loads.
(function(){
  var WHY={blocked:'This website does not let automatic readers in.',gone:'The website could not be opened. Check the address.',slow:'The website took too long to answer.',type:'That address is not a web page.',big:'That page is too large to read.',address:'That does not look like a public website address.',empty:'This website shows almost no text to our reader.'};
  var BLOCK='address,article,aside,blockquote,dd,div,dl,dt,fieldset,figure,figcaption,h1,h2,h3,h4,h5,h6,header,hr,li,main,ol,p,pre,section,table,tbody,td,th,tr,ul';
  var GOOD=[[/\b(mission|vision|values|ethos|philosophy|guiding|beliefs)\b/i,12],[/\b(about|who we are|our story|profile|overview|kuhusu)\b/i,11],[/\bstrateg/i,9],[/\b(principal|head|head ?teacher|ceo|director|founder|president|chair)\b.*\b(message|welcome|letter|note)\b|\b(message|welcome)\b/i,7],[/\b(what we do|our work|our impact|programmes?|programs?|curriculum|academics?|services|projects)\b/i,6],[/\b(careers?|work with us|join us|why work|our people|our team)\b/i,5],[/\b(history|heritage)\b/i,4],[/\b(news|latest|blog)\b/i,3]],BAD=/\b(log ?in|sign ?in|donat\w*|privacy|cookies?|terms|cart|checkout|contact|gallery|calendar|apply|fees?|shop|search|sitemap|whatsapp|portal|e-?learning)\b/i;
  async function get(u){var r=await fetch('/careers/cv-maker/site?u='+encodeURIComponent(u));if(r.status===401)throw Error('You have been signed out. Reload the page to sign in again.');if(!r.ok){var j=await r.json().catch(function(){return{}});var e=Error(WHY[j.error]||WHY.gone);e.k=j.error;throw e}
    var b=await r.arrayBuffer(),t=r.headers.get('x-type')||'',at=r.headers.get('x-page')||u;if(/pdf/.test(t)){var f=await HMREAD(new File([b],'profile.pdf'));return{at:at,title:'Document',lines:(f.flow||f.lines).map(function(x){return x.trim()}).filter(Boolean),links:[]}}
    var set=(t.match(/charset=["']?([\w-]+)/)||new TextDecoder('latin1').decode(b.slice(0,2048)).match(/<meta[^>]+charset=["']?([\w-]+)/i)||[])[1]||'utf-8',h;try{h=new TextDecoder(set).decode(b)}catch(e){h=new TextDecoder().decode(b)}
    if(/text\/plain/.test(t))return{at:at,title:'Page',lines:h.split(/\r?\n/).map(function(x){return x.trim()}).filter(Boolean),links:[]};return words(h,at)}
  function tidy(t){return HMCV.tidy(t).replace(/\s+/g,' ').trim()}
  function words(h,at){var D=new DOMParser().parseFromString(h,'text/html'),L=[],links=[],title=tidy((D.querySelector('title')||{}).textContent||'').split(/ [|\u2013-] /)[0].slice(0,80);
    var base=at;try{var bs=D.querySelector('base[href]');if(bs)base=new URL(bs.getAttribute('href'),at).href}catch(e){}
    D.querySelectorAll('a[href]').forEach(function(a){try{var u=new URL(a.getAttribute('href'),base);u.hash='';links.push({u:u.href,t:tidy(a.textContent).slice(0,80)})}catch(e){}});
    var meta=D.querySelector('meta[name=description i],meta[property="og:description"]');if(meta)L.push(tidy(meta.getAttribute('content')||''));
    D.querySelectorAll('script,style,noscript,template,svg,nav,footer,form,iframe,button,select,[hidden],[aria-hidden=true],[role=navigation],[role=dialog]').forEach(function(n){n.remove()});
    D.querySelectorAll('[id],[class]').forEach(function(n){if(/cookie|consent|gdpr|newsletter|breadcrumb|(^|[\s_-])(menu|navbar|popup|modal)([\s_-]|$)/i.test(n.id+' '+(n.getAttribute('class')||''))&&n!==D.body&&n.textContent.length<3000)n.remove()});
    D.querySelectorAll('br').forEach(function(b){b.replaceWith('\n')});
    (function walk(n){if(!n)return;if(n.nodeType===3){put(n.textContent,0);return}if(n.nodeType!==1)return;if(n.querySelector(BLOCK)){n.childNodes.forEach(walk);return}put(n.textContent,/^H[1-4]$/.test(n.tagName))})(D.body);
    function put(t,head){t.split('\n').forEach(function(x){x=tidy(x);if(!x)return;var n=x.split(' ').length;if(head?n>14:n<5)return;if(/all rights reserved|©|enable javascript|accept (all )?cookies|click here to|read more$/i.test(x)&&n<20)return;L.push(x)})}
    return{at:at,title:title,lines:L,links:links}}
  var host=function(u){try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return''}};
  // Tries the address as typed, then with https, www and http.
  async function open(a){a=a.trim().replace(/\s/g,'');var bare=a.replace(/^https?:\/\//i,''),L=/^https?:/i.test(a)?[a]:[];L.push('https://'+bare);if(!/^www\./i.test(bare))L.push('https://www.'+bare);L.push('http://'+bare);var first;for(var i=0;i<L.length;i++){if(L.indexOf(L[i])<i)continue;try{return await get(L[i])}catch(e){first=first||e;if(e.k!=='gone')throw e}}throw first}
  async function read(address,step){
    step('Opening the website…');var home=await open(address),H=host(home.at),seen={},P=[],key=function(u){return u.replace(/^https?:\/\/(www\.)?/,'').replace(/\/(index\.\w+)?$/,'')};seen[key(home.at)]=1;
    home.links.forEach(function(l){if(host(l.u)!==H||seen[key(l.u)]||/\.(jpe?g|png|gif|webp|docx?|xlsx?|zip|mp4)($|\?)/i.test(l.u)||/[?&](add-to-cart|replytocom)/.test(l.u))return;var path=decodeURIComponentSafe(new URL(l.u).pathname).replace(/[\/_.-]+/g,' '),s=0;GOOD.forEach(function(g){if(g[0].test(l.t))s=Math.max(s,g[1]);else if(g[0].test(path))s=Math.max(s,g[1]-1)});if(!s||BAD.test(l.t+' '+path))return;s-=path.trim().split(' ').length>7?3:0;seen[key(l.u)]=1;P.push({u:l.u,s:s,t:l.t})});
    P.sort(function(a,b){return b.s-a.s});P=P.slice(0,5);if(P.length)step('Reading '+(P.length+1)+' pages…');
    var got=(await Promise.all(P.map(function(p){return get(p.u).then(function(x){x.s=p.s;x.name=p.t||x.title;return x},function(){return null})}))).filter(Boolean);
    home.name=home.title||H;home.s=P.length?5:20;var all=got.concat(home).sort(function(a,b){return b.s-a.s}),had={},o=[],pages=[],left=9000;
    // The home page is checked first for repeats, because its lines come back on every other page.
    all.forEach(function(p){var t=[],n=0,most=Math.min(left,p===home?1600:2600);p.lines.forEach(function(x){var k=x.toLowerCase();if(had[k]||n+x.length>most)return;had[k]=1;n+=x.length+1;t.push(x)});if(t.join(' ').split(' ').length<12)return;left-=n;pages.push(p.name);o.push('PAGE: '+p.name+' ('+p.at+')\n'+t.join('\n'))});
    if(o.join(' ').split(/\s+/).length<40){var e=Error(WHY.empty);e.k='empty';throw e}return{text:o.join('\n\n'),pages:pages,at:home.at}}
  function decodeURIComponentSafe(x){try{return decodeURIComponent(x)}catch(e){return x}}
  // An employer's address given in the job description. Job boards and free mailboxes are left out.
  function hint(jd){var m=String(jd||'').match(/(?:https?:\/\/|www\.)[^\s<>()"',;]+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+/gi)||[];for(var i=0;i<m.length;i++){var h=(m[i].indexOf('@')>0?m[i].split('@')[1]:m[i].replace(/^https?:\/\//i,'').split('/')[0]).toLowerCase().replace(/\.+$/,'').replace(/^www\./,'');if(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(h)&&!/(^|\.)(gmail|googlemail|yahoo|hotmail|outlook|live|icloud|proton(mail)?|linkedin|indeed|brightermonday|myjobmag|fuzu|jobwebkenya|kenyajob|glassdoor|tes|schrole|searchassociates|teacherhorizons|reliefweb|devex|facebook|instagram|twitter|x|tiktok|youtube|google|forms|bit|tinyurl|zoom|microsoft|workday|myworkdayjobs|greenhouse|lever|smartrecruiters|bamboohr|taleo|oraclecloud|whatsapp|wa|goo|hatimintstudio)\.[a-z.]+$/.test(h))return h}return''}
  window.HMSITE={read:read,hint:hint,words:words};
})();
