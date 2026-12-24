// What stands where nobody can walk: trees, ruined walls, hills and rocks. Also the small things in the grass.
// One unit is half a tile. x and z run along the map.
const prop=(rad,tall,f,o={})=>({size:16,rad,tall,fix:1,f,...o});
// A flower, and a mushroom.
const bloom=(x,y,z,r,m,c=YELLOW)=>{if(skip(x,y,z,r*1.3))return;const[u,v]=ring(x,z,5);U(ell(u-r*.55,y-.02,v,r*.5,r*.18,r*.36),m);U(sph(x,y-.05,z,r*.3),c);};
const cup=(x,y,z,h,r,m,l=0)=>{if(skip(x,y-h*.6,z,h+r))return;U(cap(x,y,z,0,0,0,l*.2,h*.8,0,r*.3,r*.22),CREAM);const X=x-l*.2;U(max(ell(X,y-h*.78,z,r,r*.75,r),h*.72-y),m);if(D<.03&&M===m&&noise(X*5/r*.5,y*3,z*5/r*.5)>.68)M=WHITE;};

// ---- trees ----
// A fir: skirts of drooping, pointed boughs, each one smaller than the last.
const fir=(m,m2,s,n=6,h=3.3,w=1)=>(x,y,z)=>{
  wood(cap(x,y,z,0,0,0,0,1,0,.19,.13),x,y,z);for(let i=0;i<4;i++){const a=i*1.6+s;U(cap(x,y,z,0,.2,0,cos(a)*.4,-.02,sin(a)*.4,.09,.03),BARK);}
  const r=hyp(x,z),a=Math.atan2(z,x);if(r-w*1.05>D&&D<1)return;
  for(let i=0;i<n;i++){const f=i/(n-1),R=w*mix(.98,.24,f**.9),b=.5+(h-.85)*f*.97,H=mix(.85,.62,f),k=mix(13,7,f)|0,q=a+i*1.7+s,t=abs(fr(q,TAU/k))/(TAU/k)*2,o=hash(Math.round(q/(TAU/k)),i,s*7|0)*.14; // t: 0 at the tip of a bough, 1 between two
    const Y=y-b,lim=R*(1-t*t*.24-o),v=clamp(1-Y/H,0,1.25),side=(r-lim*v**1.25)*.62,under=(-Y-(r/R)*.2+.02+t*.12)*.8;
    U(max(side,under,Y-H)*.8,fr(q*k/TAU*2+Y*3,1)>.1?m:m2);}
  cone(x,y,z,0,h-.35,0,0,h+.12,0,.1,m);};
MODEL.fir=prop(19,58,fir(FIR,PINE,1));MODEL.fir2=prop(17,50,fir(FIR2,FIR,2,5,2.9,.92));MODEL.fir3=prop(18,54,fir(OLIVE,PINE,3,6,3.05,.95));MODEL.fir4=prop(20,68,fir(FIR2,FIR2,4,7,3.95,1.02));
// A shaggy round tree, made of many clumps of leaves.
const shaggy=(m,m2,s,k=1)=>(x,y,z)=>{x/=k;y/=k;z/=k;const D0=D;D/=k;wood(min(cap(x,y,z,0,0,0,.05,1.2,0,.23,.15),cap(x,y,z,0,.7,0,.4,1.3,.1,.1,.06),cap(x,y,z,0,.6,0,-.42,1.2,.05,.1,.06)),x,y,z);for(let i=0;i<5;i++){const a=i*TAU/5+s;U(cap(x,y,z,0,.25,0,cos(a)*.5,-.02,sin(a)*.5,.1,.03),BARK);}
  if(!skip(x,y-1.75,z,1.35))for(let i=0;i<13;i++){const v=i/12,a=i*2.4+s,h=1.15+v*1.3,R=.68*sqrt(max(0,1-((v-.35)/.72)**2)),r=.44-.1*v,X=x-cos(a)*R,Y=y-h,Z=z-sin(a)*R;if(skip(X,Y,Z,r+.2))continue;leaves(ell(X,Y,Z,r,r*.72,r),x*1.25,y*1.25,z*1.25,(i*7+s)%3<1?m2:m,.7);}
  D=D===D0/k?D0:D*k;};
