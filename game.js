import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $=s=>document.querySelector(s), canvas=$('#world');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0xf0a184); scene.fog=new THREE.FogExp2(0xf2a184,.0033);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,1500);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
// hand-painted sunset dome: indigo zenith melting into magenta and peach at the horizon
const sky=new THREE.Mesh(new THREE.SphereGeometry(1000,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{cTop:{value:new THREE.Color(0x1a0f4a)},cMid:{value:new THREE.Color(0xb43a86)},cLow:{value:new THREE.Color(0xffbb82)},sunDir:{value:new THREE.Vector3(-.66,.14,.72).normalize()}},vertexShader:`varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,fragmentShader:`varying vec3 vDir;uniform vec3 cTop;uniform vec3 cMid;uniform vec3 cLow;uniform vec3 sunDir;void main(){vec3 d=normalize(vDir);float h=clamp(d.y,0.0,1.0);vec3 col=mix(cLow,cMid,smoothstep(0.02,0.3,h));col=mix(col,cTop,smoothstep(0.22,0.82,h));float s=max(dot(d,sunDir),0.0);col+=vec3(1.0,0.62,0.38)*pow(s,240.0)*2.4;col+=vec3(1.0,0.4,0.45)*pow(s,9.0)*0.4;gl_FragColor=vec4(col,1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));
sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
scene.add(new THREE.HemisphereLight(0xb8d2ff,0x8a5a55,1.95));
const sun=new THREE.DirectionalLight(0xffc694,3.1);sun.position.set(-110,80,95);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-150;sun.shadow.camera.right=150;sun.shadow.camera.top=150;sun.shadow.camera.bottom=-150;sun.shadow.bias=-.0006;scene.add(sun);
const fill=new THREE.DirectionalLight(0x7a8cff,.95);fill.position.set(60,45,-100);scene.add(fill);
const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const M={asphalt:mat(0x404a64),sidewalk:mat(0xc7b3a2),sand:mat(0xd4b590),grass:mat(0x3d8168),white:mat(0xf4e8d2),black:mat(0x171a26),glass:mat(0x162d3b,.25,.2),pink:mat(0xff5caa,.32,.1),gold:mat(0xf7c873,.35,.2),leaf:mat(0x2a8a77),trunk:mat(0x8d6245),roadLine:mat(0xe5dcc6),neon: new THREE.MeshStandardMaterial({color:0xff63b0,emissive:0xff309b,emissiveIntensity:2.2}),neonCyan: new THREE.MeshStandardMaterial({color:0x5fe9ff,emissive:0x22cfee,emissiveIntensity:2.1}),neonGold: new THREE.MeshStandardMaterial({color:0xffcf6b,emissive:0xffa22e,emissiveIntensity:2}),shopGlass: new THREE.MeshStandardMaterial({color:0xffc98a,emissive:0xff8f45,emissiveIntensity:.55,roughness:.35,metalness:.1})};
const neonCols=[M.neon,M.neonCyan,M.neonGold];
const boxGeo=new THREE.BoxGeometry(1,1,1), cylGeo=new THREE.CylinderGeometry(1,1,1,10), sphereGeo=new THREE.SphereGeometry(1,12,8);
function box(parent,x,y,z,sx,sy,sz,material,cast=false){const o=new THREE.Mesh(boxGeo,material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o}
function cylinder(parent,x,y,z,rt,rb,h,material,segments=10){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),material);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
const ground=box(scene,0,-.55,62,500,1,376,mat(0x4f8f7f));ground.receiveShadow=true;
// coastal water and a bright beachfront promenade
const water=new THREE.Mesh(new THREE.PlaneGeometry(1200,560),new THREE.MeshStandardMaterial({color:0x1f8fa8,roughness:.2,metalness:.3}));water.rotation.x=-Math.PI/2;water.position.set(0,-.3,-400);scene.add(water);
const shore=box(scene,0,-.09,-120,460,.25,24,mat(0xe6c69c));
// grid roads: 5 x 5 walkable urban core
for(let i=-2;i<=2;i++){
 const p=i*50;
 box(scene,p,-.025,0,13,.12,290,M.asphalt);box(scene,0,-.025,p,290,.12,13,M.asphalt);
 box(scene,p-7,-.03,0,.8,.13,290,mat(0x8e8a86));box(scene,p+7,-.03,0,.8,.13,290,mat(0x8e8a86));
 box(scene,0,-.03,p-7,290,.13,.8,mat(0x8e8a86));box(scene,0,-.03,p+7,290,.13,.8,mat(0x8e8a86));
 for(let j=-13;j<=13;j+=4){box(scene,p,-.005,j, .14,.03,1.8,M.roadLine);box(scene,j,-.005,p,1.8,.03,.14,M.roadLine)}
 // zebra crossings on both approaches to every intersection
 for(const side of [-1,1]){for(let k=-5;k<=5;k+=1.25){box(scene,p+k*1.05,-.002,p+side*8.4,.55,.03,2.4,M.roadLine);box(scene,p+side*8.4,-.002,p+k*1.05,2.4,.03,.55,M.roadLine)}}
}
// skyline silhouettes across the bay, glowing through the sunset haze
for(let i=0;i<52;i++){let x=(Math.random()-.5)*640,z=-400-Math.random()*70,h=18+Math.random()*70;box(scene,x,h/2,z,12+Math.random()*18,h,12,mat([0x4b5878,0x6b587a,0x5a6a86][i%3]));}
// windows are combined into one GPU-friendly mesh
const windowGeo=new THREE.BoxGeometry(1,1,.13), windowBatches=[[],[]], winHolder=new THREE.Object3D();let winSeed=119;
function rnd(){winSeed=(winSeed*1664525+1013904223)>>>0;return winSeed/4294967296}
const facades=[0xe4b88f,0xe9d4b2,0x8fafa8,0xc98d85,0x83a5b2,0xd9abbe,0xb4a08f,0xf0d697];
const windowMaterials=[new THREE.MeshStandardMaterial({color:0xffd3a0,emissive:0xc77e4f,emissiveIntensity:.38,roughness:.3}),new THREE.MeshStandardMaterial({color:0x29495a,emissive:0x061923,emissiveIntensity:.12,roughness:.3})];
const colliders=[];// axis-aligned building footprints used for player, camera and car collision
function building(x,z,w,d,h,index){
 colliders.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});
 const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const base=box(g,0,h/2,0,w,h,d,mat(facades[index%facades.length]),true);
 const roof=box(g,0,h+.15,0,w+.4,.3,d+.4,mat(index%3===0?0xeee1ce:0x5a5864),true);
 // lower retail frontage and awnings
 box(g,0,1.9,d/2+.03,w,.35,.25,mat([0x263f54,0x39404a,0x47364d,0x254e4a][index%4]));
 if(index%3===0){let aw=box(g,0,3.4,d/2+.55,w+.4,.35,1.5,mat([0xff7385,0x53bdb2,0xf5c568][index%3]));aw.position.y=3.3}
 // colorful art deco vertical fins, some edged in neon
 if(index%4===0){for(const sx of [-1,1])box(g,sx*(w/2-.3),h*.52,d/2+.08,.42,h*.82,.2,mat(index%2?0x4dbdc4:0xf7be73))}
 if(index%3===0){const nc=neonCols[Math.floor(index/3)%3];box(g,0,h+.36,d/2,w,.16,.16,nc);box(g,0,h+.36,-d/2,w,.16,.16,nc);box(g,w/2,h+.36,0,.16,.16,d,nc);box(g,-w/2,h+.36,0,.16,.16,d,nc);box(g,-w/2+.35,7.4,d/2+.14,.14,6.6,.14,nc)}
 if(index%5===1){const v=neonCols[(index+1)%3];for(let yy=5;yy<h-1;yy+=2.9)box(g,w/2+.1,yy,d/2+.1,.3,.9,.3,v)}
 // ground-floor shop glass and doorway
 box(g,0,2.45,d/2+.08,w*.64,1.75,.12,M.shopGlass);
 for(let mx=-w*.32;mx<=w*.3201;mx+=w*.16)box(g,mx,2.45,d/2+.15,.1,1.8,.08,mat(0x2a2330));
 box(g,0,1.15,d/2+.1,1.35,2.25,.12,mat(0x2b2430,.4,.3));
 // instanced windows wrap the front and both side facades
 const rows=Math.min(10,Math.floor((h-5)/3));
 const addWindow=(px,py,pz,ry)=>{const q=winHolder;q.position.set(x+px,py,z+pz);q.rotation.set(0,ry,0);q.scale.set(1.1,1.45,1);q.updateMatrix();windowBatches[rnd()>.48?0:1].push(q.matrix.clone())};
 const cols=Math.max(1,Math.floor((w-2)/2.7));
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const yy=4+r*2.65, xx=cols>1?-w/2+1.5+c*(w-3)/(cols-1):0;addWindow(xx,yy,d/2+.07,0);addWindow(xx,yy,-d/2-.07,0)}
 const colsD=Math.max(1,Math.floor((d-2)/2.7));
 for(let r=0;r<rows;r++)for(let c=0;c<colsD;c++){const yy=4+r*2.65, zz=colsD>1?-d/2+1.5+c*(d-3)/(colsD-1):0;addWindow(w/2+.07,yy,zz,Math.PI/2);addWindow(-w/2-.07,yy,zz,Math.PI/2)}
 // signage
 if(index%2===0){const sign=box(g,0,4.65,d/2+.2,w*.6,.65,.14,M.neon);sign.castShadow=false}
 return g;
}
// all facade windows share two instanced meshes instead of hundreds of separate draw calls
for(let k=0;k<2;k++){const im=new THREE.InstancedMesh(windowGeo,windowMaterials[k],windowBatches[k].length);windowBatches[k].forEach((m,i)=>im.setMatrixAt(i,m));im.instanceMatrix.needsUpdate=true;scene.add(im)}
let bid=0;
for(let gx=-2;gx<2;gx++)for(let gz=-2;gz<2;gz++){
 let cx=gx*50+25,cz=gz*50+25;
 // two to three buildings on each block, behind sidewalk; the last corner is reserved for Sunset Goods
 const spots=[[-9,-9,15,17], [10,-9,15,17],[-9,10,15,16],[10,10,15,16]];
 for(let k=0;k<spots.length;k++){if(gx===-1&&gz===0&&k===3)continue;if(rnd()<.18&&k>1)continue;const [dx,dz,w,d]=spots[k],h=13+rnd()*26;building(cx+dx,cz+dz,w,d,h,bid++)}
}
// emissive canvas-lettered signs (no external assets needed)
function makeSign(text,color,bg='#15122b'){const c=document.createElement('canvas');c.width=768;c.height=192;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,768,192);x.strokeStyle=color;x.lineWidth=6;x.strokeRect(8,8,752,176);x.font='900 118px "Barlow Condensed", "Arial Narrow", Arial';x.textAlign='center';x.textBaseline='middle';x.shadowColor=color;x.shadowBlur=28;x.fillStyle=color;x.fillText(text,384,104,712);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t,toneMapped:false})}
// guaranteed corner shop: Sunset Goods, the interior entrance from Ocean Drive
building(-15,32.5,15,16,18,7);
{const s=new THREE.Mesh(new THREE.PlaneGeometry(9.6,2.4),makeSign('SUNSET GOODS','#7df3ff'));s.position.set(-15,5.9,40.72);scene.add(s);box(scene,-15,3.95,41.1,9.8,.26,1.7,mat(0xff5fa5));box(scene,-15,3.72,41.1,9.8,.18,1.5,mat(0xfff0dc))}
// palms, street lamps and tiny park planters
function palm(x,z,scale=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);scene.add(g);cylinder(g,0,4.3,0,.2,.34,8.6,M.trunk,8);
 // fronds sit on top of a tall trunk, well above the chase camera, and arc outward
 for(let i=0;i<8;i++){const a=i*Math.PI*2/8, leaf=new THREE.Mesh(new THREE.ConeGeometry(.4,4.6,5),M.leaf);leaf.position.set(Math.cos(a)*2.15,8.35+Math.sin(i*5)*.14,Math.sin(a)*2.15);leaf.rotation.z=-Math.cos(a)*1.32;leaf.rotation.x=Math.sin(a)*1.32;leaf.castShadow=true;g.add(leaf)}
 const crown=new THREE.Mesh(new THREE.SphereGeometry(.62,8,6),M.leaf);crown.position.y=8.3;g.add(crown);return g}
