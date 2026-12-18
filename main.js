import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const $ = (id) => document.getElementById(id);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050711);
scene.fog = new THREE.FogExp2(0x050711, 0.00075);

const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 12000);
camera.position.set(0, 85, 175);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
$("space-root").appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.045;
controls.minDistance = 13;
controls.maxDistance = 900;
controls.enablePan = true;
controls.target.set(0, 0, 0);

scene.add(new THREE.AmbientLight(0x9aaaca, 0.62));
const sunLight = new THREE.PointLight(0xffe2b0, 1700, 1100, 1.5);
scene.add(sunLight);

const starGeo = new THREE.BufferGeometry();
const starCount = 6500;
const starPos = new Float32Array(starCount * 3);
const starColors = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  const r = 600 + Math.random() * 4200;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  starPos[i*3] = r * Math.sin(phi) * Math.cos(theta);
  starPos[i*3+1] = r * Math.cos(phi);
  starPos[i*3+2] = r * Math.sin(phi) * Math.sin(theta);
  const c = new THREE.Color().setHSL(0.55 + Math.random() * 0.18, 0.25 + Math.random() * 0.3, 0.65 + Math.random() * 0.3);
  starColors[i*3] = c.r; starColors[i*3+1] = c.g; starColors[i*3+2] = c.b;
}
starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 1.45, vertexColors: true, sizeAttenuation: true, transparent: true, opacity: 0.9 }));
scene.add(stars);

const planetData = {
  sun:{name:"The Sun",type:"STAR",symbol:"☼",radius:7.2,color:0xffb64d,emissive:0xff6a16,diameter:"1.39 million km",day:"~27 Earth days",orbit:"Core of the Solar System",moons:"8 planets",description:"The star at the centre of our Solar System. Its gravity holds the planetary system together and its energy powers life on Earth.",extra:"G-TYPE MAIN-SEQUENCE"},
  mercury:{name:"Mercury",type:"TERRESTRIAL PLANET",symbol:"◐",radius:1.25,color:0x9b9690,diameter:"4,879 km",day:"58.6 Earth days",orbit:"57.9 million km",moons:"0",description:"The smallest planet and the closest world to the Sun. Its heavily cratered surface records billions of years of impacts.",extra:"INNER SOLAR SYSTEM"},
  venus:{name:"Venus",type:"TERRESTRIAL PLANET",symbol:"◉",radius:2.05,color:0xd7a66d,diameter:"12,104 km",day:"243 Earth days",orbit:"108.2 million km",moons:"0",description:"A world wrapped in thick clouds. Its runaway greenhouse effect makes it the hottest planet in our Solar System.",extra:"INNER SOLAR SYSTEM"},
  earth:{name:"Earth",type:"TERRESTRIAL PLANET",symbol:"◎",radius:2.2,color:0x347fbd,diameter:"12,742 km",day:"23.9 hours",orbit:"149.6 million km",moons:"1",description:"Our pale blue dot, and the only known world to support life. Liquid water covers most of its surface.",extra:"MILKY WAY · LOCAL GROUP"},
  mars:{name:"Mars",type:"TERRESTRIAL PLANET",symbol:"◉",radius:1.7,color:0xc65c3c,diameter:"6,779 km",day:"24.6 hours",orbit:"227.9 million km",moons:"2",description:"The red planet: a cold desert world with giant volcanoes, ancient river valleys and evidence of a wetter past.",extra:"INNER SOLAR SYSTEM"},
  jupiter:{name:"Jupiter",type:"GAS GIANT",symbol:"◉",radius:5.1,color:0xc69a70,diameter:"139,820 km",day:"9.9 hours",orbit:"778.6 million km",moons:"95 confirmed",description:"The largest planet. Its swirling cloud bands and Great Red Spot reveal a turbulent atmosphere larger than Earth.",extra:"OUTER SOLAR SYSTEM"},
  saturn:{name:"Saturn",type:"GAS GIANT",symbol:"◎",radius:4.35,color:0xd9c18e,diameter:"116,460 km",day:"10.7 hours",orbit:"1.43 billion km",moons:"146 confirmed",description:"A gas giant famous for its spectacular rings, made mostly of countless fragments of water ice and rock.",extra:"OUTER SOLAR SYSTEM"},
  uranus:{name:"Uranus",type:"ICE GIANT",symbol:"◉",radius:3.0,color:0x85cbd0,diameter:"50,724 km",day:"17.2 hours",orbit:"2.87 billion km",moons:"28 confirmed",description:"An ice giant that rotates on its side. Its blue-green colour comes from methane in its atmosphere.",extra:"OUTER SOLAR SYSTEM"},
  neptune:{name:"Neptune",type:"ICE GIANT",symbol:"◉",radius:2.9,color:0x3158c7,diameter:"49,244 km",day:"16.1 hours",orbit:"4.50 billion km",moons:"16 confirmed",description:"A distant, deep-blue world with supersonic winds and a dynamic atmosphere.",extra:"OUTER SOLAR SYSTEM"},
  moon:{name:"The Moon",type:"NATURAL SATELLITE",symbol:"◐",radius:0.62,color:0xb5b7bc,diameter:"3,475 km",day:"27.3 Earth days",orbit:"384,400 km from Earth",moons:"Parent: Earth",description:"Earth's only natural satellite. Its gravitational influence helps stabilise Earth's axial tilt and drives ocean tides.",extra:"EARTH SYSTEM"},
  asteroids:{name:"Asteroid Belt",type:"SMALL-BODY REGION",symbol:"✧",radius:0,color:0x9a8870,diameter:"~140 million km wide",day:"Orbital region",orbit:"Between Mars and Jupiter",moons:"Millions of objects",description:"A broad region containing rocky remnants from the early Solar System. The dwarf planet Ceres is its largest resident.",extra:"SMALL SOLAR SYSTEM BODIES"}
};

