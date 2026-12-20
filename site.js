(function(){
  var WA='https://wa.me/254702337830?text=',KEY='hm-name';
  function get(){try{return sessionStorage.getItem(KEY)||''}catch(e){return ''}}
  function set(v){try{sessionStorage.setItem(KEY,v)}catch(e){}}
  // close the phone menu when tapping outside it
  var mn=document.querySelector('.mn');
  document.addEventListener('click',function(e){if(mn&&mn.open&&!mn.contains(e.target))mn.open=false});
  document.addEventListener('keydown',function(e){if(mn&&e.key==='Escape')mn.open=false});

  var inp=document.getElementById('nm'),ov=document.querySelector('.ov'),send=document.getElementById('send');
  function splits(w,n){ // every way to break the words into n lines
    if(n===1)return [[w.join(' ')]];
    var out=[];for(var i=1;i<=w.length-n+1;i++)splits(w.slice(i),n-1).forEach(function(r){out.push([w.slice(0,i).join(' ')].concat(r))});return out;
  }
  function draw(name){
    var words=name.split(/\s+/).filter(Boolean).slice(0,6);
    var ctx=draw.c||(draw.c=document.createElement('canvas').getContext('2d'));ctx.font='700 100px Fraunces, Georgia, serif';
    ov.querySelectorAll('text').forEach(function(t){
      var W=+t.dataset.w,H=+t.dataset.h,best=null;
      for(var n=1;n<=Math.min(+t.dataset.l,words.length);n++)splits(words,n).forEach(function(L){
        var m=Math.max.apply(null,L.map(function(s){return ctx.measureText(s).width})),s=Math.min(W/m*94,H/(n*1.08));
        if(!best||s>best.s)best={s:s,L:L};
      });
      t.textContent='';t.style.fontSize=best.s.toFixed(1)+'px';
      best.L.forEach(function(s,i){var sp=document.createElementNS('http://www.w3.org/2000/svg','tspan');sp.textContent=s;sp.setAttribute('x',t.getAttribute('x'));sp.setAttribute('y',+t.dataset.y+best.s*.34+(i-(best.L.length-1)/2)*best.s*1.08);t.appendChild(sp)});
    });
  }
  if(inp&&ov){
    var up=function(){var v=inp.value.trim();draw(v||'Your Business');set(v);
      send.textContent=v?'Send us this name':'Start on WhatsApp';
      send.href=WA+encodeURIComponent(v?'Hello HatiMint Studio, my business is called '+v+'. I would like to ask about your services.':'Hello HatiMint Studio, I would like to ask about your services.')};
    inp.value=get();up();inp.addEventListener('input',up);
    document.getElementById('try').addEventListener('submit',function(e){e.preventDefault();inp.blur()});
    if(document.fonts&&document.fonts.load)document.fonts.load('700 40px Fraunces').then(up);
  }
  var ask=document.getElementById('ask');
  if(ask){var $=function(i){return document.getElementById(i)},b=$('c2'),go=$('go'),er=$('er'),live=false;b.value=get();
    // The form goes to our inbox. If that service is not available, it opens WhatsApp with the message written.
    fetch('/api/studio').then(function(r){return r.json()}).then(function(x){if(x.ready){live=true;ask.classList.add('live');go.textContent='Send to HatiMint'}}).catch(function(){});
    var wt=function(){var n=$('c1').value.trim(),c=b.value.trim(),x=$('c3').value.trim(),s=[].map.call(ask.querySelectorAll('.ck input:checked'),function(i){return i.value});
      return WA+encodeURIComponent('Hello HatiMint Studio.'+(n?' My name is '+n+'.':'')+(c?' This is for '+c+'.':'')+(s.length?' I need: '+s.join(', ')+'.':' I would like to ask about your services.')+(x?'\n\n'+x:''))};
    var fail=function(t,el){er.textContent=t;if(el){el.setAttribute('aria-invalid','true');el.focus()}};
    $('cw').addEventListener('click',function(){location.href=wt()});
    ask.addEventListener('input',function(e){e.target.removeAttribute('aria-invalid')});
    ask.addEventListener('submit',function(e){e.preventDefault();er.textContent='';if(!live){location.href=wt();return}
      var n=$('c1').value.trim(),m=$('ce').value.trim();
      if(!n)return fail('Please add your name.',$('c1'));
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m))return fail('Please check your email address, so that we can reply.',$('ce'));
      if(!$('c3').value.trim()&&!ask.querySelector('.ck input:checked'))return fail('Please choose what you need, or tell us about it.',$('c3'));
      go.disabled=true;go.textContent='Sending…';
      fetch('/api/studio',{method:'POST',body:new FormData(ask)}).then(function(r){return r.json()}).then(function(x){if(!x.ok)throw x;
        $('okn').textContent=n;$('oke').textContent=m;$('okr').textContent=x.ref;$('okw').href=WA+encodeURIComponent('Hello HatiMint Studio. My name is '+n+'. I have just sent a request through the website. Reference: '+x.ref);
        if(x.pdf){var s=atob(x.pdf),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
          var d=document.createElement('div'),p=document.createElement('p'),a=document.createElement('a');d.className='slip';p.textContent='Your order receipt is ready. Please keep it for your records.';a.className='btn';a.href=URL.createObjectURL(new Blob([u],{type:'application/pdf'}));a.download='HatiMint Studio order receipt '+x.ref+'.pdf';a.textContent='Download your order receipt';d.append(p,a);$('ok').insertBefore(d,$('okw'))}
        ask.hidden=true;$('ok').hidden=false;$('ok').focus();$('ok').scrollIntoView({block:'center'})
      }).catch(function(x){fail(x&&x.error&&x.error!=='unavailable'?x.error:'Your request did not send. Your answers are still here. Please try again, or send it on WhatsApp.')}).then(function(){go.disabled=false;go.textContent='Send to HatiMint'})});
  }
})();
