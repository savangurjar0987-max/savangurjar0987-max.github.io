const $=x=>document.getElementById(x);
const PICS=JSON.parse($('pics').textContent);let pi=0;
const show=()=>{$('wbox').innerHTML=PICS[pi][2];$('wcap').textContent=PICS[pi][0];$('wstat').textContent=PICS[pi][1]};show();
$('wref').onclick=()=>{pi=(pi+1)%PICS.length;show();const s=$('wref').firstChild;s.classList.remove('spin');void s.getBoundingClientRect();s.classList.add('spin')};
// the phone shows this device's own time and date, in its own format
let was='';const tick=()=>{const n=new Date(),p=new Intl.DateTimeFormat([],{hour:'numeric',minute:'2-digit'}).formatToParts(n),ap=p.find(x=>x.type=='dayPeriod')?.value||'',t=p.filter(x=>x.type!='dayPeriod').map(x=>x.value).join('').trim(),now=t+ap;if(now!=was){was=now;const e=$('clock');e.textContent=t;e.dateTime=n.toISOString();if(ap){const s=document.createElement('small');s.textContent=ap;e.append(s)}const d=document.createElement('span');d.textContent=n.toLocaleDateString([],{weekday:'long',day:'numeric',month:'long'});e.append(d)}};tick();setInterval(tick,1000);document.addEventListener('visibilitychange',tick);
// The line: one track through every stop. The metal rides it and leaves an orange trail.
let STOPS=[],LEN=0;const rail=$('rail'),trail=$('trail');
function lay(){STOPS=[...document.querySelectorAll('[data-m]')].map(e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2+scrollY}});
 const end=document.querySelector('footer').offsetTop+10;let pts=[...STOPS,{x:innerWidth/2,y:end}];
 // on narrow screens the line swings out to the edge wherever there is something to read
 if(innerWidth<=700){for(const e of document.querySelectorAll('.hero .over,.txt,.rooms,.board,.latest')){const r=e.getBoundingClientRect(),t=r.top+scrollY;pts.push({x:8,y:t},{x:8,y:t+r.height-10})}
  pts[STOPS.length].x=8;pts=pts.sort((a,b)=>a.y-b.y).filter(p=>p.y<=end)}
 const d=pts.reduce((s,p,i)=>{if(!i)return`M${p.x} ${p.y}`;const a=pts[i-1],h=(p.y-a.y)/2;return s+`C${a.x} ${a.y+h} ${p.x} ${p.y-h} ${p.x} ${p.y}`},'')+`v${document.body.offsetHeight-end}`;
 $('line').setAttribute('height',document.body.offsetHeight);rail.setAttribute('d',d);trail.setAttribute('d',d);LEN=rail.getTotalLength()}
function stop(){const v=scrollY+innerHeight/2;let i=0;while(i<STOPS.length-2&&STOPS[i+1].y<v)i++;const x=Math.min(1,Math.max(0,((v-STOPS[i].y)/(STOPS[i+1].y-STOPS[i].y)-.28)/.52));return{i,k:x*x*(3-2*x)}}
function ride(y){let a=0,b=LEN;for(let n=0;n<18;n++){const m=(a+b)/2;rail.getPointAtLength(m).y<y?a=m:b=m}trail.style.strokeDasharray=`${a} ${LEN}`;return rail.getPointAtLength(a).x}
lay();new ResizeObserver(lay).observe(document.body);
