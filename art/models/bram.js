// The wild boar: Bram rides one, and three more come running when he calls.
const hog=(x,y,z,m=FUR)=>{trot(x,y,z,.78,.5,.27,.2,m,BLACK);const d=sm(ell(x,y-1.0,z-.3,.45,.48,.56),ell(x,y-.95,z+.4,.42,.42,.5),.2);if(d-.08<D)U(d<.4?d+(noise(x*10,y*4,z*5)-.5)*.07:d-.04,m);
  for(let i=0;i<8;i++){const t=i/7;cone(x,y,z,0,1.36-t*.08,.75-t*1.4,(i&1?.05:-.05),1.62-t*.12+(i&1)*.05,.55-t*1.4,.1,BARK2);}
  const V=y-1.02+(AT>0||AIR?.1:0),Z=z-.92;U(sm(ell(x,V,Z,.33,.33,.34),cap(x,V,Z,0,-.08,.2,0,-.13,.48,.2,.17),.1),m);U(max(hyp(x,V+.13)-.17,abs(Z-.62)-.06),PINK);for(const s of[-1,1]){U(ell(x-s*.065,V+.13,Z-.69,.03,.045,.02),BLACK);U(ell(x-s*.17,V-.09,Z-.25,.045,.045,.05),BLACK);U(sph(x-s*.16,V-.11,Z-.29,.014),WHITE);U(box(x-s*.17,V-.17,Z-.25,.08,.03,.05,.02),BARK2);cone(x,V,Z,s*.2,.24,-.05,s*.38,.46,.02,.1,m);U(cap(x,V,Z,s*.17,-.2,.4,s*.31,-.12,.54,.055,.045),BONE);U(cap(x,V,Z,s*.31,-.12,.54,s*.3,.14,.6,.045,.008),BONE);}
  U(cap(x,y,z,0,1.1,-.85,.08,1.28,-1.02,.035,.03),m);U(sph(x-.08,y-1.3,z+1.04,.055),BARK2);};
MODEL.boar={...hero((x,y,z)=>hog(x,y,z)),rad:34,tall:36,hip:9,poses:3,S:2.4};
// Bram the Boar Rider: more beard than dwarf, with a hammer that needs both of them to carry.
MODEL.bram=hero((x,y,z)=>{
  hog(x,y,z);
  U(max(sm(ell(x,y-1.0,z,.49,.5,.4),ell(x,y-.95,z,.48,.48,.42),.1),-(y-.78),abs(z)-.32),CLOTH);if(D<.02&&M===CLOTH&&(abs(z)>.26||y<.85))M=GOLD;U(ell(x,y-1.42,z+.02,.32,.15,.34),BARK2);{const Z=z-.72,r=hyp(x,y-1.02);U(max(abs(r-.45)-.035,abs(Z)-.045),BARK);}
  // the dwarf: short legs, round armour
  for(const s of[-1,1]){limb(x,y,z,[s*.2,1.55,.02],[s*.54,1.05,.2],[s*.12,.1,.12],[.17,.15,.12],SLATE);U(ell(x-s*.55,y-.99,z-.27,.12,.11,.2),BARK);U(max(abs(hyp(x-s*.54,z-.2)-.1)-.05,abs(y-1.12)-.05),GOLD);}
  U(sm(ell(x,y-1.75,z,.4,.34,.34),ell(x,y-2.0,z,.45,.25,.3),.12),METAL);if(D<.02&&M===METAL&&abs(x)<.0)M=GOLD;U(max(abs(hyp(x,z*1.12)-.38)-.06,abs(y-1.6)-.07),BARK);U(box(x,y-1.6,z-.37,.11,.1,.05,.03),GOLD);
  for(const s of[-1,1]){const[u,v]=rot(s*.4,x-s*.47,y-2.12);U(max(ell(u,v,z,.27,.2,.28),-v-.04),CLOTH);U(max(abs(hyp(u,z)-.25)-.035,abs(v+.02)-.035),GOLD);U(sph(u,v-.18,z,.05),GOLD);}
  // the beard, the nose, the helmet
  {const Y=y-2.4,Z=z-.1;U(ell(x,Y,Z,.25,.25,.24),SKIN);const b=sm(ell(x,Y+.22,Z-.14,.29,.24,.19),ell(x,Y+.52,Z-.17,.2,.3,.13),.12);if(b-.1<D)U(b<.3?b+(noise(x*13,y*3,z*8)-.5)*.09:b-.05,GINGER);for(const s of[-1,1]){U(cap(x,Y,Z,s*.05,-.1,.27,s*.3,-.2,.24,.075,.02),GINGER);U(cap(x,Y,Z,s*.15,-.4,.22,s*.19,-.8,.26,.075,.05),GINGER);U(max(hyp(x-s*.185,Z-.26)-.08,abs(Y+.72)-.04),GOLD);U(ell(x-s*.095,Y-.04,Z-.21,.042,.04,.03),BLACK);const[u,v]=rot(s*-.25,x-s*.1,Y-.105);U(ell(u,v,Z-.225,.085,.035,.04),GINGER);}U(ell(x,Y+.04,Z-.27,.075,.07,.08),SKIN);
   U(max(ell(x,Y-.08,Z,.31,.31,.31),-(Y-.08)),METAL);U(max(abs(hyp(x,Z)-.3)-.04,abs(Y-.11)-.045),GOLD);U(box(x,Y-.02,Z-.3,.03,.1,.03,.015),GOLD);U(max(abs(x)-.035,ell(x,Y-.08,Z,.34,.35,.34),-(Y-.1)),GOLD);for(const s of[-1,1]){U(cap(x,Y,Z,s*.27,.16,0,s*.48,.24,.02,.09,.07),BONE);U(cap(x,Y,Z,s*.48,.24,.02,s*.55,.54,.06,.07,.012),BONE);}}
  // the hammer
  const R=AIR?[-.65,2.85,.1]:AT<0?[-.7,2.8,-.4]:AT>0?[-.45,1.95,.8]:[-.74,1.7,.4],L=AIR?[.6,2.0,.5]:AT>0?[.65,1.7,.1]:[.5,1.62,.55];
  for(const[s,h]of[[-1,R],[1,L]]){limb(x,y,z,[s*.46,2.05,0],h,[s*.14,-.1,-.1],[.13,.12,.1],SLATE,SKIN);U(sph(...at3(x,y,z,h),.115),BARK);U(cap(x,y,z,s*.5+(h[0]-s*.5)*.65,2.05+(h[1]-2.05)*.65-.02,h[2]*.65-.02,s*.5+(h[0]-s*.5)*.9,2.05+(h[1]-2.05)*.9,h[2]*.9,.125,.11),GOLD);}
  {const t=AT<0?-.75:AT>0?1.35:AIR?-.1:.25,X=x-R[0],[Z,V]=rot(t,z-R[2],y-R[1]);if(hyp(X,V-.4,Z)-1.15<D){U(cap(X,V,Z,0,-.4,0,0,.8,0,.05),PLANK);U(box(X,V-.88,Z,.2,.2,.36,.06),METAL);for(const s of[-1,1])U(box(X,V-.88,Z-s*.34,.23,.23,.07,.03),GOLD);U(max(hyp(V-.88,Z)-.1,abs(X)-.215),RUNE);U(sph(X,V+.42,Z,.075),GOLD);}}
},{rad:42,tall:64,top:55,hip:9,S:2.7,size:17});
