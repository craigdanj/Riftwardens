// What the heroes share: how arms and legs move. One unit is about a third of a hero. x to its left, y up, z forward.
const hero=(f,o)=>({size:18,rad:27,tall:60,act:1,hip:.7,f,...o});
// Where foot s (1 left, -1 right) is in this pose, for legs w apart with steps l long.
const footAt=(s,w,l=.42,h=.3)=>AIR?[s*w*1.15,.28+(s>0?.16:0),s>0?-.1:-.42]:[s*w,max(0,s*WL)*h,s*WK*l+(WL?-s*WL*.05:0)];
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
const trot=(x,y,z,hy,l,w,r,m,paw)=>{for(const s of[-1,1])for(const f of[1,-1]){const q=s*f*WK,u=max(0,s*f*WL)*.22,sz=f*l,p=AIR?[s*w,f>0?.6:.34,f>0?l*1.9:-l*1.85]:AT>0&&f>0?[s*w,.5,l*1.45]:[s*w,.1+u,sz+q*.36+.03];limb(x,y,z,[s*w*.9,hy,sz*.9],p,[s*.04,.02,f>0?-.1:.16],[r,r*.62,r*.5],m);U(ell(x-p[0],y-p[1]+.01,z-p[2]-.05,r*.62,.1,r*.85),paw);}};
