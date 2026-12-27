
const $=s=>document.querySelector(s),id=s=>document.getElementById(s),clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const DAY=86400000, start=Date.UTC(2019,0,1), end=(Date.UTC(2026,11,26)-start)/DAY
const date=(d,full=true)=>new Date(start+d*DAY).toLocaleDateString('en-US',{month:'short',day:'numeric',year:full?'numeric':undefined,timeZone:'UTC'})
const money=n=>n==null?"—":n>=1000?'$'+(n/1000).toFixed(2).replace(/0$/,'')+'B':'$'+n+'M'
const sectors=[
['Silicon photonics','Semiconductors',-.18,.10,[1,2]],['Chip design','Semiconductors',-.62,-.49,[0,6]],['AI infrastructure','AI & compute',.20,.65,[0,3]],['Cloud','Infrastructure',.08,-.60,[2,4]],['Cybersecurity','Security',-.68,.43,[3,5]],['Enterprise software','Software',.63,.28,[4,7]],['Robotics','Industrial tech',-.06,-.19,[1,10]],['Fintech','Financial technology',.63,-.50,[4,5]],['Digital health','Healthcare tech',-.34,.76,[5]],['Communications','Telecom',-.86,-.04,[0]],['Power systems','Energy tech',.83,.72,[2]],['Marketplaces','Consumer internet',.38,-.12,[7]]]
let seed=7264
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const deals=[],buyers='Aster Helio Core Axiom Relay Tidal Slate Hexa Verve Vale Mira Alto Ember Halo Cove Nyx Flux Opal'.split(' '),targets='Luma Optix Prism Vector Solis Sable Loom Reef Ion Solace Forge Vela Meridian Kyro Coral Mesa Argo Arden Nimbus Echo Coda'.split(' ')
for(let i=0;i<sectors.length;i++){
 for(let d=-730;d<=end;d++){
 if(d>end-180)continue
 const p=(.12+.07*Math.sin(d/161+i*2)+.025*Math.sin(d/37+i))*(i>=8||i===6?.45:1)
 if(rand()<p)deals.push({i,d,v:10+Math.floor(rand()**3*1420),n:buyers[Math.floor(rand()*18)]+' / '+targets[Math.floor(rand()*21)]})
 }
 const counts=[[12,8],[18,12],[11,8],[16,12],[9,10],[10,9],[4,5],[13,9],[3,5],[4,6],[3,4],[3,4]][i]
 counts.forEach((count,k)=>{for(let j=0;j<count;j++){
 const selected=!i&&!k
 deals.push({i,d:end-90*k-Math.floor((j+.35)*90/count),v:selected?[820,410,275,480,635,310,270,520,130,250,300,400][j]:25+Math.floor(rand()**2*990),n:buyers[(j+i*3+2*k)%18]+' / '+targets[(j+i*7+k)%21]})
 }})
}
const safe=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const secBase='https://www.sec.gov/Archives/edgar/data/'
const filing=path=>/^\d+\/\d{18}\/[a-zA-Z0-9_.-]+$/.test(path)?'<a target="_blank" rel="noopener noreferrer" href="'+secBase+path+'">SEC ↗</a>':''
const actual=reviewed.map(([when,i,buyer,target,v,basis,path,question])=>({d:(Date.parse(when)-start)/DAY,i,n:buyer+' / '+target,v,basis,path,question})).sort((a,b)=>b.d-a.d)
let real=true
const firstDay=() => real?(Date.UTC(2024,0,1)-start)/DAY:0
const lastDay=() => !real?end:Math.max(end,typeof research==='undefined'?0:(Date.parse(research.scanned)-start)/DAY)
deals.sort((a,b)=>b.d-a.d)
let day=end,span=90,sel=0,value=false,rows=[],playing=0,frame=0
const measure=list=>value?list.reduce((s,r)=>s+r.v,0):list.length
const pct=x=>x==null?'New':(x>0?'+':'')+Math.round(100*x)+'%'
function update(){
 rows=sectors.map((s,i)=>{
 const raw=(real?actual:deals).filter(r=>r.i===i&&r.d<=day&&r.d>day-span*2),list=raw.filter(r=>r.d>day-span),now=measure(list),prev=measure(raw.slice(list.length))
 return {i,list,now,prev,delta:prev?now/prev-1:now?null:0,total:list.reduce((a,r)=>a+r.v,0)}
 })
 id('range').value=day;id('date').textContent=date(day);id('range').setAttribute('aria-valuetext',date(day))
 id('height').textContent='Height · '+(value?'Deal value':'Deal count')
 id('change').textContent=(span===365?'1Y':span+'D')+' change'
 document.querySelectorAll('#years button').forEach(b=>b.classList.toggle('on',+b.textContent===new Date(start+day*DAY).getUTCFullYear()))
 sync()
 if(route==='atlas'){inspect();terrain()}
}
function inspect(){
 let r=rows[sel];id('sector').value=sel;id('title').textContent=sectors[sel][0]
 id('stats').innerHTML='<div><strong>'+r.list.length+'</strong><small>Deals</small></div><div title="Previous period: '+(value?money(r.prev):r.prev+' deals')+'"><strong class="'+(r.delta<0?'negative':'positive')+'">'+pct(r.delta)+'</strong><small>'+(value?'Value':'Deals')+' vs prior</small></div><div><strong>'+money(r.list.some(t=>t.v!=null)?r.total:null)+'</strong><small>Disclosed</small></div>'
 id('all').textContent=real?'View sample transactions ↗':'View transactions ↗'
 id('recent').innerHTML=r.list.slice(0,3).map(t=>'<div class="row deal"><span>'+t.n+(real?' '+filing(t.path):'')+'</span><span>'+money(t.v)+'</span></div>').join('')||'<p class="muted">No records in this window</p>'
 id('charttitle').textContent=value?'Disclosed value ($M)':'Deal count'
 const bins=6,arr=Array.from({length:bins},(_,j)=>{let a=day-span+1+Math.floor(j*span/bins),b=day-span+Math.floor((j+1)*span/bins);return {a,b,n:measure(r.list.filter(t=>t.d>=a&&t.d<=b))}})
 const max=Math.max(2,...arr.map(t=>t.n)),step=Math.ceil(max/3),svg=id('bars')
 svg.setAttribute('viewBox','0 0 320 140');svg.setAttribute('preserveAspectRatio','none')
 svg.innerHTML='<defs><linearGradient id="bar" x2="0" y2="1"><stop stop-color="#49f5ff"/><stop offset="1" stop-color="#038495"/></linearGradient></defs>'+[0,1,2,3].map(i=>'<path stroke="#273e4b" d="M40 '+(114-i*34)+'h278"/><text x="34" y="'+(118-i*34)+'" text-anchor="end" fill="#a9bdc9" font-size="12">'+step*i+'</text>').join('')+arr.map(({a,b,n},j)=>'<g><title>'+date(a)+' – '+date(b)+' · '+(value?money(n):n+' deals')+'</title><rect x="'+(50+j*46)+'" y="'+(114-34*n/step)+'" width="27" height="'+34*n/step+'" rx="1" fill="url(#bar)"/><text x="'+(63+j*46)+'" y="134" text-anchor="middle" fill="#c5d5de" font-size="11">'+date(a,false)+'</text></g>').join('')
 svg.setAttribute('aria-label',arr.map(t=>date(t.a)+': '+t.n).join(', '))
}
// Orthographic point cloud. The grid is sampled from a radial surface at fixed sector coordinates.
const canvas=$('canvas'),ctx=canvas.getContext('2d'),map=id('map')
let w,h,angle=-.14,tilt=.43,zoom=1,anchors=[],grid=[],N=0,drag=null,hover=-1
const labels=sectors.map(([s,g],i)=>{
 const b=document.createElement('button');b.className='label';b.textContent=s;b.onclick=()=>select(i);id('labels').append(b)
 id('sector').add(new Option(g+'  /  '+s,i));return b
})
function select(i){sel=i;focusTime=clock;inspect();sync();animate()}
const colors=[[14,91,163],[0,180,222],[10,222,230],[89,244,216],[255,226,136],[255,161,35]]
const sprites=Array.from({length:64},(_,i)=>{
 const c=document.createElement('canvas');c.width=c.height=32;let g=c.getContext('2d'),v=i/63*4.999,k=Math.floor(v),rgb=colors[k].map((a,j)=>Math.round(a+(colors[k+1][j]-a)*(v-k))).join(',')
 const grad=g.createRadialGradient(16,16,0,16,16,16)
 for(let [r,a] of [[0,1],[.24,1],[.32,.68],[.44,.16],[1,0]])grad.addColorStop(r,'rgba('+rgb+','+a+')')
 g.fillStyle=grad;g.fillRect(0,0,32,32);return c
})
// GPU layer: one vertex per light, one draw per frame. Deformation fades to zero at every sector marker.
const layer=document.createElement('canvas')
layer.setAttribute('aria-hidden','true')
layer.style.cssText='position:absolute;inset:0;pointer-events:none'
map.insertBefore(layer,canvas)
canvas.style.position='relative'
function createField(){
 const gl=layer.getContext('webgl',{alpha:true,antialias:false,depth:false})
 if(!gl || !gl.createShader)return null
 const program=gl.createProgram()
 function attach(type,src){
 const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader)
 if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
 gl.attachShader(program,shader)
 }
 attach(gl.VERTEX_SHADER,`
 precision highp float;
 attribute vec2 locationXZ, previousState, nextState;
 attribute vec2 relief;
 uniform vec4 view, lens, timing;
 uniform vec2 focus;
 varying lowp vec3 tint;
 varying lowp float power;
 void main(){
   vec2 data=mix(previousState,nextState,timing.x);
   float h=data.x;
   // Overlapping swells travel in different directions. Keep heat tied to the raw sample.
   float x=locationXZ.x, z=locationXZ.y, t=timing.y;
   float a0=sin(8.*x+5.*z-1.31*t);
   float a1=sin(12.*z-6.*x+.94*t+1.24*a0);
   float a2=sin(25.*x+17.*z-1.83*t+2.*a1);
   float fold=.57*a0+.30*a1+.13*a2;
   float envelope=relief.x*timing.w;
   float lift=h*(1.-h)*envelope*(.32*fold);
   float surface=h+lift;
   float ridge=sin(47.*surface+4.*x+1.65*a1-1.1*t);
   float silk=smoothstep(.72,1.,ridge)*envelope;
   vec2 pos=vec2(dot(locationXZ,lens.xy*vec2(1.,-1.)),dot(locationXZ,lens.yx));
   vec2 px=vec2(view.x*.5+pos.x*view.z,view.w+pos.y*view.z*lens.z-surface*lens.w);
   gl_Position=vec4(px.x*2./view.x-1.,1.-px.y*2./view.y,0.,1.);
   float d=length(locationXZ-focus);
   float wave=fract(d*.56-timing.y*.215);
   float ring=exp(-pow(abs(wave-.5)*19.,2.));
   float scan=sin(10.*locationXZ.x+5.*locationXZ.y+4.*h-timing.y*1.8);
   float shimmer=.5+.5*sin(h*32.-timing.y*2.2+locationXZ.x*3.);
   float light=(.105*scan+.42*ring+.09*shimmer+.29*silk)*timing.w;
   float strength=smoothstep(.015,.67,h);
   float a=mix(.04,data.y,smoothstep(.02,.57,h));
   vec3 blue=mix(vec3(.025,.27,.55),vec3(.01,.85,.97),smoothstep(0.,.46,a));
   vec3 teal=mix(blue,vec3(.39,1.,.89),smoothstep(.45,.70,a));
   tint=mix(teal,vec3(1.,.79,.34),smoothstep(.69,.88,a));
   tint=mix(tint,vec3(1.,.49,.08),smoothstep(.88,1.,a));
   power=relief.y*max(.02,.07+.76*sqrt(strength)+light*(.26+.67*strength));
   gl_PointSize=timing.z*(.53+.60*sqrt(strength)+.26*light);
 }`)
 attach(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying lowp vec3 tint;
 varying lowp float power;
 void main(){
   vec2 offset=gl_PointCoord-.5;
   float d=dot(offset,offset);
   float glow=.19*exp(-d*17.)+.89*(1.-smoothstep(.006,.028,d));
   float a=clamp(glow*power,0.,1.);
   gl_FragColor=vec4(tint*a,a);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
 ;['locationXZ','previousState','nextState'].forEach((name,i)=>{
 let a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,32,i*8)
 })
 const softness=gl.getAttribLocation(program,'relief')
 gl.enableVertexAttribArray(softness);gl.vertexAttribPointer(softness,2,gl.FLOAT,false,32,24)
 const [view,lens,timing,focus]=['view','lens','timing','focus'].map(n=>gl.getUniformLocation(program,n))
 let data
 return {
 upload(){
 if(!data||data.length!==grid.length*8)data=new Float32Array(grid.length*8)
 let k=0;for(const p of grid){data[k++]=p.x;data[k++]=p.z;data[k++]=p.from;data[k++]=p.base;data[k++]=p.to;data[k++]=p.tint;data[k++]=p.free;data[k++]=p.fade}
 gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW)
 },
 render(sc,cy,ca,sa,amp,dot){
 gl.viewport(0,0,layer.width,layer.height);gl.clear(gl.COLOR_BUFFER_BIT)
 gl.uniform4f(view,w,h,sc,cy);gl.uniform4f(lens,ca,sa,tilt,amp)
 gl.uniform4f(timing,blend,clock,dot*layer.width/w,motion?1:0)
 gl.uniform2f(focus,sectors[sel][2],sectors[sel][3])
 gl.drawArrays(gl.POINTS,0,grid.length)
 }}
}
let gpu=null
try{gpu=createField()}catch(err){console.warn(err)}
layer.addEventListener('webglcontextlost',e=>{e.preventDefault();gpu=null;layer.hidden=true;terrain()})
let motion=true,clock=0,last=0,blend=1,elapsed=0,duration=0,velocity=0,stamp=0
let targetA=angle,targetT=tilt,targetZ=zoom,focusTime=0
const ease=(a,b,t)=>a+(b-a)*t
function animate(){
 if(route==="atlas"&&!frame&&!document.hidden)frame=requestAnimationFrame(renderFrame)
}
function renderFrame(time){
 frame=0
 const dt=Math.min(.05,Math.max(0,(time-last)/1000));last=time
 if(motion)clock+=dt
 if(!drag&&motion){
 targetA+=velocity*dt;velocity*=Math.exp(-5.7*dt)
 if(Math.abs(velocity)<.0005)velocity=0
 }
 const f=motion?1-Math.exp(-(drag?38:12)*dt):1
 angle=ease(angle,targetA,f);tilt=ease(tilt,targetT,f);zoom=ease(zoom,targetZ,f)
 elapsed+=dt
 const q=duration?Math.min(1,elapsed/duration):1
 blend=playing?q:q*q*(3-2*q)
 draw()
 if(motion||blend<1)animate()
}
function setMotion(on){
 motion=on;velocity=0;id('motion').setAttribute('aria-pressed',String(on))
 id('motion').textContent=on?'Motion on':'Motion off'
 if(!motion)duration=0
 animate()
}
id('motion').onclick=()=>setMotion(!motion)
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();cancelAnimationFrame(frame);frame=0}else{last=performance.now();animate()}})
// Extend the sample field well past the outer anchors. The mesh dissolves before its edges.
const extent=1.7
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
const sampleIndex=(x,z)=>Math.round((z/extent+1)*N/2)*(N+1)+Math.round((x/extent+1)*N/2)
function buildSample(x,z){
 const wave=Math.sin(5*x+3*z+.8*Math.sin(8*z))
 const cross=Math.sin(6*z-4*x+1.2*wave)
 const radius=Math.hypot(x,z)+.075*wave+.055*cross
 const fade=1-smooth((radius-1.03)/.50)
 // Bend the distance field to form connected, asymmetric ridgelines.
 let nearest=Infinity, total=0
 const weights=sectors.map((s,i)=>{
   const dx=x-s[2],dz=z-s[3],r2=dx*dx+dz*dz
   nearest=Math.min(nearest,r2)
   const u=dx+.052*(wave-Math.sin(5*s[2]+3*s[3]+.8*Math.sin(8*s[3])))
   const v=dz+.045*(Math.sin(6*z-4*x)-Math.sin(6*s[3]-4*s[2]))
   const a=i*2.4+.25*cross,cs=Math.cos(a),sn=Math.sin(a)
   const d2=.58*(u*cs+v*sn)**2+1.55*(v*cs-u*sn)**2
   const weight=.056*Math.exp(-d2/.24)/(.00001+d2)
   total+=weight
   return weight
 })
 const free=smooth((Math.sqrt(nearest)-.03)/.145)
 const fold=.5+.5*Math.sin(11*x-7*z+2.1*wave+.8*cross)
 const valley=(.32+.85*fold+.25*(1+cross))
 const denominator=total+1+free*(valley-1)
 for(let i=0;i<weights.length;i++)weights[i]/=denominator
 return {x,z,weights,free,fade,from:0,base:.12,to:0,tint:.12}
}
function terrain(){
 if(!w)return
 const max=Math.max(1,...rows.map(r=>r.now)),size=gpu?(w<600?166:278):(w<600?94:146)
 const fresh=N!==size
 if(fresh){
 N=size;grid=[]
 for(let j=0;j<=N;j++)for(let k=0;k<=N;k++){
 const x=(k*2/N-1)*extent,z=(j*2/N-1)*extent
 grid.push(buildSample(x,z))
 }
 // Force exact samples at the sector markers, regardless of display resolution.
 sectors.forEach((s,i)=>{
 const p=grid[sampleIndex(s[2],s[3])]
 p.x=s[2];p.z=s[3];p.free=0;p.fade=1;p.weights.fill(0);p.weights[i]=1
 })
 }
 const peaks=rows.map(r=>r.now/max),heat=rows.map(r=>r.delta===null ? .45:clamp(r.delta+.5,0,1))
 for(let p of grid){
 let y=0,c=0
 for(let i=0;i<peaks.length;i++){const m=peaks[i]*p.weights[i];y+=m;c+=heat[i]*m}
 c=y?c/y:.12
 p.from=ease(p.from,p.to,blend);p.base=ease(p.base,p.tint,blend);p.to=y;p.tint=c
 }
 gpu?.upload()
 duration=!motion?0:fresh?1.15:playing ? .275:.59
 elapsed=0;blend=duration?0:1
 animate()
}
function surfaceHeight(p,t){
 if(!motion||!p.free)return p.y
 const a0=Math.sin(8*p.x+5*p.z-1.31*t)
 const a1=Math.sin(12*p.z-6*p.x+.94*t+1.24*a0)
 const a2=Math.sin(25*p.x+17*p.z-1.83*t+2*a1)
 return p.y*(1+.32*(1-p.y)*p.free*(.57*a0+.30*a1+.13*a2))
}
function draw(){
 if(!N||!w)return
 ctx.clearRect(0,0,w,h)
 const bearing=angle+(motion ? .014*Math.sin(clock*.47):0),ca=Math.cos(bearing),sa=Math.sin(bearing),sc=Math.min(w*.433,h*.78)*zoom,cy=h*.58+(w<600?12:0),amp=Math.min(w*.20,h*.31)*zoom
 function project(x,z,y=0){return [w/2+sc*(ca*x-sa*z),cy+sc*tilt*(sa*x+ca*z)-amp*y]}
 function line(a,b,color){ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}
 ctx.lineWidth=.75
 const dot=clamp(sc*extent/N*3.35,3.6,18)
 ctx.globalCompositeOperation='lighter'
 if(gpu)gpu.render(sc,cy,ca,sa,amp,dot)
 else for(let p of grid){
 if(!p.fade)continue
 p.y=ease(p.from,p.to,blend);p.c=ease(p.base,p.tint,blend)
 const surface=surfaceHeight(p,clock)
 const x=w/2+sc*(ca*p.x-sa*p.z),y=cy+sc*tilt*(sa*p.x+ca*p.z)-amp*surface
 let a=Math.min(1,p.y*1.85),r=dot*(.57+.53*a)
 ctx.globalAlpha=p.fade*clamp(.065+.78*Math.sqrt(a)+(motion ? .13*Math.sin(p.x*8+p.z*6+p.y*4-clock*2)+.22*p.free*Math.max(0,Math.sin(47*surface+4*p.x-1.1*clock))**4:0),.05,1)
 ctx.drawImage(sprites[Math.round(63*(.12+(p.c-.12)*Math.min(1,p.y*1.55)))],x-r/2,y-r/2,r,r)
 }
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
 anchors=sectors.map((s,i)=>{let p=grid[sampleIndex(s[2],s[3])];return project(s[2],s[3],ease(p.from,p.to,blend))})
 let [x,y]=anchors[sel]
 if(motion){
 for(let k=0;k<2;k++){
 const phase=((clock-focusTime)*.42+k*.5)%1,rad=18+phase*54
 ctx.strokeStyle='rgba(255,192,95,'+(.72*(1-phase)**2)+')'
 ctx.beginPath();ctx.ellipse(x,y,rad,rad*tilt,0,0,Math.PI*2);ctx.stroke()
 }
 }
 for(let i of (real?[]:sectors[sel][4])){
 const [u,v]=anchors[i];ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+u)/2,Math.min(y,v)-Math.min(94,w*.093),u,v);ctx.strokeStyle='#ffca7ad9';ctx.lineWidth=1.3;ctx.shadowBlur=7;ctx.shadowColor='#ffa326';ctx.stroke();ctx.shadowBlur=0
 if(motion){
 const mid=Math.min(y,v)-Math.min(94,w*.093)
 for(let j=15;j>=0;j--){
 const t=clamp(((clock-focusTime)*.34+i*.13)%1.3-.006*j,0,1)
 if(!t||t===1)continue
 const a=ease(x,u,t),b=(1-t)**2*y+2*(1-t)*t*mid+t*t*v
 ctx.globalAlpha=(1-j/16)*Math.min(1,8*t,8*(1-t))
 ctx.fillStyle='#ffdf91';ctx.shadowBlur=j?0:12;ctx.beginPath();ctx.arc(a,b,j?1.5:3.1,0,7);ctx.fill()
 }
 ctx.globalAlpha=1;ctx.shadowBlur=0
 }
 }
 const taken=[],visible=new Set()
 for(let i of [...new Set([sel,hover,1,3,7,4,5,2,0,6,8,9,10,11])]){
 if(i<0)continue
 let [u,v]=anchors[i],b=labels[i],active=i===sel,hot=active||i===hover
 ctx.strokeStyle=active?'#ffcb6d':'white';ctx.fillStyle=ctx.strokeStyle
 if(hot){ctx.beginPath();ctx.ellipse(u,v,22,9,0,0,7);ctx.stroke()}
 ctx.beginPath();ctx.arc(u,v,hot?5:3.4,0,7);ctx.fill()
 b.classList.toggle('active',active)
 if(!hot&&real&&!rows[i].now)continue
 if(!hot&&(i===6||i>=8||w<570&&taken.length>=4))continue
 if(!b.dims||b.dims.active!==active)b.dims={bw:b.offsetWidth,bh:b.offsetHeight,active};let {bw,bh}=b.dims
 if(u<0||u>w||v<0||v>h)continue
 for(let [dx,dy] of [[i%2?-24:28,-54],[0,-34],[30,42],[-40,55],[5,-90],[55,84]]){
 let l=clamp(u+dx-bw/2,6,w-bw-6),t=v+dy-bh/2
 if(t<(w<840?86:65)||t+bh>h-48||taken.some(([a,b,c,d])=>l<c+5&&l+bw>a-5&&t<d+3&&t+bh>b-3))continue
 taken.push([l,t,l+bw,t+bh]);line([u,v],[l+bw/2,dy<0?t+bh:t],active?'#ffd48c':'#dbeefebb')
 b.style.transform='translate3d('+l+'px,'+t+'px,0)';visible.add(i);break
 }
 }
 labels.forEach((b,i)=>{
 const show=visible.has(i)
 if(b.shown===show)return
 b.shown=show;b.style.opacity=show?'1':'0';b.style.pointerEvents=show?'auto':'none';b.tabIndex=show?0:-1
 })
}
function resize(){if(route!=='atlas')return;w=map.clientWidth;h=map.clientHeight;let d=Math.min(devicePixelRatio,2);canvas.width=w*d;canvas.height=h*d;layer.width=canvas.width;layer.height=canvas.height;labels.forEach(b=>b.dims=null);ctx.setTransform(d,0,0,d,0,0);terrain()}
function pick(e){let a=canvas.getBoundingClientRect(),best=34,idx=-1;anchors.forEach(([x,y],i)=>{let d=Math.hypot(x+a.left-e.clientX,y+a.top-e.clientY);if(d<best){best=d;idx=i}});return idx}
canvas.onpointerdown=e=>{velocity=0;stamp=e.timeStamp;targetA=angle;targetT=tilt;drag=[e.clientX,e.clientY,angle,tilt];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{
 if(drag){const next=drag[2]+(e.clientX-drag[0])*.005
 velocity=clamp(ease(velocity,(next-targetA)*1000/Math.max(5,e.timeStamp-stamp),.4),-2.8,2.8);stamp=e.timeStamp;targetA=next;targetT=clamp(drag[3]+(e.clientY-drag[1])*.002,.18,.92);animate()}
 else{let i=pick(e);if(hover!==i){hover=i;canvas.style.cursor=i<0?'grab':'pointer';animate()}}
}
canvas.onpointerleave=()=>{hover=-1;animate()}
canvas.onpointerup=e=>{if(e.timeStamp-stamp>80||!motion)velocity=0;if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5){let i=pick(e);if(i>=0)select(i)}drag=null}
canvas.onpointercancel=()=>drag=null
function scale(n){targetZ=clamp(targetZ*n,.55,1.95);animate()}
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.001))};id('in').onclick=()=>scale(1.15);id('out').onclick=()=>scale(.87)
id('reset').onclick=()=>{velocity=0;targetZ=1;targetA=angle+Math.atan2(Math.sin(-.14-angle),Math.cos(-.14-angle));targetT=.43;animate()}
id('sector').onchange=e=>{select(+e.target.value);id('reset').click()}
id('metric').onchange=e=>{value=!!e.target.selectedIndex;update()}
;[...id('windows').children].forEach((b,i)=>b.onclick=()=>{span=[30,90,365][i];for(let n of b.parentElement.children)n.classList.toggle('on',n===b);update()})
function pause(){clearInterval(playing);playing=0;id('play').textContent='▶';id('play').ariaLabel='Play timeline'}

