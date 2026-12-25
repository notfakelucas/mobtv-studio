// MobTV Reel Engine — Canvas 2D, zero dependencies, $0.
// 9:16 1080x1920 motion-graphics. Multiple auto-generated styles.
import { BRAND } from './brand.js';

export const W = 1080, H = 1920;
const C = BRAND.colors;

/* ---------- math / easing ---------- */
const clamp = (v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const lerp = (a,b,t)=>a+(b-a)*t;
const easeOut = t=>1-Math.pow(1-t,3);
const easeInOut = t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const easeOutBack = t=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2);};
const easeOutElastic = t=>{const c4=(2*Math.PI)/3;return t===0?0:t===1?1:Math.pow(2,-10*t)*Math.sin((t*10-0.75)*c4)+1;};
// local progress of global p within [a,b]
const seg=(p,a,b)=>clamp((p-a)/(b-a));

/* ---------- seeded rng ---------- */
function mulberry32(seed){return function(){let t=seed+=0x6D2B79F5;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}

/* ---------- text layout ---------- */
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}

function wrapLines(ctx,text,maxW){
  const words=text.split(/\s+/).filter(Boolean);const lines=[];let cur='';
  for(const w of words){const test=cur?cur+' '+w:w;if(ctx.measureText(test).width>maxW&&cur){lines.push(cur);cur=w;}else cur=test;}
  if(cur)lines.push(cur);return lines;
}
// fit a block of text into maxW x maxH, return {size,lines,lineH}
function fitBlock(ctx,text,{maxW,maxH,maxSize=170,minSize=52,weight='900',family='Archivo'}){
  for(let size=maxSize;size>=minSize;size-=4){
    ctx.font=`${weight} ${size}px ${family}`;
    const lines=wrapLines(ctx,text,maxW);
    const lineH=size*1.04;
    if(lines.length*lineH<=maxH) return {size,lines,lineH};
  }
  ctx.font=`${weight} ${minSize}px ${family}`;
  return {size:minSize,lines:wrapLines(ctx,text,maxW),lineH:minSize*1.04};
}

/* ---------- shared visuals ---------- */
function background(ctx,p,{glow=C.red,variant=0,seed=7}={}){
  ctx.fillStyle=C.bg;ctx.fillRect(0,0,W,H);
  // moving radial glow
  const gx=W*(0.5+0.25*Math.sin(p*Math.PI*2*0.5+variant));
  const gy=H*(0.35+0.25*Math.cos(p*Math.PI*2*0.4));
  const g=ctx.createRadialGradient(gx,gy,0,gx,gy,W*0.95);
  g.addColorStop(0,hexA(glow,0.28));g.addColorStop(0.5,hexA(glow,0.07));g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  // vignette
  const v=ctx.createRadialGradient(W/2,H/2,H*0.3,W/2,H/2,H*0.75);
  v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,0.55)');
  ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
  // floating particles
  const rnd=mulberry32(seed);
  ctx.save();
  for(let i=0;i<46;i++){
    const bx=rnd()*W, by0=rnd()*H, sp=0.2+rnd()*0.8, r=1+rnd()*3.2;
    const by=(by0 - p*H*sp*0.5 + H)% H;
    ctx.globalAlpha=0.12+rnd()*0.25;
    ctx.fillStyle=rnd()>0.75?glow:'#ffffff';
    ctx.beginPath();ctx.arc(bx,by,r,0,7);ctx.fill();
  }
  ctx.restore();
}
function hexA(hex,a){const h=hex.replace('#','');const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);return `rgba(${r},${g},${b},${a})`;}

function wordmark(ctx,cx,y,size=52){
  ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font=`800 ${size}px Archivo`;
  const mob='Mob',tv='TV';
  const wM=ctx.measureText(mob).width,wT=ctx.measureText(tv).width;
  const total=wM+wT;ctx.textAlign='left';
  ctx.fillStyle=C.red;ctx.fillText(mob,cx-total/2,y);
  ctx.fillStyle=C.text;ctx.fillText(tv,cx-total/2+wM,y);
  ctx.restore();
}

