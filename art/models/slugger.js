// Slugger the Double Barrel: a barrel-chested robot whose arms are both cannons. Cannot hold a cup.
MODEL.slugger=hero((x,y,z)=>{
  for(const s of[-1,1]){const f=footAt(s,.36,.36,.24),c=limb(x,y,z,[s*.3,.98,0],[f[0],f[1]+.22,f[2]],[s*.05,0,.16],[.15,.13,.13],SLATE);U(box(x-c[0],y-c[1],z-c[2]-.03,.16,.14,.16,.05),CLOTH);U(box(x-f[0],y-f[1]-.13,z-f[2]-.07,.24,.13,.34,.05),METAL);U(box(x-f[0],y-f[1]-.13,z-f[2]-.3,.25,.1,.12,.04),YELLOW);if(D<.02&&M===YELLOW&&fr(x*1.2+y,.16)>0)M=BLACK;}
  // hips and a chest like a boiler
  U(box(x,y-1.02,z,.36,.16,.28,.07),SLATE);{const Y=y-1.68;U(sm(ell(x,Y,z,.72,.56,.56),ell(x,Y+.18,z-.05,.6,.46,.52),.1),CLOTH);U(max(abs(ell(x,Y,z,.74,.58,.58))-.02,abs(Y-.0)-.05),METAL);if(D<.03&&M===CLOTH&&z>0&&abs(abs(x)-.32)<.05)M=IVORY;for(let i=0;i<10;i++){const a=i*TAU/10;U(sph(x-cos(a)*.735,Y-.0,z-sin(a)*.575,.045),GOLD);}
   {const Z=z-.52,r=hyp(x,Y+.14);U(max(r-.25,abs(Z)-.08),METAL);U(max(r-.19,abs(Z)-.1),r<.17&&abs(fr(Y,.09))<.022?BLACK:AMBER);}}
  // two smoking pipes and an ammunition drum on his back
  for(const s of[-1,1]){U(max(hyp(x-s*.3,z+.5)-.1,abs(y-2.15)-.42),METAL);U(max(abs(hyp(x-s*.3,z+.5)-.1)-.035,abs(y-2.56)-.06),COPPER);}U(max(hyp(y-1.62,z+.58)-.34,abs(x)-.24),YELLOW);if(D<.02&&M===YELLOW&&abs(abs(x)-.13)<.03)M=BLACK;
  // head: small, with big goggles, a jaw and a cap
  {U(max(hyp(x,z-.12)-.24,abs(y-2.22)-.06),SLATE);const[Y,Z]=rot(-.15,y-2.48,z-.2);U(box(x,Y,Z,.28,.24,.26,.1),METAL);U(box(x,Y+.17,Z-.1,.3,.1,.25,.05),SLATE);for(let i=-2;i<3;i++)U(box(x-i*.1,Y+.13,Z-.32,.035,.06,.04,.015),IVORY);for(const s of[-1,1]){const r=hyp(x-s*.15,Y-.05);U(max(r-.15,abs(Z-.27)-.07),GOLD);U(max(r-.11,abs(Z-.29)-.08),r<.055?WHITE:GLOW);}U(max(ell(x,Y-.13,Z,.32,.24,.31),-(Y-.13)),CLOTH);U(box(x,Y-.15,Z-.3,.27,.025,.14,.02),CLOTH);U(cap(x,Y,Z,.24,.25,-.05,.3,.6,-.1,.02),METAL);U(sph(x-.3,Y-.62,Z+.1,.06),RUNE);}
  // the cannons
  for(const s of[-1,1]){const kick=AT>0?-.28:0,sh=[s*.86,1.95,0];U(sph(...at3(x,y,z,sh),.31),METAL);U(max(sph(...at3(x,y,z,sh),.37),-(y-1.98)),CLOTH);if(D<.02&&M===CLOTH&&abs(y-2.04)<.045)M=YELLOW;
   const up=AIR?.9:AT<0?.25:AT>0?.12:-.42+s*WK*.18,X=x-s*.95,[Z,Y]=rot(up,z-.12-kick,y-1.62);if(skip(X,Y,Z-.4,1.4))continue;U(cap(x,y,z,...sh,s*.95,1.62,.12+kick,.16,.17),SLATE);const r=hyp(X,Y);U(max(r-.29,abs(Z-.12)-.32),CLOTH);if(D<.02&&M===CLOTH&&abs(Z-.33)<.06)M=YELLOW;U(max(r-.21,.0-r+-9,abs(Z-.72)-.42),METAL);for(const q of[.55,.82])U(max(r-.245,abs(Z-q)-.035),SLATE);U(max(abs(r-.225)-.055,abs(Z-1.13)-.09),COPPER);U(max(r-.18,abs(Z-1.1)-.06),BLACK);U(max(hyp(X,Y+.02)-.24,abs(Z+.28)-.12),COPPER);if(AT>0){U(ell(X,Y,Z-1.42,.24,.24,.32),AMBER);for(let i=0;i<5;i++){const a=i*TAU/5;cone(X,Y,Z,0,0,1.3,cos(a)*.42,sin(a)*.42,1.62,.12,YELLOW);}}}
},{rad:34,tall:68,top:54,hip:1});