MODEL.elm=prop(18,46,shaggy(LEAF,LEAF2,1));MODEL.elm2=prop(18,46,shaggy(OLIVE,LEAF,2));MODEL.maple=prop(17,44,shaggy(AUT,AUT2,3,.95));MODEL.gold=prop(17,42,shaggy(AUT2,YELLOW,4,.9));MODEL.dusk=prop(18,46,shaggy(PURP,PINK,5));
MODEL.bush=prop(15,18,(x,y,z)=>{for(let i=0;i<8;i++){const a=i*2.4,R=i?.48:0,r=.36-(i&1)*.06;leaves(ell(x-cos(a)*R,y-(i?.26:.5),z-sin(a)*R,r,r*.8,r),x*1.3,y*1.3,z*1.3,i%3?LEAF:LEAF2,.65);}});
MODEL.bush2=prop(15,18,(x,y,z)=>{for(let i=0;i<8;i++){const a=i*2.4+1,R=i?.46:0,r=.34-(i&1)*.06;leaves(ell(x-cos(a)*R,y-(i?.24:.46),z-sin(a)*R,r,r*.8,r),x*1.3,y*1.3,z*1.3,i%3?OLIVE:AUT2,.65);}});
// An old twisted tree with flat pads of leaves.
MODEL.elder=prop(30,58,(x,y,z)=>{wood(sm(min(cap(x,y,z,0,0,0,-.25,.8,.1,.38,.27),cap(x,y,z,-.25,.8,.1,.15,1.5,0,.27,.2)),min(cap(x,y,z,.15,1.4,0,1.1,2.1,.3,.17,.08),cap(x,y,z,-.1,1.2,0,-1.05,1.9,-.3,.17,.08),cap(x,y,z,.15,1.5,0,.1,2.5,-.6,.16,.07)),.15),x,y,z);for(let i=0;i<7;i++){const a=i*TAU/7;U(cap(x,y,z,cos(a)*.2,.35,sin(a)*.2,cos(a)*.95,-.03,sin(a)*.95,.14,.04),BARK);}
  for(const[i,j,k,r]of[[1.15,2.3,.35,.62],[-1.1,2.1,-.35,.62],[.1,2.8,-.6,.66],[.35,2.55,.55,.5],[-.45,2.6,.25,.52],[.75,2.6,-.4,.46]])if(!skip(x-i,y-j,z-k,r+.3)){leaves(ell(x-i,y-j,z-k,r,r*.42,r),x,y,z,LEAF,.8);leaves(ell(x-i,y-j-.16,z-k,r*.7,r*.36,r*.7),x,y,z,LEAF2,.8);}});
MODEL.deadtree=prop(20,46,(x,y,z)=>{wood(min(cap(x,y,z,0,0,0,.1,1.5,0,.26,.15),cap(x,y,z,.1,1.4,0,-.45,2.4,.1,.13,.03),cap(x,y,z,.1,1.3,0,.8,2.1,-.1,.12,.03),cap(x,y,z,.05,.8,0,.65,1.2,.4,.09,.025),cap(x,y,z,-.1,1.9,.05,.2,2.7,-.1,.07,.02),cap(x,y,z,.55,1.8,-.05,1.05,1.85,.3,.05,.015)),x,y,z,BARK2);for(let i=0;i<6;i++){const a=i*TAU/6+.3;U(cap(x,y,z,0,.35,0,cos(a)*.75,-.02,sin(a)*.75,.13,.03),BARK2);}moss(x-.05,y-.75,z,.2,.3,.22);});