for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){let x=i*50,z=j*50;if(Math.abs(x)+Math.abs(z)>12){palm(x+8,z+8,.8+Math.random()*.3);if((i+j)%2===0)palm(x-8,z-8,.75)}}
function lamp(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);cylinder(g,0,3,0,.09,.13,6,mat(0x343441),8);box(g,.65,5.7,0,1.4,.14,.14,mat(0x343441));const orb=new THREE.Mesh(sphereGeo,new THREE.MeshBasicMaterial({color:0xffdcab}));orb.position.set(1.2,5.7,0);orb.scale.set(.22,.11,.2);g.add(orb)}
for(let i=-2;i<=2;i++)for(let z=-100;z<=100;z+=30){lamp(i*50+10,z+8);lamp(z+8,i*50-10)}
// beach boardwalk rail, lifeguard huts and umbrella dots
for(let z=-108;z>-130;z-=8){for(let x=-190;x<=190;x+=38){if(rnd()>.2){cylinder(scene,x,.9,z,.08,.08,1.8,M.trunk,6);for(let a=0;a<5;a++){let leaf=new THREE.Mesh(new THREE.ConeGeometry(.16,2.1,4),M.leaf);leaf.position.set(x+Math.cos(a*1.26)*.6,1.65,z+Math.sin(a*1.26)*.6);leaf.rotation.z=Math.cos(a*1.26)*.8;leaf.rotation.x=Math.sin(a*1.26)*.8;scene.add(leaf)}}}}
// pastel lifeguard towers on the sand and a pier reaching into the bay
function lifeguardHut(x,z,color){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);for(const [dx,dz] of [[-1.2,-1.2],[1.2,-1.2],[-1.2,1.2],[1.2,1.2]])box(g,dx,1.3,dz,.26,2.6,.26,M.white);box(g,0,3.0,0,3.6,1.6,3.2,mat(color),true);box(g,0,3.9,0,4.1,.22,3.7,M.white);const roof=new THREE.Mesh(new THREE.ConeGeometry(3.1,1.3,4),mat(color));roof.rotation.y=Math.PI/4;roof.position.y=4.6;roof.castShadow=true;g.add(roof);box(g,0,3.1,1.63,2.5,.8,.12,M.glass);box(g,0,2.15,2.4,1.5,.14,1.6,M.white)}
lifeguardHut(-86,-120,0xff6b9d);lifeguardHut(14,-121.5,0x49c9d6);lifeguardHut(96,-120,0xf6c453);
box(scene,0,.03,-109.8,410,.18,3.2,mat(0xa77c58));
const pierMat=mat(0xb98f6d), railMat=mat(0x7d5c48);
box(scene,70,.18,-174,9,.36,84,pierMat,true);
for(const sx of [-4.3,4.3]){box(scene,70+sx,.7,-174,.24,.65,84,railMat);for(let z=-132;z>=-216;z-=7)box(scene,70+sx,.62,z,.34,1.1,.34,railMat)}
box(scene,70,1.5,-212,6,2.6,5,mat(0xf2b6c6),true);const pierRoof=new THREE.Mesh(new THREE.ConeGeometry(4.4,1.8,4),mat(0xff6b9d));pierRoof.rotation.y=Math.PI/4;pierRoof.position.set(70,3.7,-212);scene.add(pierRoof);
// detailed character rig made from simple, warmly lit geometry
const skinMats=[mat(0xf0bd99),mat(0x9f664e),mat(0xd99c76),mat(0x79513f)], shirtMats=[mat(0xff665f),mat(0x3d91a0),mat(0xdfd4c1),mat(0x574c75),mat(0xe9bb55)];
function createPerson(style=0){const root=new THREE.Group();const skin=skinMats[style%skinMats.length],shirt=shirtMats[style%shirtMats.length], pants=mat(style%2?0x263047:0x31323b),shoe=mat(0x25232a);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.38,.6,4,8),shirt);torso.position.y=1.35;torso.castShadow=true;root.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.27,12,10),skin);head.position.y=2.05;head.scale.y=1.15;head.castShadow=true;root.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.275,10,7,0,Math.PI*2,0,Math.PI*.55),mat(style%2?0x201d24:0x493329));hair.position.set(0,2.17,0);root.add(hair);
 const limbs=[];for(let side of [-1,1]){const arm=new THREE.Group();arm.position.set(side*.48,1.56,0);const a=new THREE.Mesh(new THREE.CapsuleGeometry(.12,.53,3,7),shirt);a.position.y=-.35;a.castShadow=true;arm.add(a);const hand=new THREE.Mesh(sphereGeo,skin);hand.scale.set(.13,.15,.13);hand.position.y=-.72;arm.add(hand);root.add(arm);limbs.push(arm);
 const leg=new THREE.Group();leg.position.set(side*.2,.92,0);const l=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.59,3,7),pants);l.position.y=-.36;l.castShadow=true;leg.add(l);const foot=box(leg,0,-.69,.12,.25,.16,.4,shoe,true);root.add(leg);limbs.push(leg)}return {root,limbs}}
