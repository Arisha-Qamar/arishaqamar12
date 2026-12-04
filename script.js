document.getElementById('yr').textContent=new Date().getFullYear();

/* scroll reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

/* 3D card tilt */
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduce&&matchMedia('(hover:hover)').matches){
  document.querySelectorAll('.card').forEach(c=>{
    c.addEventListener('mousemove',e=>{
      const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      c.style.transform=`rotateY(${x*10}deg) rotateX(${-y*10}deg)`;
    });
    c.addEventListener('mouseleave',()=>c.style.transform='');
  });
}

/* 3D background: rotating pink planet (Saiyaara) with rings, moon, stars */
(function(){
  if(typeof THREE==='undefined')return;
  const cv=document.getElementById('bg');
  const renderer=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  const scene=new THREE.Scene();
  const cam=new THREE.PerspectiveCamera(45,1,.1,200);cam.position.z=12;

  scene.add(new THREE.AmbientLight(0xff9ad0,.35));
  const sun=new THREE.DirectionalLight(0xffffff,1.4);sun.position.set(-6,4,6);scene.add(sun);
  const rim=new THREE.PointLight(0xff2a8f,2.2,60);rim.position.set(6,-3,-4);scene.add(rim);

  /* procedural planet texture */
  const tc=document.createElement('canvas');tc.width=1024;tc.height=512;
  const g=tc.getContext('2d');
  const grad=g.createLinearGradient(0,0,0,512);
  ['#2a0518','#8a1f5c','#ff4fa3','#c2307f','#ff8cc6','#6e1448','#ff4fa3','#2a0518'].forEach((c,i,a)=>grad.addColorStop(i/(a.length-1),c));
  g.fillStyle=grad;g.fillRect(0,0,1024,512);
  for(let i=0;i<260;i++){
    g.fillStyle='rgba('+(i%2?'255,200,230':'60,0,35')+','+(Math.random()*.14)+')';
    g.beginPath();g.ellipse(Math.random()*1024,Math.random()*512,20+Math.random()*120,2+Math.random()*10,0,0,7);g.fill();
  }
  const tex=new THREE.CanvasTexture(tc);

  const planet=new THREE.Group();
  const body=new THREE.Mesh(new THREE.SphereGeometry(2.4,40,40),new THREE.MeshStandardMaterial({map:tex,roughness:.75,metalness:.05}));
  planet.add(body);
  /* atmosphere glow */
  planet.add(new THREE.Mesh(new THREE.SphereGeometry(2.6,32,32),new THREE.MeshBasicMaterial({color:0xff4fa3,transparent:true,opacity:.12,side:THREE.BackSide})));
  /* rings */
  const rings=new THREE.Group();
  [[3.3,3.9,.55],[4.05,4.35,.35],[4.5,5.2,.2]].forEach(r=>{
    const m=new THREE.Mesh(new THREE.RingGeometry(r[0],r[1],64),new THREE.MeshBasicMaterial({color:0xff7cbd,transparent:true,opacity:r[2],side:THREE.DoubleSide}));
    m.rotation.x=Math.PI/2;rings.add(m);
  });
  rings.rotation.x=.35;rings.rotation.z=-.3;
  planet.add(rings);
  scene.add(planet);

  /* skills orbiting the planet's sides */
  function skillLabel(txt){
    const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d');
    x.font='500 40px Manrope, sans-serif';x.textAlign='center';x.textBaseline='middle';
    x.shadowColor='#ff4fa3';x.shadowBlur=14;x.fillStyle='#f2eee6';x.fillText(txt,256,48);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,opacity:.9}));
    sp.scale.set(4.6,.86,1);return sp;
  }
  const orbiters=[];
  ['MS Office','C++','Java (OOP)','SQL & Databases','Visual Studio','Cisco Packet Tracer'].forEach((t,i)=>{
    const rad=3.1+(i%2)*.7,tilt=new THREE.Group();
    const ring=new THREE.Mesh(new THREE.RingGeometry(rad-.007,rad+.007,64),new THREE.MeshBasicMaterial({color:0xff4fa3,transparent:true,opacity:.18,side:THREE.DoubleSide}));
    ring.rotation.x=Math.PI/2;tilt.add(ring);
    const pt=new THREE.Group();
    pt.add(new THREE.Mesh(new THREE.SphereGeometry(.13,16,16),new THREE.MeshBasicMaterial({color:0xffb3da})));
    pt.add(new THREE.Mesh(new THREE.SphereGeometry(.28,16,16),new THREE.MeshBasicMaterial({color:0xff4fa3,transparent:true,opacity:.3})));
    const lb=skillLabel(t);lb.position.y=.6;pt.add(lb);tilt.add(pt);
    tilt.rotation.z=(i%2?1:-1)*(.9+i*.12);tilt.rotation.x=i*.5;
    planet.add(tilt);orbiters.push({pt,rad,sp:.28+(i%3)*.07,ph:i*Math.PI/3});
  });

  /* moon */
  const moonPivot=new THREE.Group();
  const moon=new THREE.Mesh(new THREE.SphereGeometry(.35,32,32),new THREE.MeshStandardMaterial({color:0xffd3e8,roughness:.9}));
  moon.position.x=6;moonPivot.add(moon);moonPivot.rotation.z=.3;planet.add(moonPivot);

  /* stars */
  const N=700,pos=new Float32Array(N*3);
  for(let i=0;i<N;i++){const r=25+Math.random()*60,a=Math.random()*6.28,b=Math.acos(2*Math.random()-1);
    pos[i*3]=r*Math.sin(b)*Math.cos(a);pos[i*3+1]=r*Math.sin(b)*Math.sin(a);pos[i*3+2]=r*Math.cos(b)-10;}
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const stars=new THREE.Points(pg,new THREE.PointsMaterial({color:0xffc4e2,size:.12,transparent:true,opacity:.85}));
  scene.add(stars);

  let mx=0,my=0,sy=0;
  addEventListener('mousemove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
  addEventListener('scroll',()=>{sy=scrollY/Math.max(1,document.body.scrollHeight-innerHeight)});

  const hero=document.querySelector('.hero h1');
  function size(){
    const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);
    cam.aspect=w/h;cam.updateProjectionMatrix();
    const s=w<820?.55:1;planet.scale.setScalar(s);
    planet.position.x=w<820?0:4.2;
  }
  size();addEventListener('resize',size);

  function tick(t){
    if(document.hidden){requestAnimationFrame(tick);return}
    t*=.001;const k=reduce?0:1;
    body.rotation.y=t*.25*k;
    planet.rotation.x=.25+my*.4+sy*.6;
    planet.rotation.y=mx*.5+sy*1.2;
    rings.rotation.z=-.3+Math.sin(t*.3)*.05*k;
    moonPivot.rotation.y=t*.5*k;
    orbiters.forEach(o=>{const a=o.ph+t*o.sp*k;o.pt.position.set(Math.cos(a)*o.rad,0,Math.sin(a)*o.rad)});
    stars.rotation.y=t*.01*k+sy*.4;
    planet.position.y=-sy*3+Math.sin(t*.8)*.15*k;
    if(hero&&!reduce)hero.style.transform='rotateY('+(mx*14)+'deg) rotateX('+(-my*10)+'deg)';
    renderer.render(scene,cam);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

/* typing name (types, pauses, erases, repeats) */
(function(){
  const spans=[...document.querySelectorAll('.hero h1 span')];
  if(reduce)return;
  const texts=spans.map(x=>x.dataset.t);spans.forEach(x=>x.textContent='');
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  function cur(i){spans.forEach(x=>x.classList.remove('typing'));spans[i].classList.add('typing')}
  (async function loop(){
    await wait(500);
    while(true){
      for(let i=0;i<spans.length;i++){
        cur(i);
        for(let j=1;j<=texts[i].length;j++){spans[i].textContent=texts[i].slice(0,j);await wait(110)}
        await wait(300);
      }
      await wait(2200);
      for(let i=spans.length-1;i>=0;i--){
        cur(i);
        for(let j=texts[i].length-1;j>=0;j--){spans[i].textContent=texts[i].slice(0,j);await wait(60)}
      }
      await wait(500);
    }
  })();
})();
