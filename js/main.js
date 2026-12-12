/* Sreejan Dahal portfolio: PCB background, scroll power-on, clock, copy email, probe cursor */
(function(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){var p=document.getElementById('pulse');if(p)p.style.display='none'}
  var cv=document.getElementById('pcb'),ctx=cv.getContext('2d');
  var segs=[],pads=[],W=0,VH=0,DH=0,mx=-999,my=-999,raf=0,G=36,prog=1,seed=(Math.random()*4294967296)>>>0;
  function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  var D=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
  /* The whole page is one board. Traces are generated for the full document height
     from a new random seed on every load; the window is a viewport onto that board. */
  function build(){
    var r=rng(seed);segs=[];pads=[];var n=Math.round(W*DH/24000);
    for(var i=0;i<n;i++){
      var x=Math.round(r()*W/G)*G,y=Math.round(r()*DH/G)*G,d=Math.floor(r()*8);
      pads.push([x,y,r()<.35?1:0]);var k=3+Math.floor(r()*4);
      for(var j=0;j<k;j++){
        var len=(2+Math.floor(r()*5))*G,nx=x+D[d][0]*len,ny=y+D[d][1]*len;
        segs.push([x,y,nx,ny]);x=nx;y=ny;d=(d+(r()<.5?1:7))%8;
      }
      pads.push([x,y,2]);
    }
    var ends=pads.length,seen={};
    for(var a=0;a<segs.length;a++){
      for(var b=a+1;b<segs.length;b++){
        var A=segs[a],B=segs[b];
        if(Math.max(A[1],A[3])<Math.min(B[1],B[3])||Math.max(B[1],B[3])<Math.min(A[1],A[3]))continue;
        var dd=(A[2]-A[0])*(B[3]-B[1])-(A[3]-A[1])*(B[2]-B[0]);
        if(!dd)continue;
        var t=((B[0]-A[0])*(B[3]-B[1])-(B[1]-A[1])*(B[2]-B[0]))/dd;
        var u=((B[0]-A[0])*(A[3]-A[1])-(B[1]-A[1])*(A[2]-A[0]))/dd;
        if(t<=.001||t>=.999||u<=.001||u>=.999)continue;
        var cx=Math.round(A[0]+t*(A[2]-A[0])),cy=Math.round(A[1]+t*(A[3]-A[1])),key=cx+','+cy;
        if(seen[key])continue;seen[key]=1;
        var near=false;for(var q=0;q<ends;q++){if(Math.abs(pads[q][0]-cx)<14&&Math.abs(pads[q][1]-cy)<14){near=true;break}}
        if(!near)pads.push([cx,cy,2]);
      }
    }
  }
  function draw(){
    raf=0;var sy=window.scrollY||0;ctx.clearRect(0,0,W,VH);
    ctx.save();ctx.translate(0,-sy);
    var s=ctx.createRadialGradient(mx,my+sy,0,mx,my+sy,230);
    s.addColorStop(0,'rgba(214,204,255,.95)');s.addColorStop(.5,'rgba(160,145,255,.55)');s.addColorStop(1,'rgba(139,123,255,.2)');
    var top=sy-40,bot=sy+VH+40;
    ctx.lineWidth=3;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=s;
    var ns=segs.length*prog,fi=Math.floor(ns);ctx.beginPath();
    for(var i=0;i<segs.length&&i<=fi;i++){var q=segs[i];if(Math.max(q[1],q[3])<top||Math.min(q[1],q[3])>bot)continue;var f=i<fi?1:ns-fi;ctx.moveTo(q[0],q[1]);ctx.lineTo(q[0]+(q[2]-q[0])*f,q[1]+(q[3]-q[1])*f)}
    ctx.stroke();
    for(var j=0;j<pads.length*prog;j++){
      var P=pads[j],t=P[2],px=P[0],py=P[1];
      if(py<top||py>bot)continue;
      ctx.fillStyle=s;ctx.beginPath();
      if(t===0){ctx.rect(px-8,py-6,16,12)}else if(t===1){ctx.arc(px,py,9,0,6.2832)}else{ctx.arc(px,py,6.5,0,6.2832)}
      ctx.fill();
      if(t>0){ctx.fillStyle='#08241b';ctx.beginPath();ctx.arc(px,py,t===1?3.6:2.4,0,6.2832);ctx.fill()}
    }
    /* board edge and mounting holes */
    ctx.lineWidth=2;ctx.strokeRect(10,10,W-20,DH-20);
    var M=[[30,30],[W-30,30],[30,DH-30],[W-30,DH-30]];
    for(var m=0;m<4;m++){
      if(M[m][1]<top||M[m][1]>bot)continue;
      ctx.fillStyle=s;ctx.beginPath();ctx.arc(M[m][0],M[m][1],15,0,6.2832);ctx.fill();
      ctx.fillStyle='#08241b';ctx.beginPath();ctx.arc(M[m][0],M[m][1],7,0,6.2832);ctx.fill();
    }
    ctx.restore();
  }
  function ask(){if(!raf)raf=requestAnimationFrame(draw)}
  function size(force){
    var dpr=Math.min(window.devicePixelRatio||1,2),w=window.innerWidth,vh=window.innerHeight,
        dh=Math.max(document.documentElement.scrollHeight,vh);
    if(!force&&w===W&&vh===VH&&Math.abs(dh-DH)<40)return;
    var rebuild=!segs.length||w!==W||Math.abs(dh-DH)>=40;
    W=w;VH=vh;DH=dh;cv.width=W*dpr;cv.height=VH*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    if(rebuild)build();ask();
  }
  window.addEventListener('resize',function(){size()});
  window.addEventListener('load',function(){size()});
  if(window.ResizeObserver){new ResizeObserver(function(){size()}).observe(document.body)}
  window.addEventListener('scroll',ask,{passive:true});
  window.addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY;ask()},{passive:true});
  window.addEventListener('pointerleave',function(){mx=my=-999;ask()});
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches,t0=null;
  function intro(ts){if(t0===null)t0=ts;var p=Math.min((ts-t0)/2600,1);prog=1-Math.pow(1-p,2);ask();if(p<1)requestAnimationFrame(intro)}
  if(reduce){prog=1}else{prog=0;requestAnimationFrame(intro)}
  var lit=document.getElementById('lit'),rail=lit.parentNode,hs=[].slice.call(document.querySelectorAll('h2'));
  function power(){
    var top=rail.getBoundingClientRect().top+window.scrollY,sm=document.documentElement.scrollHeight-window.innerHeight,y=sm>0?window.scrollY/sm*rail.offsetHeight:0;
    y=Math.max(0,Math.min(y,rail.offsetHeight));lit.style.height=y+'px';
    hs.forEach(function(h){h.classList.toggle('on',h.getBoundingClientRect().top+window.scrollY-top<y)});
  }
  window.addEventListener('scroll',power,{passive:true});window.addEventListener('resize',power);window.addEventListener('load',power);power();
  var npt=document.getElementById('npt');
  function tick(){try{npt.textContent='NPT '+new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Kathmandu',hour12:false})}catch(e){}}
  tick();setInterval(tick,1000);
  var cb=document.getElementById('copy'),msg=document.getElementById('copied'),em='hello@sreejandahal.com.np';
  function done(ok){cb.textContent=ok?'Copied':'Copy failed';msg.textContent=cb.textContent;setTimeout(function(){cb.textContent='Copy email';msg.textContent=''},1800)}
  function fb(){try{var a=document.createElement('textarea');a.value=em;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();var ok=document.execCommand('copy');document.body.removeChild(a);done(ok)}catch(e){done(false)}}
  cb.addEventListener('click',function(){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(em).then(function(){done(true)},fb)}else{fb()}});
  var pr=document.getElementById('probe');
  if(window.matchMedia('(pointer:fine)').matches&&!reduce){
    document.documentElement.classList.add('cx');
    var px=-100,py=-100,tx=-100,ty=-100;
    window.addEventListener('pointermove',function(e){tx=e.clientX;ty=e.clientY;pr.style.opacity=1;pr.classList.toggle('hot',!!(e.target.closest&&e.target.closest('a,button,.card,.bench li,.pin,.vbar,.hbar')))},{passive:true});
    (function loop(){px+=(tx-px)*.3;py+=(ty-py)*.3;pr.style.transform='translate('+px+'px,'+py+'px)';requestAnimationFrame(loop)})();
  }
  /* custom scrollbars: pointer capture keeps the probe cursor alive while dragging */
  if(document.documentElement.classList.contains('cx')){
    var vb=document.createElement('div');vb.className='vbar';vb.innerHTML='<div class="vthumb"></div>';document.body.appendChild(vb);
    var vt=vb.firstChild,vd=null;
    var vmax=function(){return document.documentElement.scrollHeight-window.innerHeight};
    var vgo=function(y){window.scrollTo({top:y,behavior:'instant'})};
    function vlayout(){var tr=vb.clientHeight,mx2=vmax(),th=Math.max(36,tr*window.innerHeight/document.documentElement.scrollHeight);
      vt.style.height=th+'px';vt.style.top=(mx2>0?window.scrollY/mx2*(tr-th):0)+'px';vb.style.display=mx2>1?'block':'none'}
    vt.addEventListener('pointerdown',function(e){vd={y:e.clientY,s:window.scrollY};vt.setPointerCapture(e.pointerId);e.preventDefault()});
    vt.addEventListener('pointermove',function(e){if(vd)vgo(vd.s+(e.clientY-vd.y)*vmax()/(vb.clientHeight-vt.offsetHeight))});
    vt.addEventListener('pointerup',function(){vd=null});
    vt.addEventListener('pointercancel',function(){vd=null});
    vb.addEventListener('pointerdown',function(e){if(e.target!==vb)return;var r=vb.getBoundingClientRect(),th=vt.offsetHeight;
      vgo(Math.max(0,Math.min(1,(e.clientY-r.top-th/2)/(r.height-th)))*vmax())});
    window.addEventListener('scroll',vlayout,{passive:true});window.addEventListener('resize',vlayout);window.addEventListener('load',vlayout);
    if(window.ResizeObserver){new ResizeObserver(vlayout).observe(document.body)}
    vlayout();
    var sc=document.querySelector('.scroll');
    if(sc){
      var hb=document.createElement('div');hb.className='hbar';hb.innerHTML='<div class="hthumb"></div>';sc.parentNode.insertBefore(hb,sc.nextSibling);
      var ht=hb.firstChild,hd=null;
      function hlayout(){var cw=sc.clientWidth,sw=sc.scrollWidth,tr=hb.clientWidth,tw=Math.max(36,tr*cw/sw);
        hb.style.display=sw>cw+1?'block':'none';ht.style.width=tw+'px';ht.style.left=(sw>cw?sc.scrollLeft/(sw-cw)*(tr-tw):0)+'px'}
      ht.addEventListener('pointerdown',function(e){hd={x:e.clientX,s:sc.scrollLeft};ht.setPointerCapture(e.pointerId);e.preventDefault()});
      ht.addEventListener('pointermove',function(e){if(hd)sc.scrollLeft=hd.s+(e.clientX-hd.x)*(sc.scrollWidth-sc.clientWidth)/(hb.clientWidth-ht.offsetWidth)});
      ht.addEventListener('pointerup',function(){hd=null});
      ht.addEventListener('pointercancel',function(){hd=null});
      hb.addEventListener('pointerdown',function(e){if(e.target!==hb)return;var r=hb.getBoundingClientRect(),tw=ht.offsetWidth;
        sc.scrollLeft=Math.max(0,Math.min(1,(e.clientX-r.left-tw/2)/(r.width-tw)))*(sc.scrollWidth-sc.clientWidth)});
      sc.addEventListener('scroll',hlayout,{passive:true});window.addEventListener('resize',hlayout);window.addEventListener('load',hlayout);hlayout();
    }
  }

  size();
})();
