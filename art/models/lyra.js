// Lyra the Elven Blade Runner: a hooded hunter in dark leather and leaf-shaped steel, with silver hair and two daggers of light.
MODEL.lyra=hero((x,y,z)=>{
  greaves(x,y,z,.25,1.25,LEATH,BRONZE,GOLD,.14,.64);
  // long split coat tails, a corset and a belt
  for(const s of[-1,1])strip(x,y,z,s*.2,hang(1.36,-.1,1.05,.8),.14,.26,CLOTH,GOLD,{f:.06,rag:.35,k:9});for(const s of[-1,1])strip(x,y,z,s*.2,[[1.32,.17],[1.0,.27+max(0,s*WK)*.25],[.72,.28+max(0,s*WK)*.4]],.1,.05,PINE,GOLD);
  U(trunk(x,y,z,.33,1.32,2.06,LEATH,.62),LEATH);{const d=max(ell(x,y-1.8,z-.05,.33,.3,.27),-(y-1.62)-abs(x)*.5,y-1.98+abs(x)*.25);put(d,PINE,GOLD,y<1.665-abs(x)*.5||y>1.945-abs(x)*.25);}for(let i=0;i<3;i++)U(max(abs(hyp(x,z*1.12)-.2)-.03,abs(y-1.4-i*.075)-.018),BRONZE);
  U(max(abs(hyp(x,z*1.12)-.235)-.05,abs(y-1.27)-.05),LEATH);U((abs(x)/.08+abs(y-1.27)/.1+abs(z-.27)/.06-1)*.045,GOLD);
  // a belt of throwing knives across the chest
  {const[u,v]=rot(.78,x,y-1.68);U(max(box(u,v,z-.02,.045,.44,.3,.02),-z+.1),LEATH);if(z>.1)for(let i=-1;i<3;i++){U(cap(u,v,z,-.05,i*.13-.03,.31,.07,i*.13+.02,.31,.028,.008),METAL);}}
  // the cloak and hood
  strip(x,y,z,0,hang(2.12,-.2,1.35),.26,.58,CLOTH,GOLD,{f:.09,n:10,rag:.32,k:8});
  {const Y=y-2.44,Z=z-.1;if(!skip(x,Y,Z,.8)){U(cap(x,y,z,0,1.98,.02,0,2.28,.07,.085,.08),SKIN);U(sm(ell(x,Y,Z,.2,.25,.21),ell(x,Y+.15,Z-.06,.1,.1,.11),.1),SKIN);cone(x,Y,Z,0,.05,.19,0,-.05,.255,.035,SKIN);
   for(const s of[-1,1]){const[u,v]=rot(s*.3,x-s*.088,Y-.0);U(ell(u,v,Z-.182,.052,.022,.03),EYE);U(box(u,v-.045,Z-.188,.07,.01,.03,.01),SNOW);U(cap(x,Y,Z,s*.17,.0,.0,s*.4,.12,-.12,.065,.05),SKIN);U(cap(x,Y,Z,s*.4,.12,-.12,s*.66,.3,-.26,.05,.006),SKIN);}
   U(ell(x,Y+.135,Z-.175,.045,.014,.02),DRED);
   const h=max(ell(x,Y-.03,Z+.05,.31,.37,.35),-ell(x,Y+.06,Z-.28,.215,.32,.4));put(h*.9,CLOTH,GOLD,Z>0&&ell(x,Y+.06,Z-.28,.255,.365,.44)<0);cone(x,Y,Z,0,.22,-.12,0,.36,-.62,.2,CLOTH);
   for(const s of[-1,1]){const w=(WK||WL?.12:0);for(let i=0;i<3;i++)U(cap(x,Y,Z,s*(.17+i*.025),.1-i*.03,.12+i*.02,s*(.27+i*.045),-.5-i*.1+w*.8,.2-i*.02-w*1.6,.05,.02),SNOW);cap(x,Y,Z,s*.05,.2,.2,s*.19,.02,.17,.03)<D&&U(cap(x,Y,Z,s*.05,.2,.2,s*.19,.02,.17,.03,.02),SNOW);}U((abs(x)/.045+abs(Y-.21)/.1+abs(Z-.27)/.04-1)*.035,CRYS);}}
  U(hyp(hyp(x,z*1.05)-.22,(y-2.13)*.8)-.075,CLOTH);
  // shoulders like steel leaves
  for(const s of[-1,1]){for(let i=0;i<3;i++)blade(x,y,z,s*(.2+i*.05),2.12-i*.07,-.02,s*(.82-i*.1),2.2-i*.24,-.1+i*.03,.27-i*.03,i&1?GOLD:BRONZE);}
  const R=hold(-1,[-.6,1.42,.35],[-.68,2.5,-.42],[-.05,1.75,1.0],[-.72,2.5,.2]),L=hold(1,[.62,1.5,.3],[.3,1.75,.55],[.68,1.5,-.35],[.72,2.5,.2]),dR=aim([.25,.5,.85],[-.2,.75,-.55],[.2,0,1],[-.5,.7,.3]),dL=aim([-.3,.6,.7],[-.3,.5,.8],[.6,.3,-.6],[.5,.7,.3]);
  for(const[s,h,d]of[[-1,R,dR],[1,L,dL]]){const e=limb(x,y,z,[s*.3,1.96,0],h,[s*.17,-.05,-.13],[.08,.07,.06],SKIN);gaunt(x,y,z,e,h,.085,LEATH,GOLD);
   const[X,Y,Z]=frame(x,y,z,h,d,[0,.3,1]);if(hyp(X,Y-.3,Z)-.75>D)continue;U(cap(X,Y,Z,0,-.18,0,0,.1,0,.032),LEATH);U(sph(X,Y+.2,Z,.045),GOLD);U(box(X,Y-.11,Z,.035,.03,.13,.015),GOLD);{const c=Z-.16*sin(clamp((Y-.1)/.72)*2.6),w=.1*(1-step(.4,.82,Y))+.004;put(max(abs(X)-mix(.034,.006,clamp(abs(c)/w)),abs(c)-w,.12-Y,Y-.82)*.65,METAL,RUNE,c>w*.15);}}
},{rad:37,tall:62,top:54,hip:1.25,twist:1.2});
