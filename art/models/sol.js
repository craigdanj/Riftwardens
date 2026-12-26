// Solwin the Light Wizard: a battle priest of the sun. White robes under golden armour, and a blazing sun wheel behind him.
MODEL.sol=hero((x,y,z,p)=>{
  const sw=swing()-.16;
  // robes: a split skirt over armoured boots
  greaves(x,y,z,.27,1.2,SILK,GOLD,BRONZE,.15,.5);
  {const t=clamp((1.36-y)/1.2),Z=z+sw*.62*t*t,a=Math.atan2(Z,x),r=hyp(x,Z*1.04),R=.27+.44*t**1.15+.045*cos(a*9)*t,open=max(abs(x)-.05-t*.24,-Z);if(r-R<D+.2)put(max(r-R,y-1.42,.13+.05*cos(a*6)-y,-(R-.07-r),-open)*.72,SILK,GOLD,y<.24+.05*cos(a*6)||Z>0&&abs(x)<.12+t*.24);}
  strip(x,y,z,-WK*.03,[[1.36,.3],[.9,.4+abs(WK)*.2],[.42,.42+abs(WK)*.3-sw*.2]],.13,.16,CLOTH,GOLD,{f:.02});U((abs(x)/.09+abs(y-.75)/.15+abs(z-.45-abs(WK)*.22)/.05-1)*.04,GOLD);
  strip(x,y,z,0,hang(2.08,-.26,1.75,.8),.32,.6,CLOTH,GOLD,{f:.08,n:9});
  // breastplate with a sun, belt
  U(trunk(x,y,z,.44,1.34,2.1,SILK,.62),SILK);{const d=max(ell(x,y-1.86,z-.04,.45,.34,.33),-(y-1.58)-abs(x)*.4,y-2.1);put(d,GOLD,IVORY,abs(y-1.62+abs(x)*.4)<.025);}U(max(abs(hyp(x,z*1.1)-.29)-.07,abs(y-1.38)-.075),LEATH);U(max(hyp(x,y-1.38)-.13,abs(z-.36)-.04),GOLD);
  {const r=hyp(x,y-1.86),a=Math.atan2(y-1.86,x),q=.13+.09*max(0,cos(a*8));U(max(r-q,abs(z-.36)-.03),IVORY);U(sph(x,y-1.86,z-.35,.1),AMBER);}
  for(const s of[-1,1])pauldron(x,y,z,s,[.5,2.12,0],.34,3,GOLD,IVORY,3,GOLD);
  // head: a tall golden helm like a sunrise, burning eyes and a long white beard
  {const Y=y-2.46,Z=z-.08;if(!skip(x,Y-.15,Z,1)){U(cap(x,y,z,0,2.0,0,0,2.3,.03,.13,.12),SILK);U(ell(x,Y,Z,.21,.25,.22),SKIN);
   const b=sm(ell(x,Y+.24,Z-.13,.21,.2,.15),cap(x,Y,Z,0,-.3,.17,-WK*.04,-.95,.2-sw*.3,.17,.03),.12);if(b-.1<D)U(b<.3?b+(noise(x*15,y*3,z*9)-.5)*.08:b-.04,SNOW);for(const s of[-1,1]){U(cap(x,Y,Z,s*.03,-.1,.23,s*.24,-.32,.2,.06,.012),SNOW);const[u,v]=rot(s*.3,x-s*.09,Y-.02);U(ell(u,v,Z-.19,.058,.026,.035),AMBER);U(cap(x,Y,Z,s*.03,.045,.235,s*.2,.13,.18,.035,.012),SNOW);}U(ell(x,Y+.04,Z-.23,.035,.07,.05),SKIN);
   const h=max(ell(x,Y-.04,Z+.03,.29,.34,.31),-ell(x,Y+.12,Z-.3,.19,.26,.3));put(h*.9,GOLD,IVORY,ell(x,Y+.12,Z-.3,.225,.295,.35)<0&&Z>0);
   for(let i=-3;i<4;i++){const a=i*.4;shard(x,Y,Z,sin(a)*.2,.2+cos(a)*.08,.08,sin(a)*(.5+.0*i),.3+cos(a)*(.62-abs(i)*.03),-.04,.075,i&1?IVORY:GOLD);}U((abs(x)/.06+abs(Y-.26)/.1+abs(Z-.29)/.05-1)*.04,AMBER);}}
  // the sun wheel
  {const X=x,Y=y-2.42,Z=z+.52,r=hyp(X,Y),a=Math.atan2(Y,X)+p*.09;if(max(r-1.2,abs(Z)-.06)<D){U(max(abs(r-.74)-.045,abs(Z)-.03),GOLD);U(max(abs(r-.66)-.022,abs(Z)-.022),AMBER);const n=16,k=Math.round(a/(TAU/n)),q=abs(a-k*TAU/n)*r,l=k&1?1.02:1.2;put(max(q-.075*(1-(r-.78)/(l-.78)),r-l,.76-r,abs(Z)-.022)*.75,k&1?AMBER:GOLD);}}
  const R=hold(-1,[-.74,1.6,.36],[-.78,2.3,-.35],[-.3,2.0,.85],[-.78,2.75,.2]),L=hold(1,[.66,1.72,.45],[.45,1.85,.55],[.4,2.05,.9],[.78,2.7,.2]),d=aim([.06,1,.08],[-.1,1,-.45],[.12,.8,.7],[-.05,1,.1]);
  for(const[s,h]of[[-1,R],[1,L]]){const e=limb(x,y,z,[s*.42,2.02,0],h,[s*.18,-.12,-.12],[.13,.13,.08],SILK);strip(x-(e[0]+h[0])/2,y,z,0,[[(e[1]+h[1])/2,(e[2]+h[2])/2],[(e[1]+h[1])/2-.3,(e[2]+h[2])/2-.05],[(e[1]+h[1])/2-.58,(e[2]+h[2])/2-.12-sw*.3]],.13,.17,SILK,GOLD,{f:.04});gaunt(x,y,z,e,h,.1,GOLD,IVORY,SKIN);}
  {const[X,V,Z]=frame(x,y,z,R,d,[1,0,.6]);if(hyp(X,max(0,abs(V)-1.5),Z)-.5<D){U(cap(X,V,Z,0,-1.5,0,0,1.05,0,.045,.05),IVORY);for(const h of[-1.3,-.3,.35,.95])U(max(hyp(X,Z)-.08,abs(V-h)-.045),GOLD);const Y=V-1.42,r=hyp(Z,Y),a=Math.atan2(Y,Z);U(max(abs(r-.3)-.045,abs(X)-.05),GOLD);U(sph(X,Y,Z,.17),AMBER);const k=Math.round(a/(TAU/12)),q=abs(a-k*TAU/12)*r,l=k&1?.44:.6;U(max(q-.065*(1-(r-.3)/(l-.3)),r-l,.31-r,abs(X)-.03)*.75,GOLD);}}
  {const k=AT>0||AIR?.2:.13,c=[L[0],L[1]+.3,L[2]+.05];U(sph(...at3(x,y,z,c),k),AMBER);for(let i=0;i<4;i++){const a=i*TAU/4+p*.4;shard(x,y,z,c[0]+cos(a)*k*1.25,c[1]+sin(a)*k*1.25,c[2],c[0]+cos(a)*k*2,c[1]+sin(a)*k*2,c[2],.03,AMBER);}}
},{rad:54,tall:78,top:62,hip:1.3,lean:.7,twist:.8});
