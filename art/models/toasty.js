// Toasty the Toaster: chrome, two slots, four settings and oven gloves.
MODEL.toasty=hero((x,y,z)=>{
  for(const s of[-1,1]){const f=footAt(s,.36,.36,.26);limb(x,y,z,[s*.32,.72,0],[f[0],f[1]+.18,f[2]],[0,0,.1],[.12,.11,.11],SLATE);for(let i=0;i<3;i++)U(max(hyp(x-mix(s*.32,f[0],.3+i*.2),z-mix(0,f[2],.3+i*.2)-.06)-.15,abs(y-mix(.72,f[1]+.18,.3+i*.2))-.025),METAL);U(ell(x-f[0],y-f[1]-.1,z-f[2]-.09,.22,.16,.32),RED);U(max(ell(x-f[0],y-f[1]-.1,z-f[2]-.09,.24,.18,.34),y-f[1]-.06),IVORY);}
  // the body, round shouldered chrome with a red-hot inside
  const Y=y-1.42;{const d=box(x,Y,z,.78,.66,.5,.26);U(max(d,-box(x,Y-.62,z-.17,.52,.4,.085,.03),-box(x,Y-.62,z+.17,.52,.4,.085,.03)),METAL);if(D<.02&&M===METAL&&Y>.2&&abs(d)>.06)M=LAVA;for(const s of[-1,1])U(box(x,Y-.36,z-s*.17,.5,.03,.07,.02),LAVA);U(box(x,Y+.56,z,.82,.12,.54,.08),CLOTH);if(D<.02&&M===CLOTH&&Y>-.5)M=GOLD;U(max(box(x,Y,z,.795,.5,.515,.27),abs(abs(x)-.62)-.05),CLOTH);}
  // toast, higher when he attacks
  for(const s of[-1,1]){const h=AIR?1.12:AT>0?1.0:AT<0?.5:.66+(s>0?.05:-.05)+abs(WL)*.06,a=AIR||AT>0?s*.16:s*.05,[u,v]=rot(a,x-s*(AIR?.12:.0),Y-h),Z=z-s*.17;U(min(box(u,v+.06,Z,.4,.3,.055,.05),max(hyp(u*.92,v-.14)-.42,abs(Z)-.055,-v+.02)),AUT);if(D<.02&&M===AUT&&max(abs(u)-.31,abs(v+.02)-.27)<0&&abs(Z)>.045)M=SAND;if(s<0&&D<.02&&M===SAND&&(max(abs(u)-.13,abs(v-.0)-.12))*1<0&&Z<0)M=YELLOW;}
  // face on the front: eyes, eyebrows of soot and a grille for a grin
  eyes(x,Y-.1,z-.5,.24,.17,{h:1.1,m:BLACK,up:.05});for(const s of[-1,1]){const[u,v]=rot(s*.32+(AT>0?s*.2:0),x-s*.25,Y-.35);U(box(u,v,z-.53,.18,.045,.05,.03),BLACK);U(ell(x-s*.52,Y+.12,z-.47,.11,.08,.05),PINK);}
  {const q=Y+.24+cos(x*4)*-.0+x*x*-.35,o=AT>0||AIR?.17:.1;U(max(abs(x)-.34,abs(q)-o,abs(z-.5)-.04),LAVA);for(let i=-3;i<4;i++)U(max(abs(x-i*.1)-.018,abs(q)-o,abs(z-.52)-.035),METAL);U(max(abs(max(abs(x)-.34,abs(q)-o))-.028,abs(z-.51)-.035),COPPER);}
  // the lever and the dial at his side
  U(box(x-.8,Y-.1,z,.02,.34,.05,.01),BLACK);U(box(x-.9,Y-(AT?-.18:.18),z,.12,.06,.11,.03),RED);U(max(hyp(Y+.12,z)-.15,abs(x+.8)-.07),GOLD);U(box(x+.88,Y+.05,z,.02,.08,.025,.01),RED);
  // the cable for a tail
  {const w=WK*.2;U(cap(x,y,z,0,.95,-.5,w,.6,-.95,.05),BLACK);U(cap(x,y,z,w,.6,-.95,w*1.5,.85,-1.3,.05),BLACK);U(box(x-w*1.5,y-.92,z+1.36,.11,.1,.12,.03),IVORY);for(const s of[-1,1])U(cap(x,y,z,w*1.5+s*.05,.98,-1.44,w*1.5+s*.05,1.05,-1.58,.02),GOLD);}
  // bendy arms with oven gloves
  for(const s of[-1,1]){const h=handAt(s,[1.05,.98,.3],0,.95);limb(x,y,z,[s*.78,1.5,0],h,[s*.2,-.12,-.05],[.085,.085,.085],SLATE);const[X,Y1,Z]=at3(x,y,z,h);if(skip(X,Y1,Z,.6))continue;U(max(hyp(X,Z)-.2,abs(Y1-.17)-.09),IVORY);U(ell(X,Y1+.05,Z-.06,.23,.23,.26),CLOTH);U(ell(X+s*.2,Y1-.0,Z-.1,.09,.12,.11),CLOTH);if(D<.03&&M===CLOTH&&abs(fr(X+Y1,.15))<.014)M=GOLD;if(D<.03&&M===CLOTH&&abs(fr(X-Y1,.15))<.014)M=GOLD;if((AT>0&&s<0)||AIR){leaves(ell(X,Y1+.02,Z-.4,.24,.24,.3),x*1.4,y*1.4,z*1.4,LAVA,.5);leaves(ell(X,Y1-.12,Z-.52,.16,.18,.2),x*1.4,y*1.4,z*1.4,AMBER,.4);}}
},{rad:34,tall:56,top:46,hip:.7});