// hand-drawn perturbed rect (cartoon)
function sketchRect(ctx,x,y,w,h,seed,amp=6){
  const rnd=mulberry32(seed);const pts=[];
  const edge=(x1,y1,x2,y2)=>{const n=6;for(let i=0;i<n;i++){const t=i/n;pts.push([lerp(x1,x2,t)+(rnd()-.5)*amp,lerp(y1,y2,t)+(rnd()-.5)*amp]);}};
  edge(x,y,x+w,y);edge(x+w,y,x+w,y+h);edge(x+w,y+h,x,y+h);edge(x,y+h,x,y);
  ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);pts.forEach(p=>ctx.lineTo(p[0],p[1]));ctx.closePath();
}
function sketchLine(ctx,x1,y1,x2,y2,seed,amp=5){
  const rnd=mulberry32(seed);ctx.beginPath();const n=8;
  for(let i=0;i<=n;i++){const t=i/n;const xx=lerp(x1,x2,t)+(rnd()-.5)*amp;const yy=lerp(y1,y2,t)+(rnd()-.5)*amp;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}
  ctx.stroke();
}

function badgePill(ctx,text,cx,y,p,color=C.red){
  if(text==='') return;
  const appear=easeOutBack(seg(p,0.05,0.28));
  ctx.save();ctx.translate(cx,y);ctx.scale(appear,appear);ctx.globalAlpha=clamp(appear);
  ctx.font='800 40px Inter';const tw=ctx.measureText(text.toUpperCase()).width;
  const pad=34,bw=tw+pad*2,bh=74;
  ctx.fillStyle=color;roundRect(ctx,-bw/2,-bh/2,bw,bh,bh/2);ctx.fill();
  ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.letterSpacing='3px';
  ctx.fillText(text.toUpperCase(),0,2);ctx.letterSpacing='0px';
  ctx.restore();
}

function footer(ctx,p){
  const a=seg(p,0.4,0.6);
  ctx.save();ctx.globalAlpha=clamp(a);
  wordmark(ctx,W/2,H-150,58);
  ctx.font='600 30px Inter';ctx.fillStyle=C.muted;ctx.textAlign='center';
  ctx.fillText('mobtvapp.vercel.app',W/2,H-96);
  ctx.restore();
}

/* ============================================================
   STYLES
   data = {main, sub, badge, rating, items[], cta}
   p = 0..1 normalized over duration
   ============================================================ */

function drawKinetic(ctx,p,d){
  background(ctx,p,{glow:C.red,variant:0,seed:11});
  // diagonal red wipe bar
  const wipe=easeInOut(seg(p,0,0.35));
  ctx.save();ctx.globalAlpha=0.9;
  ctx.fillStyle=C.red;
  ctx.beginPath();ctx.moveTo(0,H*0.2);ctx.lineTo(W*wipe,H*0.2);ctx.lineTo(W*wipe,H*0.2+14);ctx.lineTo(0,H*0.2+14);ctx.fill();
  ctx.restore();
  badgePill(ctx,d.badge||'LANÇAMENTO',W/2,H*0.26,p);

  // main kinetic words
  ctx.textAlign='left';ctx.textBaseline='alphabetic';
  const {size,lines,lineH}=fitBlock(ctx,(d.main||'').toUpperCase(),{maxW:W-180,maxH:H*0.42,maxSize:180});
  const blockH=lines.length*lineH;let y0=H*0.5-blockH/2+size;
  // flatten words with positions
  let wi=0;const totalWords=lines.reduce((a,l)=>a+l.split(' ').length,0);
  lines.forEach((line,li)=>{
    ctx.font=`900 ${size}px Archivo`;
    const words=line.split(' ');
    const lineW=ctx.measureText(line).width;let x=W/2-lineW/2;
    const spaceW=ctx.measureText(' ').width;
    const y=y0+li*lineH;
    words.forEach(word=>{
      const start=0.3+ (wi/Math.max(1,totalWords))*0.45;
      const wp=easeOutBack(seg(p,start,start+0.22));
      const ww=ctx.measureText(word).width;
      ctx.save();
      ctx.translate(x+ww/2,y-size*0.33);
      ctx.scale(lerp(0.4,1,clamp(wp)),lerp(0.4,1,clamp(wp)));
      ctx.globalAlpha=clamp(wp*1.4);
      ctx.translate(0,lerp(40,0,clamp(wp)));
      ctx.fillStyle=C.text;ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font=`900 ${size}px Archivo`;
      ctx.fillText(word,0,0);
      ctx.restore();
      x+=ww+spaceW;wi++;
    });
  });
  // underline wipe
  const uw=easeOut(seg(p,0.7,0.9));
  ctx.fillStyle=C.red;ctx.fillRect(W/2- (W-320)/2, y0+(lines.length-1)*lineH+28, (W-320)*uw, 12);
  // sub
  if(d.sub){const sa=seg(p,0.75,0.92);ctx.save();ctx.globalAlpha=clamp(sa);ctx.fillStyle=C.muted;ctx.font='600 46px Inter';ctx.textAlign='center';ctx.fillText(d.sub,W/2,y0+(lines.length-1)*lineH+120);ctx.restore();}
  footer(ctx,p);
}

