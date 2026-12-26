// Skarn the Warg Rider: an orc like a wall of muscle, two great axes, and an armoured warg with a bad temper.
MODEL.skarn=hero((x,y,z)=>{
  const c=AT<0?-.08:0,Y=y-c-abs(WL)*.05;trot(x,y,z,1.02,.7,.34,.25,FUR,FUR2);
  {const d=sm(sm(ell(x,Y-1.2,z-.55,.47,.52,.56),ell(x,Y-1.12,z+.15,.36,.38,.65),.25),ell(x,Y-1.1,z+.7,.38,.4,.44),.2);if(d-.12<D){U(d<.4?d+(noise(x*8,y*4,z*4)-.5)*.13:d-.06,FUR);if(D<.03&&M===FUR&&Y<.98)M=FUR2;}}
  // a wild ridge of dark hair, and a bushy tail
  for(let i=0;i<8;i++){const t=i/7,Z=1.05-t*.5;for(const s of[-1,1])cone(x,Y,z,s*(.06+t*.22),1.5-t*.1,Z,s*(.2+t*.42),1.92-t*.32,Z-.5,.15,i&1?MANE:FUR2);}
  {const w=WK*.18,l=AIR?.4:WK||WL?.15:0;for(let i=0;i<5;i++){const t=i/4;cone(x,Y,z,w*t,1.2-t*.28+l*t,-1.05-t*.55,w*t*1.6+(i%2-.5)*.16,.95-t*.3+l*t*1.6,-1.5-t*.65,.2-t*.03,i&1?MANE:FUR2);}}
  // the head: scarred, plated, with a burning eye
  {const X=x,V=Y-1.62-(AT>0?.04:0),Z=z-1.3-(AT>0?.16:0);if(!skip(X,V,Z,1.1)){U(cap(x,Y,z,0,1.35,.8,0,1.6,1.2,.36,.27),FUR);const open=AT||AIR?.2:.09;U(sm(ell(X,V,Z,.3,.27,.3),cap(X,V,Z,0,-.02,.2,0,-.08,.56,.18,.12),.1),FUR);U(cap(X,V,Z,0,-.17-open*.4,.1,0,-.19-open,.48,.13,.08),FUR2);U(ell(X,V+.12+open*.4,Z-.36,.1,.05+open*.2,.16),DRED);U(ell(X,V+.0,Z-.67,.08,.06,.05),BLACK);
    const h=max(ell(X,V-.07,Z-.12,.27,.24,.44),-(V-.06-Z*.12),Z-.5);put(h,STEEL,BRONZE,V<.1+Z*.12||abs(X)<.025);for(let i=0;i<3;i++)cone(X,V,Z,0,.2-i*.03,.1+i*.17,0,.42-i*.08,.0+i*.17,.05,BONE);
    for(const s of[-1,1]){const[u,v]=rot(s*.35,X-s*.15,V-.04);U(ell(u,v,Z-.26,.065,.035,.06),EMBER);cone(X,V,Z,s*.17,.15,-.08,s*.34,.6,-.26,.13,MANE);for(let i=0;i<3;i++){cone(X,V,Z,s*.095,-.1,.56-i*.13,s*.105,-.28+i*.04,.58-i*.13,.04,BONE);cone(X,V,Z,s*.075,-.17-open,.5-i*.13,s*.085,-.02-open,.52-i*.13,.03,BONE);}}}}
  // war saddle, chain and the team's cloth
  put(max(sm(ell(x,Y-1.18,z+.1,.47,.48,.42),ell(x,Y-1.1,z+.1,.44,.46,.45),.1),-(Y-.82-.1*abs(sin(z*14))),abs(z+.1)-.38),CLOTH,BRONZE,abs(z+.1)>.32||Y<.95);U(max(ell(x,Y-1.55,z+.1,.34,.18,.4),-9),LEATH);for(let i=0;i<9;i++){const a=(i-4)*.33;U(hyp(hyp(x-sin(a)*.47,Y-1.38+cos(a)*.47)-.045,z-.74)-.018,METAL);}U(max(hyp(x,Y-.86)-.13,abs(z-.98)-.05),BRONZE);
  // the orc
  const y0=y-c-.06-abs(WL)*.05;for(const s of[-1,1]){const k=limb(x,y0,z,[s*.2,1.62,-.1],[s*.52,.95,.1],[s*.2,.16,.24],[.2,.18,.12],LEATH,FUR2);dome(x-k[0],y0-k[1],z-k[2],.19,.2,.2,STEEL,BRONZE,-.05);U(ell(x-s*.53,y0-.88,z-.2,.12,.12,.24),LEATH);}
  U(trunk(x,y0,z+.08,.55,1.68,2.55,ORC,.62),ORC);for(const s of[-1,1]){U(ell(x-s*.23,y0-2.3,z-.22,.24,.17,.12),ORC);for(let i=0;i<2;i++)U(ell(x-s*.09,y0-1.98+i*.13,z-.22,.09,.06,.06),ORC);}if(D<.02&&M===ORC&&z>.1&&abs(y0-2.32-abs(x)*.55)<.035&&abs(x)>.1)M=DRED;
  put(max(abs(hyp(x,(z+.08)*1.1)-.33)-.07,abs(y0-1.7)-.1),LEATH,BRONZE,abs(abs(y0-1.7)-.08)<.02);{const X=x,V=y0-1.68,Z=z-.33;U(sm(ell(X,V,Z,.13,.13,.1),box(X,V+.13,Z,.07,.05,.06,.03),.05),BONE);for(const s of[-1,1])U(ell(X-s*.05,V,Z-.09,.035,.035,.03),BLACK);}
  {const[u,v]=rot(-.72,x,y0-2.1);U(max(box(u,v,z+.08,.07,.65,.38,.03),-9),LEATH);for(let i=0;i<4;i++)U(sph(u,v+.35-i*.2,z-.31,.035),BRONZE);}
  // a skull on one shoulder, spiked iron on the other
  pauldron(x,y0,z+.06,-1,[.62,2.52,0],.36,3,TEAM,BRONZE,3,BONE);{const X=x-.62,V=y0-2.62,Z=z+.02;if(!skip(X,V,Z,.8)){U(sm(ell(X,V,Z,.29,.26,.3),box(X,V+.15,Z-.2,.14,.1,.14,.06),.1),BONE);for(const s of[-1,1]){U(sph(X-s*.12,V+.02,Z-.25,.075),BLACK);cone(X,V,Z,s*.2,.12,0,s*.42,.44,-.02,.08,BONE);}for(let i=0;i<4;i++)U(box(X-(i-1.5)*.065,V+.25,Z-.3,.025,.045,.03,.01),BONE);}}
  {const V=y0-2.78,Z=z-.12;if(!skip(x,V,Z,.9)){U(cap(x,y0,z,0,2.45,-.02,0,2.7,.05,.24,.2),ORC);U(sm(ell(x,V,Z,.23,.25,.25),box(x,V+.17,Z-.09,.2,.11,.17,.08),.1),ORC);U(box(x,V-.075,Z-.21,.2,.04,.07,.03),ORC);U(ell(x,V+.03,Z-.26,.065,.05,.06),ORC);U(box(x,V+.15,Z-.26,.13,.022,.03,.01),BLACK);for(const s of[-1,1]){const[u,v]=rot(s*.3,x-s*.095,V-.01);U(ell(u,v,Z-.225,.048,.025,.035),EMBER);U(cap(x,V,Z,s*.12,-.2,.24,s*.17,.06,.34,.05,.008),BONE);U(cap(x,V,Z,s*.2,.0,-.02,s*.52,.12,-.16,.075,.01),ORC);U(sph(x-s*.38,V-.03,Z+.1,.035),GOLD);}
    for(let i=0;i<6;i++){const a=i/5*2.1-.25;cone(x,V,Z,0,cos(a)*.2,sin(a)*-.2,-WK*.05*a,cos(a)*.62-(a>1?.1:0),sin(a)*-.62-.05,.1,i&1?DRED:MANE);}}}
  const R=hold(-1,[-.95,2.05,.4],[-.8,3.25,-.45],[-.3,2.3,1.05],[-.9,3.35,.2]),L=hold(1,[.95,2.05,.4],[.75,2.2,.5],[.9,2.7,-.3],[.9,3.35,.2]),dR=aim([-.12,1,.25],[-.1,.75,-.7],[.25,.35,1],[-.25,1,.1]),dL=aim([.12,1,.25],[.15,1,.3],[.2,1,-.4],[.25,1,.1]);
  for(const[s,h,d]of[[-1,R,dR],[1,L,dL]]){const e=limb(x,y0,z,[s*.58,2.42,-.05],h,[s*.2,-.16,-.16],[.21,.18,.12],ORC);gaunt(x,y0,z,e,h,.14,LEATH,BRONZE,ORC);const[X,V,Z]=frame(x,y0,z,h,d,[-s*.3,0,1]);if(hyp(X,V-.3,Z)-1.2<D){U(cap(X,V,Z,0,-.45,0,0,.95,0,.045,.05),BARK2);U(max(hyp(X,Z)-.06,abs(V-.0)-.17),LEATH);axe(X,V,Z,.72,.42,1);cone(X,V,Z,0,.85,0,0,1.25,0,.06,STEEL);U(sph(X,V+.47,Z,.075),BRONZE);U(max(hyp(V-.72,Z)-.09,abs(X)-.1),EMBER);}}
},{rad:52,tall:78,top:66,hip:9,S:2.6,size:16});