const bodies = {};
const orbitGroups = [];
const root = new THREE.Group();
scene.add(root);

function makeTexture(base, accent, bands=false) {
  const canvas = document.createElement("canvas");
  canvas.width = 512; canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = base; ctx.fillRect(0,0,512,256);
  if (bands) {
    for(let y=0;y<256;y+=7){ctx.fillStyle = `rgba(255,235,205,${0.08+Math.random()*0.18})`;ctx.fillRect(0,y,512,2+Math.random()*6);}
  }
  for(let i=0;i<180;i++){
    ctx.fillStyle = accent + (Math.random()>.5?"55":"33");
    ctx.beginPath();ctx.ellipse(Math.random()*512,Math.random()*256,3+Math.random()*22,2+Math.random()*12,Math.random()*3,0,Math.PI*2);ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}
function addOrbit(radius) {
  const points=[];
  for(let i=0;i<=256;i++){const a=i/256*Math.PI*2;points.push(new THREE.Vector3(Math.cos(a)*radius,0,Math.sin(a)*radius));}
  const line=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0x6b8fb8,transparent:true,opacity:.19}));
  root.add(line);
}
function addPlanet(key, distance, size, speed, options={}) {
  const d=planetData[key];
  const geometry=new THREE.SphereGeometry(size,56,48);
  const mat=new THREE.MeshStandardMaterial({map:makeTexture(new THREE.Color(d.color).getStyle(),options.accent||"#ffffff",options.bands),roughness:.82,metalness:.02});
  const mesh=new THREE.Mesh(geometry,mat);
  mesh.position.set(distance,0,0);mesh.userData.key=key;
  root.add(mesh);
  if(options.glow){const glow=new THREE.Mesh(new THREE.SphereGeometry(size*1.13,32,24),new THREE.MeshBasicMaterial({color:options.glow,transparent:true,opacity:.11,side:THREE.BackSide}));mesh.add(glow);}
  if(options.rings){
    const ring=new THREE.Mesh(new THREE.RingGeometry(size*1.35,size*2.15,100),new THREE.MeshStandardMaterial({color:0xcbb68e,side:THREE.DoubleSide,transparent:true,opacity:.72,roughness:.8}));
    ring.rotation.x=Math.PI/2.25;mesh.add(ring);
  }
  if(distance>0){addOrbit(distance);orbitGroups.push({mesh,distance,speed,angle:Math.random()*Math.PI*2});}
  bodies[key]=mesh;
  return mesh;
}

