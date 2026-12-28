// Doremeow cats: every cat is one flat silhouette, drawn from a few shapes and moved by a small skeleton.
// Units: the ground is y = 0, up is negative, the cat faces right and is about 130 wide, 90 tall.
const CATS = {
  mix:   {name:'米克斯',   ear:15, earW:13, head:15,  body:25, leg:1,   tail:7,  len:1},
  siam:  {name:'暹羅貓',   ear:17, earW:16, head:13,  body:20, leg:1.12,tail:5,  len:1.15, slim:1},
  fold:  {name:'摺耳貓',   ear:6,  earW:14, head:17,  body:28, leg:.92, tail:9,  len:.9, fold:1},
  persia:{name:'波斯貓',   ear:9,  earW:11, head:18,  body:33, leg:.72, tail:17, len:.8, fur:1},
  coon:  {name:'緬因貓',   ear:17, earW:15, head:16,  body:31, leg:1.05,tail:19, len:1.15, fur:1, tuft:1},
  sphynx:{name:'無毛貓',   ear:18, earW:21, head:13,  body:19, leg:1.08,tail:3.5,len:1.1, slim:1},
  munch: {name:'曼赤肯',   ear:15, earW:13, head:15.5,body:25, leg:.5,  tail:8,  len:1},
  bob:   {name:'日本短尾貓',ear:17, earW:13, head:14.5,body:24, leg:1.05,tail:15, len:.12}
};
function line(g, w, pts){ // a round-ended limb through 2, 3 or 4 points
  g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]);
  if(pts.length===2) g.lineTo(...pts[1]); else if(pts.length===3) g.quadraticCurveTo(...pts[1],...pts[2]); else g.bezierCurveTo(...pts[1],...pts[2],...pts[3]);
  g.stroke();
}
function limb(g, w1, w2, a, b, c){ line(g,w1,[a,b]); line(g,w2,[b,c]) }
function catHead(g, k, x, y, tilt=0){
  g.save(); g.translate(x,y); g.rotate(tilt); const r = k.head;
  g.beginPath(); g.ellipse(0,0,r*(k.slim?1:1.08),r*.94,0,0,7); g.fill();
  g.beginPath(); g.ellipse(r*.72,r*.3,r*(k.slim?.56:.46),r*.42,.1,0,7); g.fill();
  const ear = (px,lean) => { g.save(); g.translate(px,-r*.55); g.rotate(lean); g.beginPath(); g.moveTo(-k.earW*.55,r*.2);
    if(k.fold){ g.quadraticCurveTo(-k.earW*.5,-r*.62,k.earW*.1,-r*.5); g.lineTo(k.earW*.95,-r*.12); g.lineTo(k.earW*.5,r*.3) }
    else { g.quadraticCurveTo(-k.earW*.38,-k.ear*.6,k.earW*.02,-k.ear-1); g.quadraticCurveTo(k.earW*.42,-k.ear*.5,k.earW*.55,r*.2) }
    g.closePath(); g.fill(); if(k.tuft) line(g,1.8,[[0,-k.ear+2],[1,-k.ear-3.5]]); g.restore() };
  ear(-r*.52,-.3); ear(r*.36,.16);
  if(k.fur) for(const [a,s] of [[2.2,.95],[2.65,1],[3.1,.9]]){ g.beginPath(); g.ellipse(Math.cos(a)*r*.62,Math.sin(a)*r*.62,r*.62*s,r*.36,a,0,7); g.fill() }
  g.restore();
}
function catTail(g, k, x, y, sway, up){
  const L = 46*k.len;
  if(k.len<.3){ g.beginPath(); g.arc(x-6,y-5,k.tail*.52,0,7); g.fill(); return }
  const p = up ? [[x,y],[x-L*.62,y+4],[x-L*.72,y-L*.55+sway*5],[x-L*.38+sway*9,y-L*.95]] : [[x,y],[x-L*.4,y-10-sway*7],[x-L*.75,y+4+sway*11],[x-L*1.05,y-9-sway*10]];
  if(!k.fur){ line(g,k.tail,p); return }
  for(let i=0;i<=14;i++){ const t = i/14, u = 1-t, q = j => u*u*u*p[0][j]+3*u*u*t*p[1][j]+3*u*t*t*p[2][j]+t*t*t*p[3][j]; g.beginPath(); g.arc(q(0),q(1),k.tail*(.26+.3*Math.sin(Math.PI*Math.min(1,t*.8+.12))),0,7); g.fill() }
}
// phase 0..1 is one full stride; vigor 0..1 goes from a trot to a gallop.
function catRun(g, k, phase, vigor=1){
  const T = Math.PI*2, s = Math.sin(phase*T), c = Math.cos(phase*T), v = .45+.55*vigor, H = 40*k.leg+k.body*.18, hop = -4*v*Math.max(0,s)-1;
  g.lineCap = g.lineJoin = 'round';
  const hip = [-30-4*s*v,-H+hop+2*c*v], sh = [27+4*s*v,-H+hop-2*c*v-1], S = 21*k.leg;
  const leg = (o,a,hind,w) => { const sw = a*v, bend = hind ? .55-.5*Math.sin(sw) : .5*Math.max(0,-Math.cos(phase*T))*v+.1, up = hind?1.05:1;
    const k1 = [o[0]+Math.sin(sw)*S*up,o[1]+Math.cos(sw)*S*up+5*k.leg], th = hind ? sw-bend*.9 : sw-bend, f = [k1[0]+Math.sin(th)*S,Math.min(-w*.35,k1[1]+Math.cos(th)*S)];
    limb(g,hind?w*1.75:w*1.25,w,o,k1,f); line(g,w*.95,[f,[f[0]+3.5,f[1]]]) };
  const w = k.slim?6:7.4;
  catTail(g,k,hip[0]-8,hip[1]-5,c*v,false);
  leg([hip[0]-1,hip[1]+3],-1.05*Math.sin(phase*T+.55),true,w); leg([sh[0]+2,sh[1]+3],1.05*Math.sin(phase*T+.55),false,w);
  line(g,k.body,[hip,[-2,-H+hop-3+5*s*v*-1],sh]);
  leg(hip,-1.05*s,true,w); leg(sh,1.05*s,false,w);
  if(k.fur){ g.beginPath(); g.ellipse(sh[0]+7,sh[1]-1,k.body*.52,k.body*.6,.3,0,7); g.fill() }
  const hd = [sh[0]+22,sh[1]-15-2*s*v]; line(g,k.slim?13:k.body*.66,[[sh[0]+3,sh[1]-3],hd]); catHead(g,k,...hd,.05*c);
}
function catSit(g, k, sway=0, nod=0){
  g.lineCap = g.lineJoin = 'round'; const b = k.body, l = Math.max(.72,k.leg), top = -46*l;
  if(k.len<.3){ g.beginPath(); g.arc(-29,-9,k.tail*.55,0,7); g.fill() } else catTail(g,k,-20,-6,sway,true);
  g.beginPath(); g.ellipse(-8,-17,b*.86,17,-.1,0,7); g.fill();
  line(g,b*.98,[[-7,-19],[0,-30*l],[5,top+8]]);
  const w = k.slim?6:7.6; line(g,w*1.25,[[9,top+18],[13,-20*l],[12,-w*.6]]); line(g,w*1.1,[[4,top+18],[6,-20*l],[5,-w*.55]]);
  line(g,w,[[12,-w*.5],[17,-w*.5]]); line(g,w*1.1,[[-10,-w*.55],[2,-w*.55]]);
  if(k.fur){ g.beginPath(); g.ellipse(8,top+12,b*.56,b*.66,.1,0,7); g.fill() }
  catHead(g,k,10,top-10+nod,nod*.03);
}
function catSleep(g, k, breath=0){
  g.lineCap = g.lineJoin = 'round'; const b = k.body*(1+.05*breath);
  g.beginPath(); g.ellipse(-4,-b*.56,42,b*.6,0,0,7); g.fill();
  catHead(g,k,31,-k.head*.86,.12);
  if(k.len<.3){ g.beginPath(); g.arc(-44,-10,k.tail*.55,0,7); g.fill() } else line(g,Math.min(12,k.tail),[[-40,-12],[-56,-2],[-20,-5],[8,-5]]);
}
function paw(g){ g.beginPath(); g.ellipse(0,3,7,5.6,0,0,7); g.fill(); for(const [x,y] of [[-8,-3],[-3,-8],[3,-8],[8,-3]]){ g.beginPath(); g.ellipse(x,y,2.6,3.4,x*.05,0,7); g.fill() } }
