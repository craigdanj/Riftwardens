// Nyx the Shadow Mage: a horned shape in a torn black robe, two burning eyes, and a crescent scythe that drinks the light.
MODEL.nyx=hero((x,y,z,p)=>{
  const sw=swing(),sway=-(sw-.16)*.85-.06;
  // the robe comes apart into strips and smoke
  {const t=clamp((1.75-y)/1.6),Z=z-sway*t*t,a=Math.atan2(Z,x),r=hyp(x,Z*1.05),hem=.34+.26*cos(a*4+1)+.14*cos(a*9);if(r-.8<D)put(max(r-.23-.4*t**1.1-.07*cos(a*8)*t,y-1.8,hem-y)*.6,NIGHT,MAGIC,y<hem+.06);}
  for(let i=0;i<8;i++){const a=i*.8+p*.35,q=.2+(i%3)*.12;cone(x,y,z,cos(a)*.4,.55,sin(a)*.36+sway*.6,cos(a+.5)*(.5+q*.4),.08+q*.4,sin(a+.5)*.45+sway*1.25,.12,i&1?NIGHT:PURP);}
  strip(x,y,z,0,hang(2.2,-.24,1.7,1.1),.36,.85,NIGHT,MAGIC,{f:.12,n:8,rag:.5,k:10});strip(x,y,z,-WK*.04,[[1.5,.28],[1.05,.36],[.5,.42+sway*.4]],.12,.17,CLOTH,BRONZE,{f:.03,rag:.2});
  // a corset of ribs over the dark
  U(trunk(x,y,z,.38,1.42,2.12,NIGHT,.6),NIGHT);for(const s of[-1,1])for(let i=0;i<4;i++)U(cap(x,y,z,s*.04,1.95-i*.13,.27-i*.012,s*(.3-i*.03),1.98-i*.12,.1,.032,.014),BONE);U(max(abs(hyp(x,z*1.1)-.25)-.05,abs(y-1.45)-.055),BRONZE);U((abs(x)/.1+abs(y-1.87)/.17+abs(z-.3)/.08-1)*.055,MAGIC);
  for(const s of[-1,1])pauldron(x,y,z,s,[.48,2.16,-.02],.33,3,TEAM,BRONZE,3,BONE);
  // hood, horns and nothing inside but eyes
  {const Y=y-2.55,Z=z-.12;if(!skip(x,Y-.25,Z,1.2)){U(ell(x,Y,Z,.2,.27,.18),BLACK);for(const s of[-1,1]){const[u,v]=rot(s*.48,x-s*.095,Y+.0);U(ell(u,v,Z-.17,.082,.03,.05),MAGIC);}
   const c=ell(x,Y+.08,Z-.3,.22,.34,.42),h=max(ell(x,Y-.03,Z+.05,.35,.42,.4),-c);put(h*.9,NIGHT,BRONZE,Z>.0&&ell(x,Y+.08,Z-.3,.265,.385,.46)<0);cone(x,Y,Z,0,.24,-.12,0,.42,-.72,.24,NIGHT);
   for(const s of[-1,1]){const P=[[.22,.22,.02],[.52,.34,-.06],[.7,.68,-.1],[.55,1.08,.06]];for(let i=0;i<3;i++)U(cap(x,Y,Z,s*P[i][0],P[i][1],P[i][2],s*P[i+1][0],P[i+1][1],P[i+1][2],[.1,.08,.055][i],[.08,.055,.006][i]),BONE);}cone(x,Y,Z,0,.33,.2,0,.62,.32,.05,BRONZE);}}
  const R=hold(-1,[-.8,1.62,.32],[-.75,2.45,-.4],[-.25,1.95,.9],[-.8,2.75,.2]),L=hold(1,[.68,1.75,.5],[.45,1.9,.55],[.4,2.0,1.0],[.8,2.75,.2]),d=aim([.06,1,.1],[-.2,1,-.5],[.35,.7,.8],[-.08,1,.1]);
  for(const[s,h]of[[-1,R],[1,L]]){const e=limb(x,y,z,[s*.4,2.06,0],h,[s*.2,-.14,-.14],[.12,.12,.06],NIGHT);strip(x-(e[0]+h[0])/2,y,z,0,[[(e[1]+h[1])/2,(e[2]+h[2])/2],[(e[1]+h[1])/2-.32,(e[2]+h[2])/2-.06],[(e[1]+h[1])/2-.72,(e[2]+h[2])/2-.16-sw*.3]],.11,.18,NIGHT,MAGIC,{f:.05,rag:.4});gaunt(x,y,z,e,h,.075,BRONZE,GOLD,PALE);for(let k=-1;k<3;k++)U(cap(x,y,z,...h,h[0]+(k-.5)*.08,h[1]+(s>0?.13:.02),h[2]+.24,.03,.004),BONE);}
  // the scythe: a great crescent round a dark star
  {const[X,V,Z]=frame(x,y,z,R,d,[.9,0,.6]);if(hyp(X,max(0,abs(V)-1.5),Z)-.75<D){U(cap(X,V,Z,0,-1.5,0,0,1.15,0,.042,.048),LEATH);for(const h of[-.4,.3,1.0])U(max(hyp(X,Z)-.075,abs(V-h)-.05),BRONZE);const Y=V-1.52,r=hyp(Z,Y),q=hyp(Z-.17,Y-.15);put(max(r-.56,.46-q,abs(X)-mix(.05,.01,clamp((r-.35)/.2)))*.8,STEEL,MAGIC,r>.485);U(sph(X,Y-.04,Z-.05,.15),MAGIC);for(let i=0;i<3;i++)cone(X,Y,Z,0,-.3+i*.05,-.4-i*.05,0,-.5+i*.4,-.72,.06,STEEL);}}
  // orbs of darkness
  for(let i=0;i<3;i++){const a=i*TAU/3+p*.45,c=AT>0&&!i?[L[0],L[1]+.1,L[2]+.35]:i?[cos(a)*1.0,1.15+.2*sin(i*2+p),sin(a)*1.0]:[L[0],L[1]+.32,L[2]+.1],[X,V,Z]=at3(x,y,z,c);if(skip(X,V,Z,.3))continue;U(sph(X,V,Z,.12),BLACK);tor(X,...rot(.5+i,V,Z),.18,.016,MAGIC);}
},{rad:55,tall:80,top:62,hip:1.4,lift:.1,lean:.7,twist:.8});
