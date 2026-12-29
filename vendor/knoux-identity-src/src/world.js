/* Raw-WebGL world layer (screen blended): procedural Earth, tiered obsidian stage, monoliths. */
import { TL } from './timeline.js';
const FS = `precision highp float;uniform vec2 r;uniform float t,a,L,f,mx;
float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n(vec3 p){vec3 i=floor(p),k=fract(p);k=k*k*(3.-2.*k);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),k.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),k.x),k.y),
  mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),k.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),k.x),k.y),k.z);}
float fbm(vec3 p){float s=0.,w=.5;for(int i=0;i<5;i++){s+=w*n(p);p*=2.07;w*=.5;}return s;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y);float W=r.x,H=r.y;vec3 c=vec3(0);
 bool tall=W<H;
 vec2 G=tall?vec2(.5*W,.1*H):vec2(.83*W,.29*H);G.x+=mx*14.;float R=tall?.072*H:min(.16*H,.11*W);
 vec2 q=(p-G)/R;q.y=-q.y;float d=length(q);
 if(d<1.){float z=sqrt(1.-d*d);vec3 N=vec3(q,z);
  float s=sin(.4),k=cos(.4);vec3 e=vec3(N.x,k*N.y-s*N.z,s*N.y+k*N.z);
  s=sin(t*.14);k=cos(t*.14);e.xz=mat2(k,-s,s,k)*e.xz;
  float land=smoothstep(.49,.54,fbm(e*2.3+3.));float sun=max(dot(N,normalize(vec3(-.7,.45,.55))),0.);
  vec3 base=mix(vec3(.025,.05,.17)+.07*fbm(e*9.),mix(vec3(.11,.13,.09),vec3(.34,.25,.15),fbm(e*6.)),land);
  c=base*(.12+1.5*sun);
  c+=vec3(1.,.72,.3)*land*step(.68,n(e*46.))*smoothstep(.45,.62,n(e*9.))*(1.-smoothstep(0.,.35,sun));
  c+=vec3(.6,.58,.75)*smoothstep(.5,.8,fbm(e*3.4+vec3(t*.03)))*(.08+sun*.8+L*.6);
  c+=vec3(.2,.6,1.)*.0+vec3(.5,.34,1.)*pow(1.-z,2.5)*(.5+sun);
  c+=vec3(.5,.6,.9)*pow(max(dot(reflect(-normalize(vec3(-.7,.45,.55)),N),vec3(0,0,1)),0.),30.)*(1.-land)*.5;
 } else c+=vec3(.4,.25,.9)*exp(-(d-1.)*11.)*.5;
 float s=min(H/600.,W/440.),fl=H*.56+76.*s;
 for(int i=0;i<4;i++){float j=float(i);float x=(i==0?.045:i==1?.13:i==2?.89:.965)*W+mx*(8.+j*4.);
  float w=(.018+.006*mod(j,2.))*W,top=H*(i==1||i==2?.4:.24),u=(p.x-x)/w;
  if(abs(u)<1.&&p.y>top+abs(u)*w*.5&&p.y<fl){float g=(p.y-top)/(fl-top);
   c+=vec3(.045,.03,.085)*(u<0.?1.3:.6)*(1.-g*.5)*(1.+L*4.);
   c+=vec3(.45,.4,.65)*smoothstep(.88,.98,-u)*(.25+L);
   c+=vec3(.8,.6,.25)*(1.-smoothstep(0.,1.5,abs(p.x-x-w*.45)))*.55;
   c+=vec3(.45,.25,1.)*(1.-smoothstep(0.,2.,abs(p.x-x+w*.1)))*(.25+.25*sin(t*1.3-g*7.+j));}}
 float S=min(W,H*1.5);vec2 C=vec2(.5*W+mx*6.,fl+.035*H);
 for(int i=2;i>=0;i--){float j=float(i),rx=S*(.2+.14*j),th=7.+3.*j;
  vec2 v=(p-C-vec2(0,j*th))/vec2(rx,rx*.2);float e=length(v);
  float under=length((p-C-vec2(0,j*th+th))/vec2(rx,rx*.2));
  float px=(e-1.)*rx*.2;
  if(p.y>C.y+j*th){
   if(e>1.&&under<1.)c+=vec3(.07,.05,.12)*(.6+.4*v.x*-1.)*f*(1.+L*3.);
   c+=vec3(.92,.7,.3)*exp(-abs(px)*.9)*f*(.45+.4*n(vec3(v*5.,t*.4))+L);
   c+=vec3(.5,.3,1.)*exp(-abs(e-.9)*rx*.12)*f*.22;}}
 vec2 v=(p-C)/vec2(S*.48,S*.1);
 c+=vec3(.55,.45,.9)*step(.965,n(vec3(p.x*.12,p.y*.5,t*1.5)))*max(0.,1.-length(v))*f*.35;
 gl_FragColor=vec4(c*a,1.);
}`;
export function attachWorld(api, host = document.body) {
  const c = document.createElement('canvas'), gl = c.getContext('webgl', { antialias: false });
  if (!gl) return api;
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText = `position:${host === document.body ? 'fixed' : 'absolute'};inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:screen;z-index:2147483646;display:none`;
  const pr = gl.createProgram();
  [[gl.VERTEX_SHADER, 'attribute vec2 v;void main(){gl_Position=vec4(v,0,1);}'], [gl.FRAGMENT_SHADER, FS]].forEach(([type, code]) => {
    const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s));
    gl.attachShader(pr, s);
  });
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['r', 't', 'a', 'L', 'f', 'mx'].forEach((k) => { U[k] = gl.getUniformLocation(pr, k); });
  host.appendChild(c);
  let mx = 0, target = 0, scale = 1, then = 0, slow = 0, raf = 0;
  const move = (e) => { target = e.clientX / innerWidth * 2 - 1; };
  addEventListener('pointermove', move, { passive: true });
  function frame(now) {
    const x = api.getState();
    if (x.state === 'destroyed' || x.state === 'failed') { removeEventListener('pointermove', move); gl.getExtension('WEBGL_lose_context')?.loseContext(); c.remove(); return; }
    raf = requestAnimationFrame(frame);
    const film = x.state === 'film', show = (film || x.state === 'gate') && !x.reducedMotion;
    c.style.display = show ? 'block' : 'none';
    if (!show || x.paused) { then = 0; return; }
    /* adaptive resolution: step down after sustained slow frames */
    if (then && now - then > 26) { if (++slow > 40 && scale > .5) { scale -= .25; slow = 0; } } else if (slow) slow--;
    then = now;
    const w = Math.round(c.clientWidth * scale), h = Math.round(c.clientHeight * scale);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; gl.viewport(0, 0, w, h); }
    const t = film ? x.time : now / 1000, T = x.time;
    let a = film ? Math.min(1, .35 + T / 6) * (1 - Math.min(1, Math.max(0, (T - TL.homeStart) / (TL.end - TL.homeStart)))) : .75;
    if (film && T >= TL.eyesGone && T < TL.unlock) a = 0;
    const L = film && !x.quiet ? [TL.s1, TL.s2, TL.s3, TL.name].reduce((m, s) => Math.max(m, Math.exp(-(((T - s - .1) / .15) ** 2))), 0) : 0;
    mx += (target - mx) * .04;
    gl.uniform2f(U.r, w, h); gl.uniform1f(U.t, t); gl.uniform1f(U.a, a); gl.uniform1f(U.L, L); gl.uniform1f(U.mx, mx);
    gl.uniform1f(U.f, film ? Math.min(1, Math.max(0, (T - 5.9) / 2)) : .5);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  raf = requestAnimationFrame(frame);
  return api;
}
