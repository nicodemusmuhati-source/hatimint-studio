// The client's form. The number after # opens it. Unsent answers are kept on this device until they are sent.
(function(){
  var $=function(i){return document.getElementById(i)},id=location.hash.slice(1),A='/api/answers/'+id,F=null,K='hm-ans-'+id,q=0;
  function el(t,p,kids){var n=document.createElement(t);Object.keys(p||{}).forEach(function(k){if(k in n)n[k]=p[k];else n.setAttribute(k,p[k])});[].concat(kids||[]).forEach(function(c){if(c!=null)n.append(c)});return n}
  function tell(h,t){$('f').hidden=true;var m=$('msg');m.hidden=false;m.textContent='';var x=el('h1',{tabIndex:-1},h);m.append(x,el('p',{className:'in'},t));x.focus();scrollTo(0,0)}
  function read(){return{ask:F.ask.map(function(x,i){return $('q'+i).value.trim()}),facts:F.facts.map(function(f,i){return f.v.map(function(v,k){var c=document.querySelector('[name=f'+i+'_'+k+']:checked');return{a:c?c.value:'',v:c&&c.value==='new'?$('v'+i+'_'+k).value.trim():''}})}),more:$('more').value.trim()}}
  function keep(){try{localStorage.setItem(K,JSON.stringify(read()))}catch(e){}}
  function draw(){
    if(F.first)$('h').textContent=F.first+', help us finish your CV.';
    $('qs').hidden=!F.ask.length;F.ask.forEach(function(x,i){$('ql').append(el('div',{},[el('label',{htmlFor:'q'+i},x),el('textarea',{id:'q'+i,rows:2,maxLength:3000})]))});
    $('fs').hidden=!F.facts.length;F.facts.forEach(function(f,i){
      var s=el('p',{className:'st'});f.t.split(/(\u2039[^\u203a]*\u203a)/).forEach(function(p){if(p)s.append(/^\u2039/.test(p)?el('mark',{},p.slice(1,-1)):p)});var b=el('div',{className:'fact'},s);
      f.v.forEach(function(v,k){var n='f'+i+'_'+k,box=el(f.whole?'textarea':'input',{id:'v'+i+'_'+k,value:f.whole?v:'',maxLength:1500});if(!f.whole)box.type='text';var w=el('div',{hidden:true},[el('label',{htmlFor:box.id},f.whole?'Write it the way it really was':'What is the right figure or detail?'),box]);
        var ch=el('div',{className:'ch'},[['ok',f.whole?'Yes, this is true':'Correct'],['new','Change it'],['out','Take it out']].map(function(c){var r=el('input',{type:'radio',name:n,value:c[0]});r.addEventListener('change',function(){w.hidden=c[0]!=='new';if(!w.hidden)box.focus()});return el('label',{},[r,c[1]])}));
        b.append(el('fieldset',{id:n},[el('legend',{},f.whole?'Is this true of you?':v),ch,w]))});$('fl').append(b)});
    try{var o=JSON.parse(localStorage.getItem(K)||'null');if(o){o.ask.forEach(function(x,i){if($('q'+i))$('q'+i).value=x});o.facts.forEach(function(f,i){f.forEach(function(x,k){var c=x.a&&document.querySelector('[name=f'+i+'_'+k+'][value='+x.a+']');if(c){c.checked=true;if(x.a==='new'){var b=$('v'+i+'_'+k);b.value=x.v;b.parentNode.hidden=false}}})});$('more').value=o.more||''}}catch(e){}
    $('msg').hidden=true;$('f').hidden=false;$('f').addEventListener('input',keep);$('f').addEventListener('change',keep)}
  $('f').addEventListener('submit',function(e){e.preventDefault();var r=read(),bad=null,why='';
    r.facts.forEach(function(f,i){f.forEach(function(x,k){if(bad)return;if(!x.a){bad=document.querySelector('[name=f'+i+'_'+k+']');why='Please choose an answer for each highlighted part.'}else if(x.a==='new'&&!x.v){bad=$('v'+i+'_'+k);why='Please type the right detail, or choose "Take it out".'}})});
    if(!bad&&!r.facts.length&&!r.more&&!r.ask.some(Boolean)){bad=$('q0');why='Please answer at least one question first.'}
    $('er').textContent=why;if(bad){bad.focus();return}
    var b=$('go');b.disabled=true;b.textContent='Sending…';
    fetch(A,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(r)}).then(function(a){if(a.status===404)return tell('This form has closed.','Please contact us and we will send you a new link.');if(!a.ok)throw 0;try{localStorage.removeItem(K)}catch(x){}tell('Thank you. We have your answers.','We will put them into your CV and contact you if we need anything else. You can close this page.')}).catch(function(){$('er').textContent='Your answers did not send. Check your connection and press the button again. Nothing you typed is lost.';b.disabled=false;b.textContent='Submit my answers'})});
  if(!/^[0-9a-f]{32}$/.test(id))return tell('This link is not complete.','Please open the link from our message again, or contact us and we will send a new one.');
  fetch(A).then(function(a){if(a.status===404){tell('This form has closed.','Forms close after 30 days, or when we send a newer one. Please look for a newer message from us, or contact us.');return null}if(!a.ok)throw 0;return a.json()}).then(function(j){if(!j)return;if(j.done)return tell('We already have your answers.','Thank you. If something has changed, please contact us.');F=j;draw()}).catch(function(){if(!F)tell('Your questions did not open.','Check your connection, then refresh this page.')});
})();
