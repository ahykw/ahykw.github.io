'use strict';
const $=s=>document.querySelector(s);
const svg=id=>'<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>';
const topics=['All','Video to audio','Audio + video','Video generation','Image & 3D','Systems'];
const highlights=[
  {i:1, name:'Linear Fusion MultiDiffusion',image:'air_balloons.png',icon:'sphere',action:'Explore 360°',
   desc:'Generate a seamless 360° panorama from a text prompt without retraining the image model.'},
  {i:2, name:'Step-by-Step Video-to-Audio',image:'sail.jpg',icon:'sound',action:'Mix 5 sounds',
   desc:'Build a soundtrack one sound at a time. Hear the waves, sail, and wind together or on their own.'},
  {i:0, name:'Disen-Forcing',image:'runner.jpg',icon:'play',action:'Compare videos',
   desc:'Keep the same subject moving naturally as a generated video gets longer.'}
];
const signal='<svg class="signal" viewBox="0 0 228 34" aria-hidden="true">'+amplitudes.map((h,i)=>'<rect x="'+i*3+'" y="'+(17-h/2)+'" width="1.7" height="'+h+'" rx=".8" fill="white"/>').join('')+'</svg>';
function links(p){
  return ['project','arXiv','OpenReview','code','video'].filter(k=>p.links[k]).map(k=>
    '<a href="'+p.links[k]+'">'+({project:'Project',code:'Code',video:'Video'}[k]||k)+svg('arrow')+'</a>').join('');
}
const tag=p=>'<button class="tag" data-topic="'+p.tag+'">'+p.tag+'</button>';
const award=p=>p.award
  ? '<a class="award" href="'+p.award.url+'" aria-label="'+p.award.name+' at '+p.venue+' — official workshop website">'+svg('trophy')+p.award.name+svg('arrow')+'</a>'
  : '';
const meta=p=>'<div class="meta"><span class="venue">'+p.venue+'</span>'+award(p)+tag(p)+'</div>';
$('#features').innerHTML=highlights.map((h,n)=>{
  const p=papers[h.i];
  return '<article class="feature"><button class="demo" data-n="'+n+'" aria-label="'+h.action+' — '+h.name+'"><img src="media/'+h.image+'" alt="">'+(n===1?signal:'')+'<span class="action">'+svg(h.icon)+h.action+'</span></button>'+meta(p)+'<h3><a href="'+p.links.project+'">'+h.name+'</a></h3><p>'+h.desc+'</p><div class="links">'+links(p)+'</div></article>';
}).join('');
const archive=$('#archive'), search=$('.search input'), filters=$('#filters');
let topic='All';
filters.innerHTML=topics.map(t=>'<button data-topic="'+t+'">'+t+'</button>').join('');
const artwork=[
  ['runner.jpg','A kangaroo running through a snowy street'],
  ['air_balloons.png','Spherical panorama with hot air balloons'],
  ['sail.jpg','A sailboat at sea'],
  ['paper3.jpg','Table tennis video and the sounds of bouncing balls over time',7],
  ['paper4.jpg','A running dog across frames and visual styles',1],
  ['paper5.jpg','Impacts on a log, motion magnitude and the generated waveform',7],
  ['paper6.jpg','Drum beats aligned with a video of a bass drum pedal',7],
  ['paper7.jpg','Generated saxophone performance and spectrogram',26],
  ['cars-probabilities.png','Predicted probability maps for a normal image (left) and a gastric cancer image (right). Darker red indicates a higher predicted probability.'],
  ['paper9.jpg','Audio generation from current and past frames',2],
  ['paper10.jpg','Editing a hairstyle with pixel-level guidance',1],
  ['paper11.jpg','A dinosaur exhibit transformed into a metallic scene',1],
  ['paper13.jpg','Transferring color from a reference frame to video',1],
  ['paper14.jpg','Moving a window of operations through memory',4],
  ['paper15.jpg','A model correcting a broom into a peacock',1],
  ['paper16.jpg','An edited bird video and its adapted soundtrack',12],
  ['paper17.jpg','A visual editor for neural network graphs',10]
];
const assetURL=name=>'media/'+name;
function thumb(i){
  const [name,desc]=artwork[i];
  return '<button class="thumb '+(i<3?'sample':'')+'" data-index="'+i+'" aria-label="'+(i<3?'Try demo':'Enlarge figure')+' — '+desc+'"><img src="'+assetURL(name)+'" alt="'+desc+'">'+'</button>';
}
archive.addEventListener('click',e=>{
  const el=e.target.closest('[data-index]');if(!el)return;
  const i=Number(el.dataset.index),p=papers[i];
  if(i<3){document.querySelectorAll('.demo')[highlights.findIndex(h=>h.i===i)].click();return;}
  const [file,caption,page]=artwork[i];
  $('#demotitle').textContent=p.title;
  $('#demoLinks').innerHTML=meta(p)+'<div class="links">'+links(p)+'</div>';
  stage.innerHTML='<figure><img src="'+assetURL(file)+'" alt="'+caption+'"></figure>';
  tools.innerHTML='<p>'+caption+'</p>'+(page?'<a href="'+p.links.arXiv.replace('/abs/','/pdf/')+'#page='+page+'">Source · PDF p. '+page+' ↗</a>':'<p>Source: CARS 2019 conference abstract</p>');
  dialog.showModal();
});
function render(){
  const query=search.value.toLowerCase().trim().split(/\s+/);
  const rows=papers.filter(p=>(topic==='All'||p.tag===topic)&&query.every(s=>[p.title,p.authors.replace(/<[^>]*>/g,''),p.venue,p.award?.name,p.award?.event,p.tag,p.group,...Object.values(p.links)].join(' ').toLowerCase().includes(s)));
  $('#count').textContent=rows.length;
  $('#reset').hidden=rows.length>0;
  $('#status').textContent=rows.length?'':'No papers match this search.';
  filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(topic===b.dataset.topic)));
  archive.innerHTML=Array.from(new Set(rows.map(p=>p.group))).map(group=>{
    const list=rows.filter(p=>p.group===group).map(p=>{
      const target=p.links.project||p.links.arXiv;
      const title=target?'<a href="'+target+'">'+p.title+'</a>':p.title;
      const i=papers.indexOf(p);
      const actions=links(p)||'<button class="figure-link" data-index="'+i+'">View figure</button>';
      return '<article class="paper">'+thumb(i)+'<div class="details">'+meta(p)+'<h4>'+title+'</h4><p>'+p.authors+'</p><div class="links">'+actions+'</div></div></article>';
    });
    return '<section class="group"><h3>'+group+'</h3>'+list.join('')+'</section>';
  }).join('');
}
search.addEventListener('input',render);
document.querySelectorAll('a[href="#publications"]').forEach(a=>a.addEventListener('click',()=>{
  topic='All';search.value='';render();
}));
const dialog=$('dialog'), stage=$('#stage'),tools=$('#tools');
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-topic],#reset');
  if(!button)return;
  topic=button.dataset.topic||'All';
  if(dialog.open)dialog.close();
  const jump=!filters.contains(button);
  if(jump) search.value='';
  render();
  if(jump){$('#publications').scrollIntoView();filters.querySelector('[aria-pressed="true"]').focus({preventScroll:true});}
});
render();
let cleanup=()=>{};
$('#dismiss').onclick=()=>dialog.close();

