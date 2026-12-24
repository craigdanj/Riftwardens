// Patch the Patchbot: a hovering first-aid robot with a lamp on its forehead and a tank of something green.
MODEL.patch=hero((x,y,z,p)=>{
  // the jet it floats on
  U(max(hyp(x,z)-mix(.2,.34,clamp((.72-y)/.3)),abs(y-.6)-.13),METAL);U(max(hyp(x,z)-.27,abs(y-.46)-.03),RUNE);for(let i=0;i<2;i++)U(ell(x,y-.34+i*.16,z,.2-i*.07,.07,.2-i*.07),RUNE);
  // a body like an egg, a stripe, and a green cross
  const Y=y-1.3;U(sm(ell(x,Y,z,.56,.6,.5),ell(x,Y+.2,z,.5,.42,.46),.1),IVORY);if(D<.03&&M===IVORY){if(abs(Y+.26)<.09)M=CLOTH;else if(abs(Y+.26)<.115)M=GOLD;}{const X=x,V=Y-.12;if(z>0){const d=min(max(abs(X)-.075,abs(V)-.2),max(abs(X)-.2,abs(V)-.075));if(D<.03&&M===IVORY&&d<.045)M=d<0?LEAF2:SLATE;}}
  for(const s of[-1,1])U(max(hyp(Y-.12,z)-.17,abs(x-s*.53)-.09),METAL);
  // the tank on its back, bubbling
  U(cap(x,Y,z,0,-.2,-.58,0,.4,-.58,.23),TEAL);for(const h of[-.3,.1,.5])U(max(hyp(x,z+.58)-.255,abs(Y-h)-.05),METAL);for(let i=0;i<4;i++)U(sph(x-(hash(i,p,3)-.5)*.2,Y+.12-i*.12,z+.8,.045),WHITE);U(cap(x,Y,z,.1,.6,-.55,.32,.72,-.2,.045),CLOTH);
  // head: a screen with a smile, a nurse's cap and a lamp
  {const[H,Z]=rot(-.2,y-2.2,z-.08);U(max(hyp(x,z)-.17,abs(y-1.88)-.08),SLATE);U(box(x,H,Z,.48,.34,.36,.2),IVORY);U(box(x,H-.0,Z-.3,.39,.25,.1,.12),SCREEN);const blink=0;for(const s of[-1,1]){if(AT>0||AIR){const[u,v]=rot(s*.6,x-s*.17,H-.07);U(box(u,v,Z-.4,.08,.025,.02,.01),EYE);}else U(ell(x-s*.17,H-.06,Z-.395,.062,.085,.025),EYE);U(max(hyp(H,Z)-.17,abs(x-s*.5)-.06),CLOTH);U(sph(x-s*.56,H,Z,.07),GOLD);}{const r=hyp(x,H+.04);U(max(abs(r-.12)-.022,H+.08,abs(Z-.4)-.02),EYE);}
   U(max(box(x,H-.42,Z+.03,.34,.14,.26,.06),-9),WHITE);{const d=min(max(abs(x)-.035,abs(H-.42)-.09),max(abs(x)-.09,abs(H-.42)-.035));U(max(d,abs(Z-.24)-.02),RED);}U(max(abs(max(abs(x)-.35,abs(Z+.03)-.27))-.02,abs(H-.31)-.03),CLOTH);U(cap(x,H,Z,.32,.3,0,.42,.62,-.02,.022),METAL);U(sph(x-.42,H-.66,Z+.02,.075),AMBER);}
  // arms: a shock paddle in the right hand, a wrench in the left
  for(const s of[-1,1]){const h=handAt(s,[.86,1.05,.35],AIR,.85);limb(x,y,z,[s*.58,1.42,0],h,[s*.18,-.08,-.08],[.075,.07,.07],SLATE);const[X,V,Z]=at3(x,y,z,h);U(sph(X,V,Z,.13),METAL);U(max(hyp(X,V)-.15,abs(Z+.05)-.05),CLOTH);if(s<0){U(cap(X,V,Z,0,0,.08,0,0,.26,.055),RED);U(box(X,V,Z-.34,.2,.2,.06,.04),METAL);U(box(X,V,Z-.42,.16,.16,.025,.02),COPPER);if(AT>0||AIR)for(let i=0;i<6;i++){const a=i*TAU/6;shard(X,V,Z,cos(a)*.08,sin(a)*.08,.44,cos(a)*.34,sin(a)*.34,.72,.05,RUNE);}U(cap(x,y,z,h[0],h[1]-.05,h[2],-.2,1.1,-.6,.025),BLACK);}
   else{const[u,v]=rot(AT?.2:.5,Z,V);U(cap(X,v,u,0,-.2,0,0,.42,0,.05),METAL);U(max(abs(hyp(X,v-.55)-.12)-.05,abs(u)-.05,-(-v+.55+abs(X)*1.6-.02)),METAL);}}
},{rad:29,tall:56,top:49,hip:1.2,lift:.12,lean:.8});
