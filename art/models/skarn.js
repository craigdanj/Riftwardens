// Skarn the Warg Rider: a green orc with two axes on a huge grey wolf.
MODEL.skarn=hero((x,y,z)=>{
  const c=AT<0?-.06:0,Y=y-c;trot(x,y,z,1.0,.62,.3,.22,FUR,FUR2);
  // the warg: deep chest, high shoulders, a ridge of rough fur
  {const d=sm(sm(ell(x,Y-1.15,z-.5,.42,.46,.52),ell(x,Y-1.1,z+.12,.34,.35,.6),.25),ell(x,Y-1.08,z+.62,.33,.36,.4),.2);if(d-.1<D)U(d<.4?d+(noise(x*9,y*5,z*5)-.5)*.09:d-.05,FUR);if(D<.03&&M===FUR&&Y<.95)M=FUR2;}
  for(let i=0;i<6;i++){const t=i/5,Z=.95-t*.5;for(const s of[-1,1])cone(x,Y,z,s*(.1+t*.17),1.42-t*.1,Z,s*(.24+t*.26),1.72-t*.2,Z-.4,.13,i&1?FUR2:FUR);}
  {const w=WK*.15;U(cap(x,Y,z,0,1.2,-.95,w,1.1+(AIR?.3:.0),-1.4,.13,.17),FUR);U(cap(x,Y,z,w,1.1+(AIR?.3:0),-1.4,w*1.6,1.0+(AIR?.5:.1),-1.85,.17,.03),FUR2);}
  {const X=x,V=Y-1.5-(AT>0?.02:0),Z=z-1.18-(AT>0?.12:0);U(cap(x,Y,z,0,1.3,.75,0,1.48,1.1,.3,.22),FUR);U(sm(ell(X,V,Z,.27,.25,.28),cap(X,V,Z,0,-.05,.2,0,-.09,.5,.16,.11),.1),FUR);const open=AT||AIR?.14:.04;U(cap(X,V,Z,0,-.17-open*.5,.12,0,-.2-open,.42,.11,.07),FUR2);U(ell(X,V+.03,Z-.6,.07,.055,.05),BLACK);for(const s of[-1,1]){U(ell(X-s*.13,V-.07,Z-.2,.055,.04,.06),AMBER);cone(X,V,Z,s*.15,.15,-.05,s*.24,.5,-.14,.11,FUR);for(let i=0;i<2;i++)cone(X,V,Z,s*.07,-.13,.5-i*.14,s*.075,-.29,.51-i*.14,.035,BONE);}}
  // saddle, reins, a cloth with the team's colour
  U(max(sm(ell(x,Y-1.15,z+.12,.42,.42,.36),ell(x,Y-1.1,z+.12,.4,.4,.4),.1),-(Y-.98),abs(z+.12)-.33),CLOTH);if(D<.02&&M===CLOTH&&(abs(z+.12)>.27||Y<1.04))M=GOLD;U(max(ell(x,Y-1.45,z+.12,.3,.16,.34),-9),BARK2);
  // the orc
  const y0=y-c;for(const s of[-1,1]){limb(x,y0,z,[s*.18,1.6,-.12],[s*.47,.98,.12],[s*.16,.14,.18],[.16,.15,.1],BARK,BARK2);U(ell(x-s*.47,y0-.93,z-.2,.1,.1,.2),BARK2);}
  U(sm(ell(x,y0-1.8,z+.12,.3,.3,.26),ell(x,y0-2.1,z+.1,.45,.3,.29),.15),ORC);U(max(abs(hyp(x,(z+.12)*1.1)-.29)-.05,abs(y0-1.66)-.06),GOLD);{const[u,v]=rot(-.7,x,y0-2.0);U(box(u,v,z+.1,.07,.5,.32,.03),BARK);}
  for(const s of[-1,1]){const[u,v]=rot(s*.4,x-s*.47,y0-2.3);if(s<0){U(max(ell(u,v,z+.1,.27,.2,.27),-v-.04),CLOTH);for(let i=-1;i<2;i++)cone(x,y0,z,s*.5,2.4,-.1+i*.14,s*.66,2.68,-.1+i*.18,.05,BONE);}else{const d=ell(u,v,z+.1,.26,.17,.27);U(d<.3?d+(noise(x*9,y*9,z*9)-.5)*.1:d-.05,FUR2);}}
  {const V=y0-2.55,Z=z-.08;U(sm(ell(x,V,Z,.24,.25,.25),ell(x,V+.14,Z-.08,.22,.13,.18),.08),ORC);U(box(x,V-.09,Z-.2,.2,.045,.07,.04),ORC);U(ell(x,V+.03,Z-.25,.06,.05,.05),ORC);for(const s of[-1,1]){U(ell(x-s*.09,V-.02,Z-.215,.045,.035,.04),AMBER);cone(x,V,Z,s*.12,-.17,.2,s*.15,.02,.29,.04,BONE);U(cap(x,V,Z,s*.22,0,0,s*.46,.1,-.08,.07,.012),ORC);}U(box(x,V+.13,Z-.24,.1,.02,.03,.01),BLACK);for(let i=0;i<5;i++){const a=i/4*1.9-.2;cone(x,V,Z,0,cos(a)*.2,sin(a)*-.2,0,cos(a)*.52,sin(a)*-.5,.075,i&1?RED:BLACK);}}
  // two axes
  const R=AIR?[-.7,3.0,.1]:AT<0?[-.7,2.85,-.45]:AT>0?[-.25,2.2,.8]:[-.72,1.9,.35],L=AIR?[.7,3.0,.1]:AT<0?[.6,2.0,.45]:AT>0?[.72,2.4,-.3]:[.72,1.9,.35];
  for(const[s,h,t]of[[-1,R,AT<0?-.7:AT>0?1.2:.35],[1,L,AT>0?-.5:.35]]){limb(x,y0,z,[s*.45,2.24,-.1],h,[s*.16,-.12,-.12],[.13,.12,.09],ORC);U(sph(...at3(x,y0,z,h),.11),ORC);{const X=x-h[0],[Z,V]=rot(t,z-h[2],y0-h[1]);if(hyp(X,V-.2,Z)-.85<D){U(cap(X,V,Z,0,-.3,0,0,.68,0,.04),PLANK);const r=hyp(Z-.02,V-.52);U(max(r-.33,-(Z-.03),abs(X)-.055+max(0,r-.1)*.13)*.8,METAL);if(D<.02&&M===METAL&&r>.27)M=IVORY;cone(X,V,Z,0,.52,0,0,.5,-.25,.06,METAL);U(max(hyp(X,Z)-.065,abs(V-.52)-.13),CLOTH);}}}
},{rad:44,tall:68,top:58,hip:9,S:2.7,size:17});
