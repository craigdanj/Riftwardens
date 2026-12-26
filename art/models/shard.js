// Shard the Shardcat: a black panther with a storm of crystal growing out of her back.
MODEL.shard=hero((x,y,z)=>{
  const cr=AT<0?-.22:WK||WL||AIR?0:-.05,Y=y-cr-abs(WL)*.05;
  trot(x,y,z,1.0+cr*.6,.78,.32,.235,NAVY,NAVY);for(const s of[-1,1])for(const f of[1,-1])if(!AIR&&!AT){const u=max(0,s*f*WL)*.22,Z=f*.78+(WK||WL?0:s*f*.1)+s*f*WK*.5+.03;U(max(abs(hyp(x-s*.32,z-Z+.03)-.13)-.035,abs(y-.36-u)-.05),GOLD);shard(x,y,z,s*.36,.62+u,Z-.1,s*.5,1.0+u,Z-.3,.07,CRYS);}
  // lean and muscular
  {const d=sm(sm(ell(x,Y-1.2,z-.6,.43,.5,.58),ell(x,Y-1.22,z+.12,.29,.32,.66),.24),ell(x,Y-1.2,z+.72,.37,.42,.46),.24);U(d,NAVY);if(D===d&&abs(noise(x*2.8,y*3.6,z*2.4)-.5)<.026&&Y>1.0)M=RUNE;}
  // the crystals: a crest over the shoulders that falls away down the back
  for(let i=0;i<9;i++){const t=i/8,Z=.9-t*1.75,h=.98-t*.66-(i&1)*.16;shard(x,Y,z,(i&1?.06:-.06),1.42,Z,(i&1?.14:-.14),1.62+h,Z-.5-t*.1,.16-t*.06,CRYS);if(i<6)for(const s of[-1,1])shard(x,Y,z,s*.24,1.42-t*.05,Z-.06,s*(.82-t*.34),1.8+h*.5,Z-.55,.115-t*.035,i%3===1?RUNE:CRYS);}
  {const w=AIR?.2:WK*.22,P=[[0,1.32,-1.1],[w*.4,1.0,-1.65],[w,1.15,-2.15],[w*1.3,1.7,-2.4]];for(let i=0;i<3;i++)U(cap(x,Y,z,...P[i],...P[i+1],.115-i*.02,.095-i*.02),NAVY);const e=P[3];for(const[a,b,c,q]of[[0,.75,-.05,.15],[.26,.45,-.2,.08],[-.26,.45,-.2,.08],[0,.35,.3,.07]])shard(x,Y,z,...e,e[0]+a,e[1]+b,e[2]+c,q,a?RUNE:CRYS);}
  // collar, and the head held low
  const hy=1.62+(AT>0?-.05:0),hz=1.35+(AT>0?.18:0);U(cap(x,Y,z,0,1.38,.8,0,hy-.02,hz-.08,.32,.24),NAVY);{const[u,v]=rot(.75,Y-1.48,z-.98);put(max(abs(hyp(x,v)-.33)-.05,abs(u)-.1),TEAM,GOLD,abs(abs(u)-.08)<.022);U((abs(x)/.1+abs(u)/.14+abs(v-.38)/.07-1)*.055,CRYS);}
  {const X=x,V=Y-hy,Z=z-hz,open=AT||AIR?.17:.05;if(!skip(X,V,Z,1.1)){U(sm(sm(ell(X,V,Z,.3,.26,.3),ell(X,V+.06,Z-.28,.185,.14,.22),.1),ell(X,V-.08,Z-.12,.25,.13,.22),.08),NAVY);U(cap(X,V,Z,0,-.17-open*.3,.1,0,-.17-open,.34,.13,.085),NAVY);U(ell(X,V+.13+open*.4,Z-.3,.09,.03+open*.35,.13),DRED);
    for(const s of[-1,1]){const[u,v]=rot(s*.5,X-s*.145,V-.045);U(ell(u,v,Z-.25,.095,.036,.07),EYE);const[a,b]=rot(s*.42,X-s*.15,V-.115);U(box(a,b,Z-.23,.13,.03,.1,.03),NAVY);cone(X,V,Z,s*.17,.14,-.06,s*.36,.55,-.2,.14,NAVY);shard(X,V,Z,s*.15,.17,.02,s*.27,.5,-.12,.06,CRYS);cone(X,V,Z,s*.095,-.1,.43,s*.1,-.38,.45,.05,BONE);cone(X,V,Z,s*.07,-.16-open,.36,s*.075,-.05-open,.38,.028,BONE);shard(X,V,Z,s*.2,-.05,.05,s*.5,-.02,-.3,.07,CRYS);U(cap(X,V,Z,s*.24,-.04,.22,s*.1,-.02,.42,.012),RUNE);}
    U(ell(X,V+.0,Z-.48,.06,.04,.04),BLACK);shard(X,V,Z,0,.15,.2,0,.62,.02,.1,CRYS);}}
},{rad:52,tall:62,top:56,hip:9,S:2.6,size:16});
