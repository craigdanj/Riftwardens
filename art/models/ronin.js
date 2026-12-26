// Ronin-7 the Robo Blademaster: a sword machine in black steel plates, a horned war mask and a long torn scarf.
MODEL.ronin=hero((x,y,z)=>{
  greaves(x,y,z,.3,1.2,SLATE,STEEL,GOLD,.17);for(const s of[-1,1]){const f=footAt(s,.3);U(cap(x,y,z,f[0]+s*.1,f[1]+.3,f[2]-.05,f[0]+s*.13,f[1]+.62,f[2]+.0,.025),RUNE);}
  // skirt of armour plates, two layers, and a heavy knotted belt
  for(let i=0;i<7;i++){const a=(i+.5)*TAU/7,sw=(WK||WL)?.1:0,X=x-cos(a)*.3,Z=z-sin(a)*.27+sw*(1.2-y)*.5,[u,v]=rot(a,X,Z),q=u-(1.2-y)*.32;if(skip(X,y-.95,Z,.45))continue;for(let k=0;k<3;k++){const h=1.14-k*.17;put(box(v,y-h,q-.03+k*.012,.15+k*.012,.1,.03,.02),k&1?STEEL:TEAM,GOLD,y<h-.065);}}
  put(max(abs(hyp(x,z*1.12)-.3)-.07,abs(y-1.27)-.09),LEATH,GOLD,abs(abs(y-1.27)-.07)<.02);U(sph(x,y-1.27,z-.36,.1),GOLD);U(sph(x,y-1.27,z-.42,.06),RUNE);
  // chest: black steel, a breastplate and a burning core
  U(trunk(x,y,z,.44,1.3,2.12,STEEL,.6),STEEL);for(let i=0;i<4;i++)U(max(abs(hyp(x,z*1.1)-.245)-.03,abs(y-1.4-i*.08)-.022),METAL);
  {const d=ell(x,y-1.86,z-.05,.45,.33,.32),e=max(d,-(y-1.62)-abs(x)*.35,y-2.1);put(e,TEAM,GOLD,y<1.665-abs(x)*.35||abs(x)<.028||y>2.06);}
  U(max(hyp(x,y-1.86)-.13,abs(z-.36)-.05),STEEL);U(max(hyp(x,y-1.86)-.09,abs(z-.38)-.06),RUNE);for(const s of[-1,1])for(let i=0;i<2;i++)U(cap(x,y,z,s*.15,1.88+i*.09,.36,s*.34,1.94+i*.09,.26,.016),RUNE);
  // shoulders: great layered plates
  for(const s of[-1,1])pauldron(x,y,z,s,[.54,2.1,0],.37,4,TEAM,GOLD);
  // the mask: black helmet, a wide neck guard, golden horns, a glowing slit
  {const Y=y-2.48,Z=z-.08;if(!skip(x,Y-.1,Z,.95)){U(cap(x,y,z,0,2.05,0,0,2.35,.03,.12,.11),SLATE);U(box(x,Y+.02,Z,.21,.24,.22,.1),STEEL);
   put(max(box(x,Y-.02,Z-.21,.2,.05,.06,.02),abs(x)*.45-(Y-.02)-.07),EYE);{const j=max(box(x,Y+.17,Z-.2,.17,.12,.12,.05),-9);put(j,BRONZE);for(let i=-2;i<3;i++)U(box(x-i*.062,Y+.17,Z-.32,.014,.07,.02,.008),STEEL);for(const s of[-1,1])cone(x,Y,Z,s*.1,-.14,.31,s*.13,.0,.37,.035,BONE);}
   dome(x,Y-.08,Z+.02,.32,.35,.35,STEEL,GOLD,.02,.05);for(let i=-1;i<2;i++)U(max(abs(x-i*.13)-.014,ell(x,Y-.08,Z+.02,.335,.365,.365),-(Y-.1)),GOLD);
   for(let i=0;i<3;i++){const h=.02-i*.1,q=hyp(x,Z+.02),R=.35+i*.075;put(max(abs(q-R-(h-Y)*.5)-.022,abs(Y-h)-.055,Z-.12),TEAM,GOLD,Y<h-.03);}
   for(const s of[-1,1]){U(cap(x,Y,Z,s*.05,.17,.35,s*.32,.42,.36,.055,.045),GOLD);U(cap(x,Y,Z,s*.32,.42,.36,s*.42,.92,.18,.045,.006),GOLD);}U(max(hyp(x,Y-.2)-.09,abs(Z-.36)-.03),GOLD);U(max(hyp(x,Y-.2)-.055,abs(Z-.38)-.03),RUNE);}}
  // the scarf: round the neck, then two long torn ends behind
  U(hyp(hyp(x,(z+.0)*1.05)-.22,(y-2.2)*.75)-.1,CLOTH);{const w=swing();for(const s of[-1,1])strip(x,y,z,s*.14-WK*.05,[[2.22,-.22],[2.1-w*.05,-.42-w*.25],[1.75+w*.12,-.5-w*.75],[1.25+w*(.5+s*.12),-.5-w*1.3]],.1,.16,CLOTH,0,{f:.07,n:13,rag:.3});}
  // arms and the long blade
  const R=hold(-1,[-.72,1.28,.12],[-.62,2.3,-.5],[.25,1.55,.95],[-.6,2.6,.3]),L=hold(1,[.62,1.32,.2],[-.1,2.05,.45],[.75,1.5,-.35],[.8,1.9,-.2]),d=aim([-.3,-.42,-1],[.25,.75,-.8],[.95,-.05,.75],[.1,-.55,1]);
  for(const[s,h]of[[-1,R],[1,L]]){const e=limb(x,y,z,[s*.46,2.0,0],h,[s*.18,-.04,-.14],[.13,.12,.1],SLATE,METAL);gaunt(x,y,z,e,h,.125,TEAM,GOLD,STEEL);}
  {const[X,Y,Z]=frame(x,y,z,R,d,[0,1,.2]);if(hyp(X,max(0,abs(Y-.9)-1.2),Z)-.3<D){U(cap(X,Y,Z,0,-.42,0,0,.16,0,.05),LEATH);for(let i=0;i<4;i++)U(max(hyp(X,Z)-.06,abs(Y+.32-i*.11)-.018),GOLD);U(max(hyp(X,Z)-.16,abs(Y-.17)-.03),GOLD);
    const c=Z+.1*(Y/1.9)**2,k=1-step(1.7,2.15,Y),b=max(abs(X)-mix(.012,.04,clamp((-c+.09)/.16)),abs(c)-.095*max(.02,k),.17-Y,Y-2.15);put(b*.7,METAL,RUNE,c>.035);}}
  // the scabbard and a second sword on his back
  U(cap(x,y,z,.34,1.3,.22,.62,1.02,-.95,.06,.05),STEEL);U(cap(x,y,z,-.42,1.3,-.34,.4,2.55,-.38,.06,.055),STEEL);U(cap(x,y,z,.42,2.58,-.38,.62,2.88,-.4,.045),LEATH);U(sph(x-.41,y-2.57,z+.38,.1)*.9,GOLD);
},{rad:51,tall:66,top:58,hip:1.2});
