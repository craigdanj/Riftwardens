// The rank and file. Small, simple shapes that can be told apart at a glance, all with a bit of the team's colour.
const small=(f,o)=>hero(f,{size:12,rad:16,tall:32,hip:.7,S:2.9,poses:8,stride:25,...o});
// Pebbler: a stack of pebbles behind a shield, with a club bigger than its arm.
MODEL.mote=small((x,y,z)=>{
  for(const s of[-1,1]){const f=footAt(s,.3,.48,.3);rock(x-f[0],y-f[1]-.16,z-f[2]-.05,.24,.2,.31,s>0?1:3,ROCK2);U(cap(x,y,z,s*.24,.62,0,f[0],f[1]+.25,f[2],.14),SLATE);}
  rock(x,y-1.0,z,.56,.5,.48,0,ROCK);U(max(abs(hyp(x/.58,z/.5)-1)*.5-.05,abs(y-.78)-.09),CLOTH);
  {const[Y,Z]=rot(-.2,y-1.68,z-.12);rock(x,Y,Z,.42,.36,.4,4,ROCK);for(const s of[-1,1])U(ell(x-s*.16,Y+.0,Z-.36,.1,.085,.06),EYE);U(max(ell(x,Y-.1,Z+.02,.47,.36,.45),-(Y-.12)),CLOTH);U(max(hyp(x,Z)-.52,abs(Y-.13)-.04),GOLD);cone(x,Y,Z,0,.4,0,0,.72,-.12,.1,CRYS);}
  const L=AT>0?[.5,.95,.15]:AIR?[.75,1.7,.2]:[.42,1.0,.62];U(cap(x,y,z,.5,1.2,0,...L,.13,.12),SLATE);{const X=x-L[0]-.02,Y=y-L[1],Z=z-L[2]-.14;const r=hyp(X,Y);U(max(r-.45,abs(Z+r*r*.35)-.05),CLOTH);if(D<.02&&M===CLOTH){if(r>.36)M=GOLD;else if(min(abs(X),abs(Y))<.045)M=IVORY;}U(sph(X,Y,Z-.02,.11),GOLD);}
  const R=handAt(-1,[.68,.9,.2],0,.85);U(cap(x,y,z,-.5,1.2,0,...R,.13,.12),SLATE);{const[Z,Y]=rot(AT>0?1.25:AT<0?-.7:.5,z-R[2],y-R[1]),X=x-R[0];U(cap(X,Y,Z,0,-.2,0,0,.5,0,.07),BARK);rock(X,Y-.72,Z,.23,.3,.23,2,ROCK2);U(max(hyp(X,Z)-.2,abs(Y-.48)-.05),GOLD);}
});
// Twigling: a bundle of twigs in a hurry, with a thorn for a sword and a leaf for a hat.
MODEL.nipper=small((x,y,z)=>{
  for(const s of[-1,1]){const f=footAt(s,.22,.5,.34);limb(x,y,z,[s*.15,.8,0],[f[0],f[1]+.06,f[2]],[s*.05,0,.14],[.08,.065,.06],BARK);U(cap(x,y,z,f[0],f[1]+.05,f[2],f[0],f[1]+.03,f[2]+.24,.06,.03),BARK);}
  wood(cap(x,y,z,0,.72,0,0,1.35,.04,.26,.22),x,y,z);U(cap(x,y,z,-.2,.9,.12,.18,1.36,.12,.05),CLOTH);U(max(abs(hyp(x,z)-.27)-.03,abs(y-.86)-.07),CLOTH);for(const s of[-1,1])U(cap(x,y,z,s*.05,.86,-.26,s*.2,.6,-.55-(WK||WL?.15:0),.05,.07),CLOTH);
  {const[Y,Z]=rot(-.2,y-1.75,z-.08);wood(ell(x,Y,Z,.36,.33,.33),x,y,z);eyes(x,Y-.02,Z-.27,.15,.12,{m:BLACK,lid:BARK2,tilt:.45,at:1});U(cap(x,Y,Z,-.1,-.2,.29,.1,-.2,.29,.025),BLACK);for(let i=0;i<5;i++){const a=(i-2)*.55;blade(x,Y,Z,sin(a)*.12,.2,-.02,sin(a)*.62,.78-abs(i-2)*.17,-.12,.22,i&1?LEAF:LEAF2);}for(const s of[-1,1])U(cap(x,Y,Z,s*.3,.05,0,s*.58,.22,-.1,.05,.02),BARK);}
  const L=handAt(1,[.55,.95,.2],0,.8),R=handAt(-1,[.55,.95,.25],0,.95);limb(x,y,z,[.22,1.25,0],L,[.14,0,-.05],[.07,.055,.05],BARK);limb(x,y,z,[-.22,1.25,0],R,[-.14,0,-.05],[.07,.055,.05],BARK);for(let k=-1;k<2;k++)U(cap(x,y,z,...L,L[0]+k*.08,L[1]-.05,L[2]+.16,.03,.015),BARK);
  {const[Z,Y]=rot(AT>0?1.4:AT<0?-.5:.75,z-R[2],y-R[1]),X=x-R[0];U(cap(X,Y,Z,0,-.12,0,0,.1,0,.06),BARK2);U(box(X,Y-.12,Z,.13,.035,.06,.02),GOLD);cone(X,Y,Z,0,.12,0,.0,.95,.08,.11,PINK);}
});
// Fixbot: a round little robot on two short legs, with a bolt gun and a wind-up key.
MODEL.rigger=small((x,y,z)=>{
  for(const s of[-1,1]){const f=footAt(s,.26,.48,.28);U(cap(x,y,z,s*.22,.6,0,f[0],f[1]+.18,f[2],.09),SLATE);U(ell(x-f[0],y-f[1]-.1,z-f[2]-.06,.18,.13,.25),METAL);}
  {const Y=y-1.15;U(sm(ell(x,Y,z,.54,.54,.5),box(x,Y,z,.4,.4,.38,.15),.15),METAL);if(D<.02&&M===METAL&&abs(Y+.16)<.1)M=CLOTH;U(max(ell(x,Y-.05,z,.58,.56,.54),-(Y-.18)),CLOTH);if(D<.02&&M===CLOTH&&Y>.1&&Y<.24)M=GOLD;
   {const[V,Z]=rot(-.15,Y-.05,z-.38),r=hyp(x-.02,V);U(max(r-.25,abs(Z)-.12),GOLD);U(max(r-.19,abs(Z-.03)-.12),SCREEN);U(ell(x-.02,V,Z-.14,.1,AT<0?.04:.11,.03),EYE);}
   U(cap(x,Y,z,-.2,.5,0,-.25,.95,-.05,.025),SLATE);U(sph(x+.25,Y-1.0,z+.05,.09),AMBER);{const w=WK*.8;U(cap(x,Y,z,0,0,-.45,0,0,-.72,.05),GOLD);const[u,v]=rot(w,x,Y);for(const s of[-1,1])U(hyp(hyp(u-s*.15,v)-.11,z+.75)-.045,GOLD);}}
  {const k=AT>0?-.16:0,up=AIR?.8:0,h=[-.56,1.02+up,.3+k];U(cap(x,y,z,-.46,1.2,0,...h,.1),SLATE);U(cap(x,y,z,.46,1.2,0,-.3,.98+up,.55+k,.085),SLATE);const X=x-h[0],Y=y-h[1],Z=z-h[2];U(box(X,Y,Z-.12,.12,.15,.36,.04),BARK);U(max(hyp(X,Y-.04)-.1,abs(Z-.62)-.24),METAL);U(max(hyp(X,Y-.04)-.15,abs(Z-.84)-.05),COPPER);U(max(hyp(X,Y-.04)-.07,abs(Z-.88)-.03),BLACK);U(cap(X,Y,Z,0,.14,.0,0,.3,.05,.09),CLOTH);if(AT>0)for(let i=0;i<4;i++){const a=i*TAU/4+.4;cone(X,Y-.04,Z,0,0,.88,cos(a)*.22,sin(a)*.22,1.15,.08,YELLOW);}}
});
// Siegebot: a cannon with treads, a boiler and a grudge against walls.
MODEL.bastion=hero((x,y,z,p)=>{const roll=p*.09,back=AT>0?-.2:AT<0?.06:0;
  for(const s of[-1,1]){const X=x-s*.78,Y=y-.38,q=box(X,Y,z,.24,.36,1.0,.34);U(q,SLATE);{const a=abs(Y)>.2?z+roll*Math.sign(Y)*-1:Y*1.0;if(D<.02&&M===SLATE&&abs(fr(a,.18))<.03)M=BLACK;}for(const Z of[-.6,0,.6]){U(max(hyp(Y,z-Z)-.22,abs(X)-.27),METAL);U(max(hyp(Y,z-Z)-.09,abs(X)-.31),GOLD);}U(box(X,y-.82,z,.29,.06,.9,.04),CLOTH);if(D<.02&&M===CLOTH&&abs(z)>.72)M=YELLOW;}
  U(box(x,y-.62,z,.6,.28,.82,.1),METAL);U(box(x,y-.72,z-.84,.52,.24,.08,.03),YELLOW);if(D<.02&&M===YELLOW&&fr(x+y*.8,.26)>0)M=BLACK;for(const s of[-1,1])U(ell(x-s*.34,y-.74,z-.93,.11,.11,.06),EYE);
  U(max(hyp(x,z+.1)-.56,abs(y-1.02)-.16),CLOTH);for(let i=0;i<8;i++){const a=i*TAU/8;U(sph(x-cos(a)*.52,y-1.18,z+.1-sin(a)*.52,.05),GOLD);}
  {const[Z,Y]=rot(1.12-(AIR?.4:0),z-back+.1,y-1.22),X=x;U(sph(X,Y,Z,.46),METAL);U(max(hyp(X,Z)-mix(.4,.31,clamp(Y/1.2)),abs(Y-.55)-.62),METAL);for(const h of[.2,.75])U(max(hyp(X,Z)-.42,abs(Y-h)-.07),h<.5?CLOTH:GOLD);U(max(abs(hyp(X,Z)-.32)-.09,abs(Y-1.2)-.12),COPPER);U(max(hyp(X,Z)-.26,abs(Y-1.17)-.08),BLACK);if(AT>0)for(let i=0;i<7;i++){const a=i*TAU/7;cone(X,Y,Z,0,1.25,0,cos(a)*.5,1.78,sin(a)*.5,.16,i&1?AMBER:LAVA);}}
  for(const s of[-1,1]){U(max(hyp(x-s*.36,z+.72)-.1,abs(y-1.2)-.42),COPPER);U(max(abs(hyp(x-s*.36,z+.72)-.11)-.03,abs(y-1.62)-.05),METAL);}U(cap(x,y,z,.5,.95,-.6,.62,1.95,-.65,.022),METAL);{const X=x-.62,Y=y-1.8;U(max(box(x-.62,Y,z+.86+sin(z*6+p)*.03,.02,.14,.22,.01)),CLOTH);}
},{size:17,rad:29,tall:44,hip:9,S:2.7,poses:8});
// Seedling: an acorn that has not finished growing and is already cross about it.
MODEL.mite=small((x,y,z)=>{
  for(const s of[-1,1]){const f=footAt(s,.2,.5,.32);U(cap(x,y,z,s*.14,.5,0,f[0],f[1]+.1,f[2],.07),BARK);U(ell(x-f[0],y-f[1]-.07,z-f[2]-.06,.12,.09,.18),BARK2);}
  const[Y,Z]=rot(-.12,y-.95,z);U(ell(x,Y,Z,.46,.52,.44),PLANK);U(max(ell(x,Y-.12,Z,.52,.46,.5),-(Y-.14))+max(0,.03-min(abs(fr(x*1.2+Y,.16)),abs(fr(x*1.2-Y,.16))))*.6,BARK2);U(max(abs(hyp(x,Z)-.5)-.04,abs(Y-.13)-.05),CLOTH);eyes(x,Y+.05,Z-.36,.16,.13,{lid:BARK2,tilt:.5,at:1});U(ell(x,Y+.26,Z-.37,.13,AT>0||AIR?.09:.035,.05),BLACK);for(const s of[-1,1])cone(x,Y,Z,s*.07,-.22,.42,s*.075,-.32,.43,.03,IVORY);
  U(cap(x,Y,Z,0,.55,0,.03,.95,-.03,.045,.03),LEAF);blade(x,Y,Z,.02,.9,0,.42,1.22,.06,.22,LEAF2);blade(x,Y,Z,.02,.9,0,-.36,1.28,-.06,.2,LEAF);
  for(const s of[-1,1]){const h=handAt(s,[.6,.75,.2],1,.6);U(cap(x,y,z,s*.4,.95,.02,...h,.06,.05),BARK);for(let k=-1;k<2;k++)cone(x,y,z,...h,h[0]+k*.07,h[1]-.04,h[2]+.17,.035,BARK);}
},{size:11,rad:14,tall:28});