const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(7.2,64,64),new THREE.MeshBasicMaterial({map:makeTexture("#f7a52c","#fff1a8",true)}));
sunMesh.userData.key="sun";root.add(sunMesh);bodies.sun=sunMesh;
const sunGlow=new THREE.Mesh(new THREE.SphereGeometry(9.2,32,32),new THREE.MeshBasicMaterial({color:0xff9d3c,transparent:true,opacity:.10,side:THREE.BackSide}));sunMesh.add(sunGlow);
const planetSpecs=[
  ["mercury",13,1.15,.012,{accent:"#77716a"}],["venus",19,1.8,.008,{accent:"#f1d09a",bands:true}],
  ["earth",27,1.95,.006,{accent:"#56a67c",glow:0x5ab8ff}],["mars",36,1.48,.004,{accent:"#7e321f"}],
  ["jupiter",54,4.4,.002,{accent:"#fff0cf",bands:true}],["saturn",73,3.65,.0015,{accent:"#fff0b8",bands:true,rings:true}],
  ["uranus",91,2.55,.001,{accent:"#c3ffff",bands:true}],["neptune",108,2.45,.0008,{accent:"#90b8ff",bands:true}]
];
planetSpecs.forEach(([k,d,s,v,o])=>addPlanet(k,d,s,v,o));

// Earth companion moon and asteroid belt
const moonOrbit=new THREE.Group();root.add(moonOrbit);
const moonMesh=new THREE.Mesh(new THREE.SphereGeometry(.55,32,24),new THREE.MeshStandardMaterial({map:makeTexture("#aaa9a5","#55534f"),roughness:1}));
moonMesh.userData.key="moon";moonOrbit.add(moonMesh);bodies.moon=moonMesh;
const asteroidGroup=new THREE.Group();root.add(asteroidGroup);
const asteroidMat=new THREE.MeshStandardMaterial({color:0x8c7d6b,roughness:1});
const asteroidGeo=new THREE.DodecahedronGeometry(.22,0);
for(let i=0;i<1100;i++){const m=new THREE.Mesh(asteroidGeo,asteroidMat);const r=43+Math.random()*6.5,a=Math.random()*Math.PI*2;m.position.set(Math.cos(a)*r,(Math.random()-.5)*2.8,Math.sin(a)*r);const s=.25+Math.random()*.8;m.scale.setScalar(s);m.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);asteroidGroup.add(m);}
const beltHit=new THREE.Mesh(new THREE.TorusGeometry(46,3.4,8,120),new THREE.MeshBasicMaterial({visible:false}));beltHit.rotation.x=Math.PI/2;beltHit.userData.key="asteroids";root.add(beltHit);

// Procedural galaxy particle systems
const galaxies={};
function makeGalaxy(name,config){
  const group=new THREE.Group();const count=config.count||18000;const pos=new Float32Array(count*3);const colors=new Float32Array(count*3);
  const inner=new THREE.Color(config.inner),outer=new THREE.Color(config.outer);
  for(let i=0;i<count;i++){
    const r=Math.pow(Math.random(),.72)*config.radius;const arm=(i%config.arms)/config.arms*Math.PI*2;
    const angle=arm+r*.075+(Math.random()-.5)*.34;const spread=r*.10;
    pos[i*3]=Math.cos(angle)*r+(Math.random()-.5)*spread;
    pos[i*3+1]=(Math.random()-.5)*spread*.38;
    pos[i*3+2]=Math.sin(angle)*r+(Math.random()-.5)*spread;
    const c=inner.clone().lerp(outer,r/config.radius);colors[i*3]=c.r;colors[i*3+1]=c.g;colors[i*3+2]=c.b;
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.BufferAttribute(pos,3));geo.setAttribute("color",new THREE.BufferAttribute(colors,3));
  const points=new THREE.Points(geo,new THREE.PointsMaterial({size:config.size||1.05,vertexColors:true,transparent:true,opacity:.9,sizeAttenuation:true}));
  group.add(points);
  const core=new THREE.Mesh(new THREE.SphereGeometry(config.radius*.055,24,16),new THREE.MeshBasicMaterial({color:config.inner,transparent:true,opacity:.55}));
  group.add(core);scene.add(group);galaxies[name]=group;return group;
}
makeGalaxy("milkyway",{radius:115,arms:5,inner:"#ffd99a",outer:"#678ee8",count:23000,size:1.05});
makeGalaxy("andromeda",{radius:140,arms:6,inner:"#f6d7a5",outer:"#8a91ed",count:22000,size:1.15});
makeGalaxy("triangulum",{radius:85,arms:3,inner:"#f6d4a0",outer:"#65c5d4",count:15000,size:1.2});
makeGalaxy("m87",{radius:95,arms:1,inner:"#fff0c5",outer:"#9b9fc7",count:17000,size:1.15});
galaxies.andromeda.rotation.x=.25;galaxies.triangulum.rotation.z=.2;

