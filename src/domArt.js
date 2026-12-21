const {sin,cos,abs,max,min,PI,exp,sqrt}=Math,TAU=PI*2,cl=x=>min(1,max(0,x)),smooth=x=>cl(x)**2*(3-2*cl(x)),bell=(t,at,w)=>exp(-(((t-at)/w)**2)),fract=x=>x-Math.floor(x),rnd=i=>fract(sin(i*653.43+7)*4562.83)
let c,ink='#361b22',face='#29151b',milk='#fff6d9',red='#ef233e',gold='#ffca39',mint='#39b7a0'
function G(x,y,r,f,sx=1,sy=sx){c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);f();c.restore()}
function shape(p,f,s=ink,w=5){if(typeof p==='string')p=new Path2D(p);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}}
function line(p,w=5,s=ink){shape(p,null,s,w)}
function E(x,y,a,b,f,s=null,w=4,r=0){const p=new Path2D;p.ellipse(x,y,a,b,r,0,TAU);shape(p,f,s,w)}
function grad(y,h,...colors){const g=c.createLinearGradient(0,y,0,h);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
function glow(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(.36,col+'a0');g.addColorStop(1,col+'00');E(x,y,r,r,g)}
function txt(str,x,y,n,col=ink){c.textAlign='center';c.fillStyle=col;c.font='bold '+n+'px system-ui';c.fillText(str,x,y)}
function star(x,y,r,a=0,f=gold){G(x,y,a,()=>shape('M0 -20 Q3 -5 16 0 Q3 4 0 20 Q-4 4 -16 0 Q-4 -4 0 -20Z',f,ink,3.2),r/20)}
function heart(x,y,r,a=0){G(x,y,a,()=>{shape('M0 18 C-38 -1 -13 -28 0 -11 C12 -28 37 -3 0 18Z','#ff2852',ink,3);line('M-12 -6 Q-11 -10 -7 -10',3,'#ffb8b5')},r/18)}
function droplet(x,y,size,color,angle=0){G(x,y,angle,()=>{shape('M0 -17 C-3 -5 -13 0 -8 8 C-4 16 12 11 9 1 Q7 -4 0 -17Z',color,ink,3);line('M-4 3 l1 3',2.5,milk)},size)}
function hand(x,y,r,col='#ffe58b',s=1){G(x,y,r,()=>shape('M-14 10 C-25 -5 -11 -20 2 -17 C16 -15 22 -3 13 11',col,ink,4.8),s)}
function log(x,y,r,z){
 G(x,y,r,()=>{
 shape('M-52 -20 Q-68 -15 -67 2 Q-65 22 -52 22 L49 22 V-20Z',grad(-20,21,'#da8757','#a85b42','#804033'),ink,4.5)
 line('M-58 -12 Q-41 -9 -8 -12 M-21 10 L25 8 M-56 8 L-37 8 M-19 -2 L30 0',3,'#773a30')
 E(49,1,16,21,'#ffd586',ink,4)
 line('M51 13 C40 10 40 -12 49 -12 C59 -12 60 10 51 7 Q46 4 50 -2',2.7,'#aa6331')
 },z)
}
function teddy(){
 for(let k of [-1,1])E(k*22,-25,11,11,'#b66749',ink,4)
 E(0,11,23,27,'#a55a42',ink,4)
 E(0,14,14,16,'#f0b881')
 for(let k of [-1,1])E(k*16,30,10,10,'#ae6047',ink,4)
 E(0,-13,28,23,'#bc7451',ink,4)
 E(0,-8,12,9,'#ffd498')
 for(let k of [-1,1])E(k*10,-17,2.6,3,ink)
 E(0,-10,4,3,ink);line('M-4 -5 Q0 -1 4 -5',2)
}
function card(right){
 shape('M-32 -34 Q-31 -45 -24 -43 L26 -44 Q34 -44 33 -34 L32 33 Q32 42 25 42 L-26 43 Q-34 43 -33 33Z',milk)
 line(right?'M-17 -1 L-5 13 L18 -15':'M-15 -15 L16 15 M15 -15 L-15 15',10,right?'#139c79':red)
}
function cup(){
 line('M-28 -24 C-76 -39 -47 17 -8 12 M28 -24 C76 -39 47 17 8 12',13)
 line('M-28 -24 C-76 -39 -47 17 -8 12 M28 -24 C76 -39 47 17 8 12',6,gold)
 shape('M-35 -35 L35 -35 Q33 7 7 14 L7 25 L21 32 L-21 32 L-7 25 L-7 14 Q-32 8 -35 -35Z',gold,ink,4)
 star(0,-12,14,0,'#fff8a7');line('M-24 33 H24',8)
}
function clock(t){
 for(let k of [-1,1]){E(26*k,-27,16,10,red,ink,4,.7*k);line('M'+k*20+' 25 l'+k*5+' 12')}
 E(0,0,36,36,'#56b8ac',ink,4);E(0,0,29,29,milk,ink,3)
 line('M-12 6 L0 0 L0 -16');line('M0 0 L'+22*sin(4*t)+' '+(-22*cos(4*t)),3,red)
}
function bulb(t){
 glow(0,0,47,'#ffd34b')
 for(let i=-2;i<=2;i++)G(0,0,i*.8,()=>line('M0 -36 V-'+(45+4*sin(t*5)),4))
 shape('M-11 23 C-11 11 -26 12 -25 -6 C-24 -37 22 -40 26 -9 Q27 6 12 20 L10 28 H-10 Z','#ffe141',ink,4.5)
 line('M-10 21 H11 M-7 29 H7',6);line('M-5 15 L-10 -3 L0 3 L11 -4 L5 15',3,'#e88e18')
}
const palette=[
 ['#7599b3','#86c1ce','#efe2c0'],['#fa1750','#fc6385','#ffc0bc'],['#146681','#3ba6bc','#a7e6e4'],['#ef0037','#ff5234','#ff9672'],['#ff273a','#ff922e','#ffe893'],['#f24d31','#ffae38','#ffebaa'],['#f81058','#ff6290','#ffbdc4'],['#ff3024','#ffaf1d','#fff2a0'],['#ff2543','#ff824a','#ffdc8b'],['#ed0139','#ff781f','#ffd761'],['#f90030','#ff8622','#ffed65'],['#ef8669','#ffb289','#ffedc9'],['#fb133b','#ff7610','#fff182']]
palette.push(palette[12],palette[4],palette[7],palette[12],palette[6])

// Paired contour drawings from hearth to crest. Each half has five cubic segments.
const keys=[
[[-83,105,-129,46,-113,-25, -110,-40,-102,-56,-88,-67, -99,-34,-75,-38,-71,-62, -66,-99,-62,-121,-28,-143, -6,-158,15,-157,28,-187],
[88,103,128,44,109,-29, 103,-51,87,-69,72,-77, 85,-35,48,-48,52,-79, 55,-101,70,-105,61,-140, 46,-153,43,-175,28,-187]],
[[-79,105,-128,56,-116,-28, -112,-61,-87,-98,-53,-108, -72,-85,-58,-76,-41,-98, -19,-127,23,-120,52,-137, 72,-149,79,-159,80,-179],
[80,103,120,50,108,-10, 104,-38,86,-51,68,-54, 92,-25,56,-17,42,-47, 30,-77,66,-76,61,-62, 99,-74,112,-142,80,-179]],
[[-81,105,-123,46,-107,-18, -102,-42,-93,-55,-78,-65, -92,-39,-70,-28,-62,-52, -54,-88,-102,-124,-45,-161, 4,-193,48,-157,87,-151],
[76,104,125,53,116,-15, 110,-64,78,-95,47,-103, 66,-82,49,-74,28,-91, 10,-106,9,-139,48,-143, 68,-145,78,-143,87,-151]]
]

const reflect=pair=>[pair[1],pair[0]].map(a=>a.map((v,i)=>i%2?v:-v))
keys.push(...keys.map(reflect))
function contour(t,h){
 const phase=fract(t*.78+.038*sin(t*3.1))*6,i=Math.floor(phase),u=phase-i
 const a=keys[(i+5)%6],b=keys[i],d=keys[(i+1)%6],e=keys[(i+2)%6]
 let sides=b.map((row,k)=>row.map((v,j)=>{
   let p=a[k][j],q=d[k][j],r=e[k][j]
   let n=v+.5*u*(q-p+u*(2*p-5*v+4*q-r+u*(3*(v-q)+r-p)))
   if(j%2)return n+min(0,n+21)*(.26*h+.051*sin(t*8))
   return n*(1+.23*h)+min(1,j/22)*h*12*sin(t*6+j*.05)
 }))
 let path=new Path2D();path.moveTo(0,104)
 let [l,r]=sides
 let dir=[-1.12,-1.53,.23,-2.02,-1.61,-3.37,-1.12]
 let theta=dir[i]+(dir[i+1]-dir[i])*smooth(u)
 let len=(25+5*h)*(1-.62*sin(PI*u)**2)
 for(let [k,row] of sides.entries()){
 let angle=theta+(k?-.28:.28)
 row[26]=row[28]-len*cos(angle);row[27]=row[29]-len*sin(angle)
 }
 for(let j=0;j<30;j+=6)path.bezierCurveTo(...l.slice(j,j+6))
 for(let j=24;j>=0;j-=6)path.bezierCurveTo(r[j+2],r[j+3],r[j],r[j+1],j?r[j-2]:0,j?r[j-1]:104)
 path.closePath();return path
}
function fireBody(t,id,h){
 let [top,mid,base]=palette[id],warm=![0,1,2,6,11,17].includes(id)
 if(warm){top='#ff0713';mid='#ff7400';base='#fff2b6'}
 let v=t*(id===11||id===0?.43:1),a=sin(v*4.9-.75),b=sin(v*4.9+1.3)
 let path=contour(v,h)
 let u0=fract(v*1.56+.21),sign=fract(v*.78+.105)<.5?1:-1
 G(sign*(55+43*u0)*(1+.18*h),(-138-60*u0)*(1+.18*h),sign*(.6+u0*1.8),()=>{
 c.shadowBlur=14;c.shadowColor=top;shape("M0 10 Q-14 0 7 -20 Q3 -10 6 -5 Q10 6 0 10",top,null)
 },.001+sin(PI*u0))
 const scale=c.getTransform().a
 c.save()
 c.shadowColor=top;c.shadowBlur=abs(scale)*(17+h*17)
 shape(path,grad(-143,102,top,top,mid,warm?'#ffbd0b':base),null)
 c.restore()
 c.save();c.clip(path)
 glow(0,41,143+h*30,warm?'#ffce12':base)
 let core=new Path2D()
 let peak=-92-21*h+12*b,tip=31*a+9*b
 core.moveTo(0,98)
 core.bezierCurveTo(-89,100,-126,13,-62,-45)
 core.bezierCurveTo(-40,-63,tip-16*b-27,peak+32,tip,peak)
 core.bezierCurveTo(tip-12*a,peak+48,52+16*b,-77,81,-13)
 core.bezierCurveTo(111,49,57,99,0,98)
 c.shadowColor=base;c.shadowBlur=abs(scale)*19
 shape(core,grad(peak,92,base,base,warm?'#fffde9':base),null)
 c.restore()
 for(let j=0;j<3;j++){
 let u=fract(v*.78+j/3),k=j%2?-1:1
 let x=k*(83+24*sin(u*4+j))+(22+14*h)*cos(v*4.9+j)
 let y=-67-u*(131+44*h)
 G(x,y,1.1*cos(5*u+j),()=>{c.shadowBlur=9;c.shadowColor=top;shape('M0 11 C-11 5 -5 -9 6 -16 C2 -3 12 4 0 11',grad(-14,11,top,mid),null)},(.01+sin(PI*u))*(.52+j*.15))
 }
}
function cheek(x,y){
 G(x,y,-.09,()=>{c.scale(1,.8);glow(0,0,29,'#ff245b');glow(0,0,17,'#ff3f64');E(-7,-5,3,2,'#ffd5b4');E(1,-6,1.6,1.6,'#ffdbbc')})
}
function laugh(open=1){
 G(0,30,0,()=>{
 const p=new Path2D('M-29 -6 C-29 -12 -13 -7 0 -8 C18 -9 29 -12 28 -5 C28 39 -26 36 -29 -6Z')
 shape(p,'#27131b',face,4)
 c.save();c.clip(p);E(0,27,23,15,'#fc6083');c.restore();shape(p,null,face,3.2)
 },1,open)
}
function expression(id,t,look,eating,bite,pet,pop){
 let sad=id===0,cry=id===2,closed=id===11||id===15,happy=pet||[6,10,12,17].includes(id)||pop
 let blink=cl((abs(fract(t*.33+.18)-.5)-.009)*33)
 let y=10+(sad?4:0)
 for(let k of [-1,1]){
 cheek(k*56,y+15)
 G(k*34+look,y,0,()=>{
 if(cry||closed||sad)line('M-9 -3 Q0 6 9 -3',6,face)
 else if((happy&&id!==6)||pet||pop||eating&&bite>.54||id===6&&k===-1)line('M-10 3 Q-2 -9 9 1',7,face)
 else if([3,9].includes(id))line(k===1?'M-8 2 L8 -6':'M-8 -6 L8 2',7,face)
 else if(blink<.18)line('M-6 0 L6 0',5,face)
 else{E(0,0,id===1?7:5,(id===1?9:6.1)*blink,face);if(id===1)E(-2,-3,2,2,'white')}
 if(!closed){
 let worry=cry||sad||id===1
 G(2*k,worry?-18:happy?-24:-21,k*(worry?.47:id===3?-.55:.12),()=>line('M-4 0 Q0 -2 4 0',4.6,face))}
 if(cry){
 line('M-9 6 Q-16 14 -9 23 T-7 38',14,'#daf9fc');line('M-12 6 Q-18 14 -12 23 T-10 38',3,'#82c6de')
 let q=fract(t*1.8+k*.23)
 droplet(-7+6*k*q,40+32*q*q,1-q*.9,'#c3f7ff',k*.1)
 }
 })
 }
 if(eating){
 E(0,34,11+13*bite,4+13*bite,face)
 if(bite>.45)E(0,41,11,5,'#ff6f80')
 }else if(happy&&!pet)laugh(.82+.1*sin(t*7))
 else if(cry){shape('M-21 37 Q0 4 21 37 Q20 46 0 43 Q-20 45 -21 37Z',face,face,3);E(0,38,13,5,'#f48489')}
 else if(id===1||id===8||id===5)E(0,27,7,8+sin(t*5)*2,face)
 else if(sad)line('M-9 33 Q0 24 9 33',5,face)
 else if(id===3)line('M-7 26 L7 26',5,face)
 else if(id===14)line('M-4 20 C12 18 14 41 -5 38',4)
 else if(id===7)laugh(.65)
 else line('M-12 23 Q-5 33 0 23 Q6 33 12 22',4.6,face)
}
function pose(id,t,pop,pet,bite,eating,chew,lift){
 let s=sin(t*4),b=sin(7*t),shade=palette[id][2]
 if(eating){
  for(let k of [-1,1])hand(k*(44-14*bite),57-20*bite,k*.27,shade)
  return
 }
 if(pet||id===6&&!pop){
  G(0,64+3*s,0,()=>{heart(0,0,22+3*b,-.13);hand(-30,5,1.1,shade);hand(30,5,-1.1,shade)})
  for(let k of [-1,1]){let a=fract(t*1.3+.19*k);heart(k*(108+33*a),-12-71*a,13*sin(PI*a),k*.3)}
  return
 }
 if(pop){
 for(let k of [-1,1])hand((104+15*lift)*k,-8+10*b,k*.76,shade,1.17)
 return
 }
 switch(id){
 case 13:{
 let y=56+4*s
 line('M23 '+y+' C78 33 42 120 117 91 S160 119 173 97',3.5,'#a74060')
 G(139,74,.11*s,()=>{
 E(0,0,31,30,'#ff80a2',ink,4)
 for(let i=-2;i<3;i++){line('M-24 '+(i*5)+' q18 -17 47 -8',2.4,'#bd3866');line('M'+(i*5-12)+' 24 q9 -22 37 -24',2.4,'#bd3866')}
 })
 G(0,y,.04*s,()=>{
 shape('M-29 -7 L28 -7 L24 32 Q0 40 -26 33Z','#ff7798',ink,3)
 for(let j=0;j<5;j++)for(let i=-2;i<=2;i++)G(i*9,j*7,0,()=>line('M-3 -2 L0 2 L3 -2',3,j<3?'#ffd6d1':'#64e1df'))
 for(let k of [-1,1])G(k*43,k*4*b,k*(.28+.15*s),()=>{line('M'+(k*34)+' 0 H'+(-k*53),6);E(k*34,0,5,5,red,ink,3);hand(0,0,-k*1.4,shade,.85)})
 });break}
 case 14:
 hand(-55,47,1,shade)
 G(79,45,.12*s,()=>{
 line('M-9 20 L50 -110',5)
 G(51,-111,.48+.25*s,()=>{shape('M-19 -15 Q0 -22 19 -15 V14 Q0 23 -19 14Z',grad(-18,19,'#fffef8','#fff2d5','#e99754'),ink,3.6);E(0,-14,19,5,milk,ink,3);E(0,-14,8,3,'#ffadb6')})
 hand(0,0,-1.1,shade)
 for(let j=0;j<2;j++){let z=fract(t*.65+j*.5);c.save();c.globalAlpha=sin(z*PI);heart(67+9*sin(z*6),-139-z*42,8+4*z,.2);c.restore()}
 });break
 case 15:
 G(0,63+3*s,.17*s,()=>{teddy();hand(-32,4,1.33,shade);hand(32,4,-1.33,shade)},1.23)
 heart(118,-51+7*s,16+2*b,.17);break
 case 16:
 G(-102,28+6*s,-.28+.16*s,()=>{
 line('M0 7 V-60',8);shape('M-17 -52 L-22 -93 Q0 -99 22 -93 L17 -52Z','#a7cbd7',ink,4)
 for(let k of [-1,0,1])line('M'+k*10+' -84 v23',3)
 hand(0,0,.7,shade)})
 G(69,66+4*s,.11*s,()=>{
 line('M0 0 L98 -6',17);line('M0 0 L98 -6',9,'#91758a')
 E(-31,2,70,26,'#716484',ink,4);E(-31,-6,69,24,'#43314f',ink,4)
 let h=max(0,sin(t*3))
 G(-33,-8-47*h,.19*s,()=>{shape('M-41 0 C-37 -20 -17 -8 -5 -15 C19 -26 19 -10 35 -9 C57 8 23 17 4 13 C-12 20 -49 15 -41 0',milk,'#eea637',2);E(-4,-3,15,10,'#ffb508','#f48313',2);E(-8,-6,5,3,milk)})
 hand(50,-2,-1.7,shade)
 });break
 case 17:
 G(98,37,-.35-.28*s,()=>{
 line('M0 8 V-72',7);line('M0 8 V-72',3,milk)
 G(0,-70,t,()=>{E(0,0,29,29,'#ff386e',ink,4);line('M0 0 C-6 -7 -12 8 0 10 C19 13 22 -18 0 -19 C-17 -20 -26 -6 -21 9',5,milk)})
 hand(0,0,-1.4,shade)})
 hand(-63,49,1,shade);star(-129,-23+6*s,13);break
 case 0:
  for(let k of [-1,1])hand(43*k,87+3*s,k*2.92,shade)
  E(0,106,47,5,'#46232b19');break
 case 1:
  G(113,-6+4*s,.19+.12*b,()=>{card(false);hand(-19,28,.75,shade)},.88)
  hand(-66,44,.36,shade);droplet(-80,-35+7*b,.98,'#7bdbff',-.4)
  line('M-113 -67 l-19 -19 M-117 -53 l-25 -4',5);break
 case 2:
  G(3,70+3*s,.12*s,()=>{teddy();hand(-33,5,1.26,shade);hand(31,6,-1.26,shade)},1.12);break
 case 3:
  for(let k of [-1,1]){
   G(k*81,44-10*sin(t*8+k),.28*k,()=>{E(0,0,23,22,red,ink,5);E(-14*k,6,8,11,'#fb4752',ink,4);line('M-11 20 H11',8,ink);line('M-10 20 H10',4,milk)})
   G(k*124,27,0,()=>line('M-3 -12 Q-14 -6 -7 5 L-12 14',3.5))
  }break
 case 4:
  for(let k of [-1,1])E(k*34,9,23,22,'#fffaf327',ink,4)
  line('M-11 7 Q0 1 11 7',4)
  G(0,64+3*s,.018*b,()=>{
   shape('M-65 -16 Q-20 -21 0 -5 Q22 -22 65 -18 L60 29 Q30 23 0 38 Q-32 22 -61 30Z',mint)
   line('M0 -5 V35',4)
   line('M-58 -21 Q-28 -26 0 -11 Q28 -26 59 -22',5,milk)
   let f=fract(t*.45)
   if(f>.72){let x=cos((f-.72)/.28*PI)*54;shape('M0 -7 Q'+x+' -42 '+x+' -27 L'+x+' 17 Q'+x*.6+' 14 0 32Z',milk,ink,2.6)}
   hand(-62,7,1.3,shade);hand(62,7,-1.3,shade);star(33,5,11)
  });break
 case 5:hand(19,52,-.5,shade);txt('?',128,-36+8*s,62);break
 case 7:
  G(121,-37+6*s,.31,()=>bulb(t));hand(97,4,.21,shade);hand(-76,52,.71,shade);break
 case 8:G(110,22+4*b,.25*sin(t*31),()=>{clock(t);hand(-27,17,.75,shade)});line('M131 -24 l13 -13 M143 -11 l17 -4',5);break
 case 9:
  for(let k of [-1,1])hand(k*84,30+k*25*sin(t*11),k*1.15,shade)
  shape('M-96 37 Q-143 60 -174 32 L-159 56 L-175 68 Q-136 85 -82 52Z',red)
  line('M-83 51 Q-9 111 87 53',16,ink);line('M-83 51 Q-9 111 87 53',9,red)
  for(let i=0;i<3;i++)G(-139-24*fract(t*2+i*.3),-14+i*18,0,()=>line('M0 0 h-23',4));break
 case 10:
  G(99,-38+11*b,.18*sin(5*t),()=>{cup();hand(-6,34,1.47,shade)},1.05)
  hand(-104,-18+15*s,-.7,shade);break
 case 11:
  for(let k of [-1,1])hand(48*k,85+2*s,3.13,shade,.96)
  for(let j=0;j<3;j++){let z=fract(t*.35+j/3);c.globalAlpha=sin(z*PI);txt('z',92+45*z,-42-125*z,20+20*z)}c.globalAlpha=1;break
 case 12:
  G(116,-20+10*b,.2+.12*s,()=>{card(true);hand(-16,28,.64,shade)},.93);hand(-106,-8+10*b,-.87,shade);break
 }
 if([7,10,12].includes(id))for(let j=0;j<4;j++)star((j%2?-1:1)*(100+25*sin(j*5)),j<2?-101:-67,9+4*sin(t*5+j),.3*s)
}

function scene(t,burst){
 c.fillStyle=grad(0,540,'#09091c','#23132d','#421e32');c.fillRect(0,0,680,540)
 for(let j=0;j<76;j++){
 let x=rnd(j)*680,y=rnd(j+99)*360,r=.45+1.05*rnd(j+15)
 c.globalAlpha=.45+.28*sin(t*1.9+j);E(x,y,r,r,'#ffebcd')
 if(j%13===0)line('M'+(x-4)+' '+y+' h8 M'+x+' '+(y-4)+' v8',1,'#fff4cd')
 }
 c.globalAlpha=1
 for(let i=0;i<2;i++){
 let col=i?'#100e20':'#211329'
 for(let j=0;j<20;j++){
 let x=j*37+8*i,h=35+abs(x-340)*(.25+.44*rnd(j+20*i))+(1-i)*55
 G(x,425,0,()=>shape('M0 -100 L-19 -54 L-10 -58 L-25 -30 L-13 -34 L-32 0 H32 L13 -34 L24 -30 L10 -58 L18 -54Z',col,null),h/137,h/100)
 }}
 shape('M0 389 Q340 364 680 389 V540 H0Z',grad(370,540,'#191022','#090917'),null)
 c.save();c.globalAlpha=.31+.44*burst
 glow(340,314,240+105*burst,'#ff370a')
 G(340,423,0,()=>glow(0,0,235+60*burst,'#ff7120'),1,.17);c.restore()
 for(let j=0;j<12;j++)E(110+460*rnd(j+30),407+48*rnd(j+20),4+18*rnd(j),1,'#ff916225')
}
function embers(t,delay,h,power){
 for(let j=0;j<42;j++){
 let u=fract(t*(.41+.53*rnd(j))+rnd(j+70)),k=j%2?1:-1
 let x=340+k*(74+u*(55+116*rnd(j+31)))+18*sin(6*u+j)
 let y=412-u*(281+155*rnd(j+50))
 c.save();c.globalAlpha=sin(PI*u)*(.15+.85*h)
 c.shadowColor='#ff5910';c.shadowBlur=11
 E(x,y,1+2*rnd(j),2+6*rnd(j+19),j%3?'#ff9427':'#fff4b5',null,1,.42*k+.35*sin(j+5*u))
 c.restore()
 }
 if(delay>0&&delay<1.1){
 let f=delay/1.1
 for(let j=0;j<28;j++){
 let a=j*2.4,d=(1-(1-f)**3)*(134+196*rnd(j))*(.53+.47*power)
 G(340+d*cos(a),318+.58*d*sin(a)-120*f,a,()=>{
 c.globalAlpha=sin(PI*f);shape('M-22 0Q12 -6 13 0Q11 5 -22 0','#ffbd40',null)
 },.2+rnd(j))
 }}
}

function draw(id,t,dt=-1,n=20,pat=-1,clean=false,total=20){
 const meal=dt>=0,energy=cl(n/20),feeding=meal&&n>0,pet=pat>=0&&pat<1.55
 const qty=min(5,Math.ceil(n/4)),eating=feeding&&dt<2.42
 const q=eating?fract(dt/2.42*qty):0,bite=eating?bell(q,.63,.175):0,chew=eating?bell(q,.89,.105):0
 const delay=dt-3.1,wind=feeding?bell(dt,2.93,.21):0
 const burst=feeding?smooth(delay/.18)*(1-smooth((delay-1.78)/1.1)):0

 const kick=feeding&&delay>0?sin(delay*21)*exp(-delay*3):0,hot=burst*(.22+.78*energy)
 const pop=burst>.06
 if(meal)id=!n?3:eating?4:dt<3.13?3:n===total?10:12
 let sleep=id===11,run=id===9,sad=id===0,joy=[6,10,12].includes(id)&&!pop
 const f=sin(3*t),g=sin(5*t),rest=sin(1.87*t),bop=abs(sin(t*6))
 let size=sad?.88:sleep?.89:1,dy=(sad?11:0)+(sleep?-6:id===14?-32:0)
 let sx=1+.02*f,sy=1-.025*f,x=340,y=316+dy
 if(joy&&!eating){let h=max(0,sin(t*5));y-=34*h*h;sy+=.08*h;sx-=.04*h}
 if(run){x+=16*sin(t*2);y-=18*abs(sin(t*11));sy+=.04*bop}
 if(id===1)x+=6*sin(t*30)*max(0,g)
 if(id===2){x+=1.8*sin(22*t);sy+=.035*max(0,sin(6*t))}
 if(id===3&&!meal){y+=6*sin(8*t);sx+=.05*bop}
 if(sleep||sad){sy=1+.046*rest;sx=1-.02*rest}
 let tilt=sleep?-.16:id===5?.15*sin(2.3*t):run?.21:.044*g
 if(eating){y+=10*chew-9*bite;sy+=bite*.045-chew*.12;sx+=chew*.11;tilt=-.09*bite+.085*chew}
 if(feeding){
  y+=wind*39-hot*14-kick*9
  sy+=-wind*.4+hot*.045+kick*.09
  sx+=wind*.27+hot*.09-kick*.16
  size+=.115*hot
  tilt*=1-burst
 }
 if(pet){y-=24*abs(sin(pat*7));tilt+=.12*sin(pat*10)}
 if(!clean)scene(t,burst)
 G(0,0,0,()=>{
 if(!clean){
  E(340,422,130-(316-y)*.45,12,'#75382020');E(340,419,92,7,'#672a271c')
  if(feeding&&dt<2.5)for(let j=0;j<qty-Math.floor(dt/2.42*qty)-1;j++)log(527+(j%2)*39,399-Math.floor(j/2)*22,.12*sin(j*6),.52)
 }
 if(id===14)log(340,397,.04,1.86)
 if(sleep)G(340,395,-.02,()=>shape('M-121 -9 Q-146 -44 -112 -38 Q-31 -16 108 -39 Q140 -42 123 -6 Q139 34 113 28 Q36 19 -99 31 Q-146 34 -121 -9Z','#a2c8bc'))
 if(feeding && dt<5.98)embers(t,delay,burst,energy)
 G(x,y,tilt,()=>{
 let col=eating?12:id
 fireBody(t,col,hot)
 if(wind>.32){line('M-46 3 l15 6 -14 5 M45 3 l-15 6 14 5',5);E(0,27,5,4,ink);cheek(-56,25);cheek(56,25)}
 else expression(id,t,eating?9*(1-q):id===4?sin(t*4)*5:id===5?4:0,eating,bite,pet,pop)
 if(wind<.32)pose(id,t,pop,pet,bite,eating,chew,hot)
 else for(let k of [-1,1])hand(40*k,54,-k*.65,palette[id][2])
 if(eating){
  const r=cl(q/.79),h=smooth(r),shrink=1-smooth((q-.57)/.25)
  if(shrink>.003)log(183*(1-h),42*(1-h)+34-23*sin(PI*r),-.09+1.05*(1-h),.61*shrink)
  if(q>.7)for(let i=0;i<8;i++){
   let z=cl((q-.7)/.3)
   E((i%2?-1:1)*(19+40*z*rnd(i)),36-32*sin(PI*z)*rnd(i+9)+26*z,3*(1-z),4*(1-z),'#ab5426',null,1,i)
  }
 }
 },size*sx,size*sy)
 })
}

export function renderDom(canvas,state,t,meal,correct,total,pat,home){
 c=canvas.getContext('2d')
 c.setTransform(1,0,0,1,0,0)
 c.clearRect(0,0,canvas.width,canvas.height)
 c.lineJoin=c.lineCap='round'
 const action=meal<0?0:1-smooth((meal-5.6)/.65)
 const scale=canvas.width/(home?680:370+110*action)
 c.setTransform(scale,0,0,scale,canvas.width/2-340*scale,canvas.height/2-(home?253:266-28*action)*scale)
 draw(state,t,meal,correct,pat,!home,total)
}