const player=createPerson(1);scene.add(player.root);player.root.position.set(0,0,49);player.root.rotation.y=Math.PI;
const npcs=[];
for(let i=0;i<22;i++){const p=createPerson(i%5);let px=0,pz=0;for(let t=0;t<24;t++){const a=rnd()*Math.PI*2,r=18+rnd()*85;px=Math.cos(a)*r;pz=Math.sin(a)*r;if(pz>-104&&!colliderAt(px,pz,1.8))break}p.root.position.set(px,0,pz);p.root.rotation.y=rnd()*Math.PI*2;p.speed=.7+rnd()*.5;p.phase=rnd()*6;p.amp=2.2+rnd()*.8;p.anchor=p.root.position.clone();npcs.push(p);scene.add(p.root)}
// a few locals right around Ocean Drive so the first street feels alive
for(const [x,z,style] of [[7.4,46,0],[-7.4,41,1],[7.4,34,2],[-7.4,28,3],[7.4,16,4],[-7.4,11,0],[-44,47,3],[43.5,47,1],[-30,50.5,2],[43,18,4],[-9,52,2]]){const p=createPerson(style);p.root.position.set(x,0,z);p.root.rotation.y=rnd()*6.28;p.speed=.55+rnd()*.35;p.phase=rnd()*6;p.amp=1.2;p.anchor=p.root.position.clone();npcs.push(p);scene.add(p.root)}
// parked coupe, our ride; the toy-like proportions are deliberate and readable
function createCar(color=0x34c7c0){const group=new THREE.Group(),bodyMat=mat(color,.3,.45),dark=mat(0x16212a,.25,.25),tire=mat(0x17191c,.8),chrome=mat(0xc3d8da,.25,.7);
 box(group,0,.72,0,2.15,.68,4.05,bodyMat,true);box(group,0,1.25,-.15,1.72,.63,2.15,bodyMat,true);box(group,0,1.26,-.05,1.55,.46,1.9,dark);
 for(let side of [-1,1]){box(group,side*1.01,.7,0,.1,.25,2.8,chrome);box(group,side*.96,1.22,.96,.07,.26,.48,mat(0xa9e8ff,.25,.2));box(group,side*.96,1.22,-1.18,.07,.26,.48,mat(0xff624f,.25,.1));for(let z of [-1.32,1.35]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.24,14),tire);wheel.rotation.z=Math.PI/2;wheel.position.set(side*1.08,.4,z);wheel.castShadow=true;group.add(wheel);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.255,12),chrome);hub.rotation.z=Math.PI/2;hub.position.set(side*1.08,.4,z);group.add(hub)}}
 for(let side of [-1,1]){const light=new THREE.Mesh(new THREE.BoxGeometry(.42,.17,.08),new THREE.MeshStandardMaterial({color:0xffedbf,emissive:0xffbd55,emissiveIntensity:1.6}));light.position.set(side*.66,.75,2.05);group.add(light)}
 box(group,0,.39,2.03,1.78,.16,.12,chrome);box(group,0,.4,-2.03,1.78,.16,.12,mat(0xff514e));
 const shadow=new THREE.Mesh(new THREE.CircleGeometry(1.5,20),new THREE.MeshBasicMaterial({color:0x10111c,transparent:true,opacity:.3}));shadow.rotation.x=-Math.PI/2;shadow.scale.set(1,1.55,1);shadow.position.y=.02;group.add(shadow);
 scene.add(group);return group}