// ---- old walls ----
// One course of blocks after another, each block its own size and a little out of line. x along the wall. top(x): how high it still stands.
const courses=(x,y,z,l,t,top,s,m=STONE)=>{if(skip(x,y-1,z,l+1.4))return;const h=.36;for(let j=max(0,floor(y/h)-1);j<=min(6,floor(y/h)+1);j++){const w=.62,o=(j&1)*.31,k=Math.round((x-o)/w);for(let i=k-1;i<=k+1;i++){const X=i*w+o;if(abs(X)>l+.05||(j+1)*h>top(X)+.12)continue;const q=hash(i,j,s),e=(q-.5)*.05,W=min(w/2,l-abs(X)+w/2);if(W<.1)continue;U(box(x-X,y-(j+.5)*h,z-e,W-.018,h/2-.014,t+(hash(i,j,s+5)-.5)*.05,.055)+(noise(x*6,y*6,z*6)-.5)*.035,q>.62?STONE2:m);}}
  U(box(x,y-.3,z,l-.05,.3,t-.06,.02),SLATE);};
const post=(x,y,z,h,s,m=STONE)=>{if(skip(x,y-h/2,z,h*.6+.6))return;U(box(x,y-.14,z,.42,.16,.42,.05),STONE2);for(let j=0;j<h/.42-.6;j++){const e=(hash(j,1,s)-.5)*.05;U(box(x-e,y-.48-j*.42,z+e,.33,.2,.33,.06)+(noise(x*6,y*6,z*6)-.5)*.03,j&1?m:STONE2);}U(box(x,y-h,z,.42,.15,.42,.07),m);U(box(x,y-h-.18,z,.3,.07,.3,.05),m);};
const rubble=(x,y,z,l,n,s)=>{for(let i=0;i<n;i++){const X=(hash(i,1,s)-.5)*2*l,Z=(hash(i,2,s)<.5?-1:1)*(.45+hash(i,3,s)*.35),r=.12+hash(i,4,s)*.14;rock(x-X,y-r*.4,z-Z,r*1.25,r*.9,r,i%6,i&1?STONE:STONE2);}};
const ivy=(x,y,z,l,t,s,top)=>{for(let i=0;i<4;i++){const X=(hash(i,7,s)-.5)*1.7*l,h=top(X);moss(x-X,y-h+.03,z,.3,.1,t+.05);moss(x-X-.1,y-.12,z-t,.32,.18,.1);}};
const ruin=(top,l,s,posts=[])=>(x,y,z)=>{courses(x,y,z,l,.27,top,s);for(const[X,h]of posts)post(x-X,y,z,h,s+X*3|0);rubble(x,y,z,l,7,s);ivy(x,y,z,l,.27,s,top);};
// Poses: eight ways round for each of four walls: whole, worn, broken off, and with a pillar.
const RUINS=[ruin(()=>1.45,1.05,11),ruin((x)=>1.1+.4*sin(x*2.2+1),1.05,12),ruin((x)=>x>.1?.4:x>-.5?.8:1.45,1.05,13),ruin(()=>1.45,1.05,15,[[0,1.95]])];
MODEL.ruin=prop(23,38,(x,y,z,p)=>{const[u,v]=rot((p%8)*Math.PI/8,x,z);RUINS[p>>3](u,y,v);},{poses:32});
MODEL.post=prop(13,38,(x,y,z)=>{post(x,y,z,2.1,3);moss(x+.1,y-2.32,z,.25,.07,.25);moss(x-.35,y-.3,z-.3,.2,.14,.2);});
MODEL.brokenpost=prop(17,24,(x,y,z)=>{post(x,y,z,1.05,4);U(box(...((X,Y,Z)=>{const[a,b]=rot(.5,X,Z),[c,d]=rot(.18,a,Y);return[c,d,b];})(x-.75,y-.24,z+.3),.45,.24,.26,.06)+(noise(x*6,y*6,z*6)-.5)*.03,STONE);moss(x,y-1.27,z,.3,.07,.28);});
MODEL.fencex=prop(21,17,(x,y,z)=>{for(const X of[-.85,.85]){U(box(x-X,y-.45,z,.12,.5,.12,.04)+(noise(x*9,y*2,z*9)-.5)*.03,PLANK);U(box(x-X,y-.97,z,.15,.05,.15,.03),BARK);}for(const[h,a]of[[.34,.05],[.68,-.06]]){const[u,v]=rot(a,x,y-h);U(box(u,v,z,1.05,.085,.055,.03)+(noise(x*2,y*9,z*9)-.5)*.03,PLANK);}});
MODEL.fencez={...MODEL.fencex,f:(x,y,z)=>MODEL.fencex.f(z,y,x)};

