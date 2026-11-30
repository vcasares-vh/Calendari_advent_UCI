(function(){
  var $=function(id){return document.getElementById(id)};

  // Neu
  var s=$('snow');
  for(var i=0;i<35;i++){var f=document.createElement('div');f.className='flake';f.textContent='❄︎';
    f.style.left=Math.random()*100+'%';f.style.fontSize=(8+Math.random()*14)+'px';
    f.style.animationDuration=(8+Math.random()*10)+'s';f.style.animationDelay=(-Math.random()*15)+'s';s.appendChild(f);}

  // Garlanda de llums de Nadal (dibuixada en canvas perquè el mode fosc del mòbil no la canviï)
  var colors=[[255,64,64],[61,255,122],[255,210,63],[77,184,255],[255,64,64],[255,244,214]];
  var gl=$('garland'),gc=document.createElement('canvas'),gx=gc.getContext('2d');gl.appendChild(gc);
  var bulbs=[],W,H,wire=[],still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setup(){
    var dpr=window.devicePixelRatio||1;W=gl.clientWidth;H=gl.clientHeight;
    gc.width=W*dpr;gc.height=H*dpr;gx.setTransform(dpr,0,0,dpr,0,0);
    var top=8,depth=H-52,swags=Math.max(2,Math.round(W/320));
    var y=function(x){return top+depth*Math.abs(Math.sin(Math.PI*swags*x/W))};
    wire=[];for(var x=0;x<=W+4;x+=4)wire.push([x,y(x)]);
    var n=Math.max(12,Math.round(W/34));bulbs=[];
    for(var k=0;k<n;k++){var bx=(k+.5)*W/n;
      bulbs.push({x:bx,y:y(bx)+2,c:colors[k%colors.length],r:(k%2?1:-1)*.14,ph:Math.random()*6.3,sp:2+Math.random()*2.2})}
  }
  function rgba(c,a){return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')'}
  function draw(t){
    gx.clearRect(0,0,W,H);
    gx.beginPath();gx.moveTo(wire[0][0],wire[0][1]);for(var i=1;i<wire.length;i++)gx.lineTo(wire[i][0],wire[i][1]);
    gx.strokeStyle='#1f5a2c';gx.lineWidth=3;gx.stroke();
    for(var k=0;k<bulbs.length;k++){
      var b=bulbs[k],on=still?1:.3+.7*(.5+.5*Math.sin(t/1000*b.sp+b.ph));
      gx.save();gx.translate(b.x,b.y);gx.rotate(b.r);
      var gg=gx.createRadialGradient(0,13,0,0,13,26);
      gg.addColorStop(0,rgba(b.c,.65*on));gg.addColorStop(1,rgba(b.c,0));
      gx.fillStyle=gg;gx.beginPath();gx.arc(0,13,26,0,7);gx.fill();
      var bg=gx.createRadialGradient(-2,10,1,0,13,11);
      bg.addColorStop(0,'rgba(255,255,255,'+(.4+.5*on)+')');bg.addColorStop(.45,rgba(b.c,.45+.55*on));
      bg.addColorStop(1,rgba(b.c.map(function(v){return Math.round(v*.55)}),.6+.4*on));
      gx.fillStyle=bg;gx.beginPath();gx.ellipse(0,13,6.5,10.5,0,0,7);gx.fill();
      gx.fillStyle='#1b4d26';gx.fillRect(-4.5,-1,9,6);
      gx.restore();
    }
  }
  function loop(t){draw(t);if(!still)requestAnimationFrame(loop)}
  setup();requestAnimationFrame(loop);
  var t;window.addEventListener('resize',function(){clearTimeout(t);t=setTimeout(function(){setup();if(still)draw(0)},150)});

  // Calendari amb rasca i guanya
  function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}

  function scratchCard(cell,d,key){
    var cv=document.createElement('canvas');cell.appendChild(cv);
    var ctx=cv.getContext('2d'),dpr=window.devicePixelRatio||1,W,H,done=false,last=null,moves=0;
    function paint(){
      var r=cell.getBoundingClientRect();W=r.width;H=r.height;
      cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
      var g=ctx.createLinearGradient(0,0,W,H);
      g.addColorStop(0,'#b9bcc2');g.addColorStop(.45,'#f2f3f5');g.addColorStop(.55,'#d6d8dc');g.addColorStop(1,'#9a9da3');
      ctx.globalCompositeOperation='source-over';ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      for(var i=0;i<40;i++){ctx.fillStyle='rgba(255,255,255,'+(.3+Math.random()*.5)+')';
        ctx.fillRect(Math.random()*W,Math.random()*H,1.5,1.5)}
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillStyle='#8f1424';ctx.font='bold '+Math.round(W*.34)+'px Georgia,serif';ctx.fillText(d,W/2,H*.42);
      ctx.fillStyle='#5a5d63';ctx.font='bold '+Math.round(W*.14)+'px "Trebuchet MS",sans-serif';ctx.fillText('Rasca!',W/2,H*.78);
    }
    paint();
    function pos(e){var r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
    function scratch(p){
      ctx.globalCompositeOperation='destination-out';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=W*.2;
      ctx.beginPath();ctx.moveTo((last||p).x,(last||p).y);ctx.lineTo(p.x+.1,p.y);ctx.stroke();last=p;
      if(++moves%6===0)check();
    }
    function check(){
      var data=ctx.getImageData(0,0,cv.width,cv.height).data,clear=0,tot=0;
      for(var i=3;i<data.length;i+=4*16){tot++;if(data[i]<40)clear++}
      if(clear/tot>.5)reveal();
    }
    function reveal(){if(done)return;done=true;cv.classList.add('gone');store(key,'1');
      setTimeout(function(){cv.remove();cell.classList.remove('scratch');cell.classList.add('just')},650)}
    cv.addEventListener('pointerdown',function(e){cv.setPointerCapture(e.pointerId);last=null;scratch(pos(e))});
    cv.addEventListener('pointermove',function(e){if(e.buttons||e.pointerType==='touch'){if(cv.hasPointerCapture(e.pointerId))scratch(pos(e))}});
    cv.addEventListener('pointerup',function(){last=null;check()});
    window.addEventListener('resize',function(){if(!done){last=null;paint()}});
  }

  function render(data){
    var dias=data.dias||{},rascar=(data.rascar||[]).map(String),g=$('grid');g.innerHTML='';
    for(var d=1;d<=24;d++){
      var name=((dias[d]||'')+'').trim();
      var c=document.createElement('div');c.className='day';
      var a=document.createElement('div');a.className='n';a.textContent=d;c.appendChild(a);
      if(name){var w=document.createElement('div');w.className='w';w.textContent=name;c.appendChild(w)}
      g.appendChild(c);
      var key='rascat-'+d+'-'+name;
      if(name&&rascar.indexOf(String(d))>-1&&!store(key)){c.classList.add('scratch');scratchCard(c,d,key)}
    }
  }
  fetch('data.json?'+Date.now()).then(function(r){return r.json()}).then(function(d){render(d)})
    .catch(function(){$('msg').textContent="No s'ha pogut carregar data.json"});
})();
