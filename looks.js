// The library of looks for Small Paper. A look = a mood, when to use it, a sky (a, b, c from top to bottom, glow = two slow lights) and a drawing.
// art = how strong the drawing is behind the text (1 if not given).
// draw(g, W, H, t, e): g is a canvas context, t the time in seconds. Everything depends only on t, so nothing is stored between frames.
const LOOKS=[
 {id:"storm",mood:"negative",name:"Storm",when:"Big attacks, crises, real storms",sky:["#10161e","#1b2531","#242d39","#33455b"],draw:storm},
 {id:"fire",mood:"negative",name:"Fire",when:"Riots, escalation, wildfires",sky:["#130d0e","#24110e","#4d1d10","#43190f"],low:1,draw:fire},
 {id:"smoke",mood:"negative",name:"Smoke",when:"Days of loss, many victims",sky:["#2b2826","#201e1d","#171615","#3a3531"],art:0.8,draw:smoke},
 {id:"flood",mood:"negative",name:"Flood",when:"Floods, landslides",sky:["#1d2a33","#162a36","#0f3140","#24465a"],draw:flood},
 {id:"shock",mood:"negative",name:"Shock",when:"Earthquakes, blasts, sudden news",sky:["#2a2420","#1f1b19","#161413","#46342a"],draw:shock},
 {id:"heat",mood:"negative",name:"Heat",when:"Heat records, drought",sky:["#2c1716","#40211a","#552d18","#5a2c18"],low:1,art:0.62,draw:heat},
 {id:"falling",mood:"negative",name:"Falling",when:"Markets and prices fall",sky:["#2a161a","#201317","#160f12","#48202a"],draw:(g,W,H,t,e)=>bars(g,W,H,t,e,-1)},
 {id:"rain",mood:"neutral",name:"Rain",when:"A sad but calm day",sky:["#2b3b49","#1f2b36","#161e26","#3f5468"],draw:rain},
 {id:"fog",mood:"neutral",name:"Fog",when:"Waiting, nothing is clear yet",sky:["#30353a","#272b30","#1e2125","#424950"],draw:fog},
 {id:"wind",mood:"neutral",name:"Wind",when:"Change: elections, new leaders",sky:["#1f3d42","#1a3034","#152225","#2f5c5f"],draw:wind},
 {id:"sea",mood:"neutral",name:"Sea",when:"Ships, oceans, trade",sky:["#13202b","#112c3a","#10404d","#1c4a5c"],low:1,draw:sea},
 {id:"globe",mood:"neutral",name:"Globe",when:"Summits, talks, the UN",sky:["#12202c","#142433","#1a2f42","#23485f"],draw:globe},
 {id:"dots",mood:"neutral",name:"Dots",when:"AI and technology",sky:["#2a1f49","#201938","#161326","#46358a"],draw:dots},
 {id:"orbit",mood:"neutral",name:"Orbit",when:"Space and science",sky:["#0e1018","#14162a","#1a1c36","#2a2f66"],draw:orbit},
 {id:"snow",mood:"neutral",name:"Snow",when:"Winter, a quiet holiday",sky:["#304157","#253246","#1b2433","#435876"],draw:snow},
 {id:"sunrise",mood:"positive",name:"Sunrise",when:"Hope: a truce, a deal, a return",sky:["#1d2742","#3a3150","#623d38","#5a3a3c"],low:1,art:.42,draw:sunrise},
 {id:"aurora",mood:"positive",name:"Aurora",when:"A small wonder, nature",sky:["#0d1b22","#10282a","#111a26","#1f5f4e"],draw:aurora},
 {id:"stars",mood:"positive",name:"Stars",when:"A calm, quiet day",sky:["#121331","#1a1736","#2b1d3f","#322a63"],draw:stars},
 {id:"sunset",mood:"positive",name:"Sunset",when:"A good end of something long",sky:["#1d1b38","#432540","#6d382e","#5c2b3a"],low:1,art:.5,draw:sunset},
 {id:"field",mood:"positive",name:"Field",when:"Good news for Ukraine, harvest",sky:["#142c52","#1a3455","#4a3f1c","#28497a"],art:0.66,draw:field},
 {id:"fireworks",mood:"positive",name:"Fireworks",when:"Holidays, a big win",sky:["#0f1024","#17142e","#221a38","#3a2a66"],draw:fireworks},
 {id:"lanterns",mood:"positive",name:"Lanterns",when:"People help each other",sky:["#1a1526","#2a1c2c","#40261f","#55321f"],low:1,art:.65,draw:lanterns},
 {id:"petals",mood:"positive",name:"Petals",when:"Spring, culture, peace",sky:["#3a2334","#2e1f30","#221a28","#5f364d"],draw:petals},
 {id:"rising",mood:"positive",name:"Rising",when:"Markets and economy grow",sky:["#10281f","#122a24","#143329","#1f5a44"],draw:(g,W,H,t,e)=>bars(g,W,H,t,e,1)},
];
// The daily update names a look for a day. A day without one gets a random neutral look: always the same one for that date, and never the one from the day before.
const NEUTRAL=LOOKS.filter(l=>l.mood==="neutral");
const lookOf=(day,set)=>{const known=LOOKS.find(l=>l.id===set[day]);if(known)return known;const n=Math.round(Date.parse(day)/864e5),old=new Date((n-1)*864e5).toISOString().slice(0,10),i=n*7919%NEUTRAL.length;return set[old]===NEUTRAL[i].id?NEUTRAL[(i+1)%NEUTRAL.length]:NEUTRAL[i]};
const R=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)},{sin,cos,PI,max,min,exp,floor}=Math;
const C=(c,a)=>`rgba(${c},${max(0,min(1,a)).toFixed(3)})`,WHITE="235,240,245";
const soft={};function blob(c){if(soft[c])return soft[c];const k=document.createElement("canvas");k.width=k.height=128;const q=k.getContext("2d"),r=q.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,C(c,1));r.addColorStop(.5,C(c,.36));r.addColorStop(1,C(c,0));q.fillStyle=r;q.fillRect(0,0,128,128);return soft[c]=k}
function puff(g,c,x,y,w,h,a){g.globalAlpha=max(0,min(1,a));g.drawImage(blob(c),x-w/2,y-h/2,w,h);g.globalAlpha=1}
const line=(g,p)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
const dot=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()};
function drops(g,W,H,t,e,per,slant,speed,a){const n=W*H/per;g.lineWidth=1;for(let i=0;i<n;i++){const near=R(i,1),v=speed*(.55+near*.6),l=12+near*18,y=(R(i,2)*(H+80)+v*t)%(H+80)-40,w=W+H*slant+80,x=((R(i,3)*w-y*slant)%w+w)%w-40;
 g.strokeStyle=C(WHITE,a*(.5+near)*e.calm(x));line(g,[[x,y],[x-l*slant,y+l]])}}
