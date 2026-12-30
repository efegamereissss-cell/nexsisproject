// Three.js: 3D San Andreas map flyover, radar sweep, blips, embers
(() => { try {
const T = THREE, cv = document.getElementById("fx");
const still = !CONFIG.MOTION, small = innerWidth < 700;
const R = new T.WebGLRenderer({canvas:cv, antialias:true}); R.setPixelRatio(Math.min(devicePixelRatio, 1.5));
const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 1, 600);
const U = {map:{value:null}, t:{value:0}};
const rnd = (a,b) => a + Math.random()*(b-a);
const mat = (v, f, o) => new T.ShaderMaterial({uniforms:U, vertexShader:v, fragmentShader:f, ...o});
const add = {transparent:true, depthWrite:false, blending:T.AdditiveBlending};

// terrain: map brightness lifts the land, water stays flat
const land = `uniform sampler2D map;uniform float t;varying vec2 v;varying float d,water;
 void main(){v=uv;vec3 c=texture2D(map,uv).rgb;water=smoothstep(.02,.12,c.b-c.r);
 vec3 p=position;p.z+=(1.-water)*dot(c,vec3(.33))*9.+water*sin(t+p.x*.25+p.y*.3)*.35;
 vec4 q=modelViewMatrix*vec4(p,1.);d=-q.z;gl_Position=projectionMatrix*q;}`;
const geo = new T.PlaneGeometry(220, 220, small ? 128 : 256, small ? 128 : 256);
const ground = new T.Mesh(geo, mat(land,
 `uniform sampler2D map;uniform float t;varying vec2 v;varying float d,water;
 void main(){vec3 c=texture2D(map,v).rgb;float l=dot(c,vec3(.3,.59,.11));
  vec2 px=vec2(1./700.,0.);float e=abs(l-dot(texture2D(map,v+px.xy).rgb,vec3(.33)))+abs(l-dot(texture2D(map,v+px.yx).rgb,vec3(.33)));
  vec3 col=mix(vec3(.06,.018,.024)+l*vec3(.42,.13,.15),vec3(.028,.012,.026),water)+vec3(1.,.1,.18)*smoothstep(.06,.3,e)*.85;
  vec2 q=v-.5;float a=fract(atan(q.y,q.x)/6.2832+t*.06),r=length(q);
  col+=vec3(.6,.02,.09)*pow(a,14.)*.55+vec3(.7,.03,.1)*smoothstep(.004,0.,abs(r-fract(t*.07)*.7));
  vec2 g=abs(fract(v*24.)-.5);col+=vec3(.12,.004,.02)*step(.488,max(g.x,g.y));
  float edge=smoothstep(.5,.36,max(abs(q.x),abs(q.y)));
  gl_FragColor=vec4(col*edge*(1.-smoothstep(120.,300.,d)),1.);}`));
ground.rotation.x = -Math.PI/2;
const world = new T.Group(); world.add(ground); scene.add(world);

// player blips with light beams
const blips = Array.from({length:12}, (_, i) => {
  const g = new T.Group(), c = i % 4 ? 0xe0193a : 0xd9dce1;
  const m = o => new T.MeshBasicMaterial({color:c, opacity:o*.7, ...add});
  const gem = new T.Mesh(new T.OctahedronGeometry(1), m(.9)); gem.position.y = 12;
  const beam = new T.Mesh(new T.CylinderGeometry(.09,.09,12,6), m(.35)); beam.position.y = 6;
  const ring = new T.Mesh(new T.RingGeometry(.9,1.05,32).rotateX(-Math.PI/2), m(.6)); ring.position.y = 6;
  g.add(gem, beam, ring); g.position.set(rnd(-75,75), 0, rnd(-75,75)); world.add(g);
  return {gem, ring, k:rnd(0,6)};
});

// embers
const pos = []; for (let i = 0; i < (small ? 500 : 1600); i++) pos.push(rnd(-110,110), rnd(0,80), rnd(-110,110));
scene.add(new T.Points(new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(pos,3)), mat(
 `uniform float t;varying float a;void main(){vec3 p=position;float k=fract(p.x*7.3);p.y=mod(p.y+t*(1.+k*4.),80.);
  vec4 q=modelViewMatrix*vec4(p,1.);a=.2+k*.7;gl_PointSize=clamp((40.+k*120.)/-q.z,1.,6.);gl_Position=projectionMatrix*q;}`,
 `varying float a;void main(){gl_FragColor=vec4(1.,.1,.2,a*smoothstep(.5,0.,length(gl_PointCoord-.5)));}`, add)));

let mx = 0, my = 0, sx = 0, sy = 0, s = 0, last = 0;
addEventListener("pointermove", e => { mx = e.clientX/innerWidth-.5; my = e.clientY/innerHeight-.5; });
function frame(now) {
  const dt = Math.min((now-last)/1000, .05) || 0; last = now; const t = U.t.value += dt;
  sx += (mx-sx)*.04; sy += (my-sy)*.04;
  s += (scrollY/Math.max(1, document.body.scrollHeight-innerHeight) - s)*.05;
  world.rotation.y = t*.025 + s*2.2;
  blips.forEach(b => { b.gem.rotation.y = t*2; b.gem.position.y = 12 + Math.sin(t*2+b.k); b.ring.scale.setScalar(1 + (t*.6+b.k)%2); });
  cam.position.set(sx*26, 62 - s*18 - sy*14, 100 - Math.sin(s*Math.PI)*30);
  cam.lookAt(0, 0, -5); R.render(scene, cam);
  if (!still) requestAnimationFrame(frame);
}
const size = () => { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth/innerHeight; cam.updateProjectionMatrix(); if (still) requestAnimationFrame(frame); };
new T.TextureLoader().load(window.MAP, x => { x.anisotropy = 4; U.map.value = x; if (still) requestAnimationFrame(frame); });
addEventListener("resize", size); size(); if (!still) requestAnimationFrame(frame);
} catch (e) { console.warn(e); document.getElementById("fx").hidden = true; } })();
