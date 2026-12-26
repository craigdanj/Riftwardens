// What the heroes share: how arms and legs move. One unit is about a third of a hero. x to its left, y up, z forward.
const hero=(f,o)=>({size:18,rad:27,tall:60,act:1,hd:1,poses:12,hip:.7,f,...o});
// Where foot s (1 left, -1 right) is in this pose, for legs w apart with steps l long.
const footAt=(s,w,l=.58,h=.34)=>!WK&&!WL&&!AT&&!AIR?[s*w*1.18,0,s*.17]:AIR?[s*w*1.15,.28+(s>0?.16:0),s>0?-.1:-.42]:[s*w,max(0,s*WL)*h,s*WK*l+(WL?-s*WL*.05:0)];
// Where hand s is. o: how it rests, [out, height, forward]. The right hand strikes; both: the left one too.
const handAt=(s,o,both=0,k=1)=>{const[a,b,c]=o,q=s<0||both;if(AIR)return[s*(a+.05*k),b+1.0*k,c+.1];if(AT<0)return q?[s*(a+.12*k),b+.95*k,c-.75*k]:[s*a,b+.15,c+.3*k];if(AT>0)return q?[s*a*.45,b+.12*k,c+1.0*k]:[s*(a+.1),b,c-.35*k];return[s*a,b+abs(WK)*.06,c-s*WK*.36*k];};
// A bent limb from a to b, with the joint pushed out by (i, j, k). r: thick at the start, middle and end.
const limb=(x,y,z,a,b,[i,j,k],[r,m,e],mat,mat2=mat)=>{const c=[(a[0]+b[0])/2+i,(a[1]+b[1])/2+j,(a[2]+b[2])/2+k];U(cap(x,y,z,...a,...c,r,m),mat);U(cap(x,y,z,...c,...b,m,e),mat2);return c;};
// Round eyes that look out along z. r: how big, look: which way.
const eyes=(x,y,z,w,r,o={})=>{for(const s of[-1,1]){const X=x-s*w;U(ell(X,y,z,r,r*(o.h||1),r*.55),WHITE);U(ell(X+s*r*.12,y+(o.up||0)*r-r*.04,z-r*.3,r*.52,r*.6*(o.h||1),r*.36),o.m||BLACK);U(sph(X-r*.16,y+r*.24,z-r*.56,r*.17),WHITE);if(o.lid){const[u,v]=rot(s*(o.tilt||0),X,y-r*(o.at||.55));U(box(u,v,z-r*.12,r*1.12,r*.4,r*.62,r*.25),o.lid);}}};
// A cape that hangs from (0, h, z0) and swings out behind while walking. w: half its width at the top and the bottom.
const cape=(x,y,z,h,len,w,w2,z0,m=CLOTH)=>{const t=clamp((h-y)/len),sw=(AIR?.75:AT>0?.6:abs(WK)*.12+(WK||WL?.3:.05)),Z=z0-t*t*sw-.1*t+cos(x*7+t*2)*.05*t,W=mix(w,w2,sqrt(t));U(max(box(x,y-h+len/2,z-Z,W,len/2+.03*cos(x*9),.045,.03),-(y-h+len))*.7,m);if(D<.03&&M===m&&t>.88)M=GOLD;};
const at3=(x,y,z,p)=>[x-p[0],y-p[1],z-p[2]];
// A long flat blade from point h along direction d, L long and w wide, with a bright edge e.
const sword=(x,y,z,h,d,L,w,m=METAL,e=RUNE)=>{const n=norm(d),X=x-h[0],Y=y-h[1],Z=z-h[2],t=X*n[0]+Y*n[1]+Z*n[2],q=clamp(t,0,L),far=hyp(X-n[0]*q,Y-n[1]*q,Z-n[2]*q);if(far-w>D)return;const A=norm(cross(n,[1,.001,0])),px=X-n[0]*t,py=Y-n[1]*t,pz=Z-n[2]*t,a=px*A[0]+py*A[1]+pz*A[2],b=sqrt(max(0,px*px+py*py+pz*pz-a*a)),W=w*(1-.75*step(L*.78,L,t));U(max(abs(a)+b*1.3-W,b-.045,t-L,-t)*.62,m);if(D<.02&&M===m&&a>W*.35)M=e;};
// Two legs on the ground for somebody who walks upright, with boots.
const legs=(x,y,z,w,hip,m,m2,boot,r=.15)=>{for(const s of[-1,1]){const f=footAt(s,w);limb(x,y,z,[s*w*.72,hip,0],[f[0],f[1]+.14,f[2]-.03],[0,.02,.12],[r,r*.8,r*.62],m,m2);U(ell(x-f[0],y-f[1]-.09,z-f[2]-.07,r*.85,.1,r*1.45),boot);U(cap(x,y,z,f[0],f[1]+.1,f[2]-.02,f[0],f[1]+.34,f[2]-.01,r*.8,r*.9),boot);}};
// Four running legs for a mount. hy: how high the hips are, l: how long the body is, w: how wide.
const trot=(x,y,z,hy,l,w,r,m,paw)=>{for(const s of[-1,1])for(const f of[1,-1]){const q=s*f*WK,u=max(0,s*f*WL)*.22,sz=f*l+(WK||WL||AT?0:s*f*.1),p=AIR?[s*w,f>0?.6:.34,f>0?l*1.9:-l*1.85]:AT>0&&f>0&&abs(WK)<1?[s*w,.5,l*1.45]:[s*w,.1+u,sz+q*.5+.03];limb(x,y,z,[s*w*.9,hy,sz*.9],p,[s*.04,.0,f>0?-.13:.22],[r*1.22,r*.62,r*.5],m);U(ell(x-s*w*.95,y-hy+.05,z-sz*.88,r*.95,r*1.5,r*1.25),m);U(ell(x-p[0],y-p[1]+.01,z-p[2]-.06,r*.72,.12,r*.95),paw);for(let i=-1;i<2;i++)U(cap(x,y,z,p[0]+i*r*.38,p[1]+.02,p[2]+r*.72,p[0]+i*r*.44,p[1]-.07,p[2]+r*1.35,.05,.008),BONE);}};
// ---- armour, cloth and weapons ----
// Where a hand or a weapon is: at rest (and swinging while walking), drawn back, striking, in the air.
const hold=(s,n,b,k,a)=>AIR?a:AT<0?b:AT>0?k:[n[0],n[1]+abs(WK)*.05,n[2]-s*WK*.24],aim=(n,b,k,a)=>AIR?a:AT<0?b:AT>0?k:n;
// The point p in the space of something held at h: y along d, z towards the cutting edge e.
const frame=(x,y,z,h,d,e=[0,0,1])=>{const Y=norm(d),X=norm(cross(Y,e)),Z=cross(X,Y),p=[x-h[0],y-h[1],z-h[2]];return[dot(p,X),dot(p,Y),dot(p,Z)];};
// Paint what was just added: only if it is now the nearest thing.
const put=(d,m,t,on)=>{if(d<D){D=d;M=on?t:m;}};
// A domed plate with a bright rim; cut: how high its edge is.
const dome=(x,y,z,a,b,c,m,t=GOLD,cut=0,rim=.055)=>{const e=ell(x,y,z,a,b,c);if(e<D+.2)put(max(e,-(y-cut))*.9,m,t,y-cut<rim);};
// Shoulder armour of n plates, one under the other. s: side, p: where, r: how big, k: spikes.
const pauldron=(x,y,z,s,p,r,n,m,t=GOLD,k=0,km=BONE)=>{const X=x-s*p[0],Y=y-p[1],Z=z-p[2];if(skip(X,Y,Z,r*2.4))return;for(let i=n-1;i>=0;i--){const[u,v]=rot(s*(.32+i*.2),X-s*i*r*.2,Y+i*r*.42);dome(u,v,Z,r*(1-i*.07),r*.66,r*(1.02-i*.08),i&1?STEEL:m,t,-.02,r*.17);}for(let i=0;i<k;i++){const q=(i-(k-1)/2)*r*.62;cone(X,Y,Z,s*r*.25,r*.4,q,s*r*(.85-abs(q)*.4),r*1.35-abs(q)*.5,q*1.5-.05,r*.2,km);}};
// Legs in armour: a thigh, a plate over the shin, a knee and a pointed boot.
const greaves=(x,y,z,w,hip,m,pl,t=GOLD,r=.17,l=.58)=>{for(const s of[-1,1]){const f=footAt(s,w,l),a=[f[0],f[1]+.17,f[2]-.04],k=limb(x,y,z,[s*w*.66,hip,0],a,[s*.05,.05,.15],[r*1.15,r*.86,r*.6],m);if(hyp(x-k[0],y-k[1]+.15,z-k[2])-.75>D)continue;
  {const X=mix(k[0],a[0],.45),Y=mix(k[1],a[1],.45),Z=mix(k[2],a[2],.45);const d=sm(cap(x,y,z,k[0],k[1]-.06,k[2]+.03,a[0],a[1],a[2]+.02,r*1.02,r*.66),ell(x-mix(k[0],a[0],.3),y-mix(k[1],a[1],.3),z-mix(k[2],a[2],.3)+r*.35,r*.95,r*1.7,r*.9),.08);put(d,pl,t,y>k[1]-.12||abs(x-X)<.022&&z>Z);}
  dome(x-k[0],y-k[1]+.03,z-k[2]-.03,r*1.02,r*1.25,r*1.12,pl,t,-.07,.035);cone(x,y,z,k[0],k[1]+.02,k[2]+r*.8,k[0]+s*.03,k[1]+.2,k[2]+r*1.5,r*.36,t);
  U(max(sm(ell(x-f[0],y-f[1]-.06,z-f[2]-.03,r*.8,.17,r*1.15),box(x-f[0],y-f[1]-.05,z-f[2]-.15,r*.62,.05,r*1.15,.05),.08),-(y-f[1])),pl);}};