// ---- rocks and hills ----
MODEL.boulder=prop(18,24,(x,y,z)=>{rock(x+.1,y-.42,z+.1,.66,.68,.6,0,STONE);rock(x-.62,y-.2,z-.25,.38,.34,.36,2,STONE2);rock(x+.4,y-.14,z-.72,.28,.22,.27,3,STONE);rock(x-.3,y-.1,z-.85,.15,.14,.15,1,STONE2);moss(x+.12,y-1.0,z+.1,.42,.1,.36);});
MODEL.boulder2=prop(20,20,(x,y,z)=>{rock(x+.35,y-.3,z-.15,.55,.45,.5,4,STONE2);rock(x-.42,y-.34,z+.2,.55,.52,.5,5,STONE);rock(x-.3,y-.12,z-.65,.26,.2,.25,3,STONE);rock(x+.95,y-.1,z+.2,.2,.17,.2,1,STONE);moss(x-.42,y-.82,z+.2,.32,.09,.3);});
MODEL.pebbles=prop(12,6,(x,y,z)=>{for(let i=0;i<5;i++){const a=i*2.4,r=.13+hash(i,3,3)*.1;rock(x-cos(a)*i*.12,y-r*.4,z-sin(a)*i*.12,r*1.2,r*.8,r,i,i&1?STONE:STONE2);}});
// A hill: turf on top of a ring of tall cut stones. a, b: half its size along x and z.
const cliff=(a,b,h,s)=>(x,y,z)=>{const e=(hyp(x/a,z/b)-1)*min(a,b),out=e-.35;if(out>D)return;const H=h+(noise(x*1.1+s,1,z*1.1)-.5)*.35;
  U(max(e+.12+(fbm(x*2,y*1.2,z*2)-.5)*.25,y-H+.1)*.7,CLIFF);
  const n=Math.round((a+b)*3.4),g=Math.atan2(z/b,x/a),k=Math.round(g/TAU*n);for(let i=k-1;i<=k+1;i++){const q=((i%n)+n)%n,A=i/n*TAU,X=cos(A)*(a-.12),Z=sin(A)*(b-.12),hh=H*(.72+hash(q,1,s)*.3),r=.27+hash(q,2,s)*.12;rock(x-X,y-hh*.42,z-Z,r,hh*.62,r,q%6,hash(q,3,s)>.6?EARTH:CLIFF);if(hash(q,4,s)>.45){const f=1.1+hash(q,5,s)*.12;rock(x-cos(A)*a*f,y-.12,z-sin(A)*b*f,.2,.24,.2,(q+2)%6,STONE);}}
  const lip=.07*sin(g*n)+.12*fbm(x*3,2,z*3);U((hyp(max(e+.02-lip,0),max(abs(y-H-.02)-.1,0))-.07)*.7+(fbm(x*8,y*5,z*8)-.5)*.05,fbm(x*3,y,z*3)>.55?TURF:MOSS);};
