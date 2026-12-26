// The app icon: a warden's shield, split by a rift, over two crossed blades.
// node tools/icon.js writes android/res/drawable-nodpi/icon_art.jpg and build/icon-new.png.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),{png}=require('./png.js'),root=path.join(__dirname,'..'),N=1024;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),step=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v);},mix=(a,b,t)=>a+(b-a)*t,over=(c,d,a)=>c.map((v,i)=>mix(v,d[i],a)),add=(c,d,a)=>c.map((v,i)=>v+d[i]*a);
// signed distance to a shape with straight sides, and the direction of its nearest edge
const far=(x,y,P)=>{let d=1e9,s=1,n=[0,0];for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,e]=P[j],ex=c-a,ey=e-b,wx=x-a,wy=y-b,t=clamp((wx*ex+wy*ey)/(ex*ex+ey*ey)),q=Math.hypot(wx-ex*t,wy-ey*t);if(q<d){d=q;const l=Math.hypot(ex,ey);n=[ey/l,-ex/l];}if((b>y)!==(e>y)&&x<(c-a)*(y-b)/(e-b)+a)s=-s;}return[s*d,n];};
const area=(P)=>P.reduce((q,[a,b],i)=>{const[c,d]=P[(i+1)%P.length];return q+a*d-c*b;},0),turn=(P)=>area(P)>0?P:P.slice().reverse();
const ZIG=[[548,140],[474,330],[566,452],[462,622],[552,742],[512,912]],GAP=[16,30,40,42,30,6],L=turn([[512-24,176],[390,196],[232,168],[196,300],[214,520],[286,700],[398,836],[500,916],...ZIG.map(([x,y],i)=>[x-GAP[i],y]).slice(1,5).reverse()]),R=turn([[536,176],[634,196],[792,168],[828,300],[810,520],[738,700],[626,836],[524,916],...ZIG.map(([x,y],i)=>[x+GAP[i],y]).slice(1,5).reverse()]),RIFT=turn([...ZIG.map(([x,y],i)=>[x-GAP[i],y]),...ZIG.map(([x,y],i)=>[x+GAP[i],y]).reverse()]);
// a blade that points up and out, on side s; its grip shows under the shield
const spin=(P,s)=>turn(P.map(([u,v])=>{const a=.7*s,c=Math.cos(a),d=Math.sin(a);return[512+u*c-v*d,512+u*d+v*c];})),EDGE=[-1,1].map(s=>[spin([[-40,0],[-50,-370],[0,-492],[0,0]],s),spin([[0,0],[0,-492],[50,-370],[40,0]],s),spin([[-80,300],[80,300],[64,332],[-64,332]],s),spin([[-20,330],[20,330],[20,410],[0,436],[-20,410]],s)]);
const BITS=[[[430,96],[462,60],[468,112]],[[596,70],[640,104],[602,122]],[[650,250],[690,262],[662,290]],[[350,420],[384,432],[356,462]],[[640,560],[684,590],[648,606]],[[388,690],[424,712],[396,734]]];
// the shield is a little smaller than it is written down here, so that the blades show
const K=.8,near=(x,y,P)=>{const[d,n]=far((x-512)/K+512,(y-528)/K+540,P);return[d*K,n];};
const LIGHT=[.55,.835],px=Buffer.alloc(N*N*4,255);
for(let y=0;y<N;y++)for(let x=0;x<N;x++){const m=Math.hypot(x-512,y-512),a=Math.atan2(y-512,x-512),ray=step(.35,.65,Math.sin(a*11+.4)*.5+.5);
  let c=over([64,44,176],[9,9,32],step(60,560,m));c=c.map(v=>v*mix(1,1.28,ray*(1-step(200,620,m))));
  for(const[A,B,G,H]of EDGE){const p=far(x,y,A)[0],q=far(x,y,B)[0],d=Math.min(p,q);c=add(c,[30,130,220],Math.exp(-Math.max(d,0)/30)*.75);c=over(c,[244,252,255],1-step(-1,1,p));c=over(c,[132,206,255],1-step(-1,1,q));for(const[P,k]of[[G,[196,160,92]],[H,[54,60,86]]]){const e=far(x,y,P)[0];c=over(c,[10,10,26],1-step(5,8,e));c=over(c,k,1-step(-1,1,e));}}
  // the two halves: a dark line, a bright cut rim, and a flat face in two shades
  for(const[P,s]of[[L,-1],[R,1]]){const[d,n]=near(x,y,P);if(d>16){continue;}c=over(c,[7,8,24],1-step(11,14,d));const l=n[0]*LIGHT[0]+n[1]*LIGHT[1],rim=l>.45?[255,240,196]:l>-.1?[222,178,98]:l>-.6?[164,116,58]:[108,72,44];
    const fold=(x-512)*s*.62+(y-250)*-.18>62+(y>520?(y-520)*-.42:0),face=s<0?(fold?[34,76,206]:[58,116,250]):(fold?[18,40,128]:[28,62,182]),deep=clamp(1.12-(y-170)/1500);let f=face.map(v=>v*deep);f=over(f,[8,14,52],(1-step(26,46,-d))*.75);if(-d>58&&-d<66)f=over(f,s<0?[130,176,255]:[74,116,230],.8);
    c=over(c,f,1-step(-1,1,d));c=over(c,rim,(1-step(-1,1,d))*step(-29,-27,d));}
  // light pours out of the rift
  {const[d]=near(x,y,RIFT),e=Math.max(d,0);c=add(c,[40,190,255],Math.exp(-e/20)*.95+Math.exp(-e/75)*.38);c=over(c,[190,244,255],1-step(-1,2,d));c=over(c,[255,255,255],1-step(-9,-5,d));}
  for(const P of BITS){const[d]=far(x,y,turn(P));if(d<40){c=add(c,[40,180,255],Math.exp(-Math.max(d,0)/11)*.8);c=over(c,[232,251,255],1-step(-1,1,d));}}
  const o=(y*N+x)*4;for(let i=0;i<3;i++)px[o+i]=clamp(c[i],0,255);}
const out=path.join(root,'build/icon-new.png');fs.writeFileSync(out,png(N,N,6,px,4));execFileSync('sips',['-s','format','jpeg','-s','formatOptions','92','-z','768','768',out,'--out',path.join(root,'android/res/drawable-nodpi/icon_art.jpg')],{stdio:'ignore'});