const car=createCar();car.position.set(5,0,48);car.rotation.y=Math.PI;const carWheels=car.children.filter(o=>o.geometry&&o.geometry.type==='CylinderGeometry');
// extra parked cars dress the curbs and make the streets feel lived-in
for(const [x,z,ry,color] of [[-5,31,0,0xf6b84a],[-5,9,0,0xe85b80],[5,-18,Math.PI,0xeae4d6],[-54,26,Math.PI/2,0x7c6bf0],[46,-22,0,0xf08a4b],[54,38,Math.PI,0x5fbf7f]]){const parked=createCar(color);parked.position.set(x,0,z);parked.rotation.y=ry;const alongZ=Math.abs(Math.cos(ry))>.5,hx=alongZ?1.1:2.15,hz=alongZ?2.15:1.1;colliders.push({x0:x-hx,x1:x+hx,z0:z-hz,z1:z+hz})}
// mission beacons pulse above the pickup and marina; visible through the skyline
function beacon(color){const g=new THREE.Group();const ring=new THREE.Mesh(new THREE.TorusGeometry(1.4,.11,8,36),new THREE.MeshBasicMaterial({color}));ring.rotation.x=Math.PI/2;ring.position.y=.2;g.add(ring);const beam=new THREE.Mesh(new THREE.CylinderGeometry(.12,.7,5,16,1,true),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false}));beam.position.y=2.8;g.add(beam);const orb=new THREE.Mesh(new THREE.SphereGeometry(.42,14,10),new THREE.MeshBasicMaterial({color}));orb.position.y=5.5;g.add(orb);scene.add(g);return g}
const pickupBeacon=beacon(0xff48a7),destinationBeacon=beacon(0xffd26e);pickupBeacon.position.set(45,0,0);destinationBeacon.position.set(-78,0,-112);destinationBeacon.visible=false;
// a small interior storefront at the corner of the starting block
const doorPos=new THREE.Vector3(-15,0,42.3), interiorCenter=new THREE.Vector3(450,0,0);
const room=new THREE.Group();room.position.copy(interiorCenter);scene.add(room);const wallMat=mat(0xe9cbb1), floorMat=mat(0x5a3c46), shelfMat=mat(0x594342);
box(room,0,-.2,0,20,.4,16,floorMat);box(room,0,3.4,-8,20,7,.35,wallMat);box(room,-10,3.4,0,.35,7,16,wallMat);box(room,10,3.4,0,.35,7,16,wallMat);box(room,0,3.4,8,20,7,.35,wallMat);box(room,0,6.9,0,20,.3,16,mat(0x483a52));
// glowing display windows and a glass entrance door line the shopfront
for(const sx of [-1,1]){box(room,sx*1.95,2.9,7.8,2.2,4.0,.1,M.shopGlass);for(const fy of [.86,4.94])box(room,sx*1.95,fy,7.71,2.36,.16,.1,mat(0x2a2330));for(const fx of [-1,0,1])box(room,sx*1.95+fx*.74,2.9,7.7,.1,4.1,.1,mat(0x2a2330))}
box(room,0,2.0,7.74,1.3,3.9,.12,mat(0x2b2430,.35,.2));box(room,0,2.9,7.66,1.0,2.6,.06,M.glass);box(room,0,4.02,7.64,.18,.5,.08,M.gold);
// shelves line both side walls, packed with colorful goods
for(const side of [-1,1])for(let sz=-6.2;sz<=6.2;sz+=3.1){box(room,side*9.25,2.1,sz,1.1,4.2,2.5,shelfMat);const cols=[0xff5f92,0x55c5bb,0xe9ba5b,0x6a83ce];for(let j=0;j<4;j++)for(let k=-1;k<=1;k++)box(room,side*8.66,.65+j*.86,sz+k*.7,.14,.38,.52,mat(cols[(j+k+Math.round(sz)+8)%4]))}
// checkout counter, till and neon wall sign
box(room,0,1.1,4.4,6,2.2,1.4,mat(0x9e6252));box(room,0,2.27,4.4,6.2,.16,1.6,mat(0xf0c98f));box(room,-2.2,2.75,4.4,1.3,.72,.8,mat(0x2d3440));box(room,-2.2,2.55,5.16,1.1,.3,.06,M.neonCyan);box(room,0,5.5,-7.76,5.4,1.3,.14,M.neon);
for(let x of [-5,0,5]){const light=new THREE.PointLight(0xffc58e,22,14);light.position.set(x,5.8,0);room.add(light)}
room.visible=false;

