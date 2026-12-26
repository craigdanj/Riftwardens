// Runa the Runecaster: an ice-pale sorceress who never touches the ground, crowned with crystal and circled by burning runes.
MODEL.runa=hero((x,y,z,p)=>{
  const sw=swing(),sway=-(sw-.16)*.8-.05;
  {const t=clamp((1.6-y)/1.5),Z=z-sway*t*t,a=Math.atan2(Z,x),r=hyp(x,Z*1.06),hem=.14+.12*cos(a*5);if(r-1<D)put(max(r-.2-.5*t**1.5-.06*cos(a*9)*t,y-1.62,hem-y)*.66,Z>0&&abs(x)<.1+t*.2?SILK:CLOTH,GOLD,y<hem+.07||Z>0&&abs(abs(x)-.1-t*.2)<.022);}
  for(const s of[-1,1])strip(x,y,z,s*.27-WK*.03,[[1.62,.06],[1.15,.24+sway*.3],[.5,.42+sway*.9]],.09,.2,NAVY,GOLD,{f:.05,rag:.3,k:9});
  strip(x,y,z,0,hang(2.2,-.22,1.95,1.05),.3,.9,NAVY,RUNE,{f:.11,n:8,rag:.28,k:7});
  U(trunk(x,y,z,.36,1.52,2.18,SILK,.62),SILK);{const d=max(ell(x,y-1.86,z-.04,.36,.42,.29),y-2.06+abs(x)*.35,-(y-1.5)-abs(x)*.5);put(d,TEAM,GOLD,y>2.02-abs(x)*.35||y<1.545-abs(x)*.5||abs(x)<.02);}put(max(abs(hyp(x,z*1.1)-.24)-.05,abs(y-1.55)-.06),GOLD,BRONZE);U((abs(x)/.12+abs(y-1.55)/.17+abs(z-.31)/.08-1)*.06,CRYS);
  // shoulders: gold wings with crystals growing out of them
  for(const s of[-1,1]){pauldron(x,y,z,s,[.48,2.22,0],.31,3,TEAM,GOLD);for(let i=0;i<3;i++)shard(x,y,z,s*(.46+i*.12),2.32-i*.05,-.05,s*(.66+i*.27),2.95-i*.27,-.22,.09-i*.012,CRYS);}
  // the head: a high collar, long white hair, and a crown of ice
  {for(let i=-3;i<4;i++){const a=Math.PI+i*.36;blade(x,y,z,sin(a)*.24,2.16,cos(a)*.22,sin(a)*.52,2.72-abs(i)*.09,cos(a)*.44,.2,i&1?GOLD:NAVY);}
   const Y=y-2.62,Z=z-.08;if(!skip(x,Y-.1,Z,1.1)){U(cap(x,y,z,0,2.12,.02,0,2.42,.05,.09,.08),PALE);U(sm(ell(x,Y,Z,.2,.26,.21),ell(x,Y+.15,Z-.05,.11,.11,.12),.1),PALE);cone(x,Y,Z,0,.05,.19,0,-.06,.25,.034,PALE);U(ell(x,Y+.145,Z-.175,.048,.015,.02),NAVY);
   for(const s of[-1,1]){const[u,v]=rot(s*.26,x-s*.09,Y-.0);U(ell(u,v,Z-.18,.056,.028,.035),EYE);U(box(u,v-.055,Z-.19,.07,.011,.03,.01),SNOW);for(let i=0;i<4;i++){const w=sw-.16;U(cap(x,Y,Z,s*(.17+i*.02),.12-i*.04,.08-i*.08,s*(.27+i*.04),-.55-i*.12+w*.5,.12-i*.12-w*1.1,.065,.02),SNOW);}}
   U(max(ell(x,Y-.05,Z+.05,.26,.3,.27),-(Y-.08)+(Z-.05)*.8),SNOW);put(max(abs(hyp(x,Z*.98)-.25)-.025,abs(Y-.16-max(0,Z)*.12)-.045),GOLD);
   for(let i=-4;i<5;i++){const a=i*.42,h=i?(i&1?.34:.5)-abs(i)*.02:.78;shard(x,Y,Z,sin(a)*.25,.17,cos(a)*.24,sin(a)*.4,.22+h,cos(a)*.3,i?.05:.075,CRYS);}U((abs(x)/.055+abs(Y-.19)/.09+abs(Z-.28)/.04-1)*.035,RUNE);}}
  const R=hold(-1,[-.76,1.75,.35],[-.8,2.4,-.35],[-.3,2.05,.85],[-.8,2.8,.2]),L=hold(1,[.68,1.9,.5],[.45,2.0,.55],[.4,2.1,.95],[.8,2.8,.2]),d=aim([.08,1,.08],[-.15,1,-.5],[.2,.8,.7],[-.08,1,.1]);
  for(const[s,h]of[[-1,R],[1,L]]){const e=limb(x,y,z,[s*.38,2.12,0],h,[s*.18,-.14,-.12],[.1,.1,.06],SILK);strip(x-(e[0]+h[0])/2,y,z,0,[[(e[1]+h[1])/2,(e[2]+h[2])/2],[(e[1]+h[1])/2-.35,(e[2]+h[2])/2-.05],[(e[1]+h[1])/2-.72,(e[2]+h[2])/2-.14-(sw-.16)*.4]],.1,.17,CLOTH,GOLD,{f:.05});gaunt(x,y,z,e,h,.075,TEAM,GOLD,PALE);}
  // the staff: a crescent of gold round a floating crystal
  {const[X,V,Z]=frame(x,y,z,R,d,[1,0,.5]);if(hyp(X,max(0,abs(V)-1.6),Z)-.6<D){U(cap(X,V,Z,0,-1.55,0,0,1.0,0,.04,.05),NAVY);for(const h of[-1.3,-.35,.3,.95])U(max(hyp(X,Z)-.075,abs(V-h)-.05),GOLD);const Y=V-1.46,r=hyp(Z,Y);put(max(r-.46,.35-hyp(Z,Y-.14),abs(X)-.055),GOLD,BRONZE,r>.43);shard(X,V,Z,0,1.2,0,0,1.92,0,.15,CRYS);U(sph(X,Y-.02,Z,.1),RUNE);for(const s of[-1,1])cone(X,V,Z,0,1.2,s*.35,0,1.0,s*.66,.07,GOLD);}}
  {const c=[L[0],L[1]+.34,L[2]+.05],k=AT>0||AIR?1.5:1;shard(x,y,z,c[0],c[1]-.18*k,c[2],c[0],c[1]+.24*k,c[2],.1*k,CRYS);for(let i=0;i<5;i++){const a=i*TAU/5+p*.4;U(sph(x-c[0]-cos(a)*.22*k,y-c[1]-sin(i*2)*.08,z-c[2]-sin(a)*.22*k,.032),RUNE);}}
  // tablets of runes turning round her
  for(let i=0;i<5;i++){const a=i*TAU/5+.5+p*.35,q=1.08,X=x-cos(a)*q,Z=z-sin(a)*q,Y=y-1.15-.2*sin(i*2.3+p);if(skip(X,Y,Z,.45))continue;const[u,v]=rot(a,X,Z);const b=max(box(v,Y,u,.17,.29,.045,.02),(abs(v)+abs(Y)-.36)*.7);put(b,STEEL,GOLD,max(abs(v)-.145,abs(Y)-.265,(abs(v)+abs(Y)-.33))>0);if(D===b&&(abs(Y-.06+abs(v)*.9)<.028&&abs(v)<.11||abs(v)<.022&&abs(Y)<.19||(i&1)&&abs(Y+.12)<.025&&abs(v)<.09))M=RUNE;}
},{rad:49,tall:82,top:60,hip:1.5,lift:.24,lean:.6,twist:.7});