function rain(g,W,H,t,e){drops(g,W,H,t,e,8500,.08,760,.28)}
function storm(g,W,H,t,e){
 for(let i=0;i<9;i++){const w=W*.35+R(i,1)*W*.35+200,x=(R(i,2)*(W+w)+t*(9+R(i,3)*14))%(W+w)-w/2;puff(g,"118,136,160",x,H*(.0+R(i,4)*.16),w,H*.34,.30)}
 drops(g,W,H,t,e,4600,.30,1150,.26);
 const T=7,c=floor(t/T),q=t%T,f=exp(-q*4.5)+(q>.45?.65*exp(-(q-.45)*3.2):0); // two soft pulses, then seven quiet seconds: never a fast flicker
 if(f>.02&&!e.still){const s=g.createLinearGradient(0,0,0,H*.8);s.addColorStop(0,C("190,210,240",(W>1100?.20:.12)*f));s.addColorStop(1,C("190,210,240",0));g.fillStyle=s;g.fillRect(0,0,W,H)}
 const F=e.still?.7:f;if(F>.03){const wide=W>1100,x0=wide?(c%2?W*(.05+R(c,5)*.11):W*(.84+R(c,5)*.11)):W*(.15+R(c,5)*.7);const o=x0>W/2?1:-1;let x=x0,y=0;const p=[[x,y]];for(let k=0;k<13;k++){x+=(R(c*20+k,6)-.5)*62;y+=H*(.035+R(c*20+k,7)*.025);p.push([x,y])}
  g.lineJoin="round";for(const[w,a]of[[9,.07],[4,.16],[1.6,.85]]){g.lineWidth=w;g.strokeStyle=C("214,228,255",a*F*(wide?1:.4));line(g,p);const b=p[5];line(g,[b,[b[0]+38*o,b[1]+34],[b[0]+30*o,b[1]+66],[b[0]+66*o,b[1]+104]])}}}