const ui={title:$('#missionTitle'),text:$('#missionText'),step:$('#missionStep'),fill:$('#progressFill'),reward:$('#reward'),cash:$('#cashValue'),tag:$('#objectiveDistance'),interact:$('#interaction'),toast:$('#toast')};
let active=false,paused=false,inCar=false,inside=false,mission=0,cash=2450,velocity=0,speed=0,yaw=Math.PI,camYaw=Math.PI,camPitch=.12,camSnap=false,clockTime=0,last=performance.now(),toastTimer=0;
camera.position.set(0,9,60);camera.lookAt(0,1,48);
const keys={},playerPos=player.root.position,carPos=car.position;
let currentObjective=pickupBeacon.position;
function notify(text){ui.toast.textContent=text;ui.toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>ui.toast.classList.remove('show'),2600)}
function updateMission(){$('.job-number').textContent=`0${Math.min(mission+1,3)} / 03`;if(mission===0){ui.title.textContent='A LITTLE PICKUP';ui.text.textContent='Head to the pink marker and collect the package.';ui.step.textContent='STEP 01 — THE MEET';ui.fill.style.width='32%';ui.reward.textContent='250';pickupBeacon.visible=true;destinationBeacon.visible=false;currentObjective=pickupBeacon.position}
 else if(mission===1){ui.title.textContent='COAST TO COAST';ui.text.textContent='Package secured. Deliver it to the marina beacon on the south beach.';ui.step.textContent='STEP 02 — THE DROP';ui.fill.style.width='68%';ui.reward.textContent='600';pickupBeacon.visible=false;destinationBeacon.visible=true;currentObjective=destinationBeacon.position}
 else{ui.title.textContent='NIGHT SHIFT';ui.text.textContent='The city is yours. Cruise, explore, and make your own story.';ui.step.textContent='JOB COMPLETE — FREE ROAM';ui.fill.style.width='100%';ui.reward.textContent='—';pickupBeacon.visible=false;destinationBeacon.visible=false;currentObjective=null}}
