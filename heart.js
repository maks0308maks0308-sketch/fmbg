const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d')
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
let size, cx, cy, tg
function resize(){
  const d = Math.min(devicePixelRatio,2)
  canvas.width = canvas.clientWidth*d
  canvas.height = canvas.clientHeight*d
  size = Math.min(canvas.width*.36,canvas.height*.235)
  cx = canvas.width/2
  cy = canvas.height*.435
}
resize()
addEventListener('resize',()=>{resize();if(reduced && time-burst>=3)render(performance.now())})
addEventListener('DOMContentLoaded',()=>{
  tg = window.Telegram?.WebApp
  if(!tg || tg.platform==='unknown') return
  tg.ready()
  tg.expand()
  if(tg.isVersionAtLeast('6.1')) tg.setBackgroundColor('#000000')
  if(tg.isVersionAtLeast('6.9')) tg.setHeaderColor('#000000')
})

const {sin,cos,random:R,PI,pow} = Math, tau=2*PI
function sprite(colors){
  const s=document.createElement('canvas'), c=s.getContext('2d')
  s.width=s.height=64
  const g=c.createRadialGradient(32,32,0,32,32,32)
  colors.forEach(([p,color])=>g.addColorStop(p,color))
  c.fillStyle=g
  c.fillRect(0,0,64,64)
  return s
}
const dot=sprite([[0,'#fff'],[.15,'#afeeff'],[.32,'#377bff99'],[1,'#064cff00']])
const glow=sprite([[0,'#40ffff'],[.18,'#00bcffbc'],[.52,'#005bff55'],[1,'#002fff00']])
const points=Array.from({length:5400},()=>{
  const a=R()*tau,b=R()*tau,r=(.985+.04*R())*(R()<.24?Math.sqrt(R()):Math.sqrt(1-R()**2))
  return {x:r*sin(a)**3,y:r*(-13*cos(a)+5*cos(2*a)+2*cos(3*a)+cos(4*a))/16+.14,
    phase:b, strength:R(),wave:R()*tau, dust:R(),delay:R()*.55}
})
function paint(img,x,y,w,h,alpha){
  ctx.globalAlpha=Math.min(1,Math.max(0,alpha))
  ctx.drawImage(img,cx+size*x-w/2,cy+size*y-h/2,w,h)
}
let time=0,last=0,burst=-10,auto=4
function render(now){
  time+=Math.min(.06,(now-last)/1000)
  last=now
  if(!reduced && time>=auto){burst=time;auto=time+9}
  const t=reduced?0:time,age=time-burst
  const beat=1+.022*sin(3*t)+.014*sin(6*t),lift=.035*sin(t*1.6)
  ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.globalCompositeOperation='lighter'
  const flash=age<3?sin(PI*age/3)**2:0
  paint(glow,0,1.31,size*2.15,size*.48,.86)
  paint(glow,0,1.27,size*1.55,size*.85,.35)
  paint(glow,0,0,size*2.8,size*2.4,.065+flash*.17)
  const intro=reduced?1:Math.min(1,time/1.35)
  for(let i=0;i<points.length;i++){
    const p=points[i],a=p.phase+t*(1.4+p.dust)
    if(i<1150){
      const r=.68*Math.sqrt(p.strength)+.055*sin(4*a+t)
      const y=1.31+.18*r*sin(a)+.025*sin(3*a+t*3)
      paint(glow,r*cos(a),y,size*.14,size*.065,.23)
      continue
    }
    const u=Math.max(0,Math.min(1,(age-p.delay)/3))
    const f=reduced?0:sin(PI*u)**2
    const k=Math.min(1,intro*(1.7-p.delay))
    const swirl=p.phase+u*5+p.y*2
    let x=p.x*beat+.017*sin(a)+.045*sin(t+p.wave)
    let y=p.y*beat+lift+.018*cos(a)
    x=x*k+(1-k)*.56*cos(a)+f*(.65*cos(swirl)+.23*sin(a*3))
    y=y*k+(1-k)*1.3+f*(.58*sin(swirl)+.43*p.dust)
    const bright=.52+.42*sin(p.wave+3*t)+flash*.3
    const w=Math.max(3,size*(.014+.037*p.strength**4))*(1+f)
    paint(dot,x,y,w,w,bright)
    if(i%13===0)paint(glow,x,y,size*.14,size*.14,bright*(.09+f*.24))
  }
  if(!reduced || age<3) requestAnimationFrame(render)
}
document.querySelector('button').onclick=()=>{
  const label=document.querySelector('span')
  label.textContent='Люблю тебя❤️'
  label.style.cssText='font:600 clamp(20px,5vw,28px) system-ui;color:#fff;text-shadow:0 0 12px #008aff,0 0 26px #006aff;bottom:max(9%,env(safe-area-inset-bottom))'
  if(!reduced) label.animate([
    {opacity:0,transform:'translateY(8px) scale(.9)'},
    {opacity:1,transform:'translateY(0) scale(1)'}
  ],{duration:550,easing:'ease-out'})
  if(time-burst<.5)return
  if(reduced && time-burst>=3) requestAnimationFrame(render)
  burst=time
  auto=time+9
  if(tg?.platform!=='unknown' && tg?.isVersionAtLeast('6.1')) tg.HapticFeedback.impactOccurred('light')
}
requestAnimationFrame(render)

