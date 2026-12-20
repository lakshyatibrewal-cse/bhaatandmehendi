const lettering=document.querySelector('#name svg:last-child')
const strokes=[]
for(const original of [...lettering.querySelectorAll('path')]){
 for(const segment of original.getAttribute('d').match(/M[^M]+/g)){
  const path=original.cloneNode()
  path.setAttribute('d',segment)
  original.before(path)
  strokes.push(path)
 }
 original.remove()
}
lettering.insertAdjacentHTML('beforeend',`<defs>
<linearGradient id="wrap"><stop stop-color="#1b351a"/><stop offset=".38" stop-color="#799637"/><stop offset=".6" stop-color="#385322"/><stop offset="1" stop-color="#142813"/></linearGradient></defs>
<g id="tip" stroke-width=".65" stroke="#dca842" fill="url(#wrap)" opacity="0">
<g transform="rotate(38)">
<path d="M0 0L-7 -46Q0 -50 7 -46Z"/>
<path d="M-6 -42Q0 -39 6 -42M-6 -39Q0 -36 6 -39M-4 -26Q0 -23 4 -26M-4 -24Q0 -21 4 -24M-2 -13L2 -13" fill="none"/>
<path d="M0 -37Q-7 -32 0 -27Q7 -32 0 -37" fill="#bd5831"/>
<circle cy="-32" r="1.3" fill="#ffe8a0"/>
<path d="M-1 -7L0 0L1 -7Z" fill="#6c401c" stroke="#553115"/>
</g></g>`)
const tip=get('tip')
let drawing
function writeHenna(play){
 cancelAnimationFrame(drawing)
 tip.style.opacity=0
 if(!play)return
 let time=0
 const sequence=strokes.map(path=>{
  const length=path.getTotalLength(), x=path.transform.baseVal.consolidate()?.matrix.e||0
  path.style.strokeDasharray=length+' '+(length+5)
  path.style.strokeDashoffset=length
  path.style.visibility='hidden'
  const start=time+55
  time=start+Math.max(60,length*3.2)
  return {path,length,x,start,end:time}
 })
 let index=0,begin=performance.now()+260
 function frame(now){
  const t=now-begin
  while(index<sequence.length&&t>=sequence[index].end){
   const s=sequence[index++]
   s.path.style.visibility='visible'
   s.path.style.strokeDasharray='none'
   s.path.style.strokeDashoffset=0
  }
  if(index===sequence.length){tip.style.opacity=0;return}
  const s=sequence[index], distance=s.length*Math.max(0,(t-s.start)/(s.end-s.start))
  if(t>=s.start){
   s.path.style.visibility='visible'
   s.path.style.strokeDashoffset=s.length-distance
  }
  const pt=s.path.getPointAtLength(distance)
  let x=pt.x+s.x,y=pt.y
  if(t<s.start&&index){
   const prev=sequence[index-1],a=prev.path.getPointAtLength(prev.length)
   const u=(s.start-t)/55
   x+=(a.x+prev.x-x)*u
   y+=(a.y-y)*u-3*Math.sin(u*Math.PI)
  }
  tip.setAttribute('transform','translate('+x+' '+y+')')
  tip.style.opacity=Math.max(0,Math.min(1,(t+55)/110))
  drawing=requestAnimationFrame(frame)
 }
 drawing=requestAnimationFrame(frame)
}
invitation.addEventListener('close',()=>writeHenna(false))
