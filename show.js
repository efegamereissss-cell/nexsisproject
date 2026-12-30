// Three.js: scroll ile soldan gelen 3D menu + dalgalanan Discord bayragi
(() => {
const still = !CONFIG.MOTION;
document.documentElement.classList.toggle("still", still);
document.querySelectorAll(".join").forEach(a => a.href = CONFIG.DISCORD_URL);
try {
const T = THREE, clamp = v => Math.min(1, Math.max(0, v));
function view(id, z) {
  const cv = document.getElementById(id), r = new T.WebGLRenderer({canvas:cv, antialias:true, alpha:true});
  r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .1, 100); cam.position.z = z;
  const v = {cv, r, scene, cam, on:false};
  new IntersectionObserver(e => v.on = e[0].isIntersecting).observe(cv);
  v.fit = () => { const w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.floor(w*r.getPixelRatio()) || cv.height !== Math.floor(h*r.getPixelRatio())) { r.setSize(w, h, false); cam.aspect = w/h; cam.updateProjectionMatrix(); } };
  return v;
}
// menu sahnesi
const s = view("stage", 12), panel = new T.Group(); s.scene.add(panel);
const tex = new T.TextureLoader().load(window.MENU);
panel.add(new T.Mesh(new T.PlaneGeometry(8, 4.47), new T.MeshBasicMaterial({map:tex})));
const edge = (w, h, z, o) => { const l = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(w, h)), new T.LineBasicMaterial({color:0xe0183b, transparent:true, opacity:o})); l.position.z = z; panel.add(l); };
edge(8.05, 4.52, .01, 1); edge(8.5, 4.97, -.5, .5); edge(9, 5.45, -1, .2);
const rings = [3.8, 4.8].map((rad, i) => { const m = new T.Mesh(new T.TorusGeometry(rad, .015, 8, 120), new T.MeshBasicMaterial({color:0x9e0b20})); m.position.z = -2 - i; s.scene.add(m); return m; });
const pts = []; for (let i = 0; i < 500; i++) pts.push((Math.random()-.5)*26, (Math.random()-.5)*14, (Math.random()-.5)*10);
const dust = new T.Points(new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(pts, 3)), new T.PointsMaterial({color:0xff2444, size:.05}));
s.scene.add(dust);
// bayrak
const f = view("flag", 9), c = document.createElement("canvas"); c.width = 1024; c.height = 576;
const g = c.getContext("2d");
g.fillStyle = "#8d0a1d"; g.fillRect(0, 0, 1024, 576); g.strokeStyle = "#fff6"; g.lineWidth = 6; g.strokeRect(28, 28, 968, 520);
g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "700 130px 'Chakra Petch', sans-serif"; g.fillText("DISCORD", 512, 260);
g.font = "700 56px 'Chakra Petch', sans-serif"; g.fillText("NEXSIS PROJECT", 512, 370); g.font = "36px sans-serif"; g.fillText("discord.gg/YEBgtDbW67", 512, 460);
const geo = new T.PlaneGeometry(7, 3.94, 60, 30), base = geo.attributes.position.array.slice();
const flag = new T.Mesh(geo, new T.MeshBasicMaterial({map:new T.CanvasTexture(c), vertexColors:true, side:T.DoubleSide}));
geo.setAttribute("color", new T.Float32BufferAttribute(new Float32Array(base.length).fill(1), 3)); f.scene.add(flag);
const open = () => window.open(CONFIG.DISCORD_URL, "_blank", "noopener");
f.cv.onclick = open; f.cv.onkeydown = e => e.key === "Enter" && open();

const sec = document.getElementById("showcase"), slogan = sec.querySelector(".slogan");
let p = 0;
function frame(now) {
  const t = still ? 0 : now/1000, rect = sec.getBoundingClientRect();
  if (s.on) {
    s.fit();
    const goal = still ? 1 : clamp((innerHeight*.6 - rect.top) / (rect.height - innerHeight*.4));
    p += (goal - p) * .09;
    const a = 1 - Math.pow(1 - clamp(p*1.5), 3), wide = s.cam.aspect > 1.1;
    const half = Math.tan(20*Math.PI/180) * s.cam.position.z * s.cam.aspect;
    const size = Math.min(1, (half * (wide ? 1.15 : 1.8)) / 8.6);
    panel.scale.setScalar(size);
    panel.position.set((wide ? -half*.36 : 0) - (1-a)*half*2, (wide ? 0 : 1.4) + Math.sin(t)*.08, 0);
    panel.rotation.set(Math.sin(t*.7)*.03, .28 + (1-a)*1.1 + Math.sin(t*.5)*.05, 0);
    rings.forEach((m, i) => { m.position.x = panel.position.x; m.rotation.set(t*(.3+i*.1), t*.2*(i ? -1 : 1), 0); });
    dust.rotation.y = t*.05 + p;
    const k = clamp((p - .3)*2.2); slogan.style.opacity = k; slogan.style.translate = `0 ${(1-k)*40}px`;
    s.r.render(s.scene, s.cam);
  }
  if (f.on) {
    f.fit(); f.cam.position.z = f.cam.aspect < 1.6 ? 9 * 1.7/f.cam.aspect : 9;
    const pos = geo.attributes.position, col = geo.attributes.color;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i*3], k = (x + 3.5)/7, w = Math.sin(x*1.6 - t*3.2 + base[i*3+1]*.6);
      pos.setZ(i, w*.5*k); pos.setY(i, base[i*3+1] + Math.sin(t*2 - x)*.1*k);
      const l = .85 + w*.25*k; col.setXYZ(i, l, l, l);
    }
    pos.needsUpdate = col.needsUpdate = true;
    flag.rotation.y = Math.sin(t*.6)*.18;
    f.r.render(f.scene, f.cam);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
} catch (e) { console.warn(e); }
})();
