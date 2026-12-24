// Shard the Shardcat: a big dark cat with crystals for a mane. Runs on four legs.
MODEL.shard=hero((x,y,z)=>{
  const run=AIR?1:0,cr=AT<0?-.18:0,Y0=y-cr,arch=AT<0?.12:0; // crouches before it jumps
  // legs, the near and far ones out of step
  for(const s of[-1,1])for(const f of[1,-1]){const q=s*f*WK,l=max(0,s*f*WL)*.24,sz=f>0?.72:-.72,p=run?[s*.36,f>0?.62:.36,f>0?1.5:-1.45]:AT>0&&f>0&&s<0?[-.2,.95,1.55]:AT<0?[s*.44,.1,sz-.05]:[s*.32,.1+l,sz+q*.42+.04],h=[s*.3,1.02+cr,sz*.88];
    limb(x,y,z,h,p,[s*.05,f>0?-.02:.05,f>0?-.16:.2],[f>0?.23:.27,.13,.1],NAVY);U(ell(x-p[0],y-p[1]+.0,z-p[2]-.07,.15,.11,.2),NAVY);for(let i=-1;i<2;i++)cone(x,y,z,p[0]+i*.075,p[1]-.02,p[2]+.2,p[0]+i*.09,p[1]-.07,p[2]+.36,.045,CRYS);U(max(hyp(x-p[0],z-p[2]+.03)-.15,abs(y-p[1]-.2)-.04),GOLD);}
  // body: deep chest, thin waist
  U(sm(sm(ell(x,Y0-1.2,z-.55,.42,.46,.6),ell(x,Y0-1.18-arch,z+.1,.33,.35,.6),.25),ell(x,Y0-1.2,z+.68,.38,.41,.48),.25),NAVY);if(D<.03&&M===NAVY&&abs(noise(x*3,y*4,z*2.4)-.5)<.032&&Y0>1.05)M=RUNE;U(ell(x,Y0-.92,z-.5,.27,.22,.42),SLATE);
  // the mane and the ridge of crystals
  for(let i=0;i<7;i++){const t=i/6,Z=.85-t*1.75,h=.62-t*.34+(i&1)*.08;shard(x,Y0,z,0,1.42+(i===0?.12:0),Z,(i&1?.07:-.07),1.5+h+(i===0?.1:0),Z-.32-t*.1,.13-t*.045,CRYS);if(i<4)for(const s of[-1,1])shard(x,Y0,z,s*.2,1.42,Z-.04,s*(.55-t*.2),1.78+h*.35,Z-.38,.09-t*.02,i&1?RUNE:CRYS);}
  // tail with a crystal at the end
  {const w=AIR?.2:WK*.18,a=[0,1.28+cr,-1.05],b=[w*.4,1.1,-1.6],c=[w,1.65,-2.0],e=[w*1.3,2.15,-1.85];U(cap(x,y,z,...a,...b,.11,.08),NAVY);U(cap(x,y,z,...b,...c,.08,.07),NAVY);U(cap(x,y,z,...c,...e,.07,.06),NAVY);shard(x,y,z,...e,e[0],e[1]+.55,e[2]+.12,.13,CRYS);shard(x,y,z,...e,e[0]+.2,e[1]+.32,e[2]-.1,.07,RUNE);shard(x,y,z,...e,e[0]-.2,e[1]+.32,e[2]-.1,.07,RUNE);}
  // scarf and head
  const hy=1.72+cr*1.2+(AT>0?-.08:0),hz=1.12+(AT>0?.14:0);U(cap(x,y,z,0,1.35+cr,.8,0,hy-.05,hz-.1,.27,.22),NAVY);{const X=x,Y=y-1.42-cr,Z=z-.88,[u,v]=rot(.6,Y,Z);U(hyp(hyp(X,v)-.3,u)-.095,CLOTH);if(D<.03&&M===CLOTH&&fr(Math.atan2(v,X),.5)>.17)M=GOLD;for(const s of[-1,1])U(cap(x,y,z,.22,1.45+cr,.62,.42+s*.1,1.2+cr+(WK||WL||AIR?.3:0),.1-s*.05,.08,.05),CLOTH);}
  {const X=x,Y=y-hy,Z=z-hz;if(!skip(X,Y,Z,1)){U(sm(ell(X,Y,Z,.31,.28,.31),ell(X,Y+.09,Z-.27,.19,.15,.2),.1),NAVY);for(const s of[-1,1]){U(max(ell(X-s*.13,Y+.1,Z-.36,.12,.09,.12)),SLATE);const[u,v]=rot(s*.38,X-s*.145,Y-.05);U(ell(u,v,Z-.255,.085,.05,.06),EYE);U(ell(u-s*.0,v,Z-.3,.018,.045,.03),BLACK);const[e,f]=rot(s*-.35,X-s*.22,Y-.32);U(max((abs(e)*.9+abs(Z+.02)*.8+f*.42)-.16,-f-.14)*.7,NAVY);U(max((abs(e)*.9+abs(Z-.045)*.8+f*.42)-.1,-f-.1)*.7,CRYS);cone(X,Y,Z,s*.1,-.13,.42,s*.105,-.31,.44,.04,IVORY);for(let i=0;i<2;i++)U(cap(X,Y,Z,s*.18,-.1+i*.05,.42,s*.46,-.12+i*.12,.38,.012,.005),PALE);}U(ell(X,Y+.0,Z-.46,.055,.04,.04),PINK);shard(X,Y,Z,0,.2,.16,0,.52,.12,.09,CRYS);if(AT>0||AIR)U(ell(X,Y+.2,Z-.34,.11,.06,.08),RED);}}
},{rad:40,tall:56,hip:9,S:2.9});
