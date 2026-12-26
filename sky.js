// The moving background of the page. It takes the look of a day from looks.js, colours the page and draws on a canvas behind the text.
// template.html calls wearLook(day, looks) for every day it shows. Without this file the page simply stays white or black.
{
const MELT=1600; // how long one background takes to melt into the next, in milliseconds
const STRENGTH=.6; // how much of a look's own colour is in the page: 0 is plain black or white, 1 is the full colour
const WARM=["fire","sunrise","sunset","field","lanterns","heat","sand","amber","peach","joy","spring"]; // looks where grey text needs to be a little lighter
const root=document.documentElement,part=(tag,id)=>Object.assign(document.createElement(tag),{id});
const still=matchMedia("(prefers-reduced-motion:reduce)"),dark=matchMedia("(prefers-color-scheme:dark)");
// The lid covers the text behind the logo. It is a second copy of the whole sky of which only the top is seen, so it can't be told from the sky itself.
const sky=part("div","sky"),lid=part("div","lid"),airs=[sky,lid].map(e=>{const a=document.createElement("div");e.setAttribute("aria-hidden","true");e.append(a);return a});
root.style.setProperty("--melt",MELT+"ms");document.body.prepend(sky,lid);
const top=document.getElementById("top"),bar=document.getElementById("days"),view=document.getElementById("view");
const isDark=()=>root.dataset.theme?root.dataset.theme==="dark":dark.matches;
// On a light page the same colours are turned over: dark becomes light, the hue stays.
const colour=hex=>{
  const base=isDark()?18:0,rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)*STRENGTH+base*(1-STRENGTH));
  if(isDark())return rgb;
  const turned=rgb.map(v=>255-v),grey=2*(.213*turned[0]+.715*turned[1]+.072*turned[2]);
  return turned.map(v=>Math.max(0,Math.min(255,grey-v)))};
const css=hex=>`rgb(${colour(hex).map(Math.round)})`;
let look=null,layers=[],W=0,H=0,last=0,edge=0,open=-1e3; // edge: the lower end of the lid; open: when the lid was last needed
// every look has a canvas of its own; while one melts into the next, both are drawn
const now=()=>still.matches?41.1:performance.now()/1000+40; // a still picture for those who asked for less motion
const drop=l=>{l.canvas.remove();l.twin.remove()};
// The top of a canvas, drawn again for the lid.
const copy=({canvas,twin})=>{
  const w=canvas.width,all=canvas.height,h=Math.min(all,Math.ceil(all*edge/(sky.offsetHeight||1)));if(!w||!h)return;
  if(twin.width!==w||twin.height!==h){twin.width=w;twin.height=h;twin.style.height=h/all*100+"%"}
  const g=twin.getContext("2d");g.clearRect(0,0,w,h);g.drawImage(canvas,0,0,w,h,0,0,w,h)};
const paint=()=>{
  const wide=W>1100,ease=x=>{const u=Math.max(0,Math.min(1,(Math.abs(x-W/2)-400)/170));return .16+.84*u*u*(3-2*u)},calm=x=>wide?(Math.abs(x-W/2)<470?.6:1):.5,side=x=>wide?ease(x):.2;
  layers=layers.filter(l=>l.look===look||performance.now()<l.end||drop(l));
  for(const{look:l,g}of layers){g.clearRect(0,0,W,H);l.draw(g,W,W>600?H:H-(bar?.offsetHeight||0),now(),{still:still.matches,light:!!l.own&&!isDark(),calm,side})}
  if(performance.now()<open+500)layers.forEach(copy)};
const fit=({canvas,g})=>{const r=Math.min(devicePixelRatio||1,1.75);canvas.width=W*r;canvas.height=H*r;g.setTransform(r,0,0,r,0,0)};
const size=()=>{
  if(innerWidth===W&&Math.abs(innerHeight-H)<130)return; // the bars of a phone's browser come and go while scrolling: the picture only stretches a little
  W=innerWidth;H=innerHeight;layers.forEach(fit);paint()};
const paper=c=>["--a","--b","--c","--glow"].forEach((name,i)=>root.style.setProperty(name,c[i]));
const dress=()=>{
  if(!look)return;
  const c=look.sky.map(css);paper(c);
  document.querySelectorAll("meta[name=theme-color]").forEach(m=>m.content=c[0]);
  root.dataset.look=look.id;root.toggleAttribute("data-light",!isDark());root.toggleAttribute("data-warm",WARM.includes(look.id));airs.forEach(a=>a.className=look.low?"air low":"air");
  for(const l of layers)for(const{style}of[l.canvas,l.twin]){style.opacity=l.look===look?look.art||1:0;style.filter=l.look.own?"none":""}
  paint()};