function drawTitleCard(ctx,p,d){
  background(ctx,p,{glow:C.red,variant:1.5,seed:23});
  // top label
  const la=seg(p,0.05,0.2);
  ctx.save();ctx.globalAlpha=clamp(la);ctx.translate(0,lerp(-30,0,easeOut(clamp(la))));
  ctx.fillStyle=C.red;ctx.beginPath();ctx.arc(W/2-ctx.measureText('EM DESTAQUE NO MOBTV').width/2-220,H*0.22,9,0,7);
  ctx.font='800 34px Inter';ctx.textAlign='center';ctx.letterSpacing='4px';
  ctx.fillStyle=C.red;ctx.fillText('• EM DESTAQUE NO MOBTV',W/2,H*0.22);ctx.letterSpacing='0px';ctx.restore();

  // big title (type-in by clip)
  const {size,lines,lineH}=fitBlock(ctx,d.main||'',{maxW:W-150,maxH:H*0.34,maxSize:160});
  const blockH=lines.length*lineH;const y0=H*0.44-blockH/2+size*0.8;
  const reveal=easeInOut(seg(p,0.15,0.6));
  ctx.save();
  ctx.beginPath();ctx.rect(0,0,W*reveal,H);ctx.clip();
  ctx.fillStyle=C.text;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font=`900 ${size}px Archivo`;
  lines.forEach((l,i)=>ctx.fillText(l,W/2,y0+i*lineH));
  ctx.restore();
  // caret
  if(reveal<1){ctx.fillStyle=C.red;ctx.fillRect(W*reveal*0.5+W*0.5-6,y0-size*0.7,10,size*0.8);}

  // rating + genre pills
  const pa=easeOutBack(seg(p,0.55,0.75));
  if(pa>0){
    ctx.save();ctx.globalAlpha=clamp(pa);
    const py=y0+(lines.length-1)*lineH+90;
    // star pill
    const rating=d.rating||'★ '+(6+Math.random()*3).toFixed(1);
    ctx.font='800 40px Inter';
    const pills=[rating, d.badge||'Filme','HD'];
    let totalW=pills.reduce((a,t)=>a+ctx.measureText(t).width+54,0)+ (pills.length-1)*16;
    let x=W/2-totalW/2;
    pills.forEach((t,i)=>{
      const w=ctx.measureText(t).width+54;
      ctx.globalAlpha=clamp(pa)*clamp(seg(p,0.55+i*0.05,0.75+i*0.05)+0.2);
      ctx.fillStyle=i===0?hexA(C.red,0.18):'rgba(255,255,255,0.1)';
      roundRect(ctx,x,py-40,w,64,14);ctx.fill();
      ctx.fillStyle=i===0?'#ffd84d':C.text;ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(t,x+w/2,py-6);
      x+=w+16;
    });
    ctx.restore();
  }
  // CTA button
  const ba=easeOutElastic(seg(p,0.72,0.95));
  if(ba>0){
    ctx.save();const by=H*0.76;const bw=520,bh=108;
    ctx.translate(W/2,by);ctx.scale(clamp(ba),clamp(ba));ctx.globalAlpha=clamp(ba*1.2);
    ctx.fillStyle=C.red;roundRect(ctx,-bw/2,-bh/2,bw,bh,bh/2);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='800 50px Inter';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText('▶  '+(d.cta||'ASSISTIR'),0,4);
    ctx.restore();
  }
  footer(ctx,p);
}

