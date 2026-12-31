const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),pi=Math.PI
const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
const screen=surface(1440,900),g=screen.getContext('2d')
g.fillStyle='#080809';g.fillRect(0,0,1440,900)
let seed=23,rand=()=> (seed=seed*16807%2147483647)/2147483647
for(let i=0;i<25000;i++){
 let x=rand()*1440,y=rand()*900
 g.fillStyle='rgba(255,174,81,'+rand()**6*.47+')';g.fillRect(x,y,1.6,1.6)
}
g.globalCompositeOperation='lighter'
for(let j=0;j<3;j++)for(let n=0;n<190;n++){
 let t=n/190
 g.beginPath()
 for(let x=-5;x<=1450;x+=5){
  let u=x/1440,y=525+200*Math.sin(u*5.7+j*.7-1.7)+175*Math.cos(8*u+3.1*t+j*.6)+90*t-50*j
  g.lineTo(x,y)
 }
 g.strokeStyle='rgba(255,'+(95+85*t)+',47,'+(.04+.43*t**9)+')'
 g.lineWidth=1.55;g.stroke()
}
g.filter='blur(24px)';g.globalAlpha=.78;g.drawImage(screen,0,0)
const deck=surface(1440,920),k=deck.getContext('2d')
function rect(x,y,w,h,r,c){k.fillStyle=c;k.beginPath();k.roundRect(x,y,w,h,r);k.fill()}
let gr=k.createLinearGradient(0,0,1440,500);['#77736b','#565352','#29292b','#413d39','#a26e43'].forEach((c,i)=>gr.addColorStop(i/4,c))
rect(0,0,1440,920,38,gr);rect(94,47,1252,508,20,'#111')
for(let j=0;j<6;j++){
 let widths=[...Array(14)].map(()=>1)
 if(j===5)widths=[1,1,1.2,1.2,5.2,1.2,1.2,1,1,1]
 if(j>0&&j<5){widths[0]=1+j*.28;widths[13]=1.7}
 let x=106
 widths.forEach(a=>{
  let w=1228*a/widths.reduce((s,v)=>s+v),y=58+j*82
  rect(x,y,w-6,77,9,'#85817c');rect(x,y+2,w-6,76,8,'#171618')
  rect(x+w*.45,y+32,7,8,2,'#bbb6ab');x+=w
 })
}
rect(430,578,580,312,18,'#171719');rect(433,581,574,306,16,gr)
for(let x=0;x<9;x++)for(let y=0;y<80;y++)for(let side of [25,1365])rect(x*6+side,67+y*6,3,3,1,'#121212')
const stars=Array.from({length:440},()=>[rand(),rand(),rand(),rand()])
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x))
export function draw(p){
 let W=canvas.clientWidth,H=canvas.clientHeight,d=Math.min(devicePixelRatio,1.8),mobile=W<=760
 if(canvas.width!==Math.round(W*d)||canvas.height!==Math.round(H*d)){canvas.width=Math.round(W*d);canvas.height=Math.round(H*d)}
 let c=ctx;c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H)
 let focus=ease(p*2.4),fly=ease((p-.62)/.38),split=Math.sin(pi*ease((p-.12)/.74))
 let cx=W*(.5+(mobile?0:.195)*(1-focus)),cy=H*(.49+(mobile?.18:.01)*(1-focus))
 if(mobile&&W>H){cx=W*(.74-.24*focus);cy=H*.53}
 let scale=Math.min(W*(mobile?.343:.222),H*(mobile?.186:.334))*(1+.035*focus+4*fly)
 if(mobile&&W>H)scale=Math.min(W*.18,H*.28)
 for(let [x,y,r,s] of stars){
  c.fillStyle='rgba(255,183,96,'+s*s*.8+')'
  c.beginPath();c.arc((x*W-cx)*(1+p*.4)+cx,(y*H-cy)*(1+p*.4)+cy-p*r*110,r*r*1.6,0,7);c.fill()
 }
 c.translate(cx,cy);c.rotate(-.13*(1-focus));c.scale(scale,scale)
 let a=.61-1.03*focus+.42*fly,b=.34*(1-fly)+.2*split
 const point=([x,y,z])=>{
  let X=x*Math.cos(a)-z*Math.sin(a),Z=x*Math.sin(a)+z*Math.cos(a),Y=y*Math.cos(b)+Z*Math.sin(b),q=5/(5-Z*Math.cos(b)+y*Math.sin(b))
  return [X*q,Y*q]
 }
 const shape=(pts,color,border,line=.003)=>{
  c.beginPath();pts.map(point).forEach(([x,y])=>c.lineTo(x,y));c.closePath()
  if(color){c.fillStyle=color;c.fill()}if(border){c.strokeStyle=border;c.lineWidth=line;c.stroke()}
 }
 const texture=(img,fn)=>{
  let n=24
  c.save();shape([fn(0,0),fn(1,0),fn(1,1),fn(0,1)]);c.clip()
  for(let i=0;i<n;i++){
   let u=i/n
   // Interpolate each strip at its bottom edge as well
   for(let j=0;j<12;j++){
    let v=j/12,A=point(fn(u,v)),B=point(fn(u+1/n,v)),C=point(fn(u,v+1/12))
    c.save();c.transform(B[0]-A[0],B[1]-A[1],C[0]-A[0],C[1]-A[1],...A)
    c.drawImage(img,u*img.width,v*img.height,img.width/n,img.height/12,0,0,1.13,1.04);c.restore()
   }
  }c.restore()
 }
 let hinge=.46+.35*fly, z=-.45*(1-fly)
 let edge=c.createLinearGradient(-1,0,1,0);['#bd8050','#282829','#f0d8bf','#5a5755','#1c1a18','#ffa75e'].forEach((h,i)=>edge.addColorStop(i/5,h))
 let lid=(u,v,o=0)=>[(u-.5)*2,hinge-1.3*(1-v)-.15*split,z-.27*(1-v)*(1-fly)+o]
 let base=(u,v,o=0)=>[(u-.5)*2,hinge+o+1.7*fly,z+1.28*v]
 let plane=(fn,o,color,stroke)=>shape([fn(0,0,o),fn(1,0,o),fn(1,1,o),fn(0,1,o)],color,stroke)
 for(let i=0;i<10;i++)plane(lid,-.04+i*.004-.42*split,edge)
 plane(lid,-.42*split,'#171719',edge)
 plane(lid,-.2*split,'#090909',edge)
 plane(lid,0,'#0a090a',edge)
 texture(screen,(u,v)=>lid(.015+u*.97,.023+v*.938,.008+split*.19))
 for(let i=0;i<18;i++)plane(base,.045-i*.0025+.27*split,edge)
 plane(base,.27*split,'#171718',edge)
 if(split>.01)for(let j=0;j<4;j++)shape([[.02+j*.23,.13],[.23+j*.23,.13],[.23+j*.23,.86],[.02+j*.23,.86]].map(([x,y])=>base(x,y,.27*split)),'#252324','#b78146')
 texture(deck,(u,v)=>base(u,v,-.095*split))
 shape([base(.41,1),base(.59,1),base(.58,1,.02),base(.42,1,.02)],'#101010')
 c.setTransform(d,0,0,d,0,0);c.fillStyle='rgba(9,9,9,'+ease((p-.82)/.18)+')';c.fillRect(0,0,W,H)
}
