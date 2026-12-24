// Petal the Sapspitter: a very pretty flower with very round cheeks and a very bad temper.
MODEL.petal=hero((x,y,z)=>{
  for(const s of[-1,1]){const f=footAt(s,.21,.3,.24);limb(x,y,z,[s*.17,.75,0],[f[0],f[1]+.14,f[2]],[0,0,.08],[.11,.095,.1],LEAF);U(ell(x-f[0],y-f[1]-.1,z-f[2]-.07,.17,.13,.24),BARK);U(max(hyp(x-f[0],z-f[2])-.15,abs(y-f[1]-.25)-.035),YELLOW);}
  // a skirt of leaves, a green body and a ribbon
  for(let i=0;i<10;i++){const a=i*TAU/10+(i&1)*.05,k=AIR?.25:0;blade(x,y,z,cos(a)*.17,1.12,sin(a)*.17,cos(a)*.66,.6+(i&1)*.1+k,sin(a)*.66,.25,i&1?LEAF2:LEAF);}
  U(sm(ell(x,y-1.0,z,.25,.27,.23),cap(x,y,z,0,1.1,0,0,1.45,0,.17,.13),.1),LEAF2);U(max(abs(hyp(x,z)-.225)-.035,abs(y-1.13)-.055),CLOTH);for(const s of[-1,1]){U(ell(...((u,v)=>[u,v,z+.3])(...rot(s*.45,x-s*.17,y-1.17)),.18,.1,.06),CLOTH);U(cap(x,y,z,0,1.1,-.27,s*.17,.72,-.42-(WK||WL?.12:0),.05,.06),CLOTH);}
  // the backpack: a jar of sap with a hose to her cheeks
  {const X=x,Y=y-1.42,Z=z+.36;U(ell(X,Y,Z,.24,.29,.2),AMBER);U(max(hyp(X,Z)-.14,abs(Y-.3)-.05),PLANK);U(max(hyp(X/1.02,Z)-.25,abs(Y+.02)-.03),GOLD);}
  // head and petals
  const hy=1.98+(AT<0?.05:0),hz=.06+(AT<0?-.16:AT>0?.2:0);{const[Y,Z]=rot(-.24+(AT<0?-.25:0),y-hy,z-hz);
   for(let i=0;i<9;i++){const a=i*TAU/9+.17,X=sin(a),V=cos(a);U(max(ell(...((u,v,w)=>{const[p,q]=rot(a,u,v),[m,n]=rot(-.35,q-.62,w+.12);return[p,m,n];})(x,Y,Z),.27,.42,.07),-.0+-9)*.9,i%2?PINK:CLOTH);}
   for(let i=0;i<7;i++){const a=i*TAU/7;U(ell(...((u,v,w)=>{const[p,q]=rot(a,u,v),[m,n]=rot(-.12,q-.45,w+.18);return[p,m,n];})(x,Y,Z),.22,.34,.06),CREAM);}
   const puff=AT<0?.09:0;U(sm(ell(x,Y,Z,.42+puff*.5,.39,.37),min(sph(x-.22-puff*.6,Y+.14,Z-.2,.17+puff),sph(x+.22+puff*.6,Y+.14,Z-.2,.17+puff)),.08),YELLOW);
   eyes(x,Y-.08,Z-.3,.165,.125,{h:1.25,m:BLACK,lid:LEAF,tilt:.42,at:1.15,up:-.1});for(const s of[-1,1])U(ell(x-s*.3,Y+.1,Z-.34-puff*.5,.075,.05,.04),PINK);
   // the mouth: a pout, a jet, or cheeks full
   U(cap(x,Y,Z,0,-.12,.36,0,-.11,AT>0?.62:.46,.08,AT>0?.12:.085),AUT);U(sph(x,Y+.11,Z-(AT>0?.7:.52),AT>0?.09:.055),BLACK);if(AT>0||AIR){U(sph(x,Y+.11,Z-.86,.14),AMBER);U(sph(x-.1,Y+.02,Z-1.05,.06),AMBER);}
   U(cap(x,Y,Z,.05,.36,0,.12,.62,-.02,.03,.02),LEAF);blade(x,Y,Z,.1,.56,0,.38,.72,-.04,.14,LEAF2);}
  // arms: little leaves for hands, on her hips when nothing is going on
  for(const s of[-1,1]){const h=AIR||AT?handAt(s,[.42,1.1,.2],0,.7):[s*(.36+abs(WK)*.08),1.02+abs(WK)*.08,.08-s*WK*.3];limb(x,y,z,[s*.15,1.38,0],h,[s*.26,.02,-.06],[.065,.055,.06],LEAF2);U(ell(...at3(x,y,z,h),.11,.09,.12),LEAF);}
},{rad:26,tall:56,top:46,hip:.8});
