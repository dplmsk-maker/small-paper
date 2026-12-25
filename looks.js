// The library of looks for Small Paper. A look = a mood, when to use it, a sky (a, b, c from top to bottom, glow = two slow lights) and a drawing.
// Only moods: light, colour, weather. No objects (planets, lanterns, charts) and no lines, because they disturb the page (Dmytro, 2026-12-25).
// art = how strong the drawing is behind the text (1 if not given).
// own = on a light page the drawing keeps its own colours; the others are turned over, so that white rain becomes dark.
// draw(g, W, H, t, e): g is a canvas context, t the time in seconds. Everything depends only on t, so nothing is stored between frames.
const blend=(cs,a,c,per,v,b)=>(g,W,H,t,e)=>{mix(g,W,H,t,e,cs,a);specks(g,W,H,t,e,c,per,v,b)};
const LOOKS=[
 {id:"storm",mood:"negative",name:"Storm",when:"Big attacks, crises, real storms",sky:["#10161e","#1b2531","#242d39","#33455b"],draw:storm},
 {id:"fire",mood:"negative",name:"Fire",when:"Riots, escalation, wildfires",sky:["#130d0e","#24110e","#4d1d10","#43190f"],low:1,own:1,draw:fire},
 {id:"smoke",mood:"negative",name:"Smoke",when:"Days of loss, many victims",sky:["#2b2826","#201e1d","#171615","#3a3531"],art:0.8,draw:smoke},
 {id:"flood",mood:"negative",name:"Flood",when:"Floods, landslides",sky:["#2c4a48","#1c3536","#101f23","#3f6460"],draw:flood},
 {id:"shock",mood:"negative",name:"Shock",when:"Earthquakes, blasts, sudden news",sky:["#2a2420","#1f1b19","#161413","#46342a"],draw:shock},
 {id:"heat",mood:"negative",name:"Heat",when:"Heat records, drought",sky:["#2c1716","#40211a","#552d18","#5a2c18"],low:1,art:.9,own:1,draw:heat},
 {id:"falling",mood:"negative",name:"Falling",when:"Markets and prices fall",sky:["#2a161a","#201317","#160f12","#48202a"],draw:(g,W,H,t,e)=>tide(g,W,H,t,e,-1)},
 {id:"rain",mood:"neutral",name:"Rain",when:"A sad but calm day",sky:["#2b3b49","#1f2b36","#161e26","#3f5468"],draw:rain},
 {id:"fog",mood:"neutral",name:"Fog",when:"Waiting, nothing is clear yet",sky:["#30353a","#272b30","#1e2125","#424950"],draw:fog},
 {id:"wind",mood:"neutral",name:"Wind",when:"Change: elections, new leaders",sky:["#1f3d42","#1a3034","#152225","#2f5c5f"],draw:wind},
 {id:"sea",mood:"neutral",name:"Sea",when:"Oceans, ships, sea life",sky:["#184e66","#123d58","#0a2036","#2f86a0"],draw:sea},
 {id:"globe",mood:"neutral",name:"Talks",when:"Summits, talks, the UN",sky:["#12202c","#142433","#1a2f42","#23485f"],draw:globe},
 {id:"dots",mood:"neutral",name:"Dots",when:"AI and technology",sky:["#2a1f49","#201938","#161326","#46358a"],draw:dots},
 {id:"orbit",mood:"neutral",name:"Space",when:"Space and science",sky:["#0e1018","#14162a","#1a1c36","#2a2f66"],draw:orbit},
 {id:"snow",mood:"neutral",name:"Snow",when:"Winter, a quiet holiday",sky:["#304157","#253246","#1b2433","#435876"],draw:snow},
 {id:"sunrise",mood:"positive",name:"Sunrise",when:"Hope: a truce, a deal, a return",sky:["#1d2742","#3a3150","#623d38","#5a3a3c"],low:1,art:.6,own:1,draw:sunrise},
 {id:"aurora",mood:"positive",name:"Aurora",when:"A small wonder, nature",sky:["#0d1b22","#10282a","#111a26","#1f5f4e"],draw:aurora},
 {id:"stars",mood:"positive",name:"Stars",when:"A calm, quiet day",sky:["#121331","#1a1736","#2b1d3f","#322a63"],draw:stars},
 {id:"sunset",mood:"positive",name:"Sunset",when:"A good end of something long",sky:["#1d1b38","#432540","#6d382e","#5c2b3a"],low:1,art:.8,own:1,draw:sunset},
 {id:"field",mood:"positive",name:"Blue and gold",when:"Good news for Ukraine, harvest",sky:["#142c52","#1a3455","#4a3f1c","#28497a"],art:.72,own:1,draw:field},
 {id:"fireworks",mood:"positive",name:"Celebration",when:"Holidays, a big win",sky:["#0f1024","#17142e","#221a38","#3a2a66"],own:1,draw:fireworks},
 {id:"lanterns",mood:"positive",name:"Warm lights",when:"People help each other",sky:["#1a1526","#2a1c2c","#40261f","#55321f"],low:1,art:.9,own:1,draw:lanterns},
 {id:"petals",mood:"positive",name:"Petals",when:"Spring, culture, peace",sky:["#3a2334","#2e1f30","#221a28","#5f364d"],draw:petals},
 {id:"rising",mood:"positive",name:"Rising",when:"Markets and economy grow",sky:["#10281f","#122a24","#143329","#1f5a44"],draw:(g,W,H,t,e)=>tide(g,W,H,t,e,1)},
 // One colour flows into another: mix(top, middle, bottom) and a few specks of light.
 {id:"tension",mood:"negative",name:"Tension",when:"Threats, ultimatums, armies face each other",sky:["#1b2534","#2a1f2c","#3a1719","#2e3c55"],own:1,draw:blend(["70,100,150","120,60,90","190,45,45"],0.26,"255,150,140",15000,-6,0.4)},
 {id:"unease",mood:"negative",name:"Unease",when:"Diseases, pollution, hacker attacks",sky:["#141b16","#1e2a17","#2c3312","#3a4a1c"],own:1,draw:blend(["60,100,80","120,150,50","165,170,50"],0.24,"215,230,140",11000,5,0.45)},
 {id:"cold",mood:"negative",name:"Cold",when:"Power cuts, frost, people without heating",sky:["#2a3f55","#1b2a3d","#10161f","#4a6a88"],own:1,draw:blend(["150,190,225","80,120,175","45,65,110"],0.25,"225,240,255",9000,7,0.6)},
 {id:"farewell",mood:"negative",name:"Farewell",when:"A well-known person dies, a day of memory",sky:["#231c33","#1b1826","#131318","#43365e"],own:1,draw:blend(["130,105,175","85,75,130","60,60,85"],0.26,"225,210,250",14000,-5,0.5)},
 {id:"dusk",mood:"neutral",name:"Dusk",when:"An ordinary day with good and bad news",sky:["#1c2a4a","#33294c","#47304a","#3c4478"],own:1,draw:blend(["70,110,190","120,90,180","185,105,140"],0.25,"235,220,245",13000,-4,0.45)},
 {id:"drift",mood:"neutral",name:"Drift",when:"Many small stories, nothing stands out",sky:["#123a42","#17304d","#231f4a","#1f6470"],own:1,draw:blend(["60,180,175","60,120,190","105,85,190"],0.24,"200,235,245",13000,4,0.45)},
 {id:"pearl",mood:"neutral",name:"Pearl",when:"A quiet day, little news",sky:["#37393f","#35333f","#2f2b38","#55525f"],own:1,draw:blend(["175,185,200","160,150,185","190,160,175"],0.17,"245,240,250",15000,-3,0.5)},
 {id:"sand",mood:"neutral",name:"Sand",when:"The Middle East, deserts, long roads",sky:["#2b3a45","#3d382f","#4a3824","#5a5038"],own:1,draw:blend(["100,150,170","180,160,115","215,160,90"],0.22,"250,225,180",9000,-5,0.5)},
 {id:"velvet",mood:"neutral",name:"Velvet",when:"Courts, trials, parliaments, laws",sky:["#3a1428","#2b1533","#161a38","#5a1f42"],own:1,draw:blend(["185,50,95","120,55,140","60,75,165"],0.25,"245,200,225",15000,-3,0.4)},
 {id:"amber",mood:"neutral",name:"Amber",when:"Business, big deals, money",sky:["#2c1a33","#43242c","#543519","#5e3a2a"],own:1,draw:blend(["130,75,150","200,90,80","235,155,55"],0.23,"255,215,150",13000,-6,0.5)},
 {id:"spring",mood:"positive",name:"Spring",when:"Nature recovers, good climate news",sky:["#123b3a","#1c4030","#3a431a","#2a6a52"],own:1,draw:blend(["50,175,165","90,190,110","195,205,75"],0.23,"230,250,170",11000,-8,0.55)},
 {id:"peach",mood:"positive",name:"Peach",when:"Kindness, families, a human story",sky:["#46263e","#542d36","#58382a","#7a4050"],own:1,draw:blend(["215,95,150","240,125,115","250,175,115"],0.22,"255,225,205",13000,-6,0.5)},
 {id:"lagoon",mood:"positive",name:"Lagoon",when:"Relief, holidays, travel, sport",sky:["#0f3a58","#0f4a56","#14503f","#1b7a8c"],own:1,draw:blend(["50,140,225","40,190,205","70,210,150"],0.19,"205,255,240",12000,-7,0.5)},
 {id:"joy",mood:"positive",name:"Joy",when:"Wins, music, festivals, records",sky:["#3a1a55","#5a1f4a","#5c2f1c","#7a2f6a"],own:1,draw:blend(["150,70,230","235,65,140","255,145,60"],0.23,"255,225,190",9000,-10,0.6)},
 {id:"breakthrough",mood:"positive",name:"Breakthrough",when:"Medicine, discoveries, inventions",sky:["#141a5a","#2a1c5e","#0f3f58","#3a3aa8"],own:1,draw:blend(["70,90,250","150,80,240","40,190,230"],0.24,"210,230,255",9000,-9,0.6)},
 // Not for days: About, the numbers, unknown addresses and the share image of the home page. Always dark.
 {id:"night",mood:"page",name:"Night",when:"The pages About and Stats",sky:["#121a30","#16142a","#0b0b10","#26305a"],own:1,draw:blend(["60,85,170","95,65,150","35,80,105"],.17,"205,215,255",9000,-3,.6)},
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
function lights(g,W,H,t,cs,y0,y1,a,v=0){const n=cs.length*2;for(let i=0;i<n;i++){const s=(.5+R(i,1)*.5)*max(W*.6,H*.5),u=v?(((R(i,4)+t*v)%1)+1)%1:0,y=v?H*(1.25-u*1.5):H*(y0+(y1-y0)*R(i,3))+sin(t*.09+i*2)*H*.05;puff(g,cs[i%cs.length],W*(i+.5)/n+sin(t*.07+i*1.7)*W*.14,y,s*1.5,s,a*(.7+.3*sin(t*.21+i*2.3))*(v?sin(PI*u):1))}}
function specks(g,W,H,t,e,c,per,v,a){if(e.light)c=c.split(",").map(x=>x*.42|0).join();const n=W*H/per;for(let i=0;i<n;i++){const z=R(i,1),h=H+30,y=(((R(i,2)*h+v*(.5+z)*t)%h)+h)%h-15,x=R(i,3)*W+sin(t*.3+i)*(8+z*16);g.fillStyle=C(c,a*(.35+.65*z)*(.6+.4*sin(t*(.5+z)+i*3))*e.calm(x));dot(g,x,y,.8+z*1.7)}}
function drops(g,W,H,t,e,per,slant,speed,a){const n=W*H/per;g.lineWidth=1;for(let i=0;i<n;i++){const near=R(i,1),v=speed*(.55+near*.6),l=12+near*18,y=(R(i,2)*(H+80)+v*t)%(H+80)-40,w=W+H*slant+80,x=((R(i,3)*w-y*slant)%w+w)%w-40;
 g.strokeStyle=C(WHITE,a*(.5+near)*e.calm(x));line(g,[[x,y],[x-l*slant,y+l]])}}
function rain(g,W,H,t,e){drops(g,W,H,t,e,8500,.08,760,.28)}
function storm(g,W,H,t,e){
 for(let i=0;i<9;i++){const w=W*.35+R(i,1)*W*.35+200,x=(R(i,2)*(W+w)+t*(9+R(i,3)*14))%(W+w)-w/2;puff(g,"118,136,160",x,H*(.0+R(i,4)*.16),w,H*.34,.30)}
 drops(g,W,H,t,e,4600,.30,1150,.26);
 const T=7,c=floor(t/T),q=t%T,f=exp(-q*4.5)+(q>.45?.65*exp(-(q-.45)*3.2):0); // two soft pulses, then seven quiet seconds: never a fast flicker
 if(f>.02&&!e.still){const s=g.createLinearGradient(0,0,0,H*.8);s.addColorStop(0,C("190,210,240",(W>1100?.20:.12)*f));s.addColorStop(1,C("190,210,240",0));g.fillStyle=s;g.fillRect(0,0,W,H)}
 const F=e.still?.5:f;if(F>.03){const x=W*(.12+.76*R(c,5));puff(g,"205,220,250",x,H*.04,W*.5+260,H*.5,.42*F);puff(g,"225,235,255",x+60,0,W*.2+140,H*.26,.4*F)}} // the light is inside the clouds
function fire(g,W,H,t,e){const fl=e.still?1:.88+.12*sin(t*2.1)*sin(t*1.3+1);
 puff(g,"255,96,24",W*.5,H*1.12,W*1.5,H*.85,.20*fl);puff(g,"255,150,40",W*(.2+.05*sin(t*.4)),H*1.08,W*.5,H*.4,.12*fl);puff(g,"255,120,30",W*(.82+.05*sin(t*.3)),H*1.08,W*.5,H*.45,.12*fl);
 const m=min(230,W/7+30);g.globalCompositeOperation="lighter"; // the flames: soft lights that rise, shrink and turn from yellow to red
 for(let i=0;i<m;i++){const L=1.2+R(i,1)*1.1,u=t/L+R(i,2),c=floor(u),p=u%1,x=R(c*13+i,3)*W,hot=.5+.3*sin(x*.007+t*.23)+.2*sin(x*.019-t*.4),z=H*.15*(1-p*.8)*(.6+hot*.6),y=H+8-Math.pow(p,.85)*H*.34*hot*(.6+.4*e.side(x));
  puff(g,p<.22?"255,186,84":p<.55?"255,112,34":"196,48,18",x+sin(t*2+i)*9*p,y,z*.95,z*1.7,.30*sin(PI*min(1,p*.9+.12))*e.side(x))}g.globalCompositeOperation="source-over";
 const n=W*H/8500;for(let i=0;i<n;i++){const v=34+R(i,1)*62,y=H+10-(R(i,2)*(H+20)+v*t)%(H+20),up=1-y/H,x=R(i,3)*W+sin(t*(.6+R(i,4))+i)*(10+up*46);const a=(.95-up*.85)*(.45+.55*sin(t*3*R(i,6)+i)**2);
  g.fillStyle=C(R(i,5)>.5?"255,150,60":"255,96,40",a*e.calm(x));dot(g,x,y,.7+R(i,7)*1.5)}}
function smoke(g,W,H,t,e){for(let i=0;i<11;i++){const s=H*(.45+R(i,1)*.6),p=(R(i,2)+t*(.010+R(i,3)*.012))%1;puff(g,"150,142,134",W*R(i,4)+sin(t*.12+i)*60+p*90,H*(1.15-p*1.3),s*1.5,s,.20*sin(PI*p))}
 const n=W*H/11000;for(let i=0;i<n;i++){const y=(R(i,2)*(H+20)+(10+R(i,1)*20)*t)%(H+20)-10,x=(R(i,3)*W+sin(t*.3+i)*26+W)%W,r=1+R(i,5)*2.2;g.save();g.translate(x,y);g.rotate(t*.4*(R(i,6)-.5)*3+i);g.fillStyle=C("205,198,190",(.2+R(i,7)*.35)*e.calm(x));g.fillRect(-r,-r*.5,r*2,r);g.restore()}}
function water(g,W,H,t,cs,a){puff(g,cs[0],W*(.5+.1*sin(t*.1)),-H*.06,W*1.7,H*.95,a*1.7);for(let i=0;i<12;i++){const d=R(i,1),x=W*(R(i,2)*1.2-.1)+sin(t*(.13+R(i,3)*.1)+i*2)*W*.12,y=H*d*.75+sin(t*.17+i)*H*.03,p=.5+.5*sin(t*(.3+R(i,4)*.3)+i*2.7);puff(g,cs[i%3],x,y,(W*.22+160)*(1.1-d*.4),H*.16*(1.2-d*.5),a*(1-d*.7)*p)}}
// One colour flows into another. cs: the colours from top to bottom; each has its own slow way across the page.
function mix(g,W,H,t,e,cs,a){const n=cs.length;cs.forEach((c,i)=>{for(let k=0;k<2;k++)puff(g,c,W*(.5+(k?-1:1)*.40*sin(t*(.075+i*.013)+i*2.4+k*.9)),H*((i+.5)/n+.10*sin(t*(.09+k*.02)+i*1.9+k*2)),W*1.15+260,H*(1.3/n+.32),a*(k?.75:1))})}
function flood(g,W,H,t,e){water(g,W,H,t,["120,165,150","95,130,110","70,100,90"],.20);for(let i=0;i<6;i++)puff(g,"120,105,75",W*R(i,1)+sin(t*.08+i*2)*W*.2,H*(.55+R(i,2)*.5),W*.6+200,H*.45,.17);
 const n=W*H/6000;for(let i=0;i<n;i++){const z=R(i,1),x=(R(i,2)*(W+40)+t*(9+z*16))%(W+40)-20,y=((R(i,3)*H+sin(t*.25+i)*22+t*z*4)%H+H)%H;g.fillStyle=C("205,200,170",(.14+z*.34)*e.calm(x));dot(g,x,y,.8+z*1.7)}}
function shock(g,W,H,t,e){const T=6,q=t%T,f=e.still?.7:exp(-q*1.1)*min(1,q*6),x=W/2,y=H*1.02; // one soft push from below every six seconds, and dust that jumps with it
 puff(g,"255,170,110",x,y,W*(1.1+q*.16),H*(.7+q*.12),.10+.26*f);for(let k=0;k<7;k++){const w=W*.3+R(k,1)*W*.3;puff(g,"190,150,120",W*R(k,2)+sin(t*.2+k)*30,H*(.98-R(k,3)*.12)-f*16,w,H*.26,.16)}
 const n=W*H/6500;for(let i=0;i<n;i++){const u=R(i,2)**2,X=R(i,3)*W+sin(t*.2+i)*8,Y=H-u*H*.75-((t*(4+R(i,1)*9)+R(i,5)*60)%60)*.6-f*(10+R(i,4)*36);g.fillStyle=C("240,200,165",(.55-u*.4)*e.calm(X));dot(g,X,Y,.8+R(i,6)*1.8)}}
function heat(g,W,H,t,e){puff(g,"255,120,40",W/2,H*1.08,W*1.9,H*1.15,.5);puff(g,"255,170,70",W/2,H*1.12,W*1.2,H*.6,.30+.05*sin(t*.6));lights(g,W,H,t,["255,150,80","255,110,50"],0,0,.17,.018)}
function tide(g,W,H,t,e,dir){const up=dir>0;puff(g,up?"80,210,150":"215,70,90",W*(up?.75:.25),H*1.05,W*1.6,H*.9,.26);lights(g,W,H,t,up?["90,220,160","150,235,170"]:["220,80,100","190,60,110"],0,0,.2,.02*dir);specks(g,W,H,t,e,up?"170,245,205":"255,165,170",9500,-26*dir,.6)}
function fog(g,W,H,t){for(let i=0;i<14;i++){const w=W*.45+300+R(i,1)*W*.4,x=(R(i,2)*(W+w)+t*(6+R(i,3)*16)*(i%2?1:-1))%(W+w),X=(x+W+w)%(W+w)-w/2;puff(g,"196,204,212",X,H*(.08+R(i,4)*.92),w,H*(.16+R(i,5)*.2),.13)}}
function wind(g,W,H,t,e){for(let i=0;i<9;i++){const w=W*.4+R(i,1)*W*.4+160,x=(R(i,2)*(W+w)+t*(26+R(i,3)*30))%(W+w)-w/2;puff(g,"150,215,210",x,H*(.06+i*.11)+sin(t*.2+i)*14,w,H*.13,.13)}
 const n=W*H/9000;for(let i=0;i<n;i++){const z=R(i,1),x=(R(i,2)*(W+60)+t*(50+z*110))%(W+60)-30,y=R(i,3)*H+sin(x*.008+i%5+t*.3)*26;g.save();g.translate(x,y);g.rotate(t*(.6+z)+i);g.fillStyle=C(WHITE,(.22+z*.42)*e.calm(x));g.beginPath();g.ellipse(0,0,1.4+z*3,.8+z*1.3,0,0,7);g.fill();g.restore()}}
function sea(g,W,H,t,e){water(g,W,H,t,["130,225,240","80,180,215","60,140,200"],.15);
 const n=max(16,W*H/26000);for(let i=0;i<n;i++){const z=R(i,1),y=H+30-(R(i,2)*(H+60)+t*(12+z*20))%(H+60),x=R(i,3)*W+sin(t*(.5+z*.4)+i*2)*(5+z*9),q=(3+z*9)*(.6+.4*(1-y/H));puff(g,"190,240,250",x,y,q*5,q*5,.16*e.calm(x));g.fillStyle=C("205,245,255",(.10+z*.22)*e.calm(x));dot(g,x,y,q*.6)}}
function globe(g,W,H,t,e){const m=.5+.5*sin(t*.11);puff(g,"90,170,230",W*(.1+.22*m),H*.62,W*1.0+200,H*1.0,.30);puff(g,"110,220,190",W*(.9-.22*m),H*.55,W*1.0+200,H*1.0,.24);puff(g,"190,220,240",W*.5,H*.95,W*.9,H*.6,.10+.10*m)}
function dots(g,W,H,t,e){const s=26;for(let x=s/2;x<W;x+=s)for(let y=s/2;y<H;y+=s){const v=(sin(x*.009+t*.5)+sin(y*.012-t*.4)+sin((x+y)*.006+t*.3)+3)/6;g.fillStyle=C(WHITE,(.09+.62*v*v)*e.calm(x));g.beginPath();g.arc(x,y,.7+1.7*v*v,0,7);g.fill()}}
function orbit(g,W,H,t,e){lights(g,W,H,t,["110,110,230","170,100,210","70,140,220"],.2,.95,.17);stars(g,W,H,t,e,1)}
function snow(g,W,H,t,e){const n=W*H/9500;for(let i=0;i<n;i++){const near=R(i,1),y=(R(i,2)*(H+20)+(14+near*26)*t)%(H+20)-10,x=(R(i,3)*W+sin(t*.35+i)*(8+near*16)+W)%W;g.fillStyle=C(WHITE,(.24+near*.46)*e.calm(x));dot(g,x,y,.9+near*1.7)}}
function sunrise(g,W,H,t,e){const b=1+.05*sin(t*.3);puff(g,"255,160,90",W/2,H*1.1,W*2,H*1.25*b,.62);puff(g,"255,200,130",W/2,H*1.12,W*1.1,H*.6*b,.5);puff(g,"255,130,140",W*.2+sin(t*.1)*40,H*.66,W*.9,H*.45,.2);puff(g,"190,140,220",W*.85-sin(t*.12)*40,H*.5,W*.8,H*.4,.16)}
let strip;function aurora(g,W,H,t,e){if(!strip){strip=document.createElement("canvas");strip.width=1;strip.height=128;const q=strip.getContext("2d"),s=q.createLinearGradient(0,0,0,128);s.addColorStop(0,C("90,150,220",0));s.addColorStop(.55,C("70,210,160",.5));s.addColorStop(.88,C("120,255,190",1));s.addColorStop(1,C("120,255,190",0));q.fillStyle=s;q.fillRect(0,0,1,128)}
 stars(g,W,H,t,e,1);for(let b=0;b<3;b++)for(let x=0;x<W;x+=6){const u=x/W,y=H*(.30+b*.13)+sin(u*5+t*.16+b*2)*H*.08+sin(u*13-t*.22+b)*H*.02,h=H*(.24+.10*sin(u*9+t*.3+b*3));g.globalAlpha=max(0,.17*(.55+.45*sin(u*21+t*.5+b*4))*(.6+.4*sin(u*4-t*.13+b)));g.drawImage(strip,x,y-h,6.5,h)}g.globalAlpha=1}
function stars(g,W,H,t,e,only){const n=W*H/7500;for(let i=0;i<n;i++){const x=R(i,1)*W,b=R(i,3);g.fillStyle=C(WHITE,(.22+.75*b*(.5+.5*sin(t*(.4+b*.9)+i*3)))*e.calm(x));dot(g,x,R(i,2)*H,.7+b)}if(only)return;
 const c=floor(t/8),q=t%8-2;if(q>0&&q<1){const x=W*(.15+.6*R(c,8))+q*260,y=H*(.05+.3*R(c,9))+q*110;g.lineWidth=1.2;for(let k=0;k<14;k++){g.strokeStyle=C(WHITE,.5*sin(PI*q)*(1-k/14));line(g,[[x-k*6,y-k*2.54],[x-k*6-6,y-k*2.54-2.54]])}}}
function sunset(g,W,H,t,e){puff(g,"255,120,80",W/2,H*1.0,W*2,H*.8,.5);puff(g,"255,90,130",W*.2+sin(t*.09)*50,H*.62,W*1.1,H*.34,.28);puff(g,"255,170,90",W*.78-sin(t*.08)*50,H*.8,W*.9,H*.3,.28);puff(g,"150,90,200",W*.6+sin(t*.07)*60,H*.34,W*1.1,H*.3,.2)}
function field(g,W,H,t,e){const s=g.createLinearGradient(0,H*.42,0,H);s.addColorStop(0,C("255,205,50",0));s.addColorStop(.5,C("255,205,50",.20));s.addColorStop(1,C("245,185,35",.36));g.fillStyle=s;g.fillRect(0,0,W,H);for(let i=0;i<4;i++){const u=((t*.03+i*.25)%1)*1.6-.3;puff(g,"255,230,130",W*u,H*(.82+R(i,1)*.12),W*.5,H*.36,.16)}for(let i=0;i<4;i++)puff(g,"110,170,255",W*(i+.5)/4+sin(t*.08+i*2)*W*.12,H*(.08+R(i,3)*.2),W*.6,H*.32,.14);specks(g,W,H,t,e,"255,225,130",16000,-9,.5)}
function fireworks(g,W,H,t,e){const cs=["255,190,110","130,185,255","255,130,165","140,235,190"];for(let s=0;s<4;s++){const u=t/7+s/4,c=floor(u)*4+s,p=e.still?.4:u%1,x=W*(.08+.84*R(c,1)),y=H*(.08+.6*R(c,2)),w=(.35+.65*(1-(1-p)**3))*max(W*.42,300);puff(g,cs[c%4],x,y,w,w,.34*sin(PI*Math.sqrt(p)))}specks(g,W,H,t,e,"255,235,200",6500,9,.85)}
function lanterns(g,W,H,t,e){puff(g,"255,150,70",W/2,H*1.1,W*1.7,H*.8,.22);const n=max(12,W*H/42000);for(let i=0;i<n;i++){const z=R(i,1),h=H+240,y=H+120-(R(i,2)*h+t*(6+z*9))%h,x=R(i,3)*W+sin(t*.2+i*2)*24,q=50+z*130;puff(g,z>.5?"255,170,90":"255,135,70",x,y,q,q,(.30+.18*sin(t*.7+i*3))*e.calm(x))}}
function petals(g,W,H,t,e){const n=W*H/17000;for(let i=0;i<n;i++){const z=R(i,1),y=(R(i,2)*(H+40)+(16+z*24)*t)%(H+40)-20,x=((R(i,3)*(W+60)+t*(7+z*9)+sin(t*.6+i)*24)%(W+60))-30;g.save();g.translate(x,y);g.rotate(t*(.3+z*.5)+i);g.scale(1,.35+.65*Math.abs(sin(t*.7+i)));g.fillStyle=C(z>.5?"255,190,214":"246,160,192",(.35+z*.35)*e.calm(x));g.beginPath();g.ellipse(0,0,4+z*4,2.4+z*2,0,0,7);g.fill();g.restore()}}
