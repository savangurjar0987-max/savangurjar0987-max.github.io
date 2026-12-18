{
// One train ride behind the whole page: the same tunnel, its light changing from stop to stop
const c=document.getElementById('train'),g=c.getContext('webgl',{antialias:false});
if(g){const V='attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}',F=`precision highp float;uniform vec2 r,w0;uniform float t,c;uniform vec3 g;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float sb(float a,float b,float e,float x){return smoothstep(a-e,a+e,x)*(1.-smoothstep(b-e,b+e,x));}
void main(){vec2 u=gl_FragCoord.xy/r;float as=r.x/r.y;vec2 vp=w0;vec2 d=u-vp;d.x*=max(as,1.)/1.5;
 float side=step(d.x,0.);float ax=abs(d.x)+.012;
 float z=.5/ax,v=d.y*z*1.35; // wall coordinates
 float b=.03+.012*z;float lum=.0;vec3 col;
 // moving train on the left wall
 float s=z*1.6-t*2.2;
 float stre=n(vec2(s*.8,v*9.))*.5+n(vec2(s*.35+9.,v*26.))*.35+n(vec2(s*1.9,v*60.))*.15;
 float body=sb(-.62,.62,b,v);
 float win=sb(.06,.4,b,v)*(.62+.38*smoothstep(.25,.7,n(vec2(s*1.7,3.))));
 vec3 train=mix(vec3(.12,.34,.40),vec3(.47,.70,.73),stre);
 train=mix(train,vec3(.97,1.,.95),win*.92);
 train=mix(train,vec3(1.,.48,.18),sb(-.17,-.10,b*.7,v)*(.65+.35*stre));
 train=mix(train,vec3(.93,1.,1.),sb(-.36,-.33,b*.5,v)*.6);
 // right wall, tiled and still
 float tile=smoothstep(.0,.1,abs(fract(z*1.2)-.5))*.5+.5;
 vec3 wall=mix(vec3(.55,.75,.76),vec3(.86,.95,.93),n(vec2(z*.7,v*1.5)))*mix(1.,tile,.12);
 wall=mix(wall,vec3(.25,.50,.56),sb(-.05,.12,b,v)*.55);
 vec3 w=mix(wall,train,side);
 // ceiling and floor planes
 float ay=abs(d.y)+.004,zz=.5/ay,x=d.x*zz;
 float lamp=sb(-.28,-.12,.05,x)+sb(.32,.46,.05,x);
 vec3 ceil=mix(vec3(.30,.53,.58),vec3(1.),lamp*(.7+.3*smoothstep(.2,.5,abs(fract(zz*.45)-.5))));
 float fs=mix(n(vec2(x*7.,zz*.5)),n(vec2(x*7.,zz*.5-t*1.1)),smoothstep(.5,-.5,x));
 vec3 flo=mix(vec3(.36,.58,.62),vec3(.90,.97,.95),smoothstep(.1,1.,fs)*.6+.22);
 flo=mix(flo,vec3(1.,.85,.5),sb(-.5,-.42,.02,x)*.7);
 float top=smoothstep(.58,.66,v),bot=1.-smoothstep(-.66,-.58,v);
 col=mix(w,ceil,top);col=mix(col,flo,bot);
 float q=length(d*vec2(.8,1.));col+=vec3(.95,1.,.97)*(exp(-q*7.)*1.1+exp(-q*2.2)*.22);
 col=mix(col,col*vec3(.62,.80,.84),(1.-smoothstep(0.,.55,u.x))*.75*(1.-.4*u.y)*(1.-c));
 col=1.-exp(-col*1.75);col=pow(col,vec3(1.12,1.,.98));
 float lu=dot(col,vec3(.3,.59,.11));vec3 lit=mix(g,vec3(1.),.72);
 vec3 gr=mix(mix(g,vec3(.30,.50,.56),.35)*.86,lit,smoothstep(.25,.95,lu));gr=mix(gr,col,.18);
 col=mix(col,mix(gr,lit,.46),c);
 col+=(h(gl_FragCoord.xy+fract(t)*91.)-.5)*.065;
 gl_FragColor=vec4(col,1.);}`;
 const p=g.createProgram();for(const[T,S]of[[g.VERTEX_SHADER,V],[g.FRAGMENT_SHADER,F]]){const s=g.createShader(T);g.shaderSource(s,S);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(s));g.attachShader(p,s)}
 g.bindAttribLocation(p,0,'a');g.linkProgram(p);g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 const U={};for(const n of['r','t','c','g','w0'])U[n]=g.getUniformLocation(p,n);
 const LIGHT=[...document.querySelectorAll('[data-m]')].map(e=>(SHAPES[e.dataset.m]||SHAPES.word).light).map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255));
 const still=matchMedia('(prefers-reduced-motion:reduce)');let cur=null,id=0,last=0,trip=40,sy=scrollY,q=1,slow=0;
 const size=()=>{const k=Math.min(1,1300/innerWidth)*q;c.width=innerWidth*k;c.height=c.clientHeight*k;go()};
 const draw=ms=>{id=0;const{i,k}=stop(),n=innerWidth<700,vx=j=>j?(STOPS[j].x<innerWidth/2?.3:.7):(n?.66:.71),l=(a,b)=>a+(b-a)*k;
  const want=[Math.min(1,scrollY/(innerHeight*.75)),l(vx(i),vx(i+1)),...LIGHT[i].map((a,j)=>l(a,LIGHT[i+1][j]))];
  cur=cur&&!still.matches?cur.map((a,j)=>a+(want[j]-a)*(j?.045:.14)):want;
  const dt=Math.min(.1,(ms-last)/1000);if(last&&ms-last>34)slow++;else slow=Math.max(0,slow-1);last=ms;if(slow>50&&q>.5){q*=.75;slow=0;size()}
  // scrolling pulls the train along
  trip=still.matches?4:trip+dt*(1-.55*cur[0])+Math.max(-.25,Math.min(.25,(scrollY-sy)/innerHeight*.9));sy=scrollY;
  g.viewport(0,0,c.width,c.height);g.uniform2f(U.r,c.width,c.height);g.uniform1f(U.t,trip);g.uniform1f(U.c,cur[0]);g.uniform2f(U.w0,cur[1],.55);g.uniform3f(U.g,cur[2],cur[3],cur[4]);g.drawArrays(g.TRIANGLES,0,3);if(!still.matches)go()};
 const go=()=>{if(!id)id=requestAnimationFrame(draw)};let was='';addEventListener('resize',()=>{const n=innerWidth+'x'+c.clientHeight;if(n!=was){was=n;size()}else go()});addEventListener('scroll',go,{passive:true});size();}
}
