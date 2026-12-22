// The iPod: Cover Flow, an album's songs, and Now Playing, all worked from the click wheel.
(()=>{const pod=document.getElementById('ipod');if(!pod)return;
const M=JSON.parse(document.getElementById('music').textContent),q=s=>pod.querySelector(s),flow=q('.flow'),list=q('.songs ul'),wheel=q('.wheel');
let view='flow',at=0,song=0;const mmss=s=>`${s/60|0}:${String(s%60).padStart(2,'0')}`,el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const pic=a=>{if(!a.img){const e=el('span','blank',a.title);return e}const i=el('img');i.src=a.img;i.alt='';i.draggable=false;return i};
const covers=M.map((a,i)=>{const c=el('div','cover');c.append(pic(a));const r=el('div','mirror');r.append(pic(a));c.append(r);c.onclick=()=>{if(dragged)return;if(view=='flow')i==at?press():go(i-at)};flow.append(c);return c});
function draw(){const a=M[at],t=a.tracks[song];pod.dataset.view=view;
 covers.forEach((c,i)=>{const d=i-at,s=Math.sign(d);c.style.transform=d?`translateX(calc(var(--u)*${s*(62+Math.abs(d)*27)})) translateZ(calc(var(--u)*-70)) rotateY(${-s*68}deg)`:'none';c.style.zIndex=99-Math.abs(d);c.style.visibility=Math.abs(d)>6?'hidden':''});
 q('.bar b').textContent=view=='flow'?'Cover Flow':view=='songs'?a.artist:'Now Playing';
 q('.name b').textContent=a.title;q('.name span').textContent=a.artist;
 if(view=='songs'){if(list.dataset.at!=at){list.dataset.at=at;list.replaceChildren(...a.tracks.map(([n,s],i)=>{const l=el('li','',n);l.append(el('span','',mmss(s)));l.onclick=()=>{if(dragged)return;song=i;press()};return l}))}
  q('.songs .thumb').replaceChildren(pic(a));q('.songs header b').textContent=a.title;[...list.children].forEach((l,i)=>l.classList.toggle('on',i==song));const l=list.children[song];
  if(l.offsetTop<list.scrollTop)list.scrollTop=l.offsetTop;else if(l.offsetTop+l.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=l.offsetTop+l.offsetHeight-list.clientHeight}
 if(view=='now'){q('.now .art').replaceChildren(pic(a));const m=el('div','mirror');m.append(pic(a));q('.now .art').append(m);q('.now .t').textContent=t[0];q('.now .a').textContent=a.artist;q('.now .l').textContent=a.title;q('.now .n').textContent=`${song+1} of ${a.tracks.length}`;q('.now .len').textContent='-'+mmss(t[1])}
 q('.say').textContent=view=='flow'?`${a.title}, ${a.artist}`:view=='songs'?t[0]:`${t[0]}, by ${a.artist}: press play to find it on YouTube`}
// one click of the wheel; false at either end, so the page can scroll on
function go(n){const max=(view=='flow'?M.length:M[at].tracks.length)-1,was=view=='flow'?at:song,to=Math.min(max,Math.max(0,was+n));if(to==was)return false;if(view=='flow'){at=to;song=0}else song=to;draw();return true}
function press(){if(view=='now')return;view=view=='flow'?'songs':'now';draw()}
function menu(){if(view=='flow')return;view=view=='now'?'songs':'flow';draw()}
function play(){if(view!='now'){view='now';draw();return}const a=M[at];open('https://www.youtube.com/results?search_query='+encodeURIComponent(`${a.artist} ${a.tracks[song][0]}`),'_blank','noopener')}
const act={menu,play,mid:press,next:()=>go(1),prev:()=>go(-1)};
for(const b of pod.querySelectorAll('[data-do]'))b.onclick=()=>{if(!dragged)act[b.dataset.do]()};
// a finger or the mouse going round the wheel
let last=null,turned=0,total=0,dragged=false;const angle=e=>{const r=wheel.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;return Math.hypot(x,y)<r.width*.24?null:Math.atan2(y,x)*180/Math.PI};
wheel.addEventListener('pointerdown',e=>{dragged=false;total=turned=0;last=angle(e)});
wheel.addEventListener('pointermove',e=>{if(last==null||!e.buttons)return;const a=angle(e);if(a==null)return;const d=((a-last+540)%360)-180;last=a;turned+=d;total+=Math.abs(d);
 if(total>8&&!dragged){dragged=true;wheel.setPointerCapture(e.pointerId)}const step=view=='flow'?28:20;while(Math.abs(turned)>=step){const s=Math.sign(turned);turned-=s*step;go(s)}});
for(const n of['pointerup','pointercancel'])wheel.addEventListener(n,()=>{last=null;setTimeout(()=>dragged=false)});
// the mouse's own wheel, over the click wheel
let roll=0;wheel.addEventListener('wheel',e=>{const d=e.deltaY||e.deltaX,max=(view=='flow'?M.length:M[at].tracks.length)-1,now=view=='flow'?at:song;if(d>0?now==max:now==0){roll=0;return}e.preventDefault();roll+=e.deltaMode?d*33:d;while(Math.abs(roll)>=90){const s=Math.sign(roll);roll-=s*90;if(Math.abs(roll)>90)roll=0;go(s)}},{passive:false});
// sliding across the covers
let sx=null;flow.addEventListener('pointerdown',e=>{sx=e.clientX;dragged=false});flow.addEventListener('pointermove',e=>{if(sx==null||!e.buttons)return;const d=e.clientX-sx;if(Math.abs(d)>34){dragged=true;sx=e.clientX;go(-Math.sign(d))}});for(const n of['pointerup','pointercancel','pointerleave'])flow.addEventListener(n,()=>{sx=null;setTimeout(()=>dragged=false)});
pod.addEventListener('keydown',e=>{const k={ArrowRight:()=>go(1),ArrowDown:()=>go(1),ArrowLeft:()=>go(-1),ArrowUp:()=>go(-1),Escape:menu}[e.key];if(k){e.preventDefault();k()}else if(e.key=='Enter'&&e.target==pod)press()});
pod.hidden=false;draw()})();
