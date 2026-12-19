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
    f.addEventListener('submit',function(e){e.preventDefault();
      var n=$('c1').value.trim(),r=$('c2').value.trim(),x=$('c3').value.trim(),s=[].map.call(f.querySelectorAll('input:checked'),function(i){return i.value});
      location.href=WA+encodeURIComponent('Hello HatiMint Careers.'+(n?' My name is '+n+'.':'')+(r?' I am aiming for: '+r+'.':'')+(s.length?' I need: '+s.join(', ')+'.':' I would like help with my career documents.')+(x?'\n\n'+x:''))});
  }
})();
