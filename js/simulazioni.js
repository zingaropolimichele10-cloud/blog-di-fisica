// Laboratori didattici: controlli, calcoli e rappresentazioni schematiche.
function makeLab(el,type){
const settings={
hydro:['Profondità (m)',0,10,2,.1,x=>'Pressione relativa: '+(9.81*x).toFixed(2)+' kPa'],
venturi:['Rapporto A₂/A₁',.2,1,.5,.05,x=>'Velocità: '+(2/x).toFixed(2)+' m/s · Δp: '+(.5*((2/x)**2-4)).toFixed(2)+' kPa'],
torricelli:['Profondità del foro (m)',0,5,2,.1,x=>'Velocità: '+Math.sqrt(19.62*x).toFixed(2)+' m/s'],
poiseuille:['Raggio (mm)',1,5,2,.1,x=>'Portata relativa a R = 1 mm: '+(x**4).toFixed(1)+' volte'],
thermal:['Temperatura (°C)',-100,200,20,1,x=>(x+273.15).toFixed(2)+' K · Barra di alluminio: '+(1+23e-6*x).toFixed(6)+' m'],
gaslaw:['Volume (L)',1,5,2,.1,x=>'Pressione isoterma: '+(200/x).toFixed(1)+' kPa'],
molecules:['Temperatura (K)',100,700,300,10,x=>'vqm azoto: '+Math.sqrt(3*8.314*x/.028).toFixed(0)+' m/s'],
isobar:['Temperatura (K)',150,600,300,10,x=>'Volume: '+(2*x/300).toFixed(2)+' L'],
isochor:['Temperatura (K)',150,600,300,10,x=>'Pressione: '+(100*x/300).toFixed(1)+' kPa'],
brownian:['Temperatura del modello (K)',100,700,300,10,x=>'Agitazione relativa: '+Math.sqrt(x/300).toFixed(2)]
};
const [label,min,max,val,step,calc]=settings[type];
el.innerHTML='<small>MINI LABORATORIO · Esplora la legge</small><p><label>'+label+'<input type="range" min="'+min+'" max="'+max+'" value="'+val+'" step="'+step+'"></label></p><p>Valore: <span></span></p><output></output><canvas width="600" height="230" aria-label="Rappresentazione schematica del laboratorio"></canvas><small>Schema didattico, dimensioni e velocità grafiche non in scala.</small>';
const input=el.querySelector('input'), canvas=el.querySelector('canvas'),c=canvas.getContext('2d');
const particles=Array.from({length:35},()=>({x:30+Math.random()*240,y:30+Math.random()*160,vx:(Math.random()-.5)*3,vy:(Math.random()-.5)*3}));
let brown={x:300,y:115},trail=[];
function update(){el.querySelector('span').textContent=input.value;el.querySelector('output').textContent=calc(+input.value);if(!['molecules','brownian'].includes(type))draw()}
function rect(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
function line(points,color='#28665a',width=3){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
function draw(){const x=+input.value;c.clearRect(0,0,600,230);rect(0,0,600,230,'#edf3ef');c.font='15px system-ui';c.fillStyle='#24342e';
if(type==='hydro'||type==='torricelli'){const h=type==='hydro'?170:30+28*x;rect(45,200-h,150,h,'#8bd2dd');line([[45,20],[45,200],[195,200],[195,20]]);if(type==='hydro'){dot(110,30+17*x,8,'#c36b28');line([[210,30],[210,200]],'#555',1)}else{let points=[];for(let t=0;t<=.8;t+=.025){points.push([195+Math.sqrt(19.62*x)*35*t,175+30*9.81*t*t/2]);if(points.at(-1)[1]>225)break}line(points,'#3596b2',5)}}
else if(type==='venturi'||type==='poiseuille'){const narrow=type==='venturi'?65*Math.sqrt(x):12*x;line([[20,45],[170,45],[250,115-narrow],[580,115-narrow]]);line([[20,185],[170,185],[250,115+narrow],[580,115+narrow]]);for(let i=-2;i<=2;i++){line([[25,115+i*25],[170,115+i*25],[250,115+i*narrow/3],[575,115+i*narrow/3]],'#3596b2',2)}}
else if(type==='thermal'){rect(40,85,220,35,'#9bada4');rect(40,145,220+(.3*x),35,'#c78542');c.fillStyle='#24342e';c.fillText('A 0 °C',40,75);c.fillText('Dilatazione amplificata',40,135)}
else if(type==='brownian'){if(!matchMedia('(prefers-reduced-motion: reduce)').matches){brown.x=Math.max(15,Math.min(585,brown.x+(Math.random()-.5)*8*Math.sqrt(x/300)));brown.y=Math.max(15,Math.min(215,brown.y+(Math.random()-.5)*8*Math.sqrt(x/300)));trail.push([brown.x,brown.y]);if(trail.length>250)trail.shift()}line(trail,'#7c9a91',1);dot(brown.x,brown.y,10,'#c78542')}
else{const w=type==='gaslaw'?80+x*65:type==='isobar'?60+x*.5:300;line([[20,15],[20,215],[w,215],[w,15],[20,15]]);for(const p of particles){const speed=type==='gaslaw'?1:Math.sqrt(x/300);if(!matchMedia('(prefers-reduced-motion: reduce)').matches){p.x+=p.vx*speed;p.y+=p.vy*speed}if(p.x<26||p.x>w-6)p.vx*=-1;if(p.y<21||p.y>209)p.vy*=-1;p.x=Math.max(26,Math.min(w-6,p.x));p.y=Math.max(21,Math.min(209,p.y));dot(p.x,p.y,4,'#28665a')}if(type!=='molecules'){c.fillStyle='#24342e';c.fillText('Gas nel recipiente',w+10,100)}}}
input.addEventListener('input',update);update();if(['molecules','brownian','gaslaw','isobar','isochor'].includes(type)){const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting});let visible=false;observer.observe(canvas);function frame(){if(visible)draw();requestAnimationFrame(frame)}frame()}
}