// A flared gauntlet from the elbow e to the hand h, and a fist.
const gaunt=(x,y,z,e,h,r,m,t=GOLD,f=LEATH)=>{const a=e.map((v,i)=>mix(v,h[i],.18)),b=e.map((v,i)=>mix(v,h[i],.86)),q=clamp(((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1])+(z-a[2])*(b[2]-a[2]))/((b[0]-a[0])**2+(b[1]-a[1])**2+(b[2]-a[2])**2));put(cap(x,y,z,...a,...b,r*1.45,r*.92)*.95,m,t,q<.14||q>.9);U(box(x-h[0],y-h[1],z-h[2],r*.92,r*.86,r*.98,r*.5),f);for(let i=0;i<3;i++)U(cap(x,y,z,h[0]-r*.7,h[1]+(i-1)*r*.55,h[2]+r*.85,h[0]+r*.7,h[1]+(i-1)*r*.55,h[2]+r*.85,r*.32),f);};
// A strip of cloth hung along the points P ([y, z] from the top down). w0, w1: half its width above and below. o: f folds, n how many, rag how torn, th how thick.
const strip=(x,y,z,x0,P,w0,w1,m,t=0,o={})=>{const X=x-x0,n=P.length-1;let b=9,T=0,L=0;for(let i=0;i<n;i++){const A=P[i],C=P[i+1],u=C[0]-A[0],v=C[1]-A[1],k=clamp(((y-A[0])*u+(z-A[1])*v)/(u*u+v*v)),d=hyp(y-A[0]-u*k,z-A[1]-v*k);L+=hyp(u,v);if(d<b){b=d;T=(i+k)/n;}}const W=mix(w0,w1,T);if(max(b-.16,abs(X)-W)>D)return;let d2=9;{const f=(o.f||0)*sin(X*(o.n||9)+T*3)*T;for(let i=0;i<n;i++){const A=P[i],C=P[i+1],u=C[0]-A[0],v=C[1]-A[1],k=clamp(((y-A[0])*u+(z-f-A[1])*v)/(u*u+v*v));d2=min(d2,hyp(y-A[0]-u*k,z-f-A[1]-v*k));}}
  const cut=o.rag?(T-1+o.rag*(.5+.5*sin(X*(o.k||17)+1.3)*cos(X*7.3)))*L:-9;put(max(d2-(o.th||.03),abs(X)-W,cut)*.68,m,t,t&&(abs(X)>W-.045||(o.rag?cut>-.07:T>.95)));};
