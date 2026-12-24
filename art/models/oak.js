// Grandpa Oak: a very old tree with a leafy beard, spectacles and a lantern for reading.
MODEL.oak=hero((x,y,z)=>{
  // root legs
  for(const s of[-1,1]){const f=footAt(s,.36,.34,.22);limb(x,y,z,[s*.32,.95,0],[f[0],f[1]+.16,f[2]],[s*.1,0,.08],[.27,.21,.2],BARK);for(let i=0;i<4;i++){const a=(i-1.5)*.75;U(cap(x,y,z,f[0],f[1]+.18,f[2],f[0]+sin(a)*.4,f[1]+.03,f[2]+cos(a)*.42,.11,.035),BARK);}U(cap(x,y,z,f[0],f[1]+.18,f[2],f[0]+s*.1,f[1]+.04,f[2]-.36,.1,.04),BARK);}
  // the trunk, a sash across it and moss
  wood(sm(cap(x,y,z,0,.95,0,0,2.15,.02,.56,.6),ell(x,y-1.2,z,.62,.45,.55),.2),x,y,z);{const q=(x*.6+(y-1.45)*.8);if(D<.03&&M===BARK&&abs(q)<.13&&y>.9&&y<2)U(D-.035,abs(q)>.095?GOLD:CLOTH);}moss(x-.45,y-1.0,z+.25,.3,.4,.3);
  // face, turned up a little: nose, brows of twigs, spectacles, and a beard of leaves
  {const[Y,Z]=rot(-.22,y-2.02,z-.52);U(cap(x,Y,Z,0,.06,.08,0,-.1,.3,.09,.12),BARK2);eyes(x,Y-.1,Z-.08,.22,.14,{m:PINE,up:-.05});for(const s of[-1,1]){tor(...((u,v,w)=>[u,w,v])(x-s*.22,Y-.1,Z-.17),.17,.022,GOLD);leaves(ell(...((X,V)=>[X,V,Z-.16])(...rot(s*-.3,x-s*.24,Y-.34)),.2,.08,.1),x*1.4,y*1.4,z*1.4,LEAF2,.45);}U(cap(x,Y,Z,-.06,.1,.18,.06,.1,.18,.02),GOLD);
   for(let i=0;i<7;i++){const a=(i-3)*.33,h=-.32-(3-abs(i-3))*.12;leaves(ell(x-sin(a)*.46,Y-h,Z-.02-cos(a)*.12,.2,.28,.17),x*1.3,y*1.3,z*1.3,i&1?LEAF:MOSS,.55);}for(const s of[-1,1])leaves(ell(...((X,V)=>[X,V,Z-.26])(...rot(s*.35,x-s*.16,Y+.13)),.2,.075,.1),x*1.5,y*1.5,z*1.5,LEAF2,.4);}
  // crown: antlers of branch and pads of leaves, a bird's nest on top
  for(const s of[-1,1]){U(cap(x,y,z,s*.3,2.45,-.05,s*.85,3.1,-.15,.16,.08),BARK);U(cap(x,y,z,s*.6,2.8,-.1,s*1.15,2.85,.1,.08,.04),BARK);leaves(ell(x-s*.92,y-3.2,z+.15,.44,.26,.42),x,y,z,LEAF,.7);leaves(ell(x-s*1.2,y-2.92,z-.12,.27,.18,.27),x,y,z,LEAF2,.6);}
  leaves(ell(x,y-2.85,z+.12,.6,.34,.52),x,y,z,LEAF,.75);leaves(ell(x-.15,y-3.12,z+.2,.4,.25,.38),x,y,z,LEAF2,.7);leaves(ell(x+.42,y-2.72,z-.18,.26,.17,.24),x,y,z,AUT2,.6);
  U(max(ell(x+.2,y-3.32,z+.02,.24,.15,.24),y-3.38)+(noise(x*14,y*20,z*14)-.5)*.03,PLANK);U(sph(x+.2,y-3.47,z-.02,.12),CLOTH);U(sph(x+.2,y-3.58,z-.1,.085),CLOTH);cone(x,y,z,-.2,3.57,.17,-.2,3.55,.28,.03,YELLOW);
  // arms of twisted wood, with a lantern hanging from the left
  for(const s of[-1,1]){const h=handAt(s,[.98,1.0,.25],0,1);limb(x,y,z,[s*.55,2.05,0],h,[s*.28,-.05,-.12],[.17,.14,.13],BARK);const[X,Y,Z]=at3(x,y,z,h);U(sph(X,Y,Z,.17),BARK2);for(let i=0;i<4;i++){const a=(i-1.5)*.55;U(cap(X,Y,Z,0,0,0,sin(a)*.3,-.18,.14+cos(a)*.14,.065,.03),BARK2);}leaves(ell(x-s*.72,y-2.12,z,.3,.2,.28),x,y,z,s>0?LEAF:LEAF2,.6);
   if(s>0){const l=Y+.42;U(cap(X,Y,Z,0,-.05,.06,0,-.28,.06,.02),METAL);U(ell(X,l,Z-.06,.13,.16,.13),AMBER);U(max(hyp(X,Z-.06)-.16,abs(l-.17)-.03),GOLD);U(max(hyp(X,Z-.06)-.14,abs(l+.16)-.03),GOLD);for(let i=0;i<4;i++){const a=i*TAU/4+.8;U(cap(X,l,Z-.06,cos(a)*.13,-.16,sin(a)*.13,cos(a)*.13,.17,sin(a)*.13,.014),GOLD);}}}
},{rad:32,tall:72,top:58,hip:.9});
