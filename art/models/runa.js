// Runa the Runecaster: a sorceress of pale stone who floats above the ground, with rune tablets circling her.
MODEL.runa=hero((x,y,z,p)=>{
  const sway=(AIR?-.3:AT>0?-.35:WK||WL?-.4:-.04)+WL*.05,rb=(q)=>.24+.62*q**1.35; // the robe trails behind as she glides
  {const t=clamp((1.75-y)/1.55),Z=z-sway*t*t,a=Math.atan2(Z,x),r=hyp(x,Z*1.08),R=rb(t),fold=.045*cos(a*9)*t;U(max(r-R-fold,y-1.8,.2+.1*cos(a*5)-y)*.72,CLOTH);if(D<.03&&M===CLOTH){if(y<.42+.1*cos(a*5))M=GOLD;else if(Z>0&&abs(x)<.17+t*.1)M=IVORY;else if(Z>0&&abs(x)<.23+t*.1)M=GOLD;}}
  U(max(abs(hyp(x,z*1.1)-.3)-.05,abs(y-1.55)-.08),GOLD);U((abs(x)/.12+abs(y-1.55)/.15+abs(z-.33)/.08-1)*.06,CRYS);
  // body, collar and shoulder plates
  U(sm(ell(x,y-1.95,z,.31,.38,.23),ell(x,y-2.15,z,.42,.16,.2),.12),IVORY);U(max(ell(x,y-1.92,z,.35,.36,.27),y-2.02+abs(x)*.5),CLOTH);for(const s of[-1,1]){const[u,v]=rot(s*.5,x-s*.44,y-2.22);U(max(ell(u,v,z,.3,.17,.27),-v-.03),GOLD);U(max(ell(u,v+.07,z,.36,.16,.3),-v-.1),CLOTH);shard(x,y,z,s*.5,2.3,-.02,s*.72,2.68,-.1,.08,CRYS);}
  cape(x,y,z,2.2,1.75,.4,.72,-.24,NAVY);
  // face: calm, with glowing eyes, under a pointed hood
  {const Y=y-2.62,Z=z-.05;U(cap(x,y,z,0,2.2,0,0,2.45,0,.12,.1),IVORY);U(ell(x,Y,Z,.27,.33,.27),IVORY);U(ell(x,Y+.04,Z-.26,.04,.07,.05),IVORY);for(const s of[-1,1]){U(ell(x-s*.115,Y-.03,Z-.235,.062,.045,.04),EYE);const[u,v]=rot(s*.25,x-s*.12,Y-.075);U(box(u,v,Z-.24,.08,.016,.035,.01),NAVY);}U(ell(x,Y+.17,Z-.225,.05,.018,.03),PINK);
   U((abs(x)/.05+abs(Y-.17)/.08+abs(Z-.27)/.04-1)*.03,CRYS);
   const hood=max(ell(x,Y-.05,Z+.06,.4,.44,.4),-ell(x,Y+.03,Z-.3,.27,.35,.42));U(hood*.9,CLOTH);if(D<.03&&M===CLOTH&&Z>.02&&ell(x,Y+.03,Z-.3,.32,.4,.5)<0)M=GOLD;U(cap(x,Y,Z,0,.3,-.12,.0,.62,-.5,.2,.03),CLOTH);U(sph(x,Y-.63,Z+.52,.07),GOLD);
   for(const s of[-1,1])U(cap(x,Y,Z,s*.25,-.1,.12,s*.27,-.55,.17,.07,.03),PALE);}
  // arms: wide sleeves, the staff in the right hand, a spark in the left
  const R=AIR?[-.75,2.7,.25]:AT<0?[-.8,2.1,-.35]:AT>0?[-.35,1.95,.85]:[-.72,1.6,.32],L=AIR?[.72,2.65,.25]:AT<0?[.4,1.9,.55]:AT>0?[.75,1.75,-.1]:[.68,1.72,.34];
  for(const[s,h]of[[-1,R],[1,L]]){const e=limb(x,y,z,[s*.44,2.15,0],h,[s*.16,-.18,-.12],[.11,.13,.07],CLOTH,CLOTH);{const u=h[0]-e[0],v=h[1]-e[1],w=h[2]-e[2],l=hyp(u,v,w),t=clamp(((x-e[0])*u+(y-e[1])*v+(z-e[2])*w)/l/l,0,.8),d=hyp(x-e[0]-u*t,y-e[1]-v*t,z-e[2]-w*t);U((d-mix(.1,.19,t))*.8,t>.7?GOLD:CLOTH);}U(sph(...at3(x,y,z,h),.105),IVORY);}
  {const tilt=AT>0?.75:AT<0?-.45:AIR?.1:.1,X=x-R[0],[Z,Y]=rot(tilt,z-R[2],y-R[1]);if(hyp(X,Y-.4,Z)-1.9<D){U(cap(X,Y,Z,0,-1.35,0,0,1.0,0,.045,.05),BARK2);for(const h of[-.12,.12,.9])U(max(hyp(X,Z)-.075,abs(Y-h)-.03),GOLD);{const v=Y-1.32,r=hyp(X,v);U(max(max(r-.34,.25-hyp(X,v-.1)),abs(Z)-.05),GOLD);}U((abs(X)/.15+abs(Y-1.36)/.24+abs(Z)/.15-1)*.09,CRYS);U(sph(X,Y-1.36,Z,.06),RUNE);}}
  if(AT>0||AIR)for(let i=0;i<5;i++){const a=i*TAU/5;U(sph(x-L[0]-cos(a)*.2,y-L[1]-.12,z-L[2]-sin(a)*.2,.05),RUNE);}else U((abs(x-L[0])+abs(y-L[1]-.26)*.8+abs(z-L[2])-.13)*.5,RUNE);
  // the tablets
  for(let i=0;i<4;i++){const a=i*TAU/4+.5+p*.4,q=.98,X=x-cos(a)*q,Z=z-sin(a)*q,Y=y-1.2-.12*sin(i*2+p);if(skip(X,Y,Z,.4))continue;const[u,v]=rot(a,X,Z);U(box(v,Y,u,.17,.25,.05,.03),SLATE);if(D<.02&&M===SLATE&&(abs(Y-.05)<.03&&abs(v)<.1||abs(v+(i&1?1:-1)*(Y+.02)*.4)<.03&&abs(Y)<.16))M=RUNE;}
},{rad:33,tall:76,top:52,hip:1.4,lift:.16,lean:.6});
