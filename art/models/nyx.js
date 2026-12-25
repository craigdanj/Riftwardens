// Nyx the Shadow Mage: a hood with two burning eyes in it, a robe that comes apart into smoke, and a crescent blade.
MODEL.nyx=hero((x,y,z,p)=>{
  const sway=AIR?-.4:AT>0?-.45:WK||WL?-.5:-.12;
  cape(x,y,z,2.15,1.6,.38,.72,-.24,NIGHT);if(D<.03&&M===GOLD)M=MAGIC;
  {const t=clamp((1.8-y)/1.6),Z=z-sway*t*t,a=Math.atan2(Z,x),r=hyp(x,Z*1.05),hem=.24+.2*cos(a*5+1)+.1*cos(a*11);U(max(r-.24-.42*t**1.2-.05*cos(a*7)*t,y-1.85,hem-y)*.62,NIGHT);if(D<.03&&M===NIGHT){if(y<hem+.1)M=MAGIC;else if(Z>0&&abs(abs(x)-.13-t*.12)<.03)M=CLOTH;}}
  for(let i=0;i<6;i++){const a=i*1.05+p*.5;U(ell(x-cos(a)*.38,y-.16-(i%3)*.09,z-sin(a)*.34-sway,.13,.06,.13),NIGHT);}
  U(sm(ell(x,y-1.7,z,.29,.4,.23),ell(x,y-2.0,z,.4,.16,.22),.1),NIGHT);U(max(ell(x,y-1.62,z-.01,.31,.3,.26),abs(y-1.6)-.2),CLOTH);if(D<.02&&M===CLOTH&&abs(fr(y,.12))<.018)M=GOLD;U((abs(x)/.1+abs(y-1.9)/.15+abs(z-.26)/.07-1)*.05,MAGIC);
  // spiked shoulders
  for(const s of[-1,1]){const[u,v]=rot(s*.45,x-s*.45,y-2.08);U(max(ell(u,v,z,.29,.17,.27),-v-.03),CLOTH);U(max(abs(hyp(u,z)-.27)-.03,abs(v+.01)-.03),GOLD);for(let i=0;i<3;i++)U(cap(x,y,z,s*(.44+i*.08),2.18-i*.03,-.06,s*(.62+i*.16),2.62-i*.2,-.16,.06,.008),NIGHT);}
  // hood, nothing inside but eyes
  {const Y=y-2.48,Z=z-.05;U(ell(x,Y,Z,.21,.27,.2),BLACK);for(const s of[-1,1]){const[u,v]=rot(s*.4,x-s*.095,Y-.0);U(ell(u,v,Z-.2,.07,.035,.05),MAGIC);}
   const h=max(ell(x,Y-.03,Z+.04,.36,.42,.38),-ell(x,Y+.05,Z-.3,.23,.33,.4));U(h*.9,NIGHT);if(D<.03&&M===NIGHT&&Z>.02&&ell(x,Y+.05,Z-.3,.285,.39,.5)<0)M=CLOTH;U(cap(x,Y,Z,0,.27,-.1,0,.52,-.5,.2,.02),NIGHT);
   for(const s of[-1,1]){U(cap(x,Y,Z,s*.24,.24,-.02,s*.5,.42,-.08,.07,.05),BONE);U(cap(x,Y,Z,s*.5,.42,-.08,s*.46,.82,.02,.05,.008),BONE);}}
  // long sleeves and thin claws
  const R=AIR?[-.75,2.65,.2]:AT<0?[-.8,2.2,-.35]:AT>0?[-.45,1.95,.75]:[-.72,1.6,.3],L=AIR?[.75,2.65,.2]:AT<0?[.45,1.8,.5]:AT>0?[.2,1.95,1.0]:[.64,1.7,.4];
  for(const[s,h]of[[-1,R],[1,L]]){const e=limb(x,y,z,[s*.4,2.05,0],h,[s*.16,-.16,-.12],[.11,.12,.06],NIGHT);{const u=h[0]-e[0],v=h[1]-e[1],w=h[2]-e[2],t=clamp(((x-e[0])*u+(y-e[1])*v+(z-e[2])*w)/(u*u+v*v+w*w),0,.66);U((hyp(x-e[0]-u*t,y-e[1]-v*t+t*.06,z-e[2]-w*t)-mix(.1,.2,t))*.75,t>.59?CLOTH:NIGHT);}U(sph(...at3(x,y,z,h),.075),PALE);for(let k=-1;k<2;k++)U(cap(x,y,z,...h,h[0]+k*.07,h[1]+(s>0?.1:.02),h[2]+.17,.03,.006),PALE);}
  // the staff with a crescent
  {const X=x-R[0],[Z,V]=rot(AT>0?.7:AT<0?-.45:.1,z-R[2],y-R[1]);if(hyp(X,V-.2,Z)-1.8<D){U(cap(X,V,Z,0,-1.35,0,0,1.0,0,.04,.045),BARK2);const r=hyp(X,V-1.35),q=hyp(X+.12,V-1.44);U(max(r-.38,.31-q,abs(Z)-.04)*.85,METAL);if(D<.02&&M===METAL&&r>.33)M=MAGIC;U(sph(X+.06,V-1.4,Z,.11),MAGIC);U(max(hyp(X,Z)-.075,abs(V-.92)-.07),GOLD);}}
  // orbs of darkness
  for(let i=0;i<3;i++){const a=i*TAU/3+p*.45,c=AT>0&&!i?[L[0],L[1]+.05,L[2]+.3]:[cos(a)*.95,1.25+.15*sin(i*2+p),sin(a)*.95];U(sph(...at3(x,y,z,c),.12),NIGHT);{const[X,V,Z]=at3(x,y,z,c);tor(X,...rot(.5+i,V,Z),.18,.018,MAGIC);}}
},{rad:35,tall:74,top:57,hip:1.4,lift:.1,lean:.7});
