// Ronin-7 the Robo Blademaster: a slim sword robot in a warrior's armour, scarf streaming behind him.
MODEL.ronin=hero((x,y,z)=>{
  legs(x,y,z,.27,1.12,SLATE,METAL,SLATE,.14);for(const s of[-1,1]){const f=footAt(s,.27),k=[(s*.19+f[0])/2,(1.12+f[1]+.14)/2+.02,(f[2]-.03)/2+.2];U(ell(...at3(x,y,z,k),.13,.17,.1),CLOTH);U(sph(x-k[0],y-k[1],z-k[2]-.09,.05),RUNE);}
  // hanging armour plates round the hips, a belt
  for(let i=0;i<6;i++){const a=(i+.5)*TAU/6,X=x-cos(a)*.3,Z=z-sin(a)*.24,[u,v]=rot(a,X,Z);U(box(v,y-1.0,u-.02,.15,.24,.035,.03),CLOTH);U(box(v,y-.78,u-.03,.155,.03,.045,.02),GOLD);}U(max(abs(hyp(x,z*1.15)-.27)-.06,abs(y-1.24)-.06),GOLD);for(let i=0;i<3;i++)U(max(abs(hyp(x,z*1.2)-.225)-.03,abs(y-1.36-i*.085)-.028),METAL);
  // chest
  U(sm(ell(x,y-1.45,z,.24,.32,.2),ell(x,y-1.8,z,.4,.3,.27),.12),SLATE);U(max(ell(x,y-1.8,z-.04,.42,.34,.3),-(y-1.56)-abs(x)*.3),NAVY);U(max(ell(x,y-1.8,z-.05,.43,.35,.32),-(y-1.6)-abs(x)*.3,abs(x)-.24),CLOTH);if(D<.02&&M===CLOTH&&abs(y-1.62-abs(x)*-.3)<.035)M=GOLD;U(max(hyp(x,y-1.8)-.11,abs(z-.32)-.05),GOLD);U(max(hyp(x,y-1.8)-.075,abs(z-.34)-.055),RUNE);
  for(const s of[-1,1])for(let i=0;i<3;i++){const[u,v]=rot(s*(.35+i*.16),x-s*(.47+i*.05),y-2.02+i*.13);U(max(ell(u,v,z,.25,.14,.25),-v-.02),i&1?SLATE:CLOTH);}
  // head: a helmet with a crest and one bright slit
  {const Y=y-2.42,Z=z-.05;U(cap(x,y,z,0,2.0,0,0,2.25,0,.1,.1),METAL);U(box(x,Y+.02,Z,.23,.24,.24,.12),SLATE);U(box(x,Y+.05,Z-.25,.19,.045,.05,.02),EYE);U(box(x,Y+.19,Z-.21,.15,.075,.08,.04),METAL);for(let i=-1;i<2;i++)U(box(x-i*.07,Y+.19,Z-.29,.014,.05,.015,.005),BLACK);U(max(ell(x,Y-.08,Z,.33,.3,.34),-(Y-.03)),NAVY);U(max(abs(x)-.05,ell(x,Y-.08,Z,.345,.325,.355),-(Y-.05)),CLOTH);U(max(abs(hyp(x,Z*.97)-.35)-.06,abs(Y-.05+hyp(x,Z)*.0)-.03),GOLD);for(const s of[-1,1]){U(cap(x,Y,Z,s*.05,.16,.32,s*.3,.36,.34,.045,.035),GOLD);U(cap(x,Y,Z,s*.3,.36,.34,s*.34,.64,.28,.035,.008),GOLD);const[u,v]=rot(s*.5,x-s*.34,Y+.08);U(box(u,v,Z+.05,.045,.16,.2,.03),CLOTH);}U(cap(x,Y,Z,0,.2,-.05,0,.32,-.08,.08,.04),GOLD);}
  // scarf
  U(max(hyp(hyp(x,z*1.1)-.2,(y-2.14)*.8)-.09,-9),RED);{const w=AIR?.55:WK||WL||AT?.42:.1;for(const s of[-1,1])U(cap(x,y,z,s*.08,2.1,-.22,s*.18,2.0-.35+w*.5,-.5-w,.085,.04),RED);}
  // arms, and the long blade
  const R=AIR?[-.5,2.4,.45]:AT<0?[-.6,2.35,-.3]:AT>0?[.2,1.5,.85]:[-.62,1.3,.3],L=AIR?[.75,1.9,-.2]:AT<0?[-.25,2.1,.3]:AT>0?[.65,1.5,-.35]:[.6,1.28,.12-WK*.2],d=AIR?[.2,-.5,1]:AT<0?[.1,.8,-.75]:AT>0?[.75,-.1,.9]:[-.3,.75,.7];
  for(const[s,h]of[[-1,R],[1,L]]){limb(x,y,z,[s*.44,1.96,0],h,[s*.12,-.06,-.12],[.09,.08,.075],METAL,SLATE);U(sph(...at3(x,y,z,h),.1),SLATE);U(cap(x,y,z,h[0]*.8+s*.09,h[1]*.75+.49,h[2]*.75-.04,h[0]*.95+s*.02,h[1]*.95+.1,h[2]*.95,.11,.1),CLOTH);}
  {const n=norm(d);U(cap(x,y,z,R[0]-n[0]*.24,R[1]-n[1]*.24,R[2]-n[2]*.24,...R,.045),BLACK);U(sph(x-R[0]-n[0]*.13,y-R[1]-n[1]*.13,z-R[2]-n[2]*.13,.1)*.9,GOLD);sword(x,y,z,[R[0]+n[0]*.15,R[1]+n[1]*.15,R[2]+n[2]*.15],d,1.75,.1);}
  U(cap(x,y,z,.36,1.28,.25,.5,.95,-.75,.05,.045),NAVY);U(cap(x,y,z,-.3,1.35,-.3,.35,2.45,-.34,.055,.05),NAVY);U(sph(x-.35,y-2.45,z+.34,.07),GOLD);
},{rad:32,tall:62,top:52,hip:1.15});
