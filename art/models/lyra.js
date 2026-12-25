// Lyra the Elven Blade Runner: quick and slender, long ears, a braid, a short cloak and a belt full of knives.
MODEL.lyra=hero((x,y,z)=>{
  legs(x,y,z,.22,1.15,PINE,PINE,BARK,.135);
  // tunic of leaves, corset, belt with knives
  for(let i=0;i<9;i++){const a=i*TAU/9+.2;blade(x,y,z,cos(a)*.17,1.32,sin(a)*.15,cos(a)*.38,.82,sin(a)*.34,.17,i&1?CLOTH:LEAF);}
  U(sm(ell(x,y-1.38,z,.2,.3,.17),ell(x,y-1.76,z-.02,.29,.24,.21),.14),CLOTH);if(D<.02&&M===CLOTH&&z>0&&abs(x)<.05)M=GOLD;U(max(ell(x,y-1.42,z,.235,.24,.2),abs(y-1.42)-.15),BARK);U(max(abs(hyp(x,z*1.15)-.215)-.04,abs(y-1.24)-.045),GOLD);
  {const[u,v]=rot(.75,x,y-1.62);U(box(u,v,z-.01,.045,.42,.235,.02),BARK2);if(z>0)for(let i=-1;i<2;i++)U(cap(u,v,z,-.02,i*.17,.23,.03,i*.17+.1,.27,.03,.012),METAL);}
  cape(x,y,z,2.02,1.05,.27,.46,-.17);
  // head
  {const Y=y-2.36,Z=z-.05;U(cap(x,y,z,0,1.9,0,0,2.15,.02,.075,.07),SKIN);U(sm(ell(x,Y,Z,.225,.26,.225),ell(x,Y+.14,Z-.05,.12,.11,.12),.08),SKIN);U(ell(x,Y+.05,Z-.22,.026,.045,.04),SKIN);
   for(const s of[-1,1]){U(ell(x-s*.09,Y+.0,Z-.2,.052,.045,.03),WHITE);U(ell(x-s*.085,Y+.0,Z-.225,.028,.04,.02),TEAL);const[u,v]=rot(s*.3,x-s*.095,Y-.075);U(box(u,v,Z-.215,.06,.012,.025,.01),GINGER);U(cap(x,Y,Z,s*.2,-.02,-.02,s*.52,.17,-.13,.06,.01),SKIN);U(sph(x-s*.3,Y+.02,Z+.03,.03),GOLD);}
   U(ell(x,Y+.14,Z-.17,.045,.015,.025),RED);U(max(ell(x,Y-.06,Z+.05,.27,.28,.27),-(Y-.05)+(Z-.02)*.9-.03),BLOND);for(const s of[-1,1])U(cap(x,Y,Z,s*.17,.14,.12,s*.215,-.2,.1,.05,.02),BLOND);
   const sw=WK*.12+(WK||WL||AIR||AT>0?.3:0);for(let i=0;i<5;i++){const t=i/4;U(sph(x-WK*.05*t,Y-.05+t*.75-sw*t*.5,Z+.28+sw*t,.105-t*.035),BLOND);}U(sph(x-WK*.05,Y+.78-sw*.5,Z+.3+sw,.05),CLOTH);U(max(abs(hyp(x,Z)-.265)-.015,abs(Y-.1-Z*.1)-.02),GOLD);U((abs(x)/.04+abs(Y-.13)/.07+abs(Z-.27)/.04-1)*.03,CRYS);}
  // shoulders, bracers and a knife in each hand
  for(const s of[-1,1]){blade(x,y,z,s*.22,2.0,0,s*.52,1.86,-.02,.2,LEAF);blade(x,y,z,s*.24,1.95,.04,s*.48,1.74,.04,.17,CLOTH);}
  const R=AIR?[-.65,2.4,.2]:AT<0?[-.55,2.35,-.45]:AT>0?[-.1,1.75,.95]:[-.52,1.28,.3+WK*.2],L=AIR?[.65,2.4,.2]:AT<0?[.35,1.65,.55]:AT>0?[.6,1.45,-.35]:[.52,1.28,.3-WK*.2];
  for(const[s,h]of[[-1,R],[1,L]]){const e=limb(x,y,z,[s*.28,1.9,0],h,[s*.12,-.05,-.1],[.07,.06,.05],SKIN);U(cap(x,y,z,e[0]*.4+h[0]*.6,e[1]*.4+h[1]*.6,e[2]*.4+h[2]*.6,e[0]*.05+h[0]*.95,e[1]*.05+h[1]*.95,e[2]*.05+h[2]*.95,.08,.07),BARK);U(sph(...at3(x,y,z,h),.07),SKIN);if(!(AT>0&&s<0)){const d=AT<0&&s<0?[-.1,.7,-.6]:[s*.15,.25,1];sword(x,y,z,h,d,.62,.085,METAL,RUNE);U(sph(x-h[0]-d[0]*.08,y-h[1]-d[1]*.08,z-h[2]-d[2]*.08,.055),GOLD);}else sword(x,y,z,[h[0]+.02,h[1],h[2]+.3],[.1,0,1],.62,.085,METAL,RUNE);}
},{rad:30,tall:56,top:47,hip:1.1});