function fire(g,W,H,t,e){const fl=e.still?1:.88+.12*sin(t*2.1)*sin(t*1.3+1);
 puff(g,"255,96,24",W*.5,H*1.12,W*1.5,H*.85,.20*fl);puff(g,"255,150,40",W*(.2+.05*sin(t*.4)),H*1.08,W*.5,H*.4,.12*fl);puff(g,"255,120,30",W*(.82+.05*sin(t*.3)),H*1.08,W*.5,H*.45,.12*fl);
 const m=min(230,W/7+30);g.globalCompositeOperation="lighter"; // the flames: soft lights that rise, shrink and turn from yellow to red
 for(let i=0;i<m;i++){const L=1.2+R(i,1)*1.1,u=t/L+R(i,2),c=floor(u),p=u%1,x=R(c*13+i,3)*W,hot=.5+.3*sin(x*.007+t*.23)+.2*sin(x*.019-t*.4),z=H*.15*(1-p*.8)*(.6+hot*.6),y=H+8-Math.pow(p,.85)*H*.34*hot*(.6+.4*e.side(x));
  puff(g,p<.22?"255,186,84":p<.55?"255,112,34":"196,48,18",x+sin(t*2+i)*9*p,y,z*.95,z*1.7,.30*sin(PI*min(1,p*.9+.12))*e.side(x))}g.globalCompositeOperation="source-over";
 const n=W*H/8500;for(let i=0;i<n;i++){const v=34+R(i,1)*62,y=H+10-(R(i,2)*(H+20)+v*t)%(H+20),up=1-y/H,x=R(i,3)*W+sin(t*(.6+R(i,4))+i)*(10+up*46);const a=(.95-up*.85)*(.45+.55*sin(t*3*R(i,6)+i)**2);
  g.fillStyle=C(R(i,5)>.5?"255,150,60":"255,96,40",a*e.calm(x));dot(g,x,y,.7+R(i,7)*1.5)}}
function smoke(g,W,H,t,e){for(let i=0;i<11;i++){const s=H*(.45+R(i,1)*.6),p=(R(i,2)+t*(.010+R(i,3)*.012))%1;puff(g,"150,142,134",W*R(i,4)+sin(t*.12+i)*60+p*90,H*(1.15-p*1.3),s*1.5,s,.20*sin(PI*p))}
 const n=W*H/11000;for(let i=0;i<n;i++){const y=(R(i,2)*(H+20)+(10+R(i,1)*20)*t)%(H+20)-10,x=(R(i,3)*W+sin(t*.3+i)*26+W)%W,r=1+R(i,5)*2.2;g.save();g.translate(x,y);g.rotate(t*.4*(R(i,6)-.5)*3+i);g.fillStyle=C("205,198,190",(.2+R(i,7)*.35)*e.calm(x));g.fillRect(-r,-r*.5,r*2,r);g.restore()}}
function flood(g,W,H,t,e){drops(g,W,H,t,e,8000,.12,820,.26);for(let k=0;k<4;k++){g.fillStyle=C(["70,130,160","60,118,150","48,104,138","40,92,126"][k],.17);g.beginPath();g.moveTo(0,H);const y0=H*(.66+k*.085)+sin(t*.22+k)*H*.012;for(let x=0;x<=W+10;x+=10)g.lineTo(x,y0+sin(x*(.007-k*.0007)+t*(.5+k*.12)+k*2)*(9-k));g.lineTo(W,H);g.fill()}}
function shock(g,W,H,t,e){const T=6,q=t%T,f=e.still?.7:exp(-q*1.1)*min(1,q*6),x=W/2,y=H*1.02; // one soft push from below every six seconds, and dust that jumps with it
 puff(g,"255,170,110",x,y,W*(1.1+q*.16),H*(.7+q*.12),.10+.26*f);for(let k=0;k<7;k++){const w=W*.3+R(k,1)*W*.3;puff(g,"190,150,120",W*R(k,2)+sin(t*.2+k)*30,H*(.98-R(k,3)*.12)-f*16,w,H*.26,.16)}
 const n=W*H/6500;for(let i=0;i<n;i++){const u=R(i,2)**2,X=R(i,3)*W+sin(t*.2+i)*8,Y=H-u*H*.75-((t*(4+R(i,1)*9)+R(i,5)*60)%60)*.6-f*(10+R(i,4)*36);g.fillStyle=C("240,200,165",(.55-u*.4)*e.calm(X));dot(g,X,Y,.8+R(i,6)*1.8)}}