function drawCartoon(ctx,p,d){
  // playful: dark base + colorful doodles
  ctx.fillStyle='#0d0d14';ctx.fillRect(0,0,W,H);
  const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,hexA(C.red,0.12));g.addColorStop(1,hexA('#ffd84d',0.08));
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  // boiling hand-drawn frame
  const boil=Math.floor(p*8);
  ctx.strokeStyle='#ffffff';ctx.lineWidth=7;ctx.globalAlpha=0.9;
  sketchRect(ctx,70,120,W-140,H-240,100+boil,10);ctx.stroke();ctx.globalAlpha=1;
  // doodled TV
  const bounce=Math.sin(p*Math.PI*4)*18;
  ctx.save();ctx.translate(W/2,H*0.32+bounce);
  ctx.strokeStyle=C.red;ctx.lineWidth=14;ctx.lineJoin='round';
  sketchRect(ctx,-210,-150,420,300,200+boil,9);ctx.stroke();
  ctx.fillStyle=hexA('#ffd84d',0.25);ctx.fill();
  // antenna
  ctx.strokeStyle='#ffffff';ctx.lineWidth=9;
  sketchLine(ctx,-60,-150,-130,-250,300+boil,7);sketchLine(ctx,60,-150,130,-250,320+boil,7);
  // play triangle
  ctx.fillStyle=C.red;ctx.beginPath();ctx.moveTo(-50,-55);ctx.lineTo(70,0);ctx.lineTo(-50,55);ctx.closePath();ctx.fill();
  ctx.restore();
  // sparkles
  const rnd=mulberry32(5);
  for(let i=0;i<10;i++){const sx=130+rnd()*(W-260),sy=120+rnd()*(H-240);const tw=Math.abs(Math.sin(p*6+i));ctx.save();ctx.globalAlpha=0.4+tw*0.6;ctx.fillStyle=i%2?'#ffd84d':'#7db7ff';star(ctx,sx,sy,5,6+tw*14,(6+tw*14)/2);ctx.restore();}
  // wobbly text
  const {size,lines,lineH}=fitBlock(ctx,(d.main||'').toUpperCase(),{maxW:W-260,maxH:H*0.2,maxSize:120,family:'Archivo'});
  const y0=H*0.6;
  ctx.textAlign='center';ctx.textBaseline='middle';
  lines.forEach((l,i)=>{
    const wob=Math.sin(p*Math.PI*3+i)*8;
    ctx.save();ctx.translate(W/2,y0+i*lineH+wob);ctx.rotate(Math.sin(p*4+i)*0.02);
    ctx.lineWidth=12;ctx.strokeStyle='#000';ctx.font=`900 ${size}px Archivo`;
    ctx.strokeText(l,0,0);ctx.fillStyle='#ffd84d';ctx.fillText(l,0,0);ctx.restore();
  });
  // sub ribbon
  if(d.sub){ctx.save();ctx.translate(W/2,y0+lines.length*lineH+40);ctx.rotate(-0.03);
    ctx.fillStyle=C.red;const tw=ctx.measureText(d.sub).width;roundRect(ctx,-tw/2-30,-38,tw+60,76,16);ctx.font='800 46px Inter';ctx.fill();
    ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(d.sub,0,2);ctx.restore();}
  footer(ctx,p);
}
function star(ctx,cx,cy,spikes,outer,inner){let rot=Math.PI/2*3;let x=cx,y=cy;const step=Math.PI/spikes;ctx.beginPath();ctx.moveTo(cx,cy-outer);for(let i=0;i<spikes;i++){x=cx+Math.cos(rot)*outer;y=cy+Math.sin(rot)*outer;ctx.lineTo(x,y);rot+=step;x=cx+Math.cos(rot)*inner;y=cy+Math.sin(rot)*inner;ctx.lineTo(x,y);rot+=step;}ctx.lineTo(cx,cy-outer);ctx.closePath();ctx.fill();}