updateMission();
// overhead maps are drawn to match the street grid and update with the player
function drawMap(c,large=false){const ctx=c.getContext('2d'),w=c.width,h=c.height;ctx.clearRect(0,0,w,h);ctx.fillStyle='#263743';ctx.fillRect(0,0,w,h);
 const scale=large?1.95:.62, cx=w/2,cy=h*.49;ctx.save();ctx.translate(cx,cy);ctx.scale(scale,scale);
 ctx.fillStyle='#4a4f61';for(let i=-2;i<=2;i++){ctx.fillRect(i*50-6.5,-148,13,296);ctx.fillRect(-148,i*50-6.5,296,13)}
 ctx.fillStyle='#347e70';for(let x=-2;x<2;x++)for(let z=-2;z<2;z++){ctx.fillRect(x*50+8,z*50+8,34,34)}
 ctx.fillStyle='#d0aa91';for(let x=-2;x<2;x++)for(let z=-2;z<2;z++){ctx.fillRect(x*50+12,z*50+12,26,26)}
 ctx.restore();
 // beach and bay are painted over the road ends so nothing runs into the water
 const shoreY=cy+108*scale,waterY=cy+132*scale;
 ctx.fillStyle='#e0c093';ctx.fillRect(0,shoreY,w,waterY-shoreY);
 ctx.fillStyle='#1f8fa8';ctx.fillRect(0,waterY,w,h-waterY);
 ctx.fillStyle='#b98f6d';ctx.fillRect(cx+62*scale,waterY,8*scale,h-waterY);
 if(large){ctx.strokeStyle='rgba(255,255,255,.28)';ctx.lineWidth=1;for(let k=1;k<5;k++){const yy=waterY+(h-waterY)*k/5;ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(w,yy);ctx.stroke()}}
 // markers and player arrow are drawn in screen space so they stay crisp and readable at any map size
 const xy=v=>[cx+v.x*scale,cy-v.z*scale];
 const point=(v,color)=>{const [x,y]=xy(v);ctx.beginPath();ctx.fillStyle=color;ctx.arc(x,y,large?8:4.6,0,Math.PI*2);ctx.fill();ctx.lineWidth=large?2:1.5;ctx.strokeStyle='#fff';ctx.stroke()};
 if(mission===0)point(pickupBeacon.position,'#ff4fa5');if(mission===1)point(destinationBeacon.position,'#ffd26e');
 const pos=inside?doorPos:(inCar?carPos:playerPos),[px,py]=xy(pos);
 ctx.save();ctx.translate(px,py);ctx.beginPath();ctx.arc(0,0,large?14:9.5,0,Math.PI*2);ctx.fillStyle='rgba(113,223,255,.22)';ctx.fill();
 ctx.rotate(-(inCar?car.rotation.y:player.root.rotation.y));ctx.fillStyle='#8ce7ff';ctx.strokeStyle='#0b2236';ctx.lineWidth=large?2.4:1.6;ctx.beginPath();const s=large?11:7.5;ctx.moveTo(0,-s);ctx.lineTo(s*.62,s*.66);ctx.lineTo(0,s*.3);ctx.lineTo(-s*.62,s*.66);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 if(large){const [sx,sy]=xy(doorPos);ctx.fillStyle='#7df3ff';ctx.fillRect(sx-5,sy-5,10,10)}
}
const mini=$('#minimap'),bigMap=$('#bigMap');
function openMap(v){$('#mapOverlay').classList.toggle('open',v);if(v){drawMap(bigMap,true);if(document.pointerLockElement)document.exitPointerLock()}}
$('#mapToggle').onclick=()=>openMap(true);$('#closeMap').onclick=()=>openMap(false);$('#mapOverlay').onclick=e=>{if(e.target===$('#mapOverlay'))openMap(false)};
function lockPointer(){try{const p=canvas.requestPointerLock?.();if(p&&p.catch)p.catch(()=>{})}catch(err){}}
function setPaused(v){paused=v;$('#pauseLabel').classList.toggle('show',paused);if(paused&&document.pointerLockElement)document.exitPointerLock()}
$('#startButton').onclick=()=>{active=true;$('#startOverlay').classList.add('hidden');$('#game').classList.remove('intro');lockPointer()};
$('#game').addEventListener('click',e=>{if(active&&paused&&e.target===canvas){setPaused(false);lockPointer()}});
document.addEventListener('pointerlockchange',()=>{});
document.addEventListener('pointerlockchange',()=>{});
let dragging=false,lastX=0,lastY=0;
canvas.addEventListener('mousedown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY});window.addEventListener('mouseup',()=>dragging=false);
window.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas){camYaw-=e.movementX*.0025;camPitch=THREE.MathUtils.clamp(camPitch+e.movementY*.0018,-.05,.65)}else if(dragging&&active){camYaw-=(e.clientX-lastX)*.004;camPitch=THREE.MathUtils.clamp(camPitch+(e.clientY-lastY)*.003,-.05,.65);lastX=e.clientX;lastY=e.clientY}});
document.addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='KeyE'&&!e.repeat)interact();if(e.code==='KeyM'&&!e.repeat)openMap(!$('#mapOverlay').classList.contains('open'));if((e.code==='Escape'||e.code==='KeyP')&&active&&!e.repeat)setPaused(!paused)});
document.addEventListener('keyup',e=>keys[e.code]=false);
function interact(){if(!active||paused)return;
 if(inside){inside=false;room.visible=false;player.root.visible=true;playerPos.copy(doorPos);camYaw=Math.PI;camSnap=true;notify('Back on Ocean Drive. Watch the traffic.');return}
 if(inCar){inCar=false;player.root.visible=true;let ex=carPos.x+2,ez=carPos.z+1;for(const [ox,oz] of [[2,1],[-2,1],[2,-1],[-2,-1],[0,2.6],[0,-2.6],[2.6,0],[-2.6,0]]){const x=carPos.x+ox,z=carPos.z+oz;if(!colliderAt(x,z,.6)){ex=x;ez=z;break}}playerPos.set(ex,0,ez);player.root.rotation.y=car.rotation.y;velocity=0;speed=0;$('#speedValue').textContent='000';$('#vehicleHud').classList.remove('show');notify('You stepped out of the Deluxo GT.');return}
 if(mission===0&&playerPos.distanceTo(pickupBeacon.position)<5){mission=1;cash+=250;ui.cash.textContent=cash.toLocaleString();updateMission();notify('PACKAGE SECURED  +$250');return}
 if(playerPos.distanceTo(doorPos)<4){inside=true;room.visible=true;player.root.visible=true;playerPos.set(450,0,2.8);camYaw=0;player.root.rotation.y=0;camSnap=true;notify('Welcome inside. Press E at the door to leave.');return}
 if(playerPos.distanceTo(carPos)<4){inCar=true;velocity=0;speed=0;player.root.visible=false;car.position.y=0;$('#vehicleHud').classList.add('show');notify('DELUXO GT — drive safe out there.');return}
}
// mouse/touch-friendly move stick, plus direct action and sprint buttons
const stick=$('#stick');let stickInput={x:0,y:0};let stickActive=false;
function stickMove(e){const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx)/(r.width*.37),dy=(e.clientY-cy)/(r.height*.37),len=Math.hypot(dx,dy);if(len>1){dx/=len;dy/=len}stickInput={x:dx,y:dy};stick.children[0].style.transform=`translate(${dx*25}px,${dy*25}px)`}
const endStick=()=>{stickActive=false;stickInput={x:0,y:0};stick.children[0].style.transform=''};
stick.addEventListener('pointerdown',e=>{stickActive=true;stick.setPointerCapture(e.pointerId);stickMove(e)});stick.addEventListener('pointermove',e=>{if(stickActive)stickMove(e)});stick.addEventListener('pointerup',endStick);stick.addEventListener('pointercancel',endStick);
$('#actionBtn').addEventListener('pointerdown',e=>{e.preventDefault();interact()});const sprintOn=e=>{e.preventDefault();keys.ShiftLeft=true},sprintOff=()=>keys.ShiftLeft=false;$('#sprintBtn').addEventListener('pointerdown',sprintOn);$('#sprintBtn').addEventListener('pointerup',sprintOff);$('#sprintBtn').addEventListener('pointercancel',sprintOff);$('#sprintBtn').addEventListener('pointerleave',sprintOff);
let touchLookX=0,touchLookY=0;
canvas.addEventListener('touchstart',e=>{if(e.touches.length===1){touchLookX=e.touches[0].clientX;touchLookY=e.touches[0].clientY}},{passive:true});
canvas.addEventListener('touchmove',e=>{if(e.touches.length===1&&e.touches[0].clientX>innerWidth*.35){const t=e.touches[0];camYaw-=(t.clientX-touchLookX)*.004;camPitch=THREE.MathUtils.clamp(camPitch+(t.clientY-touchLookY)*.002,-.05,.65);touchLookX=t.clientX;touchLookY=t.clientY}},{passive:true});

