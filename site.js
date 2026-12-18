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
  if(ask){var b=document.getElementById('c2');b.value=get();
    ask.addEventListener('submit',function(e){e.preventDefault();
      var n=document.getElementById('c1').value.trim(),c=b.value.trim(),x=document.getElementById('c3').value.trim(),s=[].map.call(ask.querySelectorAll('input:checked'),function(i){return i.value});
      var m='Hello HatiMint Studio.'+(n?' My name is '+n+'.':'')+(c?' This is for '+c+'.':'')+(s.length?' I need: '+s.join(', ')+'.':' I would like to ask about your services.')+(x?'\n\n'+x:'');
      location.href=WA+encodeURIComponent(m)});
  }
})();