const deepGroup=new THREE.Group();scene.add(deepGroup);
for(let i=0;i<9;i++){
  const g=new THREE.Group();const n=2400;const p=new Float32Array(n*3);const c=new Float32Array(n*3);
  const col=new THREE.Color().setHSL(Math.random(),.5,.7);
  for(let j=0;j<n;j++){const r=18+Math.random()*34,a=Math.random()*Math.PI*2;p[j*3]=Math.cos(a)*r;p[j*3+1]=(Math.random()-.5)*r*.18;p[j*3+2]=Math.sin(a)*r;c[j*3]=col.r;c[j*3+1]=col.g;c[j*3+2]=col.b;}
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.BufferAttribute(p,3));geo.setAttribute("color",new THREE.BufferAttribute(c,3));
  const pts=new THREE.Points(geo,new THREE.PointsMaterial({size:1.3,vertexColors:true,transparent:true,opacity:.75}));
  g.add(pts);g.position.set((Math.random()-.5)*700,(Math.random()-.5)*350,(Math.random()-.5)*700);deepGroup.add(g);
}
const galaxyInfo={
 milkyway:{name:"Milky Way",type:"BARRED SPIRAL GALAXY",symbol:"✺",diameter:"~100,000 light-years",day:"~230 million years",orbit:"Solar System: ~26,000 ly from core",moons:"100–400 billion stars",description:"Our home galaxy: a barred spiral containing the Sun, billions of stars, nebulae and dark matter.",extra:"LOCAL GROUP"},
 andromeda:{name:"Andromeda · M31",type:"SPIRAL GALAXY",symbol:"✺",diameter:"~220,000 light-years",day:"~10 billion years (estimate)",orbit:"~2.54 million light-years away",moons:"~1 trillion stars",description:"The nearest large galaxy to the Milky Way. It is on a slow gravitational approach toward our galaxy.",extra:"LOCAL GROUP"},
 triangulum:{name:"Triangulum · M33",type:"SPIRAL GALAXY",symbol:"✺",diameter:"~60,000 light-years",day:"Galactic rotation",orbit:"~2.73 million light-years away",moons:"~40 billion stars",description:"A smaller spiral galaxy in the Local Group, known for its prominent star-forming regions.",extra:"LOCAL GROUP"},
 m87:{name:"Messier 87",type:"ELLIPTICAL GALAXY",symbol:"✺",diameter:"~120,000 light-years",day:"Stellar orbital timescales",orbit:"~53 million light-years away",moons:"~1 trillion stars",description:"A giant elliptical galaxy in the Virgo Cluster, famous for its supermassive black hole and relativistic jet.",extra:"VIRGO CLUSTER"}
};
const destinations={system:"Solar System",sun:"The Sun",earth:"Earth",mars:"Mars",jupiter:"Jupiter",saturn:"Saturn",moon:"The Moon",asteroids:"Asteroid Belt",milkyway:"Milky Way",andromeda:"Andromeda",triangulum:"Triangulum",m87:"Messier 87",multiverse:"Deep Space"};

let activeKey="system",paused=false,speed=1,toastTimer=null;
const raycaster=new THREE.Raycaster();raycaster.params.Points.threshold=2.2;
const pointer=new THREE.Vector2();
const clickable=Object.values(bodies).concat([beltHit]);