// dynamic resolution keeps the city fluid on integrated GPUs and high-DPI phones
let renderScale=1,qTime=0,qFrames=0,qGood=0;
function applyRenderScale(){renderer.setPixelRatio(Math.min(devicePixelRatio,1.6)*renderScale);renderer.setSize(innerWidth,innerHeight)}
function trackQuality(rawDt){qTime+=rawDt;qFrames++;if(qTime<1)return;const fps=qFrames/qTime;qTime=0;qFrames=0;if(fps<36&&renderScale>.6){renderScale=Math.max(.6,renderScale-.1);qGood=0;applyRenderScale()}else if(fps>58&&renderScale<1){if(++qGood>=2){renderScale=Math.min(1,renderScale+.1);qGood=0;applyRenderScale()}}else qGood=0}
const tempForward=new THREE.Vector3(),cameraTarget=new THREE.Vector3(),cameraDesired=new THREE.Vector3();
// simple axis-aligned collision keeps the player, chase camera and car out of building walls
function colliderAt(x,z,pad=0){for(let i=0;i<colliders.length;i++){const c=colliders[i];if(x>c.x0-pad&&x<c.x1+pad&&z>c.z0-pad&&z<c.z1+pad)return true}return false}
function cameraDistance(tx,tz,dx,dz,maxDist){let d=1.4;for(let s=1.4;s<=maxDist;s+=.4){if(colliderAt(tx+dx*s,tz+dz*s,.3))break;d=s}return Math.min(d+.15,maxDist)}
function frame(now){requestAnimationFrame(frame);const rawDt=(now-last)/1000,dt=Math.min(rawDt,.05);last=now;if(active&&!paused)trackQuality(Math.min(rawDt,.25));if(!active||paused){renderer.render(scene,camera);return}
 clockTime+=dt;const totalMinutes=1182+Math.floor(clockTime*.72);$('#clock').textContent=`${String(Math.floor(totalMinutes/60)%24).padStart(2,'0')}:${String(totalMinutes%60).padStart(2,'0')}`;
 const forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-stickInput.y;
 const side=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+stickInput.x;
 const moving=Math.min(1,Math.hypot(forward,side));
 if(inCar){const throttle=forward;const turn=side;velocity+=(throttle*20-(velocity*1.15))*dt;velocity=THREE.MathUtils.clamp(velocity,-11,27);if(Math.abs(velocity)<.08)velocity=0;yaw=car.rotation.y; yaw-=turn*dt*(.85+Math.abs(velocity)*.025)*Math.sign(velocity||1);car.rotation.y=yaw;tempForward.set(Math.sin(yaw),0,Math.cos(yaw));const cs=velocity*dt,nx=car.position.x+tempForward.x*cs,nz=car.position.z+tempForward.z*cs;const carHit=(x,z)=>colliderAt(x+tempForward.x*1.3,z+tempForward.z*1.3,1.05)||colliderAt(x,z,1.05)||colliderAt(x-tempForward.x*1.3,z-tempForward.z*1.3,1.05);if(!carHit(nx,nz)){car.position.x=nx;car.position.z=nz}else velocity*=-.2;car.position.x=THREE.MathUtils.clamp(car.position.x,-135,135);car.position.z=THREE.MathUtils.clamp(car.position.z,-130,115);for(const wheel of carWheels)wheel.rotation.x+=velocity*dt*1.8;speed=Math.abs(velocity)*2.237;$('#speedValue').textContent=String(Math.round(speed)).padStart(3,'0');camYaw+=Math.atan2(Math.sin(yaw-camYaw),Math.cos(yaw-camYaw))*.035}
 else if(moving>.01){const sprint=keys.ShiftLeft||keys.ShiftRight||keys.Shift?1.55:1, pace=inside?3.1:5.2;const base=Math.atan2(side,forward),heading=camYaw-base;const dx=Math.sin(heading),dz=Math.cos(heading),step=pace*sprint*moving*dt,activePos=playerPos;
if(inside){activePos.x=THREE.MathUtils.clamp(activePos.x+dx*step,442,458);activePos.z=THREE.MathUtils.clamp(activePos.z+dz*step,-6.3,6.1)}
else{const nx=activePos.x+dx*step,nz=activePos.z+dz*step;if(!colliderAt(nx,activePos.z,.55))activePos.x=THREE.MathUtils.clamp(nx,-137,137);if(!colliderAt(activePos.x,nz,.55))activePos.z=THREE.MathUtils.clamp(nz,-130,117)}
   player.root.rotation.y=heading;for(let i=0;i<player.limbs.length;i++)player.limbs[i].rotation.x=Math.sin(clockTime*10+i*Math.PI)*.55*moving;
 }else{for(const limb of player.limbs)limb.rotation.x=THREE.MathUtils.damp(limb.rotation.x,0,8,dt)}
 // animated pedestrians wander along their own little city-block routes
 for(const p of npcs){p.phase+=dt*p.speed*.8;p.root.position.x=p.anchor.x+Math.sin(p.phase)*p.amp;p.root.position.z=p.anchor.z+Math.cos(p.phase*.8)*p.amp;p.root.rotation.y=Math.atan2(Math.cos(p.phase),-Math.sin(p.phase*.8));for(let i=0;i<p.limbs.length;i++)p.limbs[i].rotation.x=Math.sin(p.phase*2+i*Math.PI)*.25}
 const activePosition=inside?playerPos:(inCar?carPos:playerPos),doorDist=inside?Math.abs(playerPos.z-6):playerPos.distanceTo(doorPos),carDist=inCar?999:playerPos.distanceTo(carPos),taskDist=currentObjective?(inside?doorPos:activePosition).distanceTo(currentObjective):999;
 let hint='';if(inside&&playerPos.z>2)hint='EXIT STORE';else if(!inside&&!inCar&&mission===0&&taskDist<5)hint='COLLECT PACKAGE';else if(!inside&&!inCar&&doorDist<4)hint='ENTER SUNSET GOODS';else if(!inside&&!inCar&&carDist<4)hint='GET IN DELUXO GT';ui.interact.classList.toggle('show',!!hint);if(hint)ui.interact.innerHTML=`<kbd>E</kbd><span>${hint}</span>`;
 if(currentObjective){ui.tag.textContent=`${mission===0?'MEET POINT':'MARINA DROP'} · ${Math.max(1,Math.round(taskDist))} M`;$('#objectiveTag').style.display='flex'}else $('#objectiveTag').style.display='none';
 const district=inside?'LITTLE HAVANA':(Math.abs(activePosition.z)>86?'OCEANFRONT':Math.abs(activePosition.x)<24||Math.abs(activePosition.z)<24?'OCEAN DRIVE':activePosition.x<0?'VICE POINT':'ARTS DISTRICT');$('#district').textContent=district;$('#locationName').textContent=district;
 if(mission===1&&taskDist<8){mission=2;cash+=600;ui.cash.textContent=cash.toLocaleString();updateMission();notify('DROP COMPLETE  +$600  ·  FREE ROAM UNLOCKED')}
 pickupBeacon.position.y=Math.sin(clockTime*2.2)*.12;destinationBeacon.position.y=Math.sin(clockTime*2.2)*.12;const pulse=1+Math.sin(clockTime*3)*.13;pickupBeacon.scale.setScalar(pulse);destinationBeacon.scale.setScalar(pulse);
 // third-person spring camera; interior receives a tighter over-the-shoulder framing
 const maxDistance=inside?6.4:(inCar?9.4:8.2), focusY=inside?1.5:(inCar?1.2:1.35), orbitYaw=camYaw, ox=-Math.sin(orbitYaw), oz=-Math.cos(orbitYaw);
 const distance=inside?maxDistance:cameraDistance(activePosition.x,activePosition.z,ox,oz,maxDistance), lift=(2.25+camPitch*7)*(.45+.55*distance/maxDistance);
 cameraTarget.set(activePosition.x,activePosition.y+focusY,activePosition.z);cameraDesired.set(activePosition.x+ox*distance,activePosition.y+focusY+lift,activePosition.z+oz*distance);if(camSnap){camera.position.copy(cameraDesired);camSnap=false}else camera.position.lerp(cameraDesired,1-Math.exp(-dt*5));camera.lookAt(cameraTarget);sky.position.copy(camera.position);
 drawMap(mini);renderer.render(scene,camera)
}
requestAnimationFrame(frame);
// small read-only state handle for automated smoke tests
window.__vice={get state(){return {x:+playerPos.x.toFixed(2),z:+playerPos.z.toFixed(2),carX:+carPos.x.toFixed(2),carZ:+carPos.z.toFixed(2),inCar,inside,mission,cash,camYaw:+camYaw.toFixed(2),yaw:+yaw.toFixed(2),speed:Math.round(speed),renderScale:+renderScale.toFixed(2)}},teleport(x,z,look){const t=inCar?carPos:playerPos;t.x=x;t.z=z;if(look!==undefined)camYaw=look;camSnap=true},look(yaw,pitch){camYaw=yaw;camPitch=pitch},interact,get debug(){return {door:doorPos.toArray(),colliders:colliders.length,npcs:npcs.length}}};
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();applyRenderScale()});