function heat(g,W,H,t,e){const r=min(W*.46,H*.44),x=W/2,y=H*1.02,b=1+.012*sin(t*.8);puff(g,"255,120,40",x,y,r*4.4,r*3.2,.34);for(const[k,a]of[[1.22,.10],[1.1,.13],[1,.24]]){g.fillStyle=C("255,130,46",a);dot(g,x,y,r*k*b)}
 for(let i=0;i<8;i++){const p=(R(i,2)+t*(.02+R(i,3)*.02))%1;puff(g,"255,170,110",W*R(i,1)+sin(t*.3+i)*30,H*(1-p*.8),W*.3+160,H*.2,.13*sin(PI*p))}}
function bars(g,W,H,t,e,dir){const s=64,n=W/s+2,o=(t*9)%s,i0=floor(t*9/s);for(let i=0;i<n;i++){const x=i*s-o,u=x/W,v=dir>0?u:1-u,h=H*(.05+.34*v+.07*R(i+i0,3)+.02*sin(t*.8+(i+i0)));g.fillStyle=C(dir>0?"110,214,165":"232,110,120",.20);g.beginPath();g.roundRect(x,H-h,44,h+20,10);g.fill()}}
function fog(g,W,H,t){for(let i=0;i<14;i++){const w=W*.45+300+R(i,1)*W*.4,x=(R(i,2)*(W+w)+t*(6+R(i,3)*16)*(i%2?1:-1))%(W+w),X=(x+W+w)%(W+w)-w/2;puff(g,"196,204,212",X,H*(.08+R(i,4)*.92),w,H*(.16+R(i,5)*.2),.13)}}
function wind(g,W,H,t,e){for(let i=0;i<9;i++){const w=W*.4+R(i,1)*W*.4+160,x=(R(i,2)*(W+w)+t*(26+R(i,3)*30))%(W+w)-w/2;puff(g,"150,215,210",x,H*(.06+i*.11)+sin(t*.2+i)*14,w,H*.13,.13)}
 const n=W*H/9000;for(let i=0;i<n;i++){const z=R(i,1),x=(R(i,2)*(W+60)+t*(50+z*110))%(W+60)-30,y=R(i,3)*H+sin(x*.008+i%5+t*.3)*26;g.save();g.translate(x,y);g.rotate(t*(.6+z)+i);g.fillStyle=C(WHITE,(.22+z*.42)*e.calm(x));g.beginPath();g.ellipse(0,0,1.4+z*3,.8+z*1.3,0,0,7);g.fill();g.restore()}}
function sea(g,W,H,t,e){puff(g,"150,215,235",W*.5,H*.62,W*1.2,H*.3,.10);for(let k=0;k<4;k++){const y0=H*(.70+k*.075);g.fillStyle=C(["96,170,196","76,150,180","58,128,162","44,108,144"][k],.15);g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+10;x+=10)g.lineTo(x,y0+sin(x*(.0062-k*.0006)+t*(.32+k*.06)+k*1.9)*(13+k*2));g.lineTo(W+10,H);g.fill()}
 for(let i=0;i<W/22;i++){const x=R(i,1)*W+sin(t*.2+i)*10,y=H*(.74+R(i,2)*.25);g.fillStyle=C(WHITE,.5*Math.max(0,sin(t*(.5+R(i,3))+i))**3*e.calm(x));dot(g,x,y,1+R(i,4))}}
function globe(g,W,H,t,e){const r=max(W*.40,H*.5),x=W/2,y=H*.5+r;puff(g,"110,180,225",x,y,r*2.9,r*2.9,.30);g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();g.fillStyle=C("80,150,195",.15);g.fillRect(0,0,W,H); // a planet that rises over the lower edge, its soft lands turn slowly
 for(let i=0;i<16;i++){const b=R(i,1)*2*PI+t*.05,z=cos(b);if(z<0)continue;const a=-1.35+R(i,2)*1.1,q=r*(.22+R(i,3)*.26);puff(g,"150,225,190",x+r*cos(a)*sin(b),y+r*sin(a),q*(.35+.65*z)*1.7,q*1.1,.15*min(1,z*3))}g.restore()}