function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),1900);}
function showInfo(key){
  const d=planetData[key]||galaxyInfo[key];
  if(!d)return;
  $("info-card").classList.remove("hidden");
  $("object-type").textContent=d.type;$("object-kicker").textContent="CELESTIAL BODY";
  $("object-name").textContent=d.name;$("object-symbol").textContent=d.symbol;
  $("object-description").textContent=d.description;
  $("stat-diameter").textContent=d.diameter;$("stat-day").textContent=d.day;
  $("stat-orbit").textContent=d.orbit;$("stat-moons").textContent=d.moons;
  $("object-extra").textContent=d.extra;
}
function setActive(key){
  activeKey=key;
  document.querySelectorAll(".destination").forEach(b=>b.classList.toggle("active",b.dataset.target===key));
  $("view-label").textContent=(destinations[key]||key).toUpperCase();
}
function focusObject(key){
  setActive(key);
  if(planetData[key]) {
    showInfo(key);
    const obj=bodies[key];
    if(obj){const target=obj.getWorldPosition(new THREE.Vector3());controls.target.copy(target);const dir=new THREE.Vector3().subVectors(camera.position,controls.target).normalize();camera.position.copy(target).add(dir.multiplyScalar(key==="sun"?34:key==="jupiter"?24:15));}
    toast("FOCUS LOCKED · "+planetData[key].name.toUpperCase());
    return;
  }
  if(galaxyInfo[key]){
    const g=galaxies[key];showInfo(key);
    const target=new THREE.Vector3();g.getWorldPosition(target);controls.target.copy(target);
    camera.position.set(target.x+5,target.y+95,target.z+230);toast("GALACTIC VIEW · "+galaxyInfo[key].name.toUpperCase());return;
  }
  $("info-card").classList.add("hidden");
  if(key==="system"){controls.target.set(0,0,0);camera.position.set(0,85,175);toast("SOLAR SYSTEM OVERVIEW");}
  if(key==="asteroids"){showInfo(key);controls.target.set(0,0,0);camera.position.set(0,58,110);toast("ASTEROID BELT · MAIN REGION");}
  if(key==="multiverse"){$("info-card").classList.add("hidden");controls.target.set(0,0,0);camera.position.set(0,380,680);toast("DEEP SPACE · GALAXY CLUSTERS");}
}
document.querySelectorAll(".destination").forEach(btn=>btn.addEventListener("click",()=>focusObject(btn.dataset.target)));
$("close-info").addEventListener("click",()=>$("info-card").classList.add("hidden"));
$("reset-view").addEventListener("click",()=>focusObject("system"));
$("pause-btn").addEventListener("click",()=>{paused=!paused;$("pause-btn").innerHTML=paused?"▶ RESUME":"Ⅱ PAUSE";toast(paused?"SIMULATION PAUSED":"SIMULATION RESUMED");});
$("speed-btn").addEventListener("click",()=>{speed=speed===1?3:speed===3?8:1;$("speed-btn").innerHTML=`» ${speed}× SPEED`;toast(`ORBIT SPEED · ${speed}×`);});
$("help-btn").addEventListener("click",()=>$("help-modal").classList.add("open"));
$("close-help").addEventListener("click",()=>$("help-modal").classList.remove("open"));
$("help-modal").addEventListener("click",e=>{if(e.target===$("help-modal"))$("help-modal").classList.remove("open");});
$("fullscreen-btn").addEventListener("click",()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.();});
window.addEventListener("keydown",e=>{if(e.code==="KeyR")focusObject("system");if(e.code==="Space"&&!["INPUT","TEXTAREA"].includes(document.activeElement.tagName)){e.preventDefault();$("pause-btn").click();}if(e.code==="Escape")$("help-modal").classList.remove("open");});

let downX=0,downY=0;
renderer.domElement.addEventListener("pointerdown",e=>{downX=e.clientX;downY=e.clientY;});
renderer.domElement.addEventListener("pointerup",e=>{
  if(Math.hypot(e.clientX-downX,e.clientY-downY)>5)return;
  pointer.x=(e.clientX/innerWidth)*2-1;pointer.y=-(e.clientY/innerHeight)*2+1;raycaster.setFromCamera(pointer,camera);
  const hits=raycaster.intersectObjects(clickable,true);
  if(hits.length){let obj=hits[0].object;while(obj&&!obj.userData.key)obj=obj.parent;if(obj?.userData.key)focusObject(obj.userData.key);}
});

const clock=new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.05);
  if(!paused){
    sunMesh.rotation.y+=dt*.045*speed;
    orbitGroups.forEach(o=>{o.angle+=dt*o.speed*speed*18;o.mesh.position.set(Math.cos(o.angle)*o.distance,0,Math.sin(o.angle)*o.distance);o.mesh.rotation.y+=dt*.08*speed;});
    const earth=bodies.earth;if(earth){const p=earth.position;moonMesh.position.set(p.x+Math.cos(clock.elapsedTime*.65)*3.5,0,p.z+Math.sin(clock.elapsedTime*.65)*3.5);}
    asteroidGroup.rotation.y+=dt*.025*speed;
    Object.values(galaxies).forEach(g=>g.rotation.y+=dt*.012*speed);
    deepGroup.rotation.y+=dt*.003*speed;
  }
  controls.update();renderer.render(scene,camera);
}
animate();
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}
window.addEventListener("resize",resize);
focusObject("system");
setTimeout(()=>$("loading").classList.add("done"),850);
setTimeout(()=>$("loading").remove(),1500);
