// Petal the Sapspitter: still a flower. The kind that eats people.
MODEL.petal=hero((x,y,z)=>{
  // roots for legs, twisted and thorny
  for(const s of[-1,1]){const f=footAt(s,.3,.48,.28),k=limb(x,y,z,[s*.2,.95,0],[f[0],f[1]+.16,f[2]],[s*.08,.04,.16],[.17,.13,.12],PINE,LEAF);for(let i=0;i<4;i++){const a=(i-1.5)*.7;U(cap(x,y,z,f[0],f[1]+.18,f[2],f[0]+sin(a)*.3,f[1]+.03,f[2]+cos(a)*.36,.09,.012),i&1?BARK2:PINE);}cone(x,y,z,...k,k[0]+s*.1,k[1]+.18,k[2]+.22,.07,BONE);cone(x,y,z,f[0]+s*.08,f[1]+.4,f[2],f[0]+s*.3,f[1]+.52,f[2]-.05,.05,BONE);}
  for(let i=0;i<12;i++){const a=i*TAU/12,k=(WK||WL?.12:0)+(AIR?.3:0);blade(x,y,z,cos(a)*.18,1.32,sin(a)*.18,cos(a)*.76,.72+(i&1)*.16+k,sin(a)*.74,.27,i%3===0?CLOTH:i&1?LEAF:PINE);}
  // a body of wound vines, a belt, and a heart of hot sap
  U(sm(ell(x,y-1.35,z,.3,.34,.27),cap(x,y,z,0,1.45,0,0,1.95,.02,.2,.16),.12),LEAF);for(let i=0;i<3;i++){const a=y*5+i*2.1;U(hyp(x-cos(a)*.25*(1-max(0,y-1.5)*.7),z-sin(a)*.23*(1-max(0,y-1.5)*.7))*.62-.045+max(0,abs(y-1.5)-.42),PINE);}put(max(abs(hyp(x,z)-.28)-.05,abs(y-1.25)-.07),LEATH,GOLD,abs(abs(y-1.25)-.055)<.015);U(ell(x,y-1.52,z-.27,.1,.13,.06),AMBER);
  // tanks of sap on her back
  for(const s of[-1,1]){const X=x-s*.24,V=y-1.62,Z=z+.4;U(cap(X,V,Z,0,-.22,0,0,.25,0,.17),EMBER);for(const h of[-.34,0,.36])U(max(hyp(X,Z)-.19,abs(V-h)-.045),BRONZE);U(cap(X,V,Z,0,.4,0,s*-.16,.75,.25,.05),LEATH);}
  // the head: two rings of blades for petals round a mouth full of teeth
  const hy=2.4+(AT<0?.05:0),hz=.12+(AT<0?-.2:AT>0?.26:0),open=AT>0||AIR?.17:.0;{const[Y,Z]=rot(-.2+(AT<0?-.3:0),y-hy,z-hz);if(!skip(x,Y,Z,1.45)){
   for(let r=0;r<2;r++)for(let i=0;i<11;i++){const a=(i+r*.5)*TAU/11,c=cos(a),s=sin(a),L=r?1.0:1.24,b=[s*.3,c*.3,-.06-r*.03],e=[s*L,c*L,(r?.2:-.18)-(AT<0?.25:0)+(AT>0?-.12:0)];if(hyp(x-s*.7,Y-c*.7,Z)-.75>D)continue;blade(x,Y,Z,...b,...e,r?.27:.33,r?PINK:TEAM);if(D<.02&&(M===PINK||M===TEAM)){const t=x*s+Y*c;if(t>L*.8)M=r?DRED:GOLD;}}
   U(ell(x,Y,Z,.46,.44,.36),BARK2);{const n=ell(x,Y,Z-.06,.44,.42,.36),q=fr(x*7+Y*3.5,1),w=fr(Y*7,1);U(n-.02*max(0,1-hyp(q,w)*2.4),YELLOW);}
   for(const s of[-1,1]){const[u,v]=rot(s*.48,x-s*.19,Y-.12);U(ell(u,v,Z-.36,.15,.085,.1),BLACK);U(ell(u,v,Z-.41,.115,.052,.07),EMBER);U(ell(u,v,Z-.475,.022,.05,.02),BLACK);blade(x,Y,Z,s*.04,.14,.43,s*.46,.36,.3,.15,PINE);}
   {const o=.13+open,V=Y+.19+open*.3-x*x*.7;U(max(ell(x,V,Z-.34,.33,o,.16)),DRED);U(ell(x,V,Z-.42,.26,o*.72,.12),BLACK);for(let i=0;i<7;i++){const X=(i-3)*.088,k=1-abs(i-3)*.14;cone(x,V,Z,X,o*.92*k,.46,X,o*.92*k-.15*k,.5,.045,BONE);cone(x,V,Z,X+.04,-o*.92*k,.46,X+.04,-o*.92*k+.13*k,.5,.04,BONE);}if(open){U(sph(x,V,Z-.62,.16),AMBER);U(sph(x+.06,V-.05,Z-.95,.11),EMBER);cone(x,V,Z,0,0,.6,0,.05,1.4,.13,AMBER);}else cone(x,V,Z,.1,-.1,.47,.11,-.34,.48,.03,AMBER);}}}
  // arms of thorn vine with claws
  for(const s of[-1,1]){const h=hold(s,[s*.78,1.32,.42],s<0?[-.85,2.2,-.4]:[.75,1.6,.5],s<0?[-.3,1.6,.95]:[.85,1.5,.2],[s*.85,2.5,.3]),e=limb(x,y,z,[s*.2,1.82,0],h,[s*.3,.1,-.12],[.1,.085,.1],LEAF,PINE);for(let i=0;i<3;i++){const t=.25+i*.3;cone(x,y,z,mix(e[0],h[0],t),mix(e[1],h[1],t),mix(e[2],h[2],t),mix(e[0],h[0],t)+s*.2,mix(e[1],h[1],t)+.12,mix(e[2],h[2],t)-.06,.05,BONE);}for(let k=0;k<4;k++){const a=(k-1.5)*.5;blade(x,y,z,...h,h[0]+sin(a)*.3,h[1]-.16+abs(a)*.1,h[2]+.34,.12,k&1?LEAF:PINE);}for(let i=0;i<2;i++)blade(x,y,z,s*.12,1.98,0,s*(.66-i*.16),2.02-i*.24,-.08,.2,i?LEAF:PINE);}
},{rad:44,tall:74,top:62,hip:.95,twist:.8});
