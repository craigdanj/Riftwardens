// Grandpa Oak: a treant older than the kingdom. Amber eyes in a hollow of bark, a beard of leaves and antlers for a crown.
MODEL.oak=hero((x,y,z)=>{
  for(const s of[-1,1]){const f=footAt(s,.44,.42,.24);limb(x,y,z,[s*.36,1.05,0],[f[0],f[1]+.22,f[2]],[s*.12,0,.12],[.33,.27,.26],BARK);for(let i=0;i<6;i++){const a=(i-1.5)*.8,k=hypR(i);U(cap(x,y,z,f[0]+sin(a)*.1,f[1]+.26,f[2]+cos(a)*.08,f[0]+sin(a)*(.45+k),f[1]+.03,f[2]+cos(a)*(.42+k),.14,.025),i&1?BARK2:BARK);}}
  // the trunk: knotted, split, with old light inside
  {const d=sm(sm(cap(x,y,z,0,1.0,0,0,2.3,.04,.55,.62),ell(x,y-2.15,z-.02,.88,.5,.58),.3),ell(x,y-1.2,z,.62,.4,.52),.2);if(d-.12<D){const n=d<.4?(noise(x*8,y*1.5,z*8)-.5)*.17:-.08;U(d+n,BARK);if(D===d+n&&d<.03&&abs(noise(x*3.1+5,y*1.1,z*3.1)-.5)<.022)M=AMBER;}}
  for(let i=0;i<7;i++){const a=i*.9,h=1.0+(i%3)*.4;U(cap(x,y,z,cos(a)*.5,h,sin(a)*.45,cos(a+.5)*.72,h+.65,sin(a+.5)*.48,.09,.07),BARK2);}moss(x-.55,y-1.55,z+.2,.3,.4,.34);moss(x+.75,y-2.55,z+.1,.4,.12,.36);
  // a sash and a great wooden clasp
  {const q=x*.55+(y-1.62)*.83,d=max(sm(cap(x,y,z,0,1.0,0,0,2.3,.04,.63,.7),ell(x,y-2.15,z-.02,.95,.56,.66),.3),abs(q)-.13);put(d,CLOTH,GOLD,abs(q)>.095);}{const[X,V,Z]=at3(x,y,z,[-.1,1.55,.68]);U(max(hyp(X,V)-.19,abs(Z)-.06),BRONZE);U((abs(X)/.1+abs(V)/.1+abs(Z-.07)/.06-1)*.05,AMBER);}
  // the face
  {const[Y,Z]=rot(-.16,y-2.42,z-.5);if(!skip(x,Y,Z,1)){U(box(x,Y-.16,Z-.17,.44,.09,.2,.06)+(noise(x*9,y*9,z*9)-.5)*.07,BARK2);for(const s of[-1,1]){U(ell(x-s*.21,Y+.0,Z-.14,.16,.12,.12),BLACK);const[u,v]=rot(s*.32,x-s*.21,Y-.0);U(ell(u,v,Z-.23,.1,.045,.05),AMBER);leaves(ell(...((X,V)=>[X,V,Z-.36])(...rot(s*-.42,x-s*.24,Y-.17)),.27,.08,.12),x*1.3,y*1.3,z*1.3,MOSS,.5);U(cap(x,Y,Z,s*.38,.05,.1,s*.44,-.32,.16,.1,.07),BARK);}U(cap(x,Y,Z,0,.06,.25,.0,-.22,.42,.09,.14),BARK);
   for(let k=0;k<2;k++)for(let i=0;i<7;i++){const a=(i-3)*.36,h=-.4-k*.34-(3-abs(i-3))*(.1+k*.06);leaves(ell(x-sin(a)*(.52-k*.14),Y-h,Z-.08-cos(a)*(.16+k*.04)+k*.02,.21,.33,.19),x*1.3,y*1.3,z*1.3,(i+k)&1?LEAF:MOSS,.6);}for(const s of[-1,1])for(let i=0;i<2;i++)leaves(cap(x,Y,Z,s*.06,-.24-i*.03,.44,s*(.46-i*.1),-.42-i*.12,.38,.1,.05),x*1.5,y*1.5,z*1.5,LEAF2,.45);}}
  // antlers and a crown of leaves
  for(const s of[-1,1]){const P=[[.35,2.75,-.05],[.8,3.2,-.1],[1.15,3.75,-.05],[1.05,4.25,.05]];for(let i=0;i<3;i++)U(cap(x,y,z,s*P[i][0],P[i][1],P[i][2],s*P[i+1][0],P[i+1][1],P[i+1][2],[.17,.12,.08][i],[.12,.08,.02][i]),BARK2);for(const[a,b]of[[P[1],[1.5,3.2,.15]],[P[1],[.65,3.75,.1]],[P[2],[1.6,4.0,-.1]],[P[0],[.95,2.85,.35]]])U(cap(x,y,z,s*a[0],a[1],a[2],s*b[0],b[1],b[2],.085,.015),BARK2);leaves(ell(x-s*1.0,y-3.35,z+.25,.42,.24,.38),x,y,z,LEAF,.7);leaves(ell(x-s*1.42,y-3.15,z-.0,.24,.15,.22),x,y,z,LEAF2,.6);}
  leaves(ell(x,y-3.0,z+.2,.62,.36,.5),x,y,z,LEAF,.8);leaves(ell(x-.2,y-3.28,z+.3,.4,.25,.36),x,y,z,LEAF2,.7);leaves(ell(x+.4,y-2.98,z-.12,.26,.16,.22),x,y,z,AUT2,.6);
  // arms: twisted trunks that end in fists of root; a lantern hangs from the left
  for(const s of[-1,1]){leaves(ell(x-s*.98,y-2.6,z,.42,.24,.38),x,y,z,s>0?LEAF:LEAF2,.7);for(let i=0;i<3;i++)U(cap(x,y,z,s*.95,2.5,(i-1)*.18,s*(1.25+i*.05),3.0-abs(i-1)*.12,(i-1)*.32,.09,.012),BARK2);
   const h=hold(s,[s*1.32,1.12,.35],s<0?[-1.15,2.9,-.5]:[1.2,1.5,.5],s<0?[-.35,1.45,1.2]:[1.2,1.5,-.1],[s*1.05,3.1,.3]),e=limb(x,y,z,[s*.88,2.3,0],h,[s*.3,.0,-.16],[.27,.24,.28],BARK);for(let i=0;i<3;i++){const a=i*2.1;U(cap(x,y,z,e[0]+cos(a)*.2,e[1],e[2]+sin(a)*.2,h[0]+cos(a+1.6)*.22,h[1]+.1,h[2]+sin(a+1.6)*.22,.07,.09),BARK2);}moss(x-e[0],y-e[1]-.18,z-e[2],.24,.1,.22);
   const[X,V,Z]=at3(x,y,z,h);if(skip(X,V,Z,1))continue;rock(X,V,Z,.34,.31,.34,s>0?1:4,BARK2);for(let i=0;i<4;i++)U(cap(X,V,Z,(i-1.5)*.17,.12,.2,(i-1.5)*.19,-.2,.32,.105,.085),BARK);U(cap(X,V,Z,s*-.25,.05,.12,s*-.12,-.12,.36,.09,.07),BARK);
   if(s>0&&!AIR){const l=V+.68;U(cap(X,V,Z,0,-.2,.1,0,-.45,.1,.025),STEEL);U(sph(X,l,Z-.1,.13),AMBER);for(const k of[-.2,.2])U(max(hyp(X,Z-.1)-.19,abs(l+k)-.035),BRONZE);for(let i=0;i<5;i++){const a=i*TAU/5;U(cap(X,l,Z-.1,cos(a)*.17,-.2,sin(a)*.17,cos(a)*.17,.2,sin(a)*.17,.016),BRONZE);}cone(X,l,Z-.1,0,.2,0,0,.4,0,.14,BRONZE);}
   if(AT>0&&s<0||AIR)for(let i=0;i<5;i++){const a=i*TAU/5;blade(X,V,Z,cos(a)*.3,sin(a)*.3,.1,cos(a)*.75,sin(a)*.75,.35,.16,i&1?LEAF:SICK);}}
},{rad:48,tall:86,top:72,hip:1.0,S:2.5,size:17,twist:.5});
const hypR=(i)=>(hash(i,3,7)-.5)*.16;
