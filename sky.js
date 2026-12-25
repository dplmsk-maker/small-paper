// The moving background of the page. It takes the look of a day from looks.js, colours the page and draws on a canvas behind the text.
// template.html calls wearLook(day, looks) for every day it shows. Without this file the page simply stays white or black.
{
const STRENGTH=.6; // how much of a look's own colour is in the page: 0 is plain black or white, 1 is the full colour
const WARM=["fire","sunrise","sunset","field","lanterns","heat"]; // looks where grey text needs to be a little lighter
const root=document.documentElement,part=(tag,id)=>Object.assign(document.createElement(tag),{id});
const still=matchMedia("(prefers-reduced-motion:reduce)"),dark=matchMedia("(prefers-color-scheme:dark)");
const sky=part("div","sky"),air=part("div","air"),canvas=part("canvas","art"),lid=part("div","lid"),g=canvas.getContext("2d");
sky.setAttribute("aria-hidden","true");sky.append(air,canvas);document.body.prepend(sky,lid);
const top=document.getElementById("top"),bar=document.getElementById("days"),view=document.getElementById("view");
const isDark=()=>root.dataset.theme?root.dataset.theme==="dark":dark.matches;
// On a light page the same colours are turned over: dark becomes light, the hue stays.
const colour=hex=>{
  const base=isDark()?18:0,rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)*STRENGTH+base*(1-STRENGTH));
  if(isDark())return rgb;
  const turned=rgb.map(v=>255-v),grey=2*(.213*turned[0]+.715*turned[1]+.072*turned[2]);
  return turned.map(v=>Math.max(0,Math.min(255,grey-v)))};
const css=hex=>`rgb(${colour(hex).map(Math.round)})`;
let look=null,W=0,H=0,last=0,wait=0;
const now=()=>still.matches?41.1:performance.now()/1000+40; // a still picture for those who asked for less motion
const paint=()=>{
  if(!look)return;
  const wide=W>1100,ease=x=>{const u=Math.max(0,Math.min(1,(Math.abs(x-W/2)-400)/170));return .16+.84*u*u*(3-2*u)};
  g.clearRect(0,0,W,H);
  look.draw(g,W,W>600?H:H-bar.offsetHeight,now(),{still:still.matches,calm:x=>wide?(Math.abs(x-W/2)<470?.6:1):.5,side:x=>wide?ease(x):.2})};
const size=()=>{
  if(innerWidth===W&&Math.abs(innerHeight-H)<130)return; // the bars of a phone's browser come and go while scrolling: the picture only stretches a little
  const r=Math.min(devicePixelRatio||1,1.75);W=innerWidth;H=innerHeight;canvas.width=W*r;canvas.height=H*r;g.setTransform(r,0,0,r,0,0);paint()};
const dress=()=>{
  if(!look)return;
  const c=look.sky.map(css);["--a","--b","--c","--glow"].forEach((name,i)=>root.style.setProperty(name,c[i]));
  document.querySelectorAll("meta[name=theme-color]").forEach(m=>m.content=c[0]);
  root.dataset.look=look.id;root.toggleAttribute("data-light",!isDark());root.toggleAttribute("data-warm",WARM.includes(look.id));air.className=look.low?"low":"";
  canvas.style.opacity=look.art||1;canvas.style.filter=look.own?"none":"";paint()};
globalThis.wearLook=(day,looks)=>{
  const next=lookOf(day,looks||{});clearTimeout(wait);
  if(next===look)return dress();
  if(!look){look=next;return dress()}
  canvas.style.opacity=0;wait=setTimeout(()=>{look=next;dress()},220)};
// The page has no solid colour any more, so text that slides under the logo or behind the lines of the day is faded out here.
const tuck=()=>{
  lid.style.height=Math.max(0,top.getBoundingClientRect().bottom+14)+"px";lid.className=scrollY>3?"on":"";
  for(const s of view.querySelectorAll(".sum")){
    const block=s.parentNode.querySelector(".block"),box=s.getBoundingClientRect(),slide=new DOMMatrix(getComputedStyle(s).transform).m42,cut=block?block.getBoundingClientRect().top-box.top+slide:1e4; // slide: the paragraph may still be on its way up or down
    s.style.webkitMaskImage=s.style.maskImage=cut<box.height-1?`linear-gradient(#000 ${cut-24}px,#0000 ${cut}px)`:""}};
const loop=ms=>{if(still.matches)return;if(ms-last>31){last=ms;paint()}requestAnimationFrame(loop)}; // about 30 pictures a second; it rests while the page is hidden
addEventListener("scroll",tuck,{passive:true});addEventListener("resize",()=>{size();tuck()});view.addEventListener("toggle",tuck,true);
new MutationObserver(tuck).observe(view,{childList:true});document.fonts?.ready.then(tuck);
dark.addEventListener("change",dress);still.addEventListener("change",()=>{paint();requestAnimationFrame(loop)});
size();tuck();requestAnimationFrame(loop);
}
