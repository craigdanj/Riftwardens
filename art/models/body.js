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
