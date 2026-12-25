// Solwin the Light Wizard: an old man in white and gold, with a small sun on his staff and a halo of light behind him.
MODEL.sol=hero((x,y,z,p)=>{
  const sway=AIR?-.25:AT>0?-.2:WK||WL?-.22:-.03,X0=x-WK*.05;
  cape(x,y,z,2.05,1.7,.36,.56,-.26); // first, because it gives cloth near it a golden hem
  {const t=clamp((1.8-y)/1.75),Z=z-sway*t*t,a=Math.atan2(Z,X0),r=hyp(X0,Z*1.05),R=.27+.4*t**1.3+.035*cos(a*8)*t;U(max(r-R,y-1.85,.05-y)*.75,IVORY);if(D<.03&&M===IVORY){if(y<.2)M=GOLD;else if(Z>0&&abs(X0)<.15+t*.05)M=CLOTH;else if(Z>0&&abs(X0)<.2+t*.05)M=GOLD;else if(abs(y-.36)<.035)M=CLOTH;}}
  for(const s of[-1,1])if((WK||WL)&&s*WK>=0)U(ell(x-s*.2,y-.08,z-.42*abs(WK)-.2,.12,.08,.2),BARK);
  U(max(abs(hyp(x,z*1.08)-.34)-.05,abs(y-1.42)-.06),GOLD);U(cap(x,y,z,.12,1.4,.35,.16,.95,.42,.05,.04),GOLD);
  U(sm(ell(x,y-1.75,z,.34,.35,.26),ell(x,y-1.98,z,.42,.18,.25),.1),IVORY);
  // a short cape over the shoulders
  U(max(ell(x,y-1.86,z,.52,.36,.37),-(y-1.78)-.06*cos(Math.atan2(z,x)*7))*.8,CLOTH);if(D<.025&&M===CLOTH&&y<1.83)M=GOLD;U((abs(x)/.09+abs(y-1.98)/.12+abs(z-.33)/.07-1)*.05,AMBER);
  // head: kind eyes, a great white beard and a tall hat
  {const Y=y-2.42,Z=z-.07;U(ell(x,Y,Z,.24,.26,.24),SKIN);const b=sm(ell(x,Y+.24,Z-.13,.24,.22,.16),ell(x,Y+.62,Z-.2,.15,.42,.1),.12);if(b-.1<D)U(b<.3?b+(noise(x*13,y*3,z*8)-.5)*.075:b-.04,SNOW);U(sm(ell(x,Y+.05,Z+.1,.27,.36,.2),1,.01),SNOW);for(const s of[-1,1]){U(cap(x,Y,Z,s*.04,-.11,.26,s*.26,-.24,.22,.06,.015),SNOW);U(ell(x-s*.09,Y-.01,Z-.215,.04,.036,.03),AMBER);const[u,v]=rot(s*.2,x-s*.1,Y-.075);U(ell(u,v,Z-.225,.085,.03,.04),SNOW);}U(ell(x,Y+.05,Z-.26,.045,.065,.06),SKIN);
   const[H,G]=rot(-.12,Y-.17,Z);U(max(hyp(x,G)-.58+.03*cos(Math.atan2(G,x)*3),abs(H-.0-hyp(x,G)*-.06)-.028)*.8,CLOTH);U(max(abs(hyp(x,G)-.29)-.03,abs(H-.06)-.05),GOLD);U(cap(x,H,G,0,.02,0,0,.55,-.06,.28,.13),CLOTH);U(cap(x,H,G,0,.55,-.06,.08,.92,-.28,.13,.025),CLOTH);U(sph(x-.08,H-.94,G+.3,.065),AMBER);if(D<.02&&M===CLOTH&&H>.12&&noise(x*6+3,H*6,G*6)>.8)M=GOLD;}
  // the halo
  {const Y=y-2.35,Z=z+.45,r=hyp(x,Y),a=Math.atan2(Y,x);U(max(abs(r-.72)-.035,abs(Z)-.025),GOLD);const q=abs(fr(a+p*.05,TAU/12))*r;U(max(q-.045*(1-(r-.76)/.24),r-.98,.78-r,abs(Z)-.02)*.8,AMBER);}
  // wide sleeves, staff and an open hand full of light
  const R=AIR?[-.72,2.6,.25]:AT<0?[-.75,2.2,-.3]:AT>0?[-.4,1.9,.75]:[-.72,1.55,.32],L=AIR?[.72,2.6,.25]:AT<0?[.45,1.8,.5]:AT>0?[.35,1.95,.9]:[.66,1.65,.36];
  for(const[s,h]of[[-1,R],[1,L]]){const e=limb(x,y,z,[s*.4,2.0,0],h,[s*.15,-.15,-.1],[.12,.13,.07],IVORY);{const u=h[0]-e[0],v=h[1]-e[1],w=h[2]-e[2],t=clamp(((x-e[0])*u+(y-e[1])*v+(z-e[2])*w)/(u*u+v*v+w*w),0,.68);U((hyp(x-e[0]-u*t,y-e[1]-v*t,z-e[2]-w*t)-mix(.12,.21,t))*.8,t>.6?GOLD:IVORY);}U(sph(...at3(x,y,z,h),.1),SKIN);}
  {const X=x-R[0],[Z,V]=rot(AT>0?.6:AT<0?-.4:.08,z-R[2],y-R[1]);if(hyp(X,V-.2,Z)-1.75<D){U(cap(X,V,Z,0,-1.45,0,0,1.02,0,.045,.05),BLOND);U(max(hyp(X,Z)-.085,abs(V-.98)-.06),GOLD);U(sph(X,V-1.32,Z,.17),AMBER);for(let i=0;i<8;i++){const a=i*TAU/8;cone(X,V,Z,cos(a)*.18,1.32+sin(a)*.18,0,cos(a)*.38,1.32+sin(a)*.38,0,.07,GOLD);}}}
  U(sph(x-L[0],y-L[1]-.2,z-L[2]-.03,AT>0||AIR?.16:.09),AMBER);
},{rad:34,tall:78,top:60,hip:1.3,lean:.6});
