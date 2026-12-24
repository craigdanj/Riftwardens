// Weaver the Vinespinner: a wood nymph down to the waist, a spider made of vines and leaves below it.
MODEL.weaver=hero((x,y,z)=>{
  // eight thorny legs that step in turn
  for(const s of[-1,1])for(let i=0;i<4;i++){const a=(i-1.5)*.56+(i<2?-.12:.12),q=((i&1)?1:-1)*s,up=max(0,q*WL)*.26+(AIR?.35:0),lift2=AT>0&&i===3?.75:AT<0&&i===3?.55:0,X=s*cos(a)*1.32*(lift2?.72:1),Z=sin(a)*1.35+q*WK*.2+(AT>0&&i===3?.42:0),b=[s*cos(a)*.34,.86,sin(a)*.4-.05],k=[s*cos(a)*.86,1.32+up*.6+lift2*.4,sin(a)*.86],f=[X,.02+up+lift2,Z];U(cap(x,y,z,...b,...k,.11,.085),BARK);U(cap(x,y,z,...k,...f,.085,.025),BARK2);U(sph(x-k[0],y-k[1],z-k[2],.11),LEAF);cone(x,y,z,...k,k[0]*1.08,k[1]+.24,k[2]*1.08,.05,PINK);}
  // the abdomen: a seed pod with a web of light on it
  {const Y=y-1.12-(AT<0?.15:0),Z=z+.82;U(sm(ell(x,Y,Z,.56,.5,.68),ell(x,y-.92,z+.12,.36,.28,.4),.2),CLOTH);if(D<.03&&M===CLOTH&&Z<.35){const a=Math.atan2(x,Y+.02),r=hyp(x,Y+.02),w=Z*1.0;if(abs(fr(a,TAU/10))*r<.022||abs(fr(w+cos(a*10)*.05,.24))<.018)M=GLOW;}for(let i=0;i<5;i++){const t=i/4;U(ell(x-.0,y-1.56+abs(t-.45)*.42,z+.42+t*.8,.1,.09,.12),i&1?PINK:LEAF2);}cone(x,y,z,0,1.05,-1.42,0,1.18,-1.72,.1,LEAF);}
  for(let i=0;i<9;i++){const a=i*TAU/9;blade(x,y,z,cos(a)*.22,1.2,sin(a)*.18+.08,cos(a)*.62,.78,sin(a)*.55+.08,.17,i&1?LEAF:LEAF2);}
  // the body, a bodice of leaves and a necklace of buds
  U(sm(cap(x,y,z,0,1.05,.08,0,1.55,.1,.2,.19),ell(x,y-1.78,z-.08,.3,.25,.2),.12),PALE);U(max(ell(x,y-1.62,z-.09,.32,.36,.25),y-1.98+abs(x)*.2),LEAF);if(D<.02&&M===LEAF&&y>1.86)M=GOLD;for(const s of[-1,1])for(let i=0;i<2;i++)blade(x,y,z,s*.2,1.92,.2,s*.04,1.5-i*.16,.36-i*.04,.2,i?LEAF:LEAF2);U((abs(x)/.07+abs(y-1.92)/.1+abs(z-.28)/.05-1)*.04,CRYS);
  for(const s of[-1,1])for(let i=0;i<3;i++)blade(x,y,z,s*.28,1.98,.05,s*(.62-i*.08),2.16-i*.18,.05-i*.16+.1,.12,i&1?LEAF2:LEAF);
  // head: six eyes, a veil of leaves and a crown of flowers
  {U(cap(x,y,z,0,1.95,.06,0,2.2,.1,.09,.08),PALE);const[Y,Z]=rot(-.2,y-2.4,z-.13);U(sm(ell(x,Y,Z,.25,.28,.25),ell(x,Y+.17,Z-.06,.14,.12,.14),.08),PALE);for(const s of[-1,1]){U(ell(x-s*.105,Y-.0,Z-.225,.07,.055,.04),EYE);U(ell(x-s*.155,Y-.115,Z-.19,.036,.032,.03),EYE);U(ell(x-s*.075,Y-.15,Z-.21,.026,.024,.03),EYE);}U(ell(x,Y+.16,Z-.185,.06,.022,.03),RED);
   for(let i=0;i<9;i++){const a=(i-4)*.42+Math.PI,h=.0;blade(x,Y,Z,sin(a)*.17,.2,cos(a)*.17,sin(a)*.5,-.62+abs(i-4)*.09,cos(a)*.42,.2,i%2?LEAF:PINE);}U(max(ell(x,Y-.08,Z+.05,.29,.3,.28),-(Y-.1)-(-Z+.1)*.2),PINE);for(let i=0;i<7;i++){const a=(i-3)*.5;bloom(x-sin(a)*.27,Y-.22-cos(a)*.03,Z-cos(a)*.24+.04,.1,i&1?PINK:WHITE);}for(const s of[-1,1]){U(cap(x,Y,Z,s*.12,.25,.05,s*.38,.62,-.05,.045,.015),BARK2);U(cap(x,Y,Z,s*.26,.44,0,s*.46,.42,.08,.025,.01),BARK2);}}
  // arms: thin, with a ball of thread between the hands, or thrown forward
  const hs=AIR?[[.62,2.75,.2],[-.62,2.75,.2]]:AT<0?[[.3,2.0,.35],[-.75,2.3,-.35]]:AT>0?[[.2,1.85,.95],[-.2,1.9,1.05]]:[[.24,1.52,.62],[-.24,1.62+WK*.05,.6]];
  hs.forEach((h,i)=>{const s=i?-1:1;limb(x,y,z,[s*.29,1.9,.06],h,[s*.24,-.06,-.1],[.075,.06,.05],PALE);U(sph(...at3(x,y,z,h),.075),PALE);for(let k=-1;k<2;k++)U(cap(x,y,z,...h,h[0]+k*.05,h[1]+.04,h[2]+.15,.025,.012),PALE);});
  {const c=AT>0?[0,1.88,1.3]:AIR?[0,3.0,.3]:AT<0?[-.72,2.42,-.3]:[0,1.6,.68],r=AT>0?.2:AIR?.26:.15,[X,Y,Z]=at3(x,y,z,c);U(sph(X,Y,Z,r)+max(0,.02-abs(fr(X+Y*1.3+Z*.4,.09)))*.6,WHITE);tor(X,...rot(.5,Y,Z),r+.08,.012,GLOW);}
},{rad:36,tall:58,top:48,hip:1.1,lean:.7});
