{
// Every object is a flat silhouette, inflated into a height field the shader can melt between.
const W=960,H=480;
const USE=[...document.querySelectorAll('[data-m]')].map(e=>SHAPES[e.dataset.m]||SHAPES.word),N=USE.length,PHONE=USE.indexOf(SHAPES.phone);
function mask(i){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.scale(W/640,W/640);x.fillStyle=x.strokeStyle='#fff';USE[i].draw(x);const d=x.getImageData(0,0,W,H).data,m=new Float32Array(W*H);for(let k=0;k<m.length;k++)m[k]=d[k*4+3]/255;return m}
function solve(m,W,H){
 // inflate: a soap-bubble equation inside the silhouette, solved on a coarse grid first, then refined
 const L=[[m,W,H]];while(L.length<3){const[a,w,h]=L[L.length-1],w2=w/2,h2=h/2,o=new Float32Array(w2*h2);for(let y=0;y<h2;y++)for(let x=0;x<w2;x++){const k=2*y*w+2*x;o[y*w2+x]=(a[k]+a[k+1]+a[k+w]+a[k+w+1])/4}L.push([o,w2,h2])}
 let u=null;for(let l=2;l>=0;l--){const[a,w,h]=L[l],v=new Float32Array(w*h);if(u)for(let y=0;y<h;y++)for(let x=0;x<w;x++)v[y*w+x]=4*u[(y>>1)*(w/2)+(x>>1)];u=v;const om=1.9;
  for(let n=0;n<[70,90,190][l];n++)for(let p=0;p<2;p++)for(let y=1;y<h-1;y++)for(let x=1+((y+p)&1);x<w-1;x+=2){const k=y*w+x;if(a[k]>.02){const t=(u[k-1]+u[k+1]+u[k-w]+u[k+w]+4)*.25*a[k];u[k]=a[k]>.98?u[k]+om*(t-u[k]):t}else u[k]=0}}
 const o=new Float32Array(W*H),s=W/640,z=1/(160*s*160*s);for(let k=0;k<o.length;k++)o[k]=m[k]>.5?0:1e4;
 const q=(k,j,e)=>{if(o[j]+e<o[k])o[k]=o[j]+e};
 for(let y=0;y<H;y++)for(let a=0;a<W;a++){const k=y*W+a;if(a)q(k,k-1,1);if(y){q(k,k-W,1);if(a)q(k,k-W-1,1.414);if(a<W-1)q(k,k-W+1,1.414)}}
 for(let y=H-1;y>=0;y--)for(let a=W-1;a>=0;a--){const k=y*W+a;if(a<W-1)q(k,k+1,1);if(y<H-1){q(k,k+W,1);if(a<W-1)q(k,k+W+1,1.414);if(a)q(k,k+W-1,1.414)}}
 for(let k=0;k<u.length;k++)u[k]=(Math.max(u[k],0)-(m[k]>.5?0:o[k]*14*s+o[k]*o[k]*.5))*z;
 for(let n=0;n<3;n++){const b=new Float32Array(u);for(let y=1;y<H-1;y++)for(let a=1;a<W-1;a++){const k=y*W+a;b[k]=(u[k]*4+2*(u[k-1]+u[k+1]+u[k-W]+u[k+W])+u[k-W-1]+u[k-W+1]+u[k+W-1]+u[k+W+1])/16}u=b}return u}
let wk=null;try{wk=new Worker(URL.createObjectURL(new Blob([solve+';onmessage=e=>{const r=solve(...e.data);postMessage(r,[r.buffer])}'],{type:'text/javascript'})))}catch{}
const field=async i=>{const m=mask(i);if(wk)try{return await new Promise((ok,no)=>{wk.onmessage=e=>ok(e.data);wk.onerror=no;wk.postMessage([m,W,H])})}catch{wk=null}await new Promise(r=>setTimeout(r,20));return solve(m,W,H)};

const FS=`#version 300 es
precision highp float;precision highp sampler2DArray;out vec4 O;
uniform sampler2DArray T;uniform vec2 R,C,M;uniform float S,t,k,A,B,MR,ph;uniform vec3 a1,a2,dk,tl;
const vec2 Z=vec2(${W}.,${H}.);
float bic(vec2 uv,float l){vec2 p=uv*Z-.5,i=floor(p),f=p-i,g=1.-f;vec4 wx=vec4(g.x*g.x*g.x,4.-6.*f.x*f.x+3.*f.x*f.x*f.x,4.-6.*g.x*g.x+3.*g.x*g.x*g.x,f.x*f.x*f.x)/6.,wy=vec4(g.y*g.y*g.y,4.-6.*f.y*f.y+3.*f.y*f.y*f.y,4.-6.*g.y*g.y+3.*g.y*g.y*g.y,f.y*f.y*f.y)/6.;ivec2 c=ivec2(i);int L=int(l+.5);float s=0.;
 for(int y=0;y<4;y++){vec4 r=vec4(texelFetch(T,ivec3(c+ivec2(-1,y-1),L),0).r,texelFetch(T,ivec3(c+ivec2(0,y-1),L),0).r,texelFetch(T,ivec3(c+ivec2(1,y-1),L),0).r,texelFetch(T,ivec3(c+ivec2(2,y-1),L),0).r);s+=wy[y]*dot(wx,r);}return s;}
float smx(float a,float b,float r){float h=max(r-abs(a-b),0.)/r;return max(a,b)+h*h*r*.25;}
float sam(vec2 p,float l){vec2 u=p/vec2(4.,2.)+.5,e=max(abs(u-.5)-.49,0.);return bic(clamp(u,.01,.99),l)-dot(e,e)*16.-length(e)*.6;}
float ball(vec2 p,vec2 c,float r){vec2 d=p-c;return (r*r-dot(d,d))*.8;}
float F(vec2 p){float m=sin(k*3.14159);vec2 q=p;
 q+=(.006+.085*m)*vec2(sin(p.y*3.1+t*1.1)+.5*sin(p.y*6.3-t*.8),cos(p.x*2.7-t*.9)+.5*cos(p.x*5.9+t*1.2));
 float hero=A<.5?1.-k:0.;
 float f=k<.001?sam(q,A):k>.999?sam(q,B):mix(sam(q,A),sam(q,B),k);
 f=smx(f,ball(q,vec2(.12*sin(t*.7),.1*cos(t*.9)),.66*m)-(1.-m)*.5,.22);
 for(int i=0;i<4;i++){float j=float(i),a=t*(.22+.06*j)+j*1.9;float rad=.05+.022*j+.05*m;f=smx(f,ball(p,mix(vec2(cos(a)*(1.28+.08*j),sin(a)*1.12),vec2(1.5*sin(a*.6+j),(mod(j,2.)*2.-1.)*(.64+.05*sin(a*2.))),hero)*(1.-.45*m),rad)-ph*.2,.035);}
 if(MR>.0)f=smx(f,ball(p,M,MR),.07);
 return f;}
vec3 env(vec3 r){float y=r.y+.07*sin(r.x*2.6+t*.35)+.015*sin(r.x*5.+r.z*3.-t*.5);
 vec3 c=mix(vec3(.62,.66,.69),vec3(1.),smoothstep(.12,.95,y));
 c=mix(c,dk,smoothstep(.26,.02,y));
 c=mix(c,vec3(.80,.83,.85),smoothstep(-.10,-.30,y));
 c=mix(c,mix(dk,vec3(.3),.3),smoothstep(-.42,-.95,y));c*=tl;
 float s1=smoothstep(.24,.0,abs(r.x-.62-.12*r.y))*smoothstep(-.7,-.1,y);float s2=smoothstep(.22,.0,abs(r.x+.66-.12*r.y))*smoothstep(.75,.1,y);
 c=mix(c,a1*1.25,s1*.92);c=mix(c,a2*1.25,s2*.92);
 c+=vec3(1.6)*smoothstep(.17,.06,length(r.xy-vec2(-.32,.62)));
 return c;}
void main(){vec2 p=(gl_FragCoord.xy-C)/S;p.y=-p.y;
 if((abs(p.x)>2.15||abs(p.y)>1.5)&&distance(p,M)>.45){O=vec4(0);return;}
 float bx=k>.0&&k<1.?9.:2.2;
 float f=F(p),w=max(fwidth(f),1e-5);
 float cov=f<-.03?0.:smoothstep(-.6*w,.6*w,f);
 float sh=0.;if(f>-.6&&cov<1.){float q=F(p-vec2(.03,.085));sh=smoothstep(-.11,.05,q);sh*=sh*.34;}
 vec3 col=dk;float al=sh;
 if(cov>0.){float e=.0035;vec2 g=vec2(F(p+vec2(e,0))-F(p-vec2(e,0)),F(p+vec2(0,e))-F(p-vec2(0,e)))/(2.*e);
  float h=sqrt(max(f,0.))+.012;vec3 n=normalize(vec3(-g.x*.5,g.y*.5,h));
  vec3 r=reflect(vec3(p.x*.12,-p.y*.12,-1.),n);vec3 c=env(normalize(r));
  c*=mix(1.,.72,pow(1.-n.z,3.));c=c/(1.+.12*c);
  col=mix(col,c,cov);al=mix(sh,1.,cov);}
 O=vec4(col*al,al);}`;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),COL=USE.map(s=>s.glow.map(rgb)),DK=USE.map(s=>rgb(s.dark)),TL=USE.map(s=>rgb(s.tint));
