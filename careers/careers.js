(function(){
  var WA='https://wa.me/254702337830?text=',K='hm-careers',$=function(i){return document.getElementById(i)};
  var m={};try{m=JSON.parse(sessionStorage.getItem(K)||'{}')}catch(e){}
  function save(){try{sessionStorage.setItem(K,JSON.stringify(m))}catch(e){}}
  var mn=document.querySelector('.mn');
  document.addEventListener('click',function(e){if(mn&&mn.open&&!mn.contains(e.target))mn.open=false});
  document.addEventListener('keydown',function(e){if(mn&&e.key==='Escape')mn.open=false});
  function put(t,s){t.textContent=s;t.style.fontSize=t.dataset.s+'px';var w=t.getComputedTextLength();if(w>+t.dataset.w)t.style.fontSize=(t.dataset.s*t.dataset.w/w).toFixed(1)+'px'}
  var a=$('n1'),b=$('n2');
  if(a&&b){
    a.value=m.n||'';b.value=m.r||'';
    var up=function(){m.n=a.value.trim();m.r=b.value.trim();save();put($('t-name'),m.n||'Your Name');put($('t-role'),m.r||'The job you want');
      $('send').href=WA+encodeURIComponent('Hello HatiMint Careers, '+(m.n?'my name is '+m.n+'. ':'')+(m.r?(m.n?'I':'I')+' would like help applying for this role: '+m.r+'.':'I would like help with my CV.'))};
    a.addEventListener('input',up);b.addEventListener('input',up);up();
    $('try').addEventListener('submit',function(e){e.preventDefault()});
    if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load('700 40px Fraunces'),document.fonts.load('700 20px "DM Sans"')]).then(up);
  }
  // Shared by both forms: keeps the chosen files in `list` and draws them with Remove buttons.
  function files(inp,ul,list,fail,clear){
    function draw(){ul.textContent='';list.forEach(function(x,i){var l=document.createElement('li'),s=document.createElement('span'),b=document.createElement('button');s.textContent=x.name;b.type='button';b.textContent='Remove';b.setAttribute('aria-label','Remove '+x.name);b.onclick=function(){list.splice(i,1);draw();inp.focus()};l.append(s,b);ul.append(l)})}
    inp.addEventListener('change',function(){clear();[].forEach.call(inp.files,function(x){var t=list.reduce(function(a,b){return a+b.size},0);if(!/\.(pdf|docx?|jpe?g|png)$/i.test(x.name))fail('Please attach a PDF, Word, JPG or PNG file.');else if(list.length>=3)fail('Please attach up to three files.');else if(t+x.size>8388608)fail('Those files are larger than 8 MB together. Please choose a smaller copy.');else list.push(x)});inp.value='';draw()});
    return draw;
  }
  // "Are you applying for a job right now?" Only a yes shows the job description, the organisation, the website, other files and the cover letter question.
  [].forEach.call(document.querySelectorAll('.yn[id$="ap"]'),function(q){var x=$(q.id.replace(/ap$/,'jx'));q.addEventListener('change',function(){x.hidden=!q.querySelector('input[value=yes]:checked')})});
  [].forEach.call(document.querySelectorAll('.up.sm input'),function(i){var s=document.querySelector('[data-for="'+i.id+'"]'),h=s.textContent;i.addEventListener('change',function(){var n=[].map.call(i.files,function(x){return x.name});if(n.length>2){i.value='';n=[];s.textContent='Please choose up to two files.';return}s.textContent=n.length?n.join(', '):h;i.closest('.up').classList.toggle('on',!!n.length)})});
  // Takes out the job details when the client is not applying now, and checks the size of every file together.
  function jobdata(f,d,list){if(!f.querySelector('input[name=applying][value=yes]:checked'))['jd','org','site','extra','letter','jdfile','orgfile','morefile'].forEach(function(k){d.delete(k)});else['jdfile','orgfile','morefile'].forEach(function(k){var v=d.getAll(k).filter(function(x){return x&&x.size});d.delete(k);v.forEach(function(x){d.append(k,x)})});
    var all=list.concat(['jdfile','orgfile','morefile'].reduce(function(a,k){return a.concat(d.getAll(k))},[]));if(all.some(function(x){return !/\.(pdf|docx?|jpe?g|png|txt)$/i.test(x.name)}))return'Please attach PDF, Word, text, JPG or PNG files only.';if(all.reduce(function(a,x){return a+x.size},0)>10485760)return'Your files are larger than 10 MB together. Please send smaller copies.';return''}
  // The signed order receipt, ready to download.
  function slip(box,x){var o=box.querySelector('.slip');if(o)o.remove();if(!x.pdf)return;var s=atob(x.pdf),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
    var d=document.createElement('div'),p=document.createElement('p'),a=document.createElement('a');d.className='slip';p.textContent='Your signed order receipt is ready. Please keep it for your records.';a.className='btn';a.href=URL.createObjectURL(new Blob([u],{type:'application/pdf'}));a.download='HatiMint order receipt '+x.ref+'.pdf';a.textContent='Download your order receipt';d.append(p,a);box.insertBefore(d,box.querySelector('a.btn'))}
  var wd=$('wd'),ready=(wd||$('ask'))?fetch('/api/cv').then(function(r){return r.json()}).then(function(x){return !!x.ready}).catch(function(){return false}):Promise.resolve(false);
  var f=$('ask');
  if(f){$('c1').value=m.n||'';$('c2').value=m.r||'';
    var live=false,go=$('go'),er=$('er'),cf=$('cf'),list=[];
    ready.then(function(y){if(y){live=true;f.classList.add('live');go.textContent='Send to HatiMint'}});
    function waText(){var n=$('c1').value.trim(),r=$('c2').value.trim(),x=$('c3').value.trim(),s=[].map.call(f.querySelectorAll('.ck input:checked'),function(i){return i.value});
      return WA+encodeURIComponent('Hello HatiMint Careers.'+(n?' My name is '+n+'.':'')+(r?' I am aiming for: '+r+'.':'')+(s.length?' I need: '+s.join(', ')+'.':' I would like help with my career documents.')+(x?'\n\n'+x:''))}
    function fail(t,el,w){er.textContent=t;if(w){var a=document.createElement('a');a.href=waText();a.setAttribute('data-direct','');a.textContent='Send it on WhatsApp instead';er.append(' ',a,'.')}if(el){el.setAttribute('aria-invalid','true');el.focus()}}
    files(cf,$('fl'),list,fail,function(){er.textContent=''});
    f.addEventListener('input',function(e){e.target.removeAttribute('aria-invalid')});
    f.addEventListener('submit',function(e){e.preventDefault();er.textContent='';
      if(!live){location.href=waText();return}
      var em=$('ce').value.trim(),n=$('c1').value.trim();
      if(!n)return fail('Please add your name.',$('c1'));
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em))return fail('Please check your email address, so that we can reply.',$('ce'));
      if(!list.length&&!$('c3').value.trim()&&!f.querySelector('.ck input:checked'))return fail('Please attach your CV or tell us what you need.',cf);
      var d=new FormData(f);d.delete('files');list.forEach(function(x){d.append('files',x)});var big=jobdata(f,d,list);if(big)return fail(big);
      go.disabled=true;go.textContent='Sending…';
      fetch('/api/cv',{method:'POST',body:d}).then(function(r){return r.json()}).then(function(x){
        if(x.ok){$('okn').textContent=n;$('oke').textContent=em;$('okr').textContent=x.ref;slip($('ok'),x);f.hidden=true;$('ok').hidden=false;$('ok').focus();$('ok').scrollIntoView({block:'center'});return}
        throw x}).catch(function(x){var m=x&&x.error&&x.error!=='unavailable'&&x.error;fail(m||'Your request did not send. Your answers are still here, so please try again in a moment.',null,!m)}).then(function(){go.disabled=false;go.textContent='Send to HatiMint'})});
  }
  // Every WhatsApp link opens this step first: the CV and preferences are emailed to us, then WhatsApp opens with the message written.
  if(wd&&wd.showModal)ready.then(function(y){
    if(!y)return;
    var w=$('wf'),we=$('we'),wg=$('wg'),wdn=$('wdn'),inp=$('w4'),list=[],req='',direct='';
    function fail(t,el){we.textContent=t;if(el){el.setAttribute('aria-invalid','true');el.focus()}}
    var draw=files(inp,$('wl'),list,fail,function(){we.textContent=''});
    document.addEventListener('click',function(e){
      var l=e.target.closest&&e.target.closest('a[href^="https://wa.me/"]');
      if(!l||l.hasAttribute('data-direct')||e.ctrlKey||e.metaKey||e.shiftKey)return;
      e.preventDefault();direct=l.href;$('wj').href=direct;
      req=l.id==='send'?'':(new URL(direct).searchParams.get('text')||'').replace(/^Hello HatiMint Careers,\s*/,'').trim();
      if(m.n)$('w1').value=m.n;if(m.r)$('w3').value=m.r;
      w.hidden=false;wdn.hidden=true;we.textContent='';if(window.hmCV&&!list.length){list.push(window.hmCV);draw()}wd.showModal();$('wh').focus();wd.scrollTop=0;
    });
    $('wx').addEventListener('click',function(){wd.close()});
    $('wj').addEventListener('click',function(){wd.close()});
    w.addEventListener('input',function(e){e.target.removeAttribute('aria-invalid')});
    w.addEventListener('submit',function(e){e.preventDefault();we.textContent='';
      var n=$('w1').value.trim(),p=$('w2').value.trim(),r=$('w3').value.trim(),x=$('w5').value.trim();
      if(!n)return fail('Please add your name.',$('w1'));
      if(p.replace(/\D/g,'').length<9)return fail('Please check your WhatsApp number, so that we can match your message to your CV.',$('w2'));
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($('w6').value.trim()))return fail('Please check your email address, so that we can reply.',$('w6'));
      m.n=n;m.r=r;save();
      var d=new FormData(w);d.delete('files');d.append('via','whatsapp');if(req)d.append('need',req);list.forEach(function(q){d.append('files',q)});var big=jobdata(w,d,list);if(big)return fail(big);
      wg.disabled=true;wg.textContent=list.length?'Sending your CV…':'Sending…';
      fetch('/api/cv',{method:'POST',body:d}).then(function(q){return q.json()}).then(function(q){
        if(!q.ok)throw q;
        var c=list.length,t='Hello HatiMint Careers. My name is '+n+'. '+(r?'I am aiming for: '+r+'. ':'')+(req||(r?'':'I would like help with my CV.'));
        t=t.trim()+(x?'\n\nMy preferences: '+x:'')+'\n\n'+(c?'I have sent my CV to your inbox through the website.':'I have also sent these details to your inbox.')+' Reference: '+q.ref;
        var u=WA+encodeURIComponent(t);
        $('wo').href=u;$('wr').textContent=q.ref;$('wc').textContent=c?'Your CV is in our inbox.':'Your details are in our inbox.';
        slip(wdn,q);$('wn').textContent='We will reply by WhatsApp or email. To start the chat now, open WhatsApp: your message is already written.';w.hidden=true;wdn.hidden=false;wdn.focus();wd.scrollTop=0;list.length=0;draw();$('w5').value='';
      }).catch(function(q){fail(q&&q.error&&q.error!=='unavailable'?q.error:'Your CV did not send. Your answers are still here, so please try again, or use the link below and attach your CV in WhatsApp.')}).then(function(){wg.disabled=false;wg.textContent='Send to HatiMint'});
    });
  });
})();