const tuft=(x,y,z,n,s,m=MOSS)=>{if(skip(x,y-.25,z,.6))return;for(let i=0;i<n;i++){const a=hash(i,1,s)*TAU,r=hash(i,2,s)*.14,q=r+.1+hash(i,3,s)*.2,h=.25+hash(i,4,s)*.35;cone(x,y,z,cos(a)*r,0,sin(a)*r,cos(a)*q,h,sin(a)*q,.05,m);}};
MODEL.hill=prop(36,30,(x,y,z)=>{cliff(1.75,1.75,1.35,1)(x,y,z);tuft(x-.6,y-1.4,z+.4,6,3);tuft(x+.7,y-1.4,z-.3,6,4,LEAF);rock(x-.3,y-1.5,z-.7,.3,.26,.28,2,STONE);});
MODEL.hill2=prop(36,40,(x,y,z)=>{cliff(1.8,1.7,1.0,2)(x,y,z);cliff(1.05,1.0,1.9,3)(x+.45,y,z+.35);tuft(x-.9,y-1.05,z-.6,6,5);tuft(x+.4,y-1.95,z+.3,6,6,LEAF);});
MODEL.hillfir=prop(38,86,(x,y,z)=>{cliff(1.75,1.75,1.3,4)(x,y,z);fir(FIR,PINE,1,6,3.2,.9)(x-.25,y-1.3,z+.35);fir(FIR2,FIR,2,5,2.3,.7)(x+.85,y-1.3,z-.45);tuft(x-.8,y-1.35,z-.8,6,7);});
MODEL.hillelm=prop(38,74,(x,y,z)=>{cliff(1.7,1.8,1.3,5)(x,y,z);shaggy(AUT,AUT2,3,.9)(x-.1,y-1.3,z+.1);MODEL.bush.f(x+1,y-1.3,z-.55);});

// ---- crystals ----
const crystals=(l,m,s)=>(x,y,z)=>{for(let i=0;i<7;i++){const a=i*TAU/7+s,R=.55+hash(i,1,s)*.25;rock(x-cos(a)*R,y-.08,z-sin(a)*R,.24,.2,.22,i%6,i&1?STONE:STONE2);}for(const[i,j,a,b,h,r]of l)shard(x,y,z,i,-.1,j,a,h,b,r,m);};
MODEL.crystal=prop(19,38,crystals([[0,0,.08,.05,2.1,.3],[.32,.1,.75,.15,1.35,.2],[-.3,.12,-.72,.3,1.25,.2],[.05,-.35,.15,-.8,.95,.19],[-.25,-.25,-.6,-.6,.75,.14],[.35,-.25,.75,-.55,.7,.13]],ICE,1));
MODEL.crystal2=prop(16,24,crystals([[0,0,-.1,.05,1.3,.22],[.25,.1,.6,.1,.85,.16],[-.25,-.1,-.6,-.25,.8,.15],[.05,-.3,.2,-.65,.55,.12]],ICE,2));
MODEL.crystal3=prop(19,38,crystals([[0,0,-.1,.05,2.0,.3],[.32,.1,.7,.25,1.4,.2],[-.3,.12,-.78,.1,1.15,.2],[.05,-.35,.0,-.85,1.0,.19]],PURP,3));

