let c,pi=Math.PI,tau=pi*2,{sin,cos,abs,max,min,pow}=Math,clamp=x=>min(1,max(0,x)),wine='#85183b',cream='#fff4c9',teal='#007f7a'
function path(d,f,s,w=1){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}}
function oval(x,y,a,b,f,r=0){c.beginPath();c.ellipse(x,y,a,b,r,0,tau);c.fillStyle=f;c.fill()}
function line(d,s,w=4){path(d,null,s,w)}
function group(x,y,r,fn,sx=1,sy=sx){c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);fn();c.restore()}
function grad(y,h,...cols){let g=c.createLinearGradient(0,y,0,h);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');oval(x,y,r,r,g)}
function star(x,y,r,a=0){group(x,y,a,()=>path('M0 -1 Q.15 -.14 1 0 Q.14 .15 0 1 Q-.16 .14 -1 0 Q-.14 -.16 0 -1','#ffe077'),r)}
function heart(x,y,r){group(x,y,0,()=>path('M0 1 C-2 -.3 -.65 -1.6 0 -.62 C.65 -1.6 2 -.3 0 1','#ff6682'),r)}
function text(s,x,y,size,col){c.textAlign='center';c.font='bold '+size+'px system-ui';c.fillStyle=col;c.fillText(s,x,y)}
function drop(x,y,s){group(x,y,0,()=>{path('M0 -16 Q-18 9 0 10 Q18 9 0 -16',grad(-14,10,'#affaff','#239af6'));oval(-3,2,2,4,'white',.3)},s)}
function wood(x,y,r,s){group(x,y,r,()=>{path('M-27 -13 H27 Q38 0 27 13 H-27 Q-38 0 -27 -13',grad(-13,13,'#efad57','#af5629','#783519'));line('M-25 -6 h18 m7 0 h17 M-18 4 h26 M-5 9 h21','#733114',2);oval(25,0,10,13,'#7f381c');oval(25,0,8,11,'#ffce83');oval(25,0,5,7,'#b76935');oval(25,0,3,5,'#ffcb79')},s)}
function prop(id,t){
 if(id===1||id===12){path('M-30 -38 Q-30 -46 -22 -46 H22 Q30 -46 30 -38 V35 Q30 43 22 43 H-22 Q-30 43 -30 35Z',grad(-45,44,'#fffef5','#ffe7bb'),'#ffd9a6',2);line(id===1?'M-13 -16 L13 12 M13 -16 L-13 12':'M-17 0 L-5 12 L18 -16',id===1?'#f04740':teal,10)}
 if(id===8){for(let k of [-1,1]){oval(29*k,-32,17,10,'#21c9bc',k*.75);line('M'+k*20+' 30 l'+k*6+' 10',teal,7)}oval(0,0,40,40,teal);oval(0,0,33,33,cream);line('M0 -18 V0 L-14 6',wine,5);line('M0 0 L'+24*sin(5*t)+' '+(-24*cos(5*t)),'#fb6047',2);oval(0,0,4,4,wine)}
 if(id===7){glow(0,0,72,'#ffed6999');for(let i=0;i<7;i++)group(0,0,i*.69-2,()=>line('M0 -39 V-49','#ffdf60',5));oval(0,-5,27,31,grad(-34,24,'#fff68a','#ffad00'));line('M-6 23 Q-20 -13 -5 0 Q0 6 6 0 Q20 -13 6 23','white',3);line('M-10 24 H10 M-8 32 H8',teal,7)}
 if(id===10){let gold=grad(-47,43,'#fff083','#ffb200','#db6214');line('M-30 -30 Q-65 -37 -43 -6 L-12 10 M30 -30 Q65 -37 43 -6 L12 10','#ffb21a',9);path('M-35 -40 H35 Q32 8 7 10 L7 24 L24 31 H-24 L-7 24 V10 Q-32 8 -35 -40',gold);line('M-35 -40 H35','#fff295',6);star(0,-16,16);line('M-24 34 H24','#ab491d',9)}
}
function draw(id,t,meal,n,pat,mini,total){
 const eat=meal>=0,pet=pat>=0&&pat<1.45&&!eat
 let energy=clamp(n/Math.max(total,1)), burst=eat&&n?clamp((meal-2.12)*3)*clamp((5.5-meal)/1.7):0,power=burst*(.18+.82*energy)
 let hungry=eat&&n>0&&meal<2.12,phase=hungry?clamp(meal/2.12):0,count=Math.min(5,Math.ceil(n/4))
 let bite=phase*count%1,chew=hungry?sin(pi*clamp((bite-.61)/.39)):0
 let mood=eat?(n?(hungry?14:12):3):id
 let u=sin(t*3),slow=sin(t*1.9),p=sin(t*6),b=abs(sin(t*4)),worry=[0,1,2,8].includes(mood),sleep=mood===11,run=mood===9
 let joy=[6,10,12].includes(mood),jump=joy?pow(max(0,sin(t*4)),2)*27:run?b*18:0
 if(pet)jump+=abs(sin(pat*7))*19*(1-pat/1.45)
 let x=260+(mood===1?5*sin(t*28)*pow(max(0,u),3):run?10*slow:0),y=264-jump+(sleep?36:0)+(mood===0?15:0)+slow*(sleep?3:4)+chew*7-power*17
 let size=(mood===0?.89:sleep?.76:mood===2?.94:1)+power*.11
 let tilt=(sleep?-.25:mood===5?-.12+.07*slow:run?.18:mood===0?-.08:mood===8?.05*sin(23*t):.035*u)+(pet?.16*sin(pat*7):0)

 if(sleep){oval(260,365,126,31,grad(334,398,'#18c8bc','#075357'));oval(260,358,121,23,'#1eb2a6');for(let i=0;i<3;i++){let a=(t*.28+i/3)%1;c.globalAlpha=sin(pi*a);text('z',348+28*a+7*sin(a*7),263-110*a,18+17*a,cream)}c.globalAlpha=1}
 if(power>0){
 glow(260,220,280,'#ffad33a0')
 for(let i=0;i<13;i++){let a=i*2.4,q=.5+.48*sin(t*6+i*3.1)
 group(x+sin(a)*(94+45*power),y+60-30*q,.48*sin(a),()=>path('M-38 0 Q-46 -72 10 -140 Q-3 -98 27 -58 Q49 5 0 17Z',grad(0,-138,'#ffbb14','#ff5a16','#ff266200')),(.65+q)*power,(.55+q)*power*1.32)}
 }
 if(!mini||power>0)for(let i=0;i<8+Math.round(power*55);i++){let a=i*77.32,q=(t*(.36+power*.42)+i*.43)%1;c.globalAlpha=sin(q*pi);oval(x+(i%2?-1:1)*(85+sin(a)*32+q*(60+72*power)),y+68-q*(305+42*power),2+power*2,4+power*5,i%2?'#ff8b30':'#ffdf60',sin(a)*.7)}c.globalAlpha=1
 group(x,y,tilt,()=>{
 const skin=grad(-50,106,'#ffcc38','#ff811d','#f23944')
 for(let k of [-1,1]){
 let angle=run?sin(t*12)*k:joy?k*.62:.27*k
 if(!sleep)group(k*(joy?62:47),80+(run?k*13*sin(t*12):0),angle,()=>{oval(0,0,19,31,skin);oval(0,18,17,11,'#ee4635')})
 if(mood===4||mood===2||sleep||(mood===5&&k===1))continue
 let raised=joy||mood===3||mood===8,propHand=k===1&&[1,7,8,10,12].includes(mood)
 let ax=propHand?126:raised?126:110,ay=propHand?-30+7*u:raised?-35+12*p:45+5*slow
 if(run){ax=120;ay=37*k*sin(t*12)}
 if(hungry){ax=117;ay=44-31*chew}
 line('M'+k*78+' 36 Q'+k*114+' 62 '+k*ax+' '+ay,skin,23)
 if(propHand)group(ax+9,ay-23,mood===8?.15*sin(t*20):.18+.11*u,()=>prop(mood,t))
 if(mood!==6||k<0)oval(k*ax,ay,17,18,grad(ay-18,ay+18,'#ffb835','#f45520'))
 if(mood===6&&k>0)group(120,-18+7*p,-.15+.07*u,()=>{path('M-17 24 L-15 -8 Q4 -17 4 -41 Q20 -52 20 -19 H30 Q48 -19 39 12 Q35 29 12 27Z',grad(-42,25,'#ffda52','#ff701c'));line('M22 -4 h16 M22 8 h14','#ed571f',3)})
 }
 let tipX=66+10*slow,tipY=-182+9*u-9*power
 if([0,2,11].includes(mood)){tipY=-128+6*slow;tipX=84}
 let body=grad(tipY,95,mood===0?'#ed8659':'#ed1947','#ff5442','#ff9a1e','#ff6821')
 group(0,0,0,()=>{
 path('M-97 8 C-114 -44 -73 -62 -89 -96 Q-70 -86 -65 -66 C-74 -164 '+(tipX+16)+' -102 '+(tipX-42)+' '+tipY+' C'+(tipX+31)+' '+(tipY-3)+' '+(tipX+32)+' -115 49 -82 Q33 -63 66 -54 Q83 -51 79 -81 C127 -30 92 -33 100 3 C112 125 -108 127 -97 8Z',body)
 path('M-44 -66 C-31 -121 39 -90 67 -130 C61 -94 6 -105 -44 -66','#ffb89980')
 path('M-17 -35 C-59 -98 3 -79 15 -121 Q17 -98 6 -88 Q26 -88 34 -104 C44 -63 -4 -68 -17 -35Z',grad(-110,-39,'#ffae1c','#fff7a4'))
 path('M-93 0 Q-104 -50 -85 -73 Q-83 -57 -62 -45 L-69 -4Z','#ffad2599')
 },1,1+.022*slow-.045*chew)
 path('M0 -32 C-38 -76 -86 -48 -85 43 Q-81 69 -56 65 Q-30 63 0 83 Q26 65 59 65 Q86 68 86 42 C87 -46 45 -77 0 -32',grad(-52,82,'#ffe476','#fff2a3','#ffd44c'))
 path('M-72 63 Q-24 51 0 78 Q26 52 73 63 Q31 62 0 83 Q-39 59 -72 63','#fff5a1')
 // The hat follows the bend of the flame. Keep the eyes and flashcard unobstructed.
 group(4,tipY*.52,-.13+.04*u,()=>{
  path('M-61 8 Q-28 -96 44 -67 Q78 -57 92 -12 Q67 -31 46 -30 L53 7Z',grad(-70,8,'#ff4244','#b30935'))
  path('M-40 -24 Q-17 -67 30 -63 Q-9 -58 -40 -24','#ff7974')
  line('M-58 6 Q-13 -13 55 4','#fff6dc',21)
  oval(91,-12,15,15,'#fff9e9')
  path('M-36 0 Q-53 -25 -26 -19 L-26 -8 Q-12 -26 -9 -12Z','#00796c')
  oval(-26,-6,6,6,'#ef3347')
 },sleep?.8:.95)
 path('M-83 56 Q-39 86 0 83 Q46 83 85 54 Q73 99 0 100 Q-69 96 -83 56','#c41739')
 line('M-70 79 Q0 118 70 79','#fff3d5',8)
 path('M26 80 L52 74 L69 102 L48 110Z','#df2035')
 line('M48 105 L65 99','#fff4d9',7)
 oval(0,91,5,5,'#ffdc61')
 let blink=clamp((abs((t+.6)%3.4-1.7)-.04)*12)
 for(let k of [-1,1]){
 let ex=36*k,ey=mood===0?8:1
 oval(59*k,27,13,6,'#ff9059',-.15*k)
 if(!sleep)group(ex,-27+(worry?6:0),k*(worry?.45:mood===3||run?-.5:.04),()=>line('M-11 0 Q0 -7 11 0',wine,5))
 group(ex,ey,0,()=>{
 if(sleep||mood===2||mood===10||pet||blink<.06||(mood===6&&k===-1))line(sleep||mood===2?'M-17 0 Q0 19 17 0':'M-17 6 Q0 -14 17 6',wine,6)
 else group(0,0,0,()=>{oval(0,0,20,22,'#fffdf0')
 let px=mood===5?6:mood===4?sin(t*4)*6:hungry?6*(1-bite):-k*2,py=mood===5?-5:mood===4||hungry?6:2
 oval(px,py,15,17,grad(-14,18,'#671135','#d92739'));oval(px+5,py-8,5.3,5.3,'white');oval(px-6,py+6,2,2,'#ffd3a3')
 if(mood===0)path('M-21 2 Q0 8 21 -1 L21 -23 H-21Z','#ffe989')
 },1,blink)
 if(mood===4){c.strokeStyle=teal;c.lineWidth=5;c.beginPath();c.arc(0,1,28,0,tau);c.stroke()}
 })
 }
 if(mood===4)line('M-8 1 Q0 -6 8 1',teal,5)
 if(hungry){oval(0,34,16+7*chew,4+16*sin(pi*clamp((bite-.16)/.68)),wine);if(bite>.82)oval(0,49,8,3,'#ec6749')}
 else if(mood===1||mood===5||mood===8)oval(0,35,7,9+3*u,wine)
 else if(joy||[4,7,9].includes(mood)||pet){path('M-21 30 Q0 39 21 30 Q18 56 0 57 Q-18 56 -21 30',wine);path('M-13 50 Q0 39 13 50 Q0 64 -13 50','#ff526b')}
 else line(worry?'M-10 43 Q0 29 10 43':'M-13 33 Q0 49 13 33',wine,4)
 if(mood===1||mood===8)drop(78,-37+5*u,.95)
 if(mood===2){let q=t*.6%1;drop(46,11+49*q,1-q*.6);for(let k of [-1,1])oval(k*29,75,20,21,skin)}
 if(mood===5){oval(43,47,15,15,skin);text('?',104,-62+6*u,58,'#56edce')}
 if(sleep)for(let k of [-1,1])oval(k*49,78,20,17,skin)
 if(mood===4)group(0,63+3*u,0,()=>{path('M0 3 Q-25 -14 -71 -11 L-62 37 Q-23 34 0 45 Q27 34 62 37 L71 -11 Q30 -13 0 3','#078b7e');line('M-68 -13 Q-30 -20 0 0 Q30 -20 68 -13',cream,9);line('M0 6 V39','#075e60',4);for(let k of [-1,1])oval(66*k,16,14,17,skin)})
 if(hungry){let f=clamp(bite/.83),r=1-pow(1-f,3)
 wood(168*(1-r),34+33*(1-r)-59*sin(pi*f),.9*(1-r),1.1*(1-pow(f,5)))
 if(bite>.75)for(let k=0;k<6;k++)oval(28*cos(k)*chew,38+20*sin(k)*chew,2,3,'#bf6826')}
 },size,size)
 if(mood===9)group(0,73,0,()=>{line('M-25 -12 L0 13 L25 -12','#156884',9);oval(0,15,17,17,'#ffbf37');text('7',0,21,17,'#773316')})
 if(pet)for(let i=0;i<3;i++){let q=clamp(pat-.15*i);heart(x+60*(i-1),y-122-q*93,14*sin(pi*q))}
 if(joy||mood===7||mood===3)for(let i=0;i<5;i++)star(x+(i%2?1:-1)*(105+18*sin(i*5)),y-84+58*cos(i*5),8+5*sin(t*5+i),slow*.22)
 if(burst)for(let i=0;i<Math.ceil(8+energy*42);i++){let q=clamp((meal-2.12-i*.009)/1.74),a=i*7.51,v=80+100*energy+41*cos(i)
 c.globalAlpha=sin(pi*q);star(x+cos(a)*q*v*1.45,146+sin(a)*q*v*1.25-155*q+225*q*q,4+5*energy,a+t*3)}
 c.globalAlpha=1
}
function winter(t){
 for(let j=0;j<2;j++)for(let i=0;i<8;i++){
  group(28+89*i,185+25*j+25*sin(i*3+j),0,()=>{
   path('M0 -92 L-44 0 L-28 -6 L-62 64 L-39 59 L-81 134 H81 L39 59 L62 64 L28 -6 L44 0Z',j?'#17505a':'#24616a')
  },.78+j*.3)
 }
 oval(310,420,520,132,'#9ed3d6')
 oval(230,450,460,144,'#f0f7ed')
 group(455,0,0,()=>{
  path('M-17 270 H17 V321 H-17Z','#784233')
  for(let i=2;i>=0;i--)group(0,51+i*62,0,()=>{
   path('M0 0 Q-29 64 -81 86 Q-37 106 0 99 Q41 106 81 86 Q31 58 0 0',grad(0,100,'#3ab08c','#057362','#014d45'))
   path('M0 0 Q-12 29 -42 53 Q-23 55 -18 46 Q-4 57 5 41 Q19 54 42 53 Q17 36 0 0','#f5fff4')
   line('M-46 62 Q-9 117 57 71','#fcca64',2.5)
   for(let k=0;k<5;k++){let x=-43+k*22,y=86-x*x*.009
    let col=['#ff4347','#ffdc60','#fef0cd'][(k+i)%3]
    glow(x,y,14+5*sin(t*3+k+i),col+'8a');oval(x,y,5,6,col);oval(x-1,y-2,1.6,1.6,'#fff')}
  },.88+i*.39,.98+i*.09)
  glow(0,46,47+6*sin(3*t),'#ffc12d98')
  path('M0 15 L8 35 L31 36 L13 51 L18 73 L0 61 L-18 73 L-13 51 L-31 36 L-8 35Z','#ffcf47','#fff0a4',3)
  star(-3,39,10)
 })
 for(let k=0;k<3;k++)group(362+77*k,309+12*cos(k*4),.07*sin(k*9),()=>{
  c.fillStyle=['#a71638','#ed9d28','#cf2347'][k];c.fillRect(-35,-32,70,60)
  c.fillStyle='#ffe5a0';c.fillRect(-6,-32,12,60);c.fillRect(-35,-22,70,8)
  line('M0 -32 Q-28 -58 -26 -41 Q-25 -32 0 -32 Q23 -59 23 -42 Q22 -32 0 -32','#ffdc79',5)
 },k===1?.78:1)
 for(let i=1;i<=55;i++)oval((i*97+11*sin(i+t))%640,(i*47+t*(11+i%13))%380,1+i%3,1+i%3,'#ffffffa0')
 oval(211,335,105,13,'#50778542')
}
export function renderDom(canvas,state,t,meal,correct,total,pat,scene){
 c=canvas.getContext('2d')
 c.setTransform(1,0,0,1,0,0)
 c.clearRect(0,0,canvas.width,canvas.height)
 c.lineCap=c.lineJoin='round'
 if(scene){
  c.scale(canvas.width/640,canvas.height/380)
  winter(t)
  group(-16,6,0,()=>draw(state,t,meal,correct,pat,false,total),.88)
 }else{
  const scale=canvas.width/(meal>=0?500:405)
  c.setTransform(scale,0,0,scale,canvas.width/2-260*scale,canvas.height/2-224*scale)
  draw(state,t,meal,correct,pat,true,total)
 }
}

