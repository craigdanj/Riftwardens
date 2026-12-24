// Grumble the Boulderfist: a walking wall. Small head, no neck, fists like boulders and a garden on his back.
MODEL.grumble=hero((x,y,z)=>{
  for(const s of[-1,1]){const f=footAt(s,.42,.34,.26);limb(x,y,z,[s*.36,.85,0],[f[0],f[1]+.24,f[2]],[s*.06,0,.1],[.26,.24,.24],SLATE);rock(x-f[0],y-f[1]-.18,z-f[2]-.08,.33,.24,.42,s>0?1:3,ROCK2);U(box(x-f[0],y-f[1]-.42,z-f[2],.29,.07,.29,.04),GOLD);}
  // hips, a belt with a crystal, and a cloth
  U(ell(x,y-.98,z,.52,.3,.42),SLATE);U(max(abs(hyp(x/.62,z/.5)-1)*.5-.05,abs(y-1.08)-.1),GOLD);U(box(x,y-.72,z-.44-.06*sin(y*5),.2,.34,.035,.02),CLOTH);if(D<.03&&M===CLOTH&&y<.46)M=GOLD;U((abs(x)/.17+abs(y-1.08)/.17+abs(z-.52)/.12-1)*.08,CRYS);
  // the body: a boulder of cut stone with glowing cracks
  rock(x,y-1.72,z+.02,.98,.8,.74,0,ROCK);rock(x-.42,y-1.62,z-.42,.42,.36,.3,2,ROCK2);rock(x+.42,y-1.62,z-.42,.42,.36,.3,4,ROCK2);if(D<.025&&M===ROCK&&z>.1&&abs(noise(x*2.6+3,y*2.6,z*2.6)-.5)<.028)M=RUNE;
  {const X=x,Y=y-1.36,Z=z-.62;U((abs(X)/.2+abs(Y)/.26+abs(Z)/.14-1)*.1,CRYS);U(max((abs(X)/.27+abs(Y)/.33-1)*.16,abs(Z+.05)-.06),GOLD);}
  // shoulders with moss, crystals and mushrooms
  for(const s of[-1,1]){rock(x-s*1.02,y-2.02,z+.02,.5,.44,.48,s>0?5:1,ROCK);moss(x-s*1.0,y-2.4,z,.4,.1,.36);}
  shard(x,y,z,-1.0,2.25,-.1,-1.3,3.05,-.25,.17,CRYS);shard(x,y,z,-.78,2.25,-.2,-.78,2.85,-.42,.12,CRYS);shard(x,y,z,-1.25,2.2,.1,-1.62,2.7,.12,.1,CRYS);cup(x-.95,y-2.38,z-.1,.42,.24,RED,.3);cup(x-1.22,y-2.33,z+.12,.28,.15,RED);
  // his back: turf and a sapling
  leaves(ell(x,y-2.2,z+.5,.62,.28,.36),x,y,z,LEAF2,.7);U(cap(x,y,z,.12,2.3,-.5,.2,2.85,-.55,.05,.03),BARK);leaves(sph(x-.2,y-2.95,z+.55,.2),x,y,z,LEAF,.6);
  // the head: brow, nose and a jaw too big for it
  {const[Y,Z]=rot(-.3,y-2.34,z-.56);rock(x,Y,Z,.4,.36,.38,3,ROCK);U(box(x,Y-.17,Z-.31,.36,.075,.12,.05)+(noise(x*6,y*6,z*6)-.5)*.04,ROCK2);for(const s of[-1,1])U(ell(x-s*.17,Y-.015,Z-.375,.105,.075,.05),EYE);rock(x,Y+.08,Z-.42,.1,.12,.12,1,ROCK2);U(box(x,Y+.27,Z-.22,.36,.12,.26,.08)+(noise(x*6,y*6,z*6)-.5)*.04,ROCK2);for(const s of[-1,1])cone(x,Y,Z,s*.24,-.2,.44,s*.26,-.03,.47,.06,IVORY);moss(x,Y-.35,Z+.05,.32,.09,.28);}
  // arms and fists
  for(const s of[-1,1]){const h=handAt(s,[1.32,.78,.22],1,1.05);limb(x,y,z,[s*1.05,1.92,0],h,[s*.2,.05,-.12],[.27,.23,.26],SLATE);const[X,Y,Z]=at3(x,y,z,h);if(skip(X,Y,Z,.8))continue;U(max(hyp(X,Z)-.38,abs(Y-.34)-.1),GOLD);U(max(hyp(X,Z)-.35,abs(Y-.34)-.14),CLOTH);rock(X,Y-.02,Z,.47,.43,.47,s>0?0:4,ROCK);for(let i=0;i<4;i++)rock(X-(i-1.5)*.21,Y+.1,Z-.4,.13,.17,.14,i,ROCK2);if(D<.025&&M===ROCK&&abs(noise(X*4+s,Y*4,Z*4)-.5)<.03)M=RUNE;}
},{rad:36,tall:58,hip:.9});