// The same without melting. An iPhone turns the page light and dark again for a moment when the reader leaves it, to take its two pictures of the app.
// With a slow change the page was still light at the next opening: a white flash.
const snap=()=>{
  const all=[root,...layers.flatMap(l=>[l.canvas,l.twin])];all.forEach(e=>e.style.transition="none");dress();
  getComputedStyle(root).getPropertyValue("--a");sky.offsetWidth;layers.forEach(l=>getComputedStyle(l.canvas).opacity+getComputedStyle(l.twin).opacity);all.forEach(e=>e.style.transition="")};
globalThis.wearLook=(day,looks)=>{
  const next=lookOf(day,looks||{});if(next===look)return dress();
  const first=!look;if(first)root.style.transition="none"; // the first look is there at once, only later ones melt in
  for(const l of layers)if(l.look===look)l.end=performance.now()+MELT;
  look=next;
  if(!layers.some(l=>l.look===next)){ // else the reader came back while it was still melting away: it returns from there
    const[canvas,twin]=["",""].map(()=>document.createElement("canvas")),l={look:next,canvas,twin,g:canvas.getContext("2d"),end:0};
    for(const c of[canvas,twin]){c.className="art";c.style.opacity=0;if(first)c.style.transition="none"}sky.append(canvas);lid.append(twin);fit(l);layers.push(l);
    if(layers.length>4)drop(layers.shift())}
  if(first){dress();sky.offsetWidth;getComputedStyle(root).getPropertyValue("--a");root.style.transition=layers[0].canvas.style.transition=layers[0].twin.style.transition=""}
  else{sky.offsetWidth;dress()}}; // the browser must see the start before the end
// The page has no solid colour any more, so text that slides under the logo or behind the lines of the day is faded out here.
const tuck=()=>{
  const on=scrollY>3,was=lid.className==="on";
  edge=Math.max(0,top.getBoundingClientRect().bottom+14);lid.style.setProperty("--edge-of-lid",edge+"px");lid.className=on?"on":"";
  if(on)open=Infinity;else if(was)open=performance.now();
  if(on&&!was)layers.forEach(copy);
  // On an iPhone the page also shows above the logo, behind the floating address bar. So the text itself ends halfway up the header.
  const box=top.getBoundingClientRect(),end=Math.max(0,(box.top+box.bottom)/2);
  for(const e of document.querySelectorAll("#view,.plain"))e.style.clipPath=`inset(${Math.round(end-e.getBoundingClientRect().top)}px -100vw -100vh)`;
  for(const s of view.querySelectorAll(".sum")){
    const block=s.parentNode.querySelector(".block"),box=s.getBoundingClientRect(),slide=new DOMMatrix(getComputedStyle(s).transform).m42,cut=block?block.getBoundingClientRect().top-box.top+slide:1e4; // slide: the paragraph may still be on its way up or down
    s.style.webkitMaskImage=s.style.maskImage=cut<box.height-1?`linear-gradient(#000 ${cut-24}px,#0000 ${cut}px)`:""}};
globalThis.tuckText=tuck;
const loop=ms=>{if(still.matches)return;if(ms-last>31){last=ms;paint()}requestAnimationFrame(loop)}; // about 30 pictures a second; it rests while the page is hidden
addEventListener("scroll",tuck,{passive:true});addEventListener("resize",()=>{size();tuck()});view.addEventListener("toggle",tuck,true);
new MutationObserver(tuck).observe(view,{childList:true});document.fonts?.ready.then(tuck);
dark.addEventListener("change",snap);still.addEventListener("change",()=>{paint();requestAnimationFrame(loop)});
// A phone may empty the canvases while the reader is in another app: they are made anew at the moment of coming back.
const back=()=>{if(!document.hidden){layers.forEach(fit);snap()}};
document.addEventListener("visibilitychange",back);addEventListener("pageshow",back);
size();if(root.dataset.wear)wearLook("first",{first:root.dataset.wear}); // build.py writes the look of the page into it, so there is nothing to wait for
tuck();requestAnimationFrame(loop);
}
