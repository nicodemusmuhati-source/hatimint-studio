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
  var f=$('ask');
  if(f){$('c1').value=m.n||'';$('c2').value=m.r||'';
    var live=false,go=$('go'),er=$('er'),cf=$('cf'),list=[];
    fetch('/api/cv').then(function(r){return r.json()}).then(function(x){if(x.ready){live=true;f.classList.add('live');go.textContent='Send to HatiMint'}}).catch(function(){});
    function waText(){var n=$('c1').value.trim(),r=$('c2').value.trim(),x=$('c3').value.trim(),s=[].map.call(f.querySelectorAll('.ck input:checked'),function(i){return i.value});
      return WA+encodeURIComponent('Hello HatiMint Careers.'+(n?' My name is '+n+'.':'')+(r?' I am aiming for: '+r+'.':'')+(s.length?' I need: '+s.join(', ')+'.':' I would like help with my career documents.')+(x?'\n\n'+x:''))}
    function size(){return list.reduce(function(a,b){return a+b.size},0)}
    function show(){var u=$('fl');u.textContent='';list.forEach(function(x,i){var l=document.createElement('li'),s=document.createElement('span'),b=document.createElement('button');s.textContent=x.name;b.type='button';b.textContent='Remove';b.setAttribute('aria-label','Remove '+x.name);b.onclick=function(){list.splice(i,1);show();cf.focus()};l.append(s,b);u.append(l)})}
    function fail(t,el,w){er.textContent=t;if(w){var a=document.createElement('a');a.href=waText();a.textContent='Send it on WhatsApp instead';er.append(' ',a,'.')}if(el){el.setAttribute('aria-invalid','true');el.focus()}}
    cf.addEventListener('change',function(){er.textContent='';[].forEach.call(cf.files,function(x){if(!/\.(pdf|docx?|jpe?g|png)$/i.test(x.name))fail('Please attach a PDF, Word, JPG or PNG file.');else if(list.length>=3)fail('Please attach up to three files.');else if(size()+x.size>8388608)fail('Those files are larger than 8 MB together. Please choose a smaller copy.');else list.push(x)});cf.value='';show()});
    f.addEventListener('input',function(e){e.target.removeAttribute('aria-invalid')});
    f.addEventListener('submit',function(e){e.preventDefault();er.textContent='';
      if(!live){location.href=waText();return}
      var em=$('ce').value.trim(),n=$('c1').value.trim();
      if(!n)return fail('Please add your name.',$('c1'));
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em))return fail('Please check your email address, so that we can reply.',$('ce'));
      if(!list.length&&!$('c3').value.trim()&&!f.querySelector('.ck input:checked'))return fail('Please attach your CV or tell us what you need.',cf);
      var d=new FormData(f);d.delete('files');list.forEach(function(x){d.append('files',x)});
      go.disabled=true;go.textContent='Sending…';
      fetch('/api/cv',{method:'POST',body:d}).then(function(r){return r.json()}).then(function(x){
        if(x.ok){$('okn').textContent=n;$('oke').textContent=em;f.hidden=true;$('ok').hidden=false;$('ok').focus();$('ok').scrollIntoView({block:'center'});return}
        throw x}).catch(function(x){var m=x&&x.error&&x.error!=='unavailable'&&x.error;fail(m||'Your request did not send. Your answers are still here, so please try again in a moment.',null,!m)}).then(function(){go.disabled=false;go.textContent='Send to HatiMint'})});
  }
})();