async function boot(){const c=document.getElementById('metal'),g=c.getContext('webgl2',{alpha:true,antialias:false});
 if(!g)return
 try{await Promise.race([document.fonts.load('100px Michroma','savan'),new Promise(r=>setTimeout(r,2500))])}catch{}
 const p=g.createProgram();for(const[T,S]of[[g.VERTEX_SHADER,'#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}'],[g.FRAGMENT_SHADER,FS]]){const s=g.createShader(T);g.shaderSource(s,S);g.compileShader(s);g.attachShader(p,s);const l=g.getShaderInfoLog(s);if(l&&l.trim())console.warn(l)}
 g.bindAttribLocation(p,0,'a');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return;g.useProgram(p);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 g.bindTexture(g.TEXTURE_2D_ARRAY,g.createTexture());g.texStorage3D(g.TEXTURE_2D_ARRAY,1,g.R32F,W,H,N);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.NEAREST],[g.TEXTURE_MAG_FILTER,g.NEAREST],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D_ARRAY,k,v);
 const put=async i=>{const f=await field(i);g.texSubImage3D(g.TEXTURE_2D_ARRAY,0,0,0,i,W,H,1,g.RED,g.FLOAT,f)};
 const ready=[];await put(0);ready[0]=1;document.body.classList.add('lit');
 const U={};for(const n of['R','C','M','S','t','k','A','B','MR','ph','a1','a2','dk','tl'])U[n]=g.getUniformLocation(p,n);
 const slots=[...document.querySelectorAll('[data-m]')],still=matchMedia('(prefers-reduced-motion:reduce)');
 let mx=0,my=0,tx=0,ty=0,mr=0,tr=0,dpr=1,id=0,slow=0,last=0,q=1;
 const size=()=>{dpr=Math.min(devicePixelRatio||1,2)*q;c.width=innerWidth*dpr;c.height=c.clientHeight*dpr;go()};
 const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*x*(x*(6*x-15)+10)};
 function draw(ms){id=0;const vh=c.clientHeight,R=slots.map(s=>s.getBoundingClientRect()),cy=R.map(r=>r.top+r.height/2),v=vh/2;
  let i=0;while(i<N-2&&cy[i+1]<v)i++;let k=ss(.28,.8,(v-cy[i])/(cy[i+1]-cy[i]));if(!ready[i+1])k=0;if(!ready[i])k=1;
  const fit=j=>j==PHONE?R[j].height*.625:j?Math.min(R[j].height/2,R[j].width/2.7):Math.min(R[0].width/4,R[0].height/1.15),L=(a,b)=>a+(b-a)*k;
  const S=L(fit(i),fit(i+1)),Y=L(cy[i],cy[i+1]),X=ride(Y+scrollY);
  mx+=(tx-mx)*.16;my+=(ty-my)*.16;mr+=(tr-mr)*.08;
  g.viewport(0,0,c.width,c.height);g.uniform2f(U.R,c.width,c.height);g.uniform2f(U.C,X*dpr,c.height-Y*dpr);g.uniform1f(U.S,S*dpr);g.uniform2f(U.M,(mx-X)/S,(my-Y)/S);g.uniform1f(U.MR,mr>.01?mr*Math.min(34/S,.16):0);
  g.uniform1f(U.t,still.matches?2:ms/1000%3600);g.uniform1f(U.k,k);g.uniform1f(U.A,i);g.uniform1f(U.ph,(i==PHONE?1-k:0)+(i+1==PHONE?k:0));g.uniform1f(U.B,i+1);
  g.uniform3fv(U.a1,COL[i][0].map((a,n)=>L(a,COL[i+1][0][n])));g.uniform3fv(U.a2,COL[i][1].map((a,n)=>L(a,COL[i+1][1][n])));
  for(const[n,o]of[['dk',DK],['tl',TL]])g.uniform3fv(U[n],o[i].map((a,c)=>L(a,o[i+1][c])));
  // nothing to draw when the metal has scrolled away
  if(Y+S*1.6<0||Y-S*1.6>vh)g.clear(g.COLOR_BUFFER_BIT);else g.drawArrays(g.TRIANGLES,0,3);
  if(!still.matches){const d=ms-last;last=ms;slow=d>30&&d<400?slow+1:Math.max(0,slow-1);if(slow>40&&q>.5){q*=.75;slow=0;size()}go()}}
 const go=()=>{if(!id)id=requestAnimationFrame(draw)};
 let was='';const resized=()=>{const n=innerWidth+'x'+c.clientHeight;if(n!=was){was=n;size()}else go()};addEventListener('resize',resized);addEventListener('scroll',go,{passive:true});
 addEventListener('pointermove',e=>{if(e.pointerType!='mouse'||still.matches)return;tx=e.clientX;ty=e.clientY;if(!tr){mx=tx;my=ty}tr=1});document.documentElement.addEventListener('pointerleave',()=>tr=0);
 size();
 // inflate the other objects one at a time so the first screen appears at once
 for(let i=1;i<N;i++){await put(i);ready[i]=1;go()}
}
boot();

}