function drawShowcase(ctx,p,d){
  background(ctx,p,{glow:C.red,variant:0.8,seed:31});
  // header
  const ha=seg(p,0.05,0.25);
  ctx.save();ctx.globalAlpha=clamp(ha);ctx.translate(0,lerp(-40,0,easeOut(clamp(ha))));
  ctx.fillStyle=C.text;ctx.font='900 96px Archivo';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText((d.badge||'TOP 5').toUpperCase(),W/2,H*0.16);
  ctx.fillStyle=C.red;ctx.font='800 50px Inter';ctx.fillText((d.sub||d.main||'no MobTV').toUpperCase(),W/2,H*0.23);
  ctx.restore();
  // list
  const items=(d.items&&d.items.length?d.items:['Título 1','Título 2','Título 3','Título 4','Título 5']).slice(0,5);
  const top=H*0.32, rowH=(H*0.52)/items.length;
  items.forEach((it,i)=>{
    const start=0.25+i*0.1;const a=easeOut(seg(p,start,start+0.3));
    if(a<=0)return;
    const y=top+i*rowH+rowH/2;
    ctx.save();ctx.globalAlpha=clamp(a);ctx.translate(lerp(W,0,a),0);
    // number
    ctx.fillStyle=hexA(C.red,0.9);ctx.font='900 110px Archivo';ctx.textAlign='left';ctx.textBaseline='middle';
    ctx.fillText(String(i+1),110,y);
    // title
    ctx.fillStyle=C.text;ctx.font='800 56px Inter';
    let title=it;ctx.textAlign='left';
    while(ctx.measureText(title).width>W-360&&title.length>4)title=title.slice(0,-2);
    if(title!==it)title=title.trim()+'…';
    ctx.fillText(title,290,y);
    // divider
    ctx.strokeStyle=hexA('#ffffff',0.12);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(110,y+rowH/2-6);ctx.lineTo(W-110,y+rowH/2-6);ctx.stroke();
    ctx.restore();
  });
  footer(ctx,p);
}

function drawLive(ctx,p,d){
  background(ctx,p,{glow:C.red,variant:2,seed:41});
  // scanlines
  ctx.save();ctx.globalAlpha=0.06;ctx.fillStyle='#fff';
  for(let y=0;y<H;y+=6)ctx.fillRect(0,y+ (p*40%6),W,2);
  ctx.restore();
  // LIVE badge pulsing
  const pulse=0.5+0.5*Math.sin(p*Math.PI*8);
  const ba=easeOutBack(seg(p,0.05,0.25));
  ctx.save();ctx.translate(W/2,H*0.24);ctx.scale(clamp(ba),clamp(ba));
  ctx.font='900 56px Inter';const t='AO VIVO';const tw=ctx.measureText(t).width;const bw=tw+140,bh=96;
  ctx.fillStyle=C.red;roundRect(ctx,-bw/2,-bh/2,bw,bh,bh/2);ctx.fill();
  ctx.fillStyle='#fff';ctx.globalAlpha=0.5+pulse*0.5;ctx.beginPath();ctx.arc(-bw/2+54,0,20,0,7);ctx.fill();
  ctx.globalAlpha=1;ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(t,-bw/2+88,3);
  ctx.restore();
  // channel / title
  const {size,lines,lineH}=fitBlock(ctx,(d.main||'').toUpperCase(),{maxW:W-160,maxH:H*0.3,maxSize:150});
  const y0=H*0.52-lines.length*lineH/2+size*0.8;
  const a=easeOut(seg(p,0.3,0.6));
  ctx.save();ctx.globalAlpha=clamp(a);ctx.fillStyle=C.text;ctx.font=`900 ${size}px Archivo`;ctx.textAlign='center';ctx.textBaseline='alphabetic';
  lines.forEach((l,i)=>{const jitter=(Math.random()<0.1?(Math.random()-.5)*8:0);ctx.fillText(l,W/2+jitter,y0+i*lineH);});
  ctx.restore();
  if(d.sub){const sa=seg(p,0.5,0.7);ctx.save();ctx.globalAlpha=clamp(sa);ctx.fillStyle=C.muted;ctx.font='600 48px Inter';ctx.textAlign='center';ctx.fillText(d.sub,W/2,y0+lines.length*lineH+30);ctx.restore();}
  // bottom ticker
  const ta=seg(p,0.5,0.7);
  ctx.save();ctx.globalAlpha=clamp(ta);
  ctx.fillStyle=C.red;ctx.fillRect(0,H-220,W,90);
  ctx.fillStyle='#fff';ctx.font='800 44px Inter';ctx.textAlign='left';ctx.textBaseline='middle';
  const msg='  ●  ASSISTA AGORA NO MOBTV  ●  CANAIS 24H  ●  FILMES E SÉRIES AO VIVO  ';
  const off=(p*800)% ctx.measureText(msg).width;
  ctx.fillText(msg+msg,-off,H-175);
  ctx.restore();
  footer(ctx,p);
}