function dots(g,W,H,t,e){const s=26;for(let x=s/2;x<W;x+=s)for(let y=s/2;y<H;y+=s){const v=(sin(x*.009+t*.5)+sin(y*.012-t*.4)+sin((x+y)*.006+t*.3)+3)/6;g.fillStyle=C(WHITE,(.09+.62*v*v)*e.calm(x));g.beginPath();g.arc(x,y,.7+1.7*v*v,0,7);g.fill()}}
function orbit(g,W,H,t,e){const x=W/2,y=H*.5;stars(g,W,H,0,e,1);puff(g,"120,130,220",x,y,W*.9,H*.7,.12);for(let k=0;k<7;k++){const r=H*.16+k*max(W,H)*.075,a=t*(.16/(1+k*.55))+k*2.1,u=cos(a)*r*1.15,v=sin(a)*r*.8,X=x+u*cos(-.3)-v*sin(-.3),Y=y+u*sin(-.3)+v*cos(-.3),c=["255,190,120","200,210,255","150,220,210","255,140,120"][k%4],q=5+R(k,3)*9;puff(g,c,X,Y,q*9,q*9,.28*e.calm(X));g.fillStyle=C(c,.75*e.calm(X));dot(g,X,Y,q)}}
function snow(g,W,H,t,e){const n=W*H/9500;for(let i=0;i<n;i++){const near=R(i,1),y=(R(i,2)*(H+20)+(14+near*26)*t)%(H+20)-10,x=(R(i,3)*W+sin(t*.35+i)*(8+near*16)+W)%W;g.fillStyle=C(WHITE,(.24+near*.46)*e.calm(x));dot(g,x,y,.9+near*1.7)}}
function sunrise(g,W,H,t,e){const x=W/2,y=H*1.04,r=min(W*.34,H*.27),b=1+.02*sin(t*.4);puff(g,"255,170,90",x,y,r*7,r*6,.42);puff(g,"255,140,120",x-W*.3+sin(t*.1)*40,H*.72,W*.8,H*.4,.16);puff(g,"255,190,140",x+W*.3-sin(t*.12)*40,H*.6,W*.7,H*.34,.13);for(const[k,a]of[[1.9,.07],[1.55,.10],[1.25,.14],[1,.34]]){g.fillStyle=C("255,170,95",a);dot(g,x,y,r*k*b)}}
let strip;function aurora(g,W,H,t,e){if(!strip){strip=document.createElement("canvas");strip.width=1;strip.height=128;const q=strip.getContext("2d"),s=q.createLinearGradient(0,0,0,128);s.addColorStop(0,C("90,150,220",0));s.addColorStop(.55,C("70,210,160",.5));s.addColorStop(.88,C("120,255,190",1));s.addColorStop(1,C("120,255,190",0));q.fillStyle=s;q.fillRect(0,0,1,128)}
 stars(g,W,H,t,e,1);for(let b=0;b<3;b++)for(let x=0;x<W;x+=6){const u=x/W,y=H*(.30+b*.13)+sin(u*5+t*.16+b*2)*H*.08+sin(u*13-t*.22+b)*H*.02,h=H*(.24+.10*sin(u*9+t*.3+b*3));g.globalAlpha=max(0,.17*(.55+.45*sin(u*21+t*.5+b*4))*(.6+.4*sin(u*4-t*.13+b)));g.drawImage(strip,x,y-h,6.5,h)}g.globalAlpha=1}
function stars(g,W,H,t,e,only){const n=W*H/7500;for(let i=0;i<n;i++){const x=R(i,1)*W,b=R(i,3);g.fillStyle=C(WHITE,(.22+.75*b*(.5+.5*sin(t*(.4+b*.9)+i*3)))*e.calm(x));dot(g,x,R(i,2)*H,.7+b)}if(only)return;
 const c=floor(t/8),q=t%8-2;if(q>0&&q<1){const x=W*(.15+.6*R(c,8))+q*260,y=H*(.05+.3*R(c,9))+q*110;g.lineWidth=1.2;for(let k=0;k<14;k++){g.strokeStyle=C(WHITE,.5*sin(PI*q)*(1-k/14));line(g,[[x-k*6,y-k*2.54],[x-k*6-6,y-k*2.54-2.54]])}}}