// How far a cloak swings out behind, and the points of one that hangs from height h, len long.
const swing=()=>AIR?.95:AT>0?.8:WK||WL?.62+abs(WL)*.12:.16,hang=(h,z0,len,k=1)=>{const w=swing()*k;return[[h,z0],[h-len*.3,z0-.1-w*.16],[h-len*.65,z0-.16-w*.6],[h-len*(1-w*.16),z0-.2-w*1.15]];};
// A double or single axe head at height h on a shaft along y. r: how big.
const axe=(X,Y,Z,h,r,two,m=METAL,e=IVORY)=>{for(const s of two?[1,-1]:[1]){const z=Z*s,q=hyp(z-r*.18,Y-h),d=max(q-r,(r*.62-hyp(z-r*.1,Y-h-r*.98)),(r*.62-hyp(z-r*.1,Y-h+r*.98)),-z+.02);put(max(d,abs(X)-mix(.075,.012,clamp((q-r*.3)/(r*.7))))*.75,m,e,q>r*.84);}U(box(X,Y-h,Z,.085,r*.34,.1,.03),STEEL);};
// A body: hips, a narrow waist and a broad chest. w: how broad, h: height of the waist, t: of the shoulders.
const trunk=(x,y,z,w,h,t,m,dp=.62)=>{const c=mix(h,t,.62);return sm(sm(ell(x,y-h+.04,z,w*.6,.22,w*.5),cap(x,y,z,0,h,0,0,c,.02,w*.5,w*.62),.12),sm(ell(x,y-c,z-.03,w,(t-h)*.4,w*dp),box(x,y-t+.06,z+.02,w*.78,.07,w*.34,.07),.18),.16);};
// ---- cut plates, hair and faces ----
// The distance to a flat shape with straight sides; its corners P run anticlockwise.
const convex=(u,v,P)=>{let d=-9;for(let i=0;i<P.length;i++){const A=P[i],B=P[(i+1)%P.length],a=B[0]-A[0],b=B[1]-A[1];d=max(d,((u-A[0])*b-(v-A[1])*a)/hyp(a,b));}return d;};
// A plate of armour in that shape, facing Z. b: how round it is from side to side, k: how sharp its ridge, v: how it curls along Y, th: how thick, rim: how wide the trim t is.
const slab=(X,Y,Z,P,o,m,t=0)=>{const e=convex(X,Y,P);if(e-.05>D)return;const w=abs(Z+(o.b||0)*X*X+(o.k||0)*abs(X)+(o.v||0)*Y*Y)-(o.th||.018),d=max(e,w,(e+w+.012)*.707);put(d*.7,m,t,t&&e>-(o.rim||.016)*.72);};
// Hair in the wind along the points P, R thick at each, with strands: gone at the end.
const mane=(x,y,z,P,R,m,flat=1,cut=1)=>{let d=9;const X=x*flat;for(let i=0;i<P.length-1;i++){const A=P[i],B=P[i+1];d=sm(d,cap(X,y,z,A[0]*flat,A[1],A[2],B[0]*flat,B[1],B[2],R[i],R[i+1]),.05);}if(d-.03<D)U((d+(d<.1?cut*(.006*sin(x*75+y*5+z*30)+.005*sin(x*37-z*40+y*7)):0))*.7/max(1,flat*.8),m);};
// A face that looks out along Z. r: how big, skin, lip and eye colours; o.brow: what the brows are.
const visage=(x,Y,Z,r,skin,lip,eye,brow,E=1)=>{x/=r;Y/=r;Z/=r;const q=(d,m)=>U(d*r,m);let d=sm(ell(x,Y-.03,Z,.135,.165,.155),ell(x,Y+.1,Z-.035,.076,.088,.092),.13);d=sm(d,cap(x,Y,Z,0,.015,.145,0,-.045,.172,.01,.019),.035);for(const s of[-1,1]){d=sm(d,ell(x-s*.075,Y+.035,Z-.095,.04,.03,.04),.05);d=max(d,-ell(x-s*.057,Y-.006,Z-.158,.036,.02,.03)+0);}d=sm(d,ell(x,Y+.165,Z-.085,.026,.022,.026),.05);q(d,skin);
  for(const s of[-1,1]){q(ell(x-s*.057,Y-.005+(E-1)*.012,Z-.126,.031*E,.017*E,.02),WHITE);q(ell(x-s*.054,Y-.005+(E-1)*.012,Z-.138,.0155*E,.017*E,.014),eye);if(E>1)q(ell(x-s*.053,Y-.0,Z-.151,.007,.01,.006),BLACK);q(cap(x,Y,Z,s*.026,.008,.146,s*.06,.024,.146,.006,.008),BLACK);q(cap(x,Y,Z,s*.06,.024,.146,s*.1,.018,.112,.008,.003),BLACK);q(cap(x,Y,Z,s*.024,.05,.155,s*.098,.07,.115,.009,.004),brow);}q(ell(x,Y+.1,Z-.128,.032,.0085,.016),lip);q(ell(x,Y+.113,Z-.125,.024,.009,.016),lip);};
const rockd=(x,y,z,a,b,c,q=5)=>{let d=-9;const X=x/a,Y=y/b,Z=z/c;for(const v of ROCKS[q]){const e=X*v[0]+Y*v[1]+Z*v[2]-v[3];if(e>d)d=e;}return max(d,hyp(X,Y,Z)-1.02)*min(a,b,c)*.9-.012;};
