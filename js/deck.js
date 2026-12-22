// The Steam Deck: the year's most played games as a row of title cards, worked from the D-pad, sticks, trackpads and A.
(()=>{const deck=document.getElementById('deck');if(!deck)return;
const G=(JSON.parse(document.getElementById('games').textContent).games)||[];if(!G.length)return;
const q=s=>deck.querySelector(s),row=q('.row'),disp=q('.display'),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
let at=0,dragged=false;
const store=g=>`https://store.steampowered.com/app/${g.app}/`;
const pic=(g,src=g.img,c)=>{if(!src)return el('span','blank',g.name);const i=el('img',c);i.src=src;i.alt='';i.draggable=false;i.loading='lazy';return i};
const caps=G.map((g,i)=>{const c=el('div','capsule');c.append(pic(g,g.img,'p'),pic(g,g.wide,'w'));c.onclick=()=>{if(dragged)return;i==at?a():(at=i,draw())};row.append(c);return c});
function draw(){const g=G[at];
 caps.forEach((c,i)=>c.classList.toggle('on',i==at));
 // keep the chosen card near the left, the way the Deck's home row scrolls
 // in Deck units: a card is 59 wide, the chosen one 188, 7 between, and 327 fit on the screen
 const s=Math.max(0,Math.min(at,((G.length-1)*66+188-327)/66));row.style.transform=`translateX(calc(var(--u)*${-66*s}))`;
 q('.bg').replaceChildren(pic(g,g.wide));q('.cap b').textContent=g.name;
 q('.say').textContent=`${at+1} of ${G.length}: ${g.name}`}
// one step; false at either end, so the page can scroll on
function go(n){const to=Math.min(G.length-1,Math.max(0,at+n));if(to==at)return false;at=to;draw();return true}
function a(){open(store(G[at]),'_blank','noopener')}
const first=()=>{at=0;draw()};
const act={a,b:first,back:first,home:first,next:()=>go(1),prev:()=>go(-1),x:()=>{},y:()=>{}};
for(const b of deck.querySelectorAll('[data-do]'))b.onclick=()=>{if(!dragged&&!phone.matches)act[b.dataset.do]()};
// the smaller row under it, as on the Deck's home screen
q('.lib-row').append(...G.slice(4).map(g=>{const b=el('span');b.append(pic(g,g.wide));return b}));
// the sticks: push left or right, and it keeps going while held
for(const s of deck.querySelectorAll('.stick')){const k=s.firstElementChild;let o=null,t=0,dir=0;
 const stop=()=>{o=null;dir=0;clearInterval(t);t=0;k.style.transform='';setTimeout(()=>dragged=false)};
 s.addEventListener('pointerdown',e=>{o=[e.clientX,e.clientY];s.setPointerCapture(e.pointerId);dragged=false});
 s.addEventListener('pointermove',e=>{if(!o)return;const r=s.offsetWidth*.32;let dx=e.clientX-o[0],dy=e.clientY-o[1];const l=Math.hypot(dx,dy);if(l>r){dx*=r/l;dy*=r/l}k.style.transform=`translate(${dx}px,${dy}px)`;
  const d=Math.abs(dx)>r*.6?Math.sign(dx):0;if(d&&d!=dir){dir=d;dragged=true;clearInterval(t);go(d);t=setInterval(()=>go(dir),260)}else if(!d&&dir){dir=0;clearInterval(t)}});
 for(const n of['pointerup','pointercancel'])s.addEventListener(n,stop)}
// the trackpads, and sliding across the screen: drag to move along the row
for(const p of[...deck.querySelectorAll('.pad'),row]){let sx=null;
 p.addEventListener('pointerdown',e=>{sx=e.clientX;dragged=false;if(p!=row)p.setPointerCapture(e.pointerId)});
 p.addEventListener('pointermove',e=>{if(sx==null||!e.buttons)return;const d=e.clientX-sx,step=p==row?caps[0].offsetWidth*.7:p.offsetWidth*.3;if(Math.abs(d)>step){dragged=true;sx=e.clientX;go(p==row?-Math.sign(d):Math.sign(d))}});
 for(const n of['pointerup','pointercancel','pointerleave'])p.addEventListener(n,()=>{sx=null;setTimeout(()=>dragged=false)})}
// the mouse's own wheel, over the screen or the pads
let roll=0;for(const z of[disp,...deck.querySelectorAll('.pad')])z.addEventListener('wheel',e=>{const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(d>0?at==G.length-1:at==0){roll=0;return}e.preventDefault();roll+=e.deltaMode?d*33:d;while(Math.abs(roll)>=90){const s=Math.sign(roll);roll-=s*90;if(Math.abs(roll)>90)roll=0;go(s)}},{passive:false});
deck.addEventListener('keydown',e=>{const k={ArrowRight:()=>go(1),ArrowLeft:()=>go(-1),ArrowDown:()=>go(1),ArrowUp:()=>go(-1),Home:first}[e.key];if(k){e.preventDefault();k()}else if((e.key=='Enter'||e.key==' ')&&e.target==deck){e.preventDefault();a()}});
// the clock in the corner is the visitor's own
const tick=()=>{q('.clock').textContent=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};tick();setInterval(tick,30000);
// on a phone the Deck is too wide to play with, so it is a picture: a tap rolls the title cards down beneath it
const stage=deck.parentElement,more=stage.querySelector('.deckmore'),list=stage.querySelector('.deckgames'),phone=matchMedia('(max-width:700px)');
list.append(...G.map((g,i)=>{const l=el('li'),k=el('a');l.style.setProperty('--i',i);k.href=store(g);k.target='_blank';k.rel='noopener';k.setAttribute('aria-label',`${g.name}, on Steam`);k.append(pic(g));
 k.addEventListener('pointerenter',()=>{at=i;draw()});l.append(k);return l}));
const roll_out=o=>{stage.classList.toggle('open',o);more.setAttribute('aria-expanded',o);more.textContent=o?'Hide the games':'Show the games'};
more.onclick=()=>roll_out(!stage.classList.contains('open'));
deck.addEventListener('click',()=>{if(phone.matches)roll_out(!stage.classList.contains('open'))});
const fit=()=>{deck.setAttribute('tabindex',phone.matches?'-1':'0');if(!phone.matches)roll_out(false)};phone.addEventListener('change',fit);fit();
deck.hidden=false;draw();addEventListener('resize',draw)})();