dialog.addEventListener('click',e=>{if(e.target===dialog){
  const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
}});
dialog.addEventListener('close',()=>{cleanup();cleanup=()=>{};stage.replaceChildren();tools.replaceChildren();});
document.querySelectorAll('.demo').forEach(button=>button.onclick=()=>{
  const n=Number(button.dataset.n), h=highlights[n],p=papers[h.i];
  $('#demotitle').textContent=h.name;
  $('#demoLinks').innerHTML=meta(p)+'<div class="links">'+links(p)+'</div>';
  dialog.showModal();
  [panorama,mixer,compare][n]();
});
function compare(){
  stage.innerHTML='<video src="media/compare.mp4" aria-label="Causal Forcing on the left, Disen-Forcing on the right" controls autoplay muted loop playsinline></video>';
  tools.innerHTML='<div class="comparelabels"><span>Causal Forcing</span><span>Disen-Forcing</span></div><p>Watch how the character and street change over 31 seconds, especially in the last ten.</p>';
  const v=stage.firstChild;
  cleanup=()=>v.pause();
}
function mixer(){
  stage.innerHTML='<video class="audio" src="media/sailing.mp4" controls playsinline loop poster="media/sail.jpg" aria-label="Sailboat with five generated sound layers"></video>';
  const names=['Waves','Sail','Wind','Ropes','Metal'];
  tools.innerHTML='<p>Switch each sound on or off.</p><div class="choices">'+names.map(s=>'<button aria-pressed="true">'+s+'</button>').join('')+'</div>';
  const v=stage.firstChild;
  const audio=new AudioContext();
  const tracks=names.map((_,i)=>'media/'+(i+1)+'.mp3');
  const gains=names.map(()=>{
    const g=audio.createGain(); g.gain.value=.34; g.connect(audio.destination);return g;
  });
  const samples=tracks.map(src=>fetch(src).then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)));
  let voices=[],buffers,offset,started,closed=false;
  const buttons=[...tools.querySelectorAll('button')];
  function stop(){
    for(const sound of voices)sound.stop();
    voices=[];
  }
  function play(){
    if(!buffers||v.paused||closed||v.seeking)return;
    stop();
    started=audio.currentTime;
    offset=v.currentTime;
    voices=buffers.map((data,i)=>{
      const sound=audio.createBufferSource();
      sound.buffer=data;
      sound.playbackRate.value=v.playbackRate;
      sound.connect(gains[i]);
      sound.start(started,offset);
      return sound;
    });
  }
  buttons.forEach((b,i)=>b.onclick=()=>{
    const on=b.getAttribute('aria-pressed')!=='true';
    b.setAttribute('aria-pressed',on);
    gains[i].gain.setTargetAtTime(on ? .34 : 0,audio.currentTime,.01);
    if(v.paused)v.play().catch(()=>{});
  });
  for(const e of ['playing','seeked','ratechange'])v.addEventListener(e,play);
  for(const e of ['pause','waiting','seeking','ended'])v.addEventListener(e,stop);
  v.addEventListener('timeupdate',()=>{
    if(voices.length&&Math.abs(offset+(audio.currentTime-started)*v.playbackRate-v.currentTime)>.12)play();
  });
  audio.resume();
  Promise.all(samples).then(data=>{
    if(closed)return;
    buffers=data;
    if(v.paused)v.play().catch(()=>{});else play();
  }).catch(()=>{if(!closed)tools.querySelector('p').textContent='Audio unavailable. Open the project for the original example.'});
  cleanup=()=>{closed=true;v.pause();stop();audio.close();};
}
function panorama(){
  stage.innerHTML='<canvas width="1000" height="500" tabindex="0" aria-label="360 degree panorama. Drag or use the arrow keys to look around."></canvas>';
  tools.innerHTML='<p>Drag or use the arrow keys to look around.</p><div class="choices"><button>Balloons</button><button>Ocean</button><button>Mountains</button></div>';
  const canvas=stage.firstChild, ctx=canvas.getContext('2d',{alpha:false});
  const off=document.createElement('canvas'), tmp=off.getContext('2d',{willReadFrequently:true});
  const buttons=[...tools.querySelectorAll('button')];
  let yaw=0,pitch=0,pixels,frame=0,version=0;
  const w=canvas.width,h=canvas.height;
  const out=ctx.createImageData(w,h), dst=new Uint32Array(out.data.buffer);
  function draw(){
    frame=0;if(!pixels)return;
    const c=Math.cos(pitch),s=Math.sin(pitch),f=w*.43,sw=off.width,sh=off.height;
    for(let j=0;j<h;j++){
      const y=(h/2-j)/f, yy=y*c+s, z=c-y*s;
      for(let i=0;i<w;i++){
        const x=(i-w/2)/f;
        const a=(Math.atan2(x,z)+yaw)/(2*Math.PI)+.5;
        const b=.5-Math.atan2(yy,Math.sqrt(x*x+z*z))/Math.PI;
        dst[j*w+i]=pixels[Math.min(sh-1,Math.floor(sh*b))*sw+Math.floor(sw*(a-Math.floor(a)))];
      }
    }
    ctx.putImageData(out,0,0);
  }
  function move(dx,dy){
    yaw+=dx;pitch=Math.max(-1.48,Math.min(1.48,pitch+dy));
    if(!frame)frame=requestAnimationFrame(draw);
  }
  function show(i){
    const cur=++version;
    buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
    const img=new Image();
    img.onload=()=>{
      if(cur!==version)return;
      off.width=img.width;off.height=img.height;
      tmp.drawImage(img,0,0);
      pixels=new Uint32Array(tmp.getImageData(0,0,off.width,off.height).data.buffer);
      yaw=-.13;pitch=.09;draw();
    };
    img.src='media/'+['air_balloons','ocean','rock_mountain'][i]+'.png';
  }
  buttons.forEach((b,i)=>b.onclick=()=>show(i));
  let x,y;
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);x=e.clientX;y=e.clientY;};
  canvas.onpointermove=e=>{
    if(!canvas.hasPointerCapture(e.pointerId))return;
    const k=2.6/canvas.clientWidth;
    move((x-e.clientX)*k,(e.clientY-y)*k);x=e.clientX;y=e.clientY;
  };
  canvas.onkeydown=e=>{
    const d={ArrowRight:[.14,0],ArrowLeft:[-.14,0],ArrowUp:[0,.14],ArrowDown:[0,-.14]}[e.key];
    if(d){e.preventDefault();move(...d);}
  };
  cleanup=()=>{version++;cancelAnimationFrame(frame);};
  show(0);
}