function sunset(g,W,H,t,e){const r=min(W*.3,H*.26),x=W*.5,y=H*.93;puff(g,"255,130,80",x,y,r*6,r*3.4,.28);g.fillStyle=C("255,140,90",.30);g.save();g.beginPath();g.rect(0,0,W,H*.9);g.clip();dot(g,x,y,r);g.restore();for(let k=0;k<5;k++)puff(g,"255,160,110",x+sin(t*.5+k*1.4)*14,H*(.925+k*.018),r*(3.4-k*.5),H*.05,.26-k*.03)}
function field(g,W,H,t,e){const y=x=>H*.64+sin(x/W*3+.6)*H*.025,far=W*.5;g.save();g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+20;x+=20)g.lineTo(x,y(x));g.lineTo(W,H);g.clip();const s=g.createLinearGradient(0,H*.62,0,H);s.addColorStop(0,C("255,210,60",.24));s.addColorStop(1,C("230,170,30",.16));g.fillStyle=s;g.fillRect(0,H*.6,W,H*.4);
 for(let i=0;i<4;i++){const u=((t*.045+i*.25)%1)*1.5-.25;puff(g,"255,235,150",W*u,H*.8,W*.28,H*.4,.12)}g.restore();for(let i=0;i<5;i++){const w=260+R(i,1)*320;puff(g,"200,220,245",(R(i,2)*(W+w)+t*7)%(W+w)-w/2,H*(.08+R(i,3)*.35),w,60+R(i,4)*50,.13)}}
function fireworks(g,W,H,t,e){const T=4.8,cs=["255,205,120","160,205,255","255,150,170","170,240,200"];for(let s=0;s<3;s++){const u=t/T+s/3,c=floor(u)*3+s,q=e.still?.35:u%1,wide=W>1100,x=wide?(c%2?W*(.05+R(c,1)*.16):W*(.79+R(c,1)*.16)):W*(.15+R(c,1)*.7),y=H*(.14+R(c,2)*.38);if(q<.2){const p=q/.2;g.fillStyle=C(cs[c%4],.5);const Y=H-(H-y)*(1-(1-p)**2);dot(g,x,Y,2);continue}
  const p=(q-.2)/.8,z=1-(1-p)**3,A=(1-p)**1.4;for(let k=0;k<34;k++){const a=PI*2*k/34,rr=(k%2?1:.62)*min(W,H)*.19*z,X=x+cos(a)*rr,Y=y+sin(a)*rr+p*p*46;g.fillStyle=C(cs[(c+k%2)%4],.85*A*(wide?1:.55));dot(g,X,Y,1+2*(1-p))}}}
function lanterns(g,W,H,t,e){const n=max(9,W*H/62000);for(let i=0;i<n;i++){const z=.45+R(i,1)*.75,y=H+50-(R(i,2)*(H+100)+t*(9+z*11))%(H+100),x=R(i,3)*W+sin(t*.25+i*2)*20,s=9*z,k=e.calm(x),f=.85+.15*sin(t*1.7+i*3);puff(g,"255,160,70",x,y,s*11,s*11,.36*k*f);g.fillStyle=C("255,196,120",.8*k*f);g.beginPath();g.roundRect(x-s*.7,y-s,s*1.4,s*2,s*.5);g.fill()}}
function petals(g,W,H,t,e){const n=W*H/17000;for(let i=0;i<n;i++){const z=R(i,1),y=(R(i,2)*(H+40)+(16+z*24)*t)%(H+40)-20,x=((R(i,3)*(W+60)+t*(7+z*9)+sin(t*.6+i)*24)%(W+60))-30;g.save();g.translate(x,y);g.rotate(t*(.3+z*.5)+i);g.scale(1,.35+.65*Math.abs(sin(t*.7+i)));g.fillStyle=C(z>.5?"255,190,214":"246,160,192",(.35+z*.35)*e.calm(x));g.beginPath();g.ellipse(0,0,4+z*4,2.4+z*2,0,0,7);g.fill();g.restore()}}
