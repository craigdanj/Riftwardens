// Blight the Plague Dragon: a squat green dragon full of glowing boils, with torn wings and a very bad cough.
MODEL.blight=hero((x,y,z)=>{
  const c=AT<0?.05:0,Y=y-(AIR?.35:0),flap=AIR?1:AT<0?.6:AT>0?.35:WK*.1;
  trot(x,Y+(AIR?.1:0),z,.8,.5,.36,.24,VENOM,NIGHT);for(const s of[-1,1])for(const f of[1,-1])if(!AIR&&!AT){const u=max(0,s*f*WL)*.22,Z=f*.5+s*f*WK*.36+.03;for(let i=-1;i<2;i++)cone(x,y,z,s*.36+i*.08,.1+u,Z+.16,s*.36+i*.1,.03+u,Z+.34,.045,BONE);}
  // body: a fat belly with plates, spots and glowing boils
  U(sm(sm(ell(x,Y-1.05,z-.3,.46,.46,.5),ell(x,Y-1.0,z+.35,.5,.48,.55),.2),cap(x,Y,z,0,1.25,.55,0,1.75+c,.85,.29,.2),.2),VENOM);if(D<.03&&M===VENOM){if(noise(x*4,y*4,z*4)>.7)M=PINE;if((Y<.8&&abs(x)<.32)||(z>.6&&z-Y*.42>.35&&abs(x)<.2))M=abs(fr(Y+z*.4,.14))<.02?NIGHT:BLOND;}
  for(let i=0;i<7;i++){const q=[[.4,1.25,.2],[-.42,1.2,.0],[.46,1.1,-.45],[-.47,1.05,-.5],[.27,1.45,-.25],[-.25,1.45,-.5],[-.3,1.4,.45]][i];U(sph(...at3(x,Y,z,q),.1+(i%3)*.025),SICK);tor(x-q[0],Y-q[1]+.02,z-q[2],.12,.03,PINE);}
  // spikes down the back, tail with a sting
  for(let i=0;i<8;i++){const t=i/7;cone(x,Y,z,0,1.85-t*.5+(t<.3?-.1*t:0),.6-t*1.35,0,2.13-t*.52,.38-t*1.4,.1,NIGHT);}
  {const w=WK*.2,a=[0,1.0,-.8],b=[w*.5+.1,.62,-1.3],d=[w+.3,.5,-1.75],e=[w*1.3+.45,.85,-2.05];U(cap(x,Y,z,...a,...b,.3,.2),VENOM);U(cap(x,Y,z,...b,...d,.2,.12),VENOM);U(cap(x,Y,z,...d,...e,.12,.07),VENOM);shard(x,Y,z,...e,e[0]+.12,e[1]+.42,e[2]+.05,.12,SICK);}
  // wings: three long fingers with ragged skin between them
  for(const s of[-1,1]){const S=[s*.3,1.4,-.05],E=[s*(.85+flap*.05),2.05+flap*.35,-.3],F=[[s*(1.75-flap*.1),1.95+flap*1.0,-.45],[s*(1.65-flap*.05),1.4+flap*.75,-.85],[s*1.15,.95+flap*.45,-1.05]];if(hyp(x-s*1.0,Y-1.7-flap*.3,z+.45)-1.35>D)continue;U(cap(x,Y,z,...S,...E,.12,.08),VENOM);for(const f of F)U(cap(x,Y,z,...E,...f,.06,.02),VENOM);cone(x,Y,z,...E,E[0]+s*.03,E[1]+.28,E[2]+.08,.06,BONE);
    for(const[a,b]of[[F[0],F[1]],[F[1],F[2]],[F[2],[s*.3,1.15,-.55]]]){const A=[a[0]-E[0],a[1]-E[1],a[2]-E[2]],B=[b[0]-E[0],b[1]-E[1],b[2]-E[2]],n=norm(cross(A,B)),P=[x-E[0],Y-E[1],z-E[2]],h=dot(P,n),aa=dot(A,A),bb=dot(B,B),ab=dot(A,B),pa=dot(P,A),pb=dot(P,B),k=aa*bb-ab*ab,u=(bb*pa-ab*pb)/k,v=(aa*pb-ab*pa)/k,e=u+v,lim=.93-.2*sin(clamp(v/max(e,.01))*Math.PI)+.05*noise(x*9,y*9,z*9);U(max(abs(h)-.018,-u*.9,-v*.9,(e-lim)*.8)*.75,CLOTH);if(D<.02&&M===CLOTH&&e>lim-.07)M=NIGHT;}}
  // head: a long jaw, horns, and something dripping
  {const X=x,V=Y-2.02-c,Z=z-1.05-(AT>0?.18:0),open=AT>0||AIR?.3:.05;if(!skip(X,V,Z,1.1)){U(cap(x,Y,z,0,1.65+c,.8,0,1.98+c,1.0+(AT>0?.15:0),.21,.19),VENOM);U(sm(ell(X,V,Z,.29,.25,.3),cap(X,V,Z,0,-.02,.25,0,-.04,.55,.18,.14),.1),VENOM);U(cap(X,V,Z,0,-.16,.1,0,-.19-open,.48,.13,.1),VENOM);if(open>.1)U(ell(X,V+.17,Z-.36,.1,.09,.17),SICK);
    for(const s of[-1,1]){const[u,v]=rot(s*.35,X-s*.18,V-.08);U(ell(u,v,Z-.19,.075,.055,.07),SICK);U(ell(u-s*.02,v,Z-.25,.016,.05,.02),BLACK);U(box(u,v-.075,Z-.19,.11,.035,.09,.03),PINE);U(cap(X,V,Z,s*.17,.17,-.08,s*.32,.38,-.35,.085,.055),BONE);U(cap(X,V,Z,s*.32,.38,-.35,s*.3,.68,-.5,.055,.008),BONE);cone(X,V,Z,s*.25,-.04,-.1,s*.5,.02,-.3,.09,PINE);U(ell(X-s*.07,V-.09,Z-.64,.03,.03,.03),BLACK);for(let i=0;i<3;i++)cone(X,V,Z,s*.11,-.12,.6-i*.13,s*.115,-.25,.61-i*.13,.032,BONE);}
    U(cap(X,V,Z,.06,-.22-open,.5,.07,-.42-open,.52,.03,.015),SICK);}}
  U(max(hyp(hyp(x,z-.62)-.28,(Y-1.52)*.8)-.075,-9),CLOTH);U((abs(x)/.09+abs(Y-1.42)/.13+abs(z-.95)/.07-1)*.05,GOLD);
},{rad:46,tall:60,top:48,hip:9,S:2.6,size:17});