function drawNeon(ctx,p,d){
  ctx.fillStyle='#05050a';ctx.fillRect(0,0,W,H);
  // perspective grid floor
  ctx.save();ctx.strokeStyle=hexA(C.red,0.5);ctx.lineWidth=3;
  const hor=H*0.62;
  for(let i=0;i<=14;i++){const x=(i/14)*W;ctx.beginPath();ctx.moveTo(x,hor);ctx.lineTo(lerp(x,W/2,-1.4),H);ctx.stroke();}
  for(let j=0;j<12;j++){const t=((j+ (p*2))%12)/12;const y=hor+Math.pow(t,2)*(H-hor);ctx.globalAlpha=0.2+t*0.6;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
  ctx.restore();
  // sun
  ctx.save();const sy=hor-30;const sg=ctx.createLinearGradient(0,sy-220,0,sy);sg.addColorStop(0,'#ff2d6b');sg.addColorStop(1,'#ffb84d');
  ctx.fillStyle=sg;ctx.beginPath();ctx.arc(W/2,sy,220,Math.PI,0);ctx.fill();ctx.restore();
  badgePill(ctx,d.badge||'NOVO',W/2,H*0.16,p,'#ff2d6b');
  // neon text with glow + flicker
  const {size,lines,lineH}=fitBlock(ctx,(d.main||'').toUpperCase(),{maxW:W-180,maxH:H*0.28,maxSize:150});
  const y0=H*0.4-lines.length*lineH/2+size*0.8;
  const flicker=Math.random()<0.06?0.6:1;
  const a=easeOut(seg(p,0.2,0.55));
  ctx.save();ctx.globalAlpha=clamp(a)*flicker;ctx.textAlign='center';ctx.textBaseline='alphabetic';
  ctx.font=`900 ${size}px Archivo`;ctx.lineWidth=3;
  ctx.shadowColor='#ff2d6b';ctx.shadowBlur=40;ctx.strokeStyle='#ff6aa0';ctx.fillStyle='#fff';
  lines.forEach((l,i)=>{ctx.strokeText(l,W/2,y0+i*lineH);ctx.fillText(l,W/2,y0+i*lineH);});
  ctx.restore();
  if(d.sub){const sa=seg(p,0.5,0.7);ctx.save();ctx.globalAlpha=clamp(sa);ctx.shadowColor='#7df9ff';ctx.shadowBlur=20;ctx.fillStyle='#7df9ff';ctx.font='700 50px Inter';ctx.textAlign='center';ctx.fillText(d.sub,W/2,y0+lines.length*lineH+40);ctx.restore();}
  footer(ctx,p);
}

export const STYLES=[
  {id:'kinetic',   label:'⚡ Cinético (After Effects)', duration:6000, draw:drawKinetic},
  {id:'titlecard', label:'🎬 Title Card (destaque)',    duration:6500, draw:drawTitleCard},
  {id:'cartoon',   label:'✏️ Desenho / Cartoon',        duration:6000, draw:drawCartoon},
  {id:'showcase',  label:'🏆 Top 5 (lista)',            duration:7000, draw:drawShowcase},
  {id:'live',      label:'🔴 Ao Vivo',                  duration:6000, draw:drawLive},
  {id:'neon',      label:'🌌 Neon / Retrô',             duration:6500, draw:drawNeon},
];
export const styleById=id=>STYLES.find(s=>s.id===id)||STYLES[0];
export function randomStyle(){return STYLES[Math.floor(Math.random()*STYLES.length)].id;}

/* ---------- Player (preview loop + single-frame render) ---------- */
export class ReelPlayer{
  constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.styleId=STYLES[0].id;this.data={main:'A CASA DA ARMADILHA',sub:'Agora no MobTV',badge:'LANÇAMENTO',items:[],rating:'★ 6.6',cta:'ASSISTIR'};this.raf=null;this.t0=0;this.loop=true;}
  setStyle(id){this.styleId=id;}
  setData(d){this.data={...this.data,...d};}
  get duration(){return styleById(this.styleId).duration;}
  renderAt(ms){const p=clamp((ms%this.duration)/this.duration);styleById(this.styleId).draw(this.ctx,p,this.data);}
  renderProgress(p){styleById(this.styleId).draw(this.ctx,clamp(p),this.data);}
  play(){this.stop();this.t0=performance.now();const tick=now=>{this.renderAt(now-this.t0);this.raf=requestAnimationFrame(tick);};this.raf=requestAnimationFrame(tick);}
  stop(){if(this.raf){cancelAnimationFrame(this.raf);this.raf=null;}}
}