// ---- small things that never get in the way ----
const tufts=(m,m2,n,r)=>(x,y,z)=>{for(let i=0;i<n;i++){const a=hash(i,1,5)*TAU,R=hash(i,2,5)*r,q=R+.1+hash(i,3,5)*.2,h=.22+hash(i,4,5)*.34;cone(x,y,z,cos(a)*R,0,sin(a)*R,cos(a)*q,h,sin(a)*q,.05,i%3?m:m2);}};
MODEL.grass=prop(10,10,tufts(TURF,LEAF2,13,.25));MODEL.grass2=prop(12,8,tufts(MOSS,TURF,15,.42));MODEL.fern=prop(13,12,(x,y,z)=>{for(let i=0;i<9;i++){const a=i*TAU/9+(i&1)*.2,l=.55+hash(i,2,8)*.25;U(cap(x,y,z,0,0,0,cos(a)*l*.6,.5,sin(a)*l*.6,.05,.1)-.01,LEAF);U(cap(x,y,z,cos(a)*l*.6,.5,sin(a)*l*.6,cos(a)*l,.26,sin(a)*l,.1,.01),LEAF2);}});
const posy=(ms,s)=>(x,y,z)=>{for(let i=0;i<6;i++){const a=i*2.4+s,r=.12+i*.09,h=.2+hash(i,1,s)*.22,X=x-cos(a)*r,Z=z-sin(a)*r;U(cap(X,y,Z,0,0,0,0,h,0,.03),LEAF);bloom(X,y-h,Z,.15,ms[i%ms.length],i%2?YELLOW:AUT);}tuft(x,y,z,5,s);};
MODEL.flowers=prop(13,9,posy([YELLOW,AUT2],1));MODEL.flowers2=prop(13,9,posy([WHITE,PINK],2));MODEL.flowers3=prop(13,9,posy([CRYS,PURP],3));
MODEL.toadstools=prop(13,14,(x,y,z)=>{cup(x,y,z,.75,.36,RED);cup(x-.45,y,z-.28,.45,.25,RED,.6);cup(x+.42,y,z-.32,.35,.2,CREAM);});
MODEL.glowcaps=prop(24,54,(x,y,z)=>{cup(x,y,z,2.6,1.0,PURP);cup(x-.9,y,z-.5,1.45,.62,TEAL,.5);cup(x+.75,y,z-.75,.95,.42,PINK);cup(x+.95,y,z+.5,1.5,.5,PURP,-.6);cup(x-.2,y,z-1.05,.5,.24,TEAL);for(const[i,j,k]of[[.2,2.0,-.5],[-.8,1.2,-.9],[.75,1.7,.2]])U(sph(x-i,y-j,z-k,.05),RUNE);});
MODEL.reeds=prop(13,26,(x,y,z)=>{for(let i=0;i<9;i++){const a=hash(i,1,9)*TAU,r=hash(i,2,9)*.3,h=.9+hash(i,3,9)*.6,X=cos(a)*r,Z=sin(a)*r;if(i%2){U(cap(x,y,z,X,0,Z,X*1.5,h,Z*1.5,.025),TURF);U(cap(x,y,z,X*1.42,h-.22,Z*1.42,X*1.52,h+.05,Z*1.52,.07),BARK);}else cone(x,y,z,X,0,Z,X*2.4,h*.85,Z*2.4,.05,LEAF);}});
MODEL.lilies=prop(14,5,(x,y,z)=>{for(const[i,j,r]of[[0,0,.3],[.5,.3,.22],[-.42,.38,.24],[.1,-.5,.2]]){const X=x-i,Z=z-j;U(max(ell(X,y-.03,Z,r,.05,r),.05-abs(Math.atan2(Z,X)-.6)*.4*hyp(X,Z)),LEAF);}bloom(x-.02,y-.08,z,.17,PINK);},{flat:1});
MODEL.stump=prop(15,14,(x,y,z)=>{for(let i=0;i<5;i++){const a=i*TAU/5;U(cap(x,y,z,cos(a)*.2,.3,sin(a)*.2,cos(a)*.72,-.02,sin(a)*.72,.13,.04),BARK);}wood(max(hyp(x,z)-.42,y-.55,-y),x,y,z);U(max(hyp(x,z)-.35,abs(y-.57)-.03),CREAM);if(D<.02&&M===CREAM&&abs(fr(hyp(x,z),.12))<.02)M=PLANK;cup(x-.45,y-.05,z-.4,.32,.18,RED);});
MODEL.log=prop(20,13,(x,y,z)=>{const[u,v]=rot(.5,x,z);wood(max(hyp(y-.28,v)-.3,abs(u)-1),x,z,y);U(max(hyp(y-.28,v)-.2,abs(u)-1.02),CREAM);moss(u-.1,y-.56,v,.55,.08,.22);cup(u+.4,y-.5,v,.26,.18,RED);});