function seek(n){pause();day=clamp(n,firstDay(),lastDay());update()}
id('range').max=end;
id('years').style.position='relative';id('years').style.height='15px';
id('range').oninput=e=>seek(+e.target.value)
for(let year=2019;year<=2026;year++){let b=document.createElement('button');b.textContent=year;b.title="Jump to end of "+year;b.onclick=()=>seek(Math.min(end,(Date.UTC(year+1,0,0)-start)/DAY));b.style.position='absolute';b.style.left=((Date.UTC(year,6,1)-start)/DAY/end*100)+'%';b.style.transform='translateX(-50%)';id('years').append(b)}
id('play').onclick=()=>{if(playing){pause();sync();return}if(day>=lastDay())day=firstDay();playing=setInterval(()=>{day=Math.min(day+(real?5:14),lastDay());update();if(day===lastDay()){pause();sync()}},280);update();id('play').textContent='Ⅱ';id('play').ariaLabel='Pause timeline'}
const files={atlas:'index.html',signals:'signals.html',companies:'companies.html',transactions:'transactions.html',methodology:'methodology.html'}
const titles={atlas:'Atlas',signals:'Signals',companies:'Companies',transactions:'Transactions',methodology:'Methodology'}
const standalone=false
let route='atlas',filter=-1,query='',order='recent',page=1,ranking='change'
const iso=d=>new Date(start+d*DAY).toISOString().slice(0,10)
const format=n=>value?money(n):n.toLocaleString('en-US')
const windowName=()=>span===365?'1Y':span+'D'
const params=(target,sector=sel,scope=filter)=>{
 const p=new URLSearchParams({data:real?'sec':'demo',asof:iso(day),window:span,metric:value?'value':'count',sector})
 if(target==='transactions'){
 if(scope>=0)p.set('filter',scope)
 if(query)p.set('q',query)
 if(order!=='recent')p.set('sort',order)
 if(page>1)p.set('page',page)
 }
 if(target==='companies'){p.set('company',company);p.set('data','sec')}
 if(target==='signals')p.set('rank',ranking)
 return p.toString()
}
function url(target,sector=sel,scope=filter){
 return (standalone?'#/'+target:files[target])+'?'+params(target,sector,scope)
}
function sync(){
 for(const key of Object.keys(files)){
 const link=id(key)
 link.href=url(key);link.classList.toggle('on',key===route)
 if(key===route)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')
 }
 if(!playing){
 const next=url(route)
 if((standalone?location.hash:location.pathname.split('/').pop()+location.search)!==next){
 try{history.replaceState(null,'',next)}catch{if(standalone&&location.hash!==next)location.replace(next)}
 }
 }
}
function parseRoute(){
 const [path,args]=location.hash.slice(2).split('?')
 route=(standalone?Object.keys(files).find(k=>k===path):Object.keys(files).find(k=>location.pathname.endsWith('/'+files[k])))||'atlas'
 const p=new URLSearchParams(standalone?args:location.search)
 real=route==='companies'||p.get('data')!=='demo'
 company=companies.find(([,v])=>v[2]===p.get('company'))?.[1][2]||'MRVL'
 id('demo').disabled=route==='companies'
 id('demo').value=real?'sec':'demo'
 id('range').min=firstDay();id('range').max=lastDay()
 document.querySelectorAll('#years button').forEach(b=>{
 b.hidden=real&&![2024,2025,2026].includes(+b.textContent)
 b.style.left=(real?(+b.textContent-2023.5)*100/3:(Date.UTC(+b.textContent,6,1)-start)/DAY/end*100)+'%'
 })
 const d=(Date.parse(p.get('asof')+'T00:00:00Z')-start)/DAY
 day=Number.isInteger(d)?clamp(d,firstDay(),lastDay()):lastDay()
 span=[30,90,365].includes(+p.get('window'))?+p.get('window'):real?365:90
 value=p.get('metric')==='value'
 const index=(k,f)=>p.has(k)&&sectors[Number(p.get(k))]?Number(p.get(k)):f
 sel=index('sector',real?7:0);filter=index('filter',-1);query=(p.get('q')||'').slice(0,100)
 order=['recent','largest','oldest'].includes(p.get('sort'))?p.get('sort'):'recent'
 ranking=['current','change','fall'].includes(p.get('rank'))?p.get('rank'):'change'
 page=clamp(parseInt(p.get('page'))||1,1,10000)
}
function go(name,scope=-1){
 if(name==='transactions'){query='';page=1;order='recent'}
 location.href=url(name,sel,scope)
}
function showPage(){
 pause();cancelAnimationFrame(frame);frame=0;drag=null;hover=-1
 parseRoute()
 const atlas=route==='atlas'
 $('main').hidden=!atlas;$('footer').hidden=!atlas;id('pages').hidden=atlas
 document.title=titles[route]+' · Delphi'
 id('metric').selectedIndex=+value
 ;[...id('windows').children].forEach((b,i)=>b.classList.toggle('on',[30,90,365][i]===span))
 update()
 if(atlas){resize();id('reset').click()}
 else renderPage()
 window.scrollTo(0,0)
}
function controls(){
 return '<div class="filters"><input id="asof" type="date" aria-label="As of date" min="'+iso(firstDay())+'" max="'+iso(lastDay())+'" value="'+iso(day)+'"><select id="period" aria-label="Time window">'+[30,90,365].map(n=>'<option value="'+n+'" '+(span===n?'selected':'')+'>'+n+' days</option>').join('')+'</select>'+(route==='signals'?'<select id="measure" aria-label="Measure"><option>Deal count</option><option>Disclosed value</option></select>':'')+'</div>'
}
function renderPage(){
 const method=route==='methodology',signals=route==='signals'
 id('pages').innerHTML='<div class="pagehead"><div><div class="eyebrow">Delphi &nbsp; / &nbsp; '+(method?'Field guide':signals?'Sector momentum':'Deal database')+'</div><h1>'+titles[route]+'</h1></div>'+(method?'<a class="box" href="'+url('atlas')+'">Return to Atlas ↗</a>':controls())+'</div><p>'+(method?'How to interpret the Atlas and check the numbers behind each peak.':date(day-span+1)+' – '+date(day)+' &nbsp; · &nbsp; '+(real?'Selected SEC announcements · incomplete coverage':'Simulated data'))+'</p><div id="content"></div>'
 if(route==='companies'){
 id('pages').innerHTML='<div class="pagehead"><div><div class="eyebrow">Delphi / Issuer research</div><h1>Companies</h1></div><div class="filters"><input id="asof" aria-label="As of date" type="date" min="'+iso(firstDay())+'" max="'+iso(lastDay())+'" value="'+iso(day)+'"></div></div><p>Compare an issuer’s latest filing with the same form a year earlier. Peers share its primary industry and exclude the selected company.</p><div id="content"></div>'
 id('asof').onchange=e=>{if(Number.isFinite(e.target.valueAsNumber)){day=clamp((e.target.valueAsNumber-start)/DAY,firstDay(),lastDay());update();renderPage()}}
 return companyPage()
 }
 if(method)return methodology()
 id('asof').onchange=e=>{const n=(e.target.valueAsNumber-start)/DAY;if(Number.isFinite(n))day=clamp(n,firstDay(),lastDay());page=1;update();renderPage()}
 id('period').onchange=e=>{span=+e.target.value;page=1;update();renderPage()}
 if(signals){
 id('measure').selectedIndex=+value;id('measure').onchange=e=>{value=!!e.target.selectedIndex;update();renderPage()}
 signalsPage()
 }else transactionPage()
}
const stat=(label,n,sub='')=>'<div><span>'+label+'</span><strong>'+n+'</strong><small>'+sub+'</small></div>'
function trace(r){
 const values=Array.from({length:12},(_,i)=>measure(r.list.filter(t=>Math.floor((t.d-day+span-1)*12/span)===i)))
 const max=Math.max(1,...values)
 const points=values.map((n,i)=>(i*9+2)+','+(29-n/max*25)).join(' ')
 return '<svg viewBox="0 0 104 32" role="img" aria-label="Trend in twelve intervals: '+values.join(', ')+'"><polygon points="2,32 '+points+' 101,32" fill="currentColor" opacity=".08"/><polyline points="'+points+'" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>'
}
function signalsPage(){
 const total=rows.reduce((a,r)=>a+r.now,0),prev=rows.reduce((a,r)=>a+r.prev,0)
 const up=rows.filter(r=>r.now>r.prev).length
 id('content').innerHTML='<div class="summary">'+stat(value?'Disclosed value':'Deals',format(total),'Current window')+stat('Prior window',format(prev),windowName()+' earlier')+stat('Rising sectors',up+' / '+rows.length,'Including new activity')+'</div><div class="barrow"><h2>Sector rankings</h2><select id="rank" aria-label="Sort signals"><option value="change">Fastest growth</option><option value="fall">Steepest decline</option><option value="current">Highest activity</option></select></div><div id="ranking" class="sheet"></div><p class="note">Select a sector to locate it on the Atlas. Trend lines use a separate scale for each sector. Change bars stop at ±100%.</p>'
 if(real)id('content').insertAdjacentHTML('afterbegin','<p class="note">These are selected deals. A blank sector does not imply inactivity. Amounts mix valuation bases.</p>')
 if(real){id('content').insertAdjacentHTML('afterbegin',researchView());bindSources()}
 id('rank').value=ranking;id('rank').onchange=e=>{ranking=e.target.value;rankRows();sync()};rankRows()
}
function rankRows(){
 const sorted=[...rows].sort((a,b)=>ranking==='current'?b.now-a.now:a.delta===null||b.delta===null?Number(a.delta===null)-Number(b.delta===null):(ranking==='fall'?1:-1)*(a.delta-b.delta))
 id('ranking').innerHTML='<table><thead><tr><th>Sector</th><th>Current</th><th>Prior</th><th>Change</th><th>Trend</th><th>Deals</th></tr></thead><tbody>'+sorted.map(r=>{
 const d=r.delta||0,width=Math.min(1,Math.abs(d))*50
 return '<tr><td><a href="'+url('atlas',r.i)+'">'+sectors[r.i][0]+' ↗</a><small>'+sectors[r.i][1]+'</small></td><td>'+format(r.now)+'</td><td>'+format(r.prev)+'</td><td class="'+(d<0?'negative':d>0?'positive':'')+'"><span class="meter"><i style="left:'+(d<0?50-width:50)+'%;width:'+width+'%"></i></span>'+pct(r.delta)+'</td><td class="'+(d<0?'negative':'positive')+'">'+trace(r)+'</td><td><a href="'+url('transactions',r.i,r.i)+'">'+r.list.length+' deals →</a></td></tr>'
 }).join('')+'</tbody></table>'
}
// The CIK identifies the issuer. It is not evidence of the target's industry.
const coverage=[
 [],[2488,1835632,1045810,1832487],[1769628],[51143,1645590,1720671,789019],
 [1327567],[1108524,883241,1366561,1841804,1701732,1013462,1676238,1386301],
 [],[1136893,1123360,1653558,1786352,1818201],[],[1633978,1043604,858877],
 [1820721,22701,2065636],[1018724,1792789]
]
function classify(row){
 const [date,form,name,path]=row,[cik,accession]=path.split('/')
 const sector=universe[cik]?.[1]??coverage.findIndex(ids=>ids.includes(+cik))
 const target=crosswalk[accession],deal=target&&actual.find(t=>t.n.endsWith(' / '+target))
 const kind=form.startsWith('S-1')?'Registration':form.startsWith('S-4')?'Securities exchange':form==='PREM14A'?'Preliminary proxy':form==='DEFM14A'?'Definitive proxy':'Current report'
 const stage=deal?'linked':form.endsWith('/A')?'amendment':form.startsWith('S-1')?'offering':form==='8-K'?'report':'review'
 return {date,form,name,path,sector,kind,stage,deal,target,doc:model()?.byPath.get(path.replace(/-index\.html?$/,'.txt'))}
}
const classified=inbox.records.map(classify)
const stages={review:'Review for M&A',linked:'Linked to deal',report:'8-K review',offering:'Registration',amendment:'Amendment'}
function evidence(t){
 const docs=classified.filter(f=>f.deal===t)
 return '<p>'+t.question+'</p>'+analysisText(model()?.byPath.get(t.path))+docs.map(f=>'<div class="source">'+f.date+' · '+safe(f.form)+' '+filing(f.path)+'</div>').join('')
}
function filingInbox(){
 const host=id('inbox')
 const tagged=classified.filter(f=>f.sector>=0),linked=classified.filter(f=>f.deal)
 host.innerHTML='<details id="queue"><summary>SEC filing inbox · '+classified.length+' filings · '+classified.filter(r=>r.doc).length+' analyzed</summary><p class="note">'+(inbox.through?'Last scan '+inbox.through:'Awaiting first scan')+' · All dates. Issuer tags use an SEC identifier watchlist. An untagged issuer may still be in tech.</p><div class="summary">'+stat('Tagged filings',tagged.length,'Known issuers')+stat('Linked filings',linked.length,'Reviewed evidence')+stat('Distinct deals',new Set(linked.map(f=>f.deal)).size,'Across linked filings')+'</div><div class="filters"><input type="search" id="issuer" placeholder="Issuer or target" aria-label="Filing issuer or target"><select id="formtype" aria-label="Filing type"><option value="">All forms</option><option>S-1</option><option>S-4</option><option>8-K</option><option>PREM14A</option><option>DEFM14A</option></select><select id="stage" aria-label="Review status"><option value="">All statuses</option>'+Object.entries(stages).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select><select id="coverage" aria-label="Issuer coverage"><option value="">All issuers</option><option value="tech">Tagged tech</option><option value="other">Untagged</option></select><select id="scan" aria-label="Filing text"><option value="">All text signals</option><option value="cue">Agreement language</option><option value="tech">Technology mentions</option><option value="read">Analyzed</option><option value="missing">No text analysis</option></select></div><div class="sheet" id="docs"></div></details>'
 let n=40
 function paint(){
 const f=id('formtype').value,s=id('stage').value,c=id('coverage').value,q=id('issuer').value.toLowerCase().trim()
 const scan=id('scan').value
 const filtered=classified.filter(r=>(!scan||(scan==='cue'?r.doc?.cue:scan==='tech'?r.doc&&Object.keys(r.doc.hits).length:scan==='read'?r.doc:!r.doc))&&r.form.startsWith(f)&&(!s||r.stage===s)&&(!c||(c==='tech'?r.sector>=0:r.sector<0))&&(r.name+' '+(r.target||'')).toLowerCase().includes(q))
 id('docs').innerHTML='<p class="note">'+filtered.length+' matches · Only linked announcements enter the reviewed list from this inbox.</p><table class="left"><thead><tr><th>Filed</th><th>Issuer</th><th>Form</th><th>Review status</th><th>Source</th></tr></thead><tbody>'+filtered.slice(0,n).map(r=>'<tr><td>'+r.date+'</td><td>'+safe(r.name)+'<small>'+(r.sector>=0?sectors[r.sector][0]:'Untagged')+'</small></td><td>'+safe(r.form)+'<small>'+r.kind+'</small></td><td>'+(r.deal?'<button class="jump" data-deal="'+actual.indexOf(r.deal)+'">'+r.target+' ↗</button><small>Linked to deal</small>':stages[r.stage])+(r.doc?'<details class="scan"><summary>'+(r.doc.cue?'Agreement language':'Text analysis')+'</summary>'+analysisText(r.doc)+'</details>':'')+'</td><td>'+filing(r.path)+'</td></tr>').join('')+'</tbody></table>'+(filtered.length>n?'<button id="more" class="box">Show more</button>':'')
 if(filtered.length>n)id('more').onclick=()=>{n+=40;paint()}
 }
 id('docs').onclick=e=>{
 const b=e.target.closest('[data-deal]');if(!b)return
 const t=actual[+b.dataset.deal];sel=filter=t.i;query=t.n;day=t.d;page=1
 update();renderPage();id('ledger').querySelector('details').open=true;id('ledger').scrollIntoView()
 }
 id('issuer').oninput=id('formtype').onchange=id('stage').onchange=id('coverage').onchange=id('scan').onchange=()=>{n=40;paint()};paint()
}
function transactionPage(){
 id('content').innerHTML='<div class="filters"><input type="search" id="search" maxlength="100" placeholder="Search buyer or target" aria-label="Search buyer or target"><select id="filter" aria-label="Sector"><option value="-1">All sectors</option>'+sectors.map((s,i)=>'<option value="'+i+'">'+s[0]+'</option>').join('')+'</select><select id="sort" aria-label="Sort transactions"><option value="recent">Newest first</option><option value="largest">Largest first</option><option value="oldest">Oldest first</option></select><button class="box" id="csv">Export CSV ↓</button></div><div id="ledger"></div>'
 if(real){
 id('content').insertAdjacentHTML('afterbegin','<div id="archive"></div><div id="inbox"></div><p class="note">Amounts use different valuation bases. A dash means no aggregate value was entered. Expand a target for filing history and an interview question.</p>')
 archivePanel();filingInbox()
 }
 id('filter').value=filter;id('search').value=query;id('sort').value=order
 const refresh=()=>{page=1;ledger()}
 id('filter').onchange=e=>{filter=+e.target.value;if(filter>=0)sel=filter;refresh()}
 id('search').oninput=e=>{query=e.target.value;refresh()}
 id('sort').onchange=e=>{order=e.target.value;refresh()}
 ledger()
}
function ledger(){
 const list=rows.filter(r=>filter<0||r.i===filter).flatMap(r=>r.list).filter(r=>r.n.toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>order==='largest'?b.v-a.v:order==='recent'?b.d-a.d:a.d-b.d)
 const count=list.length,pages=Math.max(1,Math.ceil(count/15)),priced=list.filter(t=>t.v!=null),sum=priced.reduce((a,t)=>a+t.v,0)
 page=Math.min(page,pages);const offset=(page-1)*15
 id('ledger').innerHTML='<div class="summary">'+stat('Deals',count)+stat('Disclosed value',priced.length?money(sum):'—',priced.length+' of '+count+' priced')+stat('Average priced deal',priced.length?money(Math.round(sum/priced.length)):'—')+'</div>'+(count?'<div class="sheet"><table class="left"><thead><tr><th>Announced</th><th>Buyer</th><th>Target</th><th>Sector</th><th>Value</th></tr></thead><tbody>'+list.slice(offset,offset+15).map(t=>{
 const [buyer,target]=t.n.split(' / ')
 return '<tr><td>'+date(t.d)+(real?'<br>'+filing(t.path):'')+'</td><td>'+buyer+'</td><td>'+(real?'<details class="thesis"><summary>'+target+'</summary>'+evidence(t)+'</details>':target)+'</td><td><a href="'+url('atlas',t.i)+'">'+sectors[t.i][0]+' ↗</a></td><td>'+money(t.v)+(real?'<small>'+t.basis+'</small>':'')+'</td></tr>'
 }).join('')+'</tbody></table></div>':'<p>No matches. Try another name, sector or date range.</p>')+'<div class="paging"><span>'+(count?(offset+1)+'–'+Math.min(offset+15,count)+' of '+count:'0 deals')+'</span><div><button class="box" id="prev">← Previous</button><button class="box" id="next">Next →</button></div></div>'
 id('prev').disabled=page===1;id('next').disabled=page===pages
 for(const [key,step] of [['prev',-1],['next',1]])id(key).onclick=()=>{page+=step;ledger();id('content').scrollIntoView()}
 id('csv').disabled=!count;id('csv').onclick=()=>{
 const csv=['Date,Buyer,Target,Sector,Value_USD_millions,Basis,Source',...list.map(t=>[iso(t.d),...t.n.split(' / '),sectors[t.i][0],t.v,t.basis||'Simulation',real?secBase+t.path:'Simulated'].join(','))].join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='Delphi-'+(real?'sec-':'demo-')+iso(day)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 sync()
}
function methodology(){
 const r=rows[sel]
 const guide=(n,title,html)=>'<section class="guide"><div><div class="eyebrow">'+n+'</div><h2>'+title+'</h2></div><div>'+html+'</div></section>'
 id('content').innerHTML=guide('01','Data coverage',real?'<p>This historical sample contains '+actual.length+' selected announcements from 2024–26. Each transaction links to its SEC source. Dates reflect announcement days, not closing dates. Sectors are analyst classifications. Questions are research prompts.</p><p>Coverage is incomplete. A zero means no record in this sample. Rankings do not establish sector trends. The first comparison window can predate coverage. Values mix equity, enterprise, upfront and other disclosed amounts. Do not use the sum as a comparable valuation measure.</p><p>The filing inbox classifies each accession by form and maps known issuer identifiers to a sector. An 8-K can cover unrelated events. An S-4 can register an exchange offer. An S-1 does not establish an IPO. Reviewed deals are counted once on announcement, not on each subsequent filing. Per-share-only offers count toward volume. They are excluded from dollar aggregates and averages. Value charts show only priced amounts. Multiple filings can relate to one deal. Switch to Demo data for a full simulated landscape.</p>':'<p>All company names, deal records and trends in this prototype are simulated. Delphi covers 12 example technology sectors. It has no live SEC feed and makes no predictions.</p><p>Each deal is assigned to one sector. Values are in US dollars. The transaction export includes all filtered rows, with amounts in millions.</p>')+
 guide('02','Windows and change','<p>Each window ends on the selected date, inclusive. The comparison covers the immediately preceding 30, 90 or 365 days. Change equals the difference divided by the prior amount. With no prior activity, a positive amount shows as New. Two empty windows show 0%.</p><div class="example"><b>'+sectors[sel][0]+' · '+(value?'Disclosed value':'Deal count')+'</b><br>'+date(day-span+1)+' – '+date(day)+' &nbsp; '+format(r.now)+'<br>'+date(day-2*span+1)+' – '+date(day-span)+' &nbsp; '+format(r.prev)+'<br>Change &nbsp; '+pct(r.delta)+'</div><a href="'+url('transactions',sel,sel)+'">Inspect these transactions →</a>')+
 guide('03','Reading the terrain','<p>Each marker has a fixed position. Height compares the selected metric to the largest sector in the same window. Since the tallest peak resets at each date, use the sidebar for absolute comparisons.</p><p><i class="ramp" style="display:inline-block"></i> &nbsp; Blue represents declining activity, cyan indicates little change and amber marks growth. The color scale saturates at ±50%. Lower slopes are dimmed. New sectors use a neutral color.</p><p>Only markers represent observations. The ridges between them are interpolated. Light pulses and gold arcs illustrate possible technology relationships. They do not measure capital flows.</p>')+
 guide('04','Checking a signal','<p>Signals ranks the percentage changes before rounding. Sectors without a prior baseline appear last in growth and decline rankings. Each sparkline divides the window into twelve intervals. The Atlas chart uses six intervals, labeled by start date.</p><p>One large acquisition can drive a sharp jump in value. Compare deal counts, then inspect the largest transactions before drawing conclusions.</p><a href="'+url('signals')+'">Compare sectors →</a>')+researchGuide(guide)+guide('09','Company profiles','<p>Each company is assigned one primary industry for screening. Diversified companies may fit multiple categories. Peer changes are equally weighted across other issuers in that industry with comparable filings. The Atlas uses broader technology themes.</p><p>Delphi selects short passages from annual reports using section headings and phrase matches. Where available, the business description, products and risk factor come from their respective sections. Revenue wording can come from elsewhere in the filing. These excerpts are incomplete and may include boilerplate. Open the report to verify them.</p><p>Profiles start with the latest available annual report and retain subsequent filings. Dates before the first stored filing may have no profile.</p>')
}
id('all').onclick=()=>go('transactions',sel)
id('demo').onchange=e=>{
 real=e.target.value==='sec';day=lastDay();sel=real?7:0;span=real?365:90
 filter=-1;query='';order='recent';page=1;value=false
 location.href=url(route)
}
if(standalone)window.addEventListener('hashchange',showPage)
setMotion(true);showPage();new ResizeObserver(resize).observe(map)
