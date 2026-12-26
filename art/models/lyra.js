// Lyra the Elven Blade Runner: a cropped black jacket with a high collar, long legs, a white ponytail, amber eyes and two blades of light.
MODEL.lyra=hero((x,y,z)=>{
  const rest=!WK&&!WL&&!AT&&!AIR,c=rest?.09:AT?.17:.05,w=AIR?.95:AT>0?.9:AT<0?.5:WK||WL?.8:.36;
  // long legs in one smooth line, two bright bands on each thigh, a pouch on the right one
  for(const s of[-1,1]){const f=rest?(s>0?[.27,0,.16]:[-.4,0,-.1]):footAt(s,.16,.76,.42),a=[f[0],f[1]+.17,f[2]-.05],h=[s*.115,1.78-c,-.01],k=[(a[0]+h[0])/2+s*.03,(a[1]+h[1])/2+.06,(a[2]+h[2])/2+.12];if(cap(x,y,z,...h,...a,.42)>D)continue;
    const[X,Y,Z]=frame(x,y,z,k,h.map((v,i)=>v-k[i]),[0,0,1]),L=hyp(h[0]-k[0],h[1]-k[1],h[2]-k[2]);let d=sm(cap(X,Y,Z,0,0,0,0,L,0,.082,.15),ell(X-s*.015,Y-L*.62,Z-.01,.145,.3,.15),.1);{const[U1,V,W]=frame(x,y,z,a,k.map((v,i)=>v-a[i]),[0,0,1]);d=sm(d,sm(cap(U1,V,W,0,0,0,0,.75,0,.044,.078),ell(U1,V-.5,W+.03,.07,.2,.085),.06),.05);}
    put(d,NIGHT,WHITE,abs(Y-L*.36)<.009||abs(Y-L*.47)<.009);if(s<0){U(box(X+.15,Y-L*.62,Z-.0,.05,.13,.085,.02),SLATE);U(box(X+.19,Y-L*.68,Z-.0,.02,.025,.05,.01),METAL);U(box(X+.15,Y-L*.3,Z+.02,.045,.06,.065,.015),SLATE);}else U(box(X-.09,Y-L*.62,Z-.105,.022,.03,.02,.006),TEAM);
    U(max(sm(cap(x,y,z,f[0],f[1]+.085,f[2]-.09,f[0]+s*.02,f[1]+.05,f[2]+.2,.072,.045),cap(x,y,z,...a,f[0],f[1]+.12,f[2]-.05,.055,.066),.05),-(y-f[1])),BLACK);U(max(abs(hyp(x-a[0],z-a[2])-.056)-.007,abs(y-a[1]-.03)-.006),WHITE);}
  y+=c;
  // hips and a bare waist; a black top
  U(sm(ell(x,y-1.83,z,.2,.17,.165),cap(x,y,z,0,1.9,0,0,2.0,.0,.14,.128),.1),NIGHT);U(sm(cap(x,y,z,0,1.95,0,0,2.3,.01,.12,.15),ell(x,y-2.36,z,.21,.2,.15),.1),SKIN);{let d=ell(x,y-2.38,z,.222,.2,.16);for(const s of[-1,1])d=sm(d,ell(x-s*.085,y-2.37,z-.115,.092,.092,.085),.06);U(max(d,-(y-2.24)),NIGHT);}
  put(max(abs(hyp(x,z*1.12)-.148)-.022,abs(y-1.97)-.032),SLATE,METAL,abs(x)<.035&&z>0);
  // the jacket: short, square and open, with a hem, bright zips and a patch in the colour of the team
  {const t=clamp((y-2.1)/.5),W=mix(.25,.3,t),X=abs(x);let d=box(x,y-2.36,z+.0,W,.245,mix(.2,.185,t),.09);d=max(d,-(max(X-.075-(2.62-y)*.13,-(z-.02))));if(d<D+.02)put(d*.85,SLATE,TEAM,z>0&&X<.1+(2.62-y)*.13||y<2.135);U(max(box(X-.2,y-2.45,z-.185,.045,.028,.02,.005),-9),x>0?RUNE:STEEL);U(box(x,y-2.42,z+.19,.13,.045,.012,.005),TEAM);}
  // a high collar, open in front
  {const q=hyp(x,z+.015),R=mix(.12,.215,clamp((y-2.56)/.3)),a=max(abs(q-R)-.016,abs(y-2.69-.03*(-z/.2))-.125,z*.9-.05-abs(x)*.55);put(a*.8,SLATE,TEAM,q<R-.004);}
  U(cap(x,y,z,0,2.55,.0,0,2.84,.03,.06,.054),SKIN);
  // the head: large eyes, sharp cheeks, long ears, white hair tied high
  {const Y=y-3.06,Z=z-.05;if(!skip(x,Y+.1,Z+.25,1.05)){visage(x,Y,Z,1.42,SKIN,DRED,AMBER,BLACK,1.3);
    for(const s of[-1,1]){const[X2,Y2,Z2]=frame(x,Y,Z,[s*.17,-.02,-.02],[s*.62,.42,-.66],[0,0,1]);slab(X2,Y2,Z2,[[-.042,0],[.042,0],[.045,.08],[0,.27],[-.03,.1]],{th:.014,b:-2,v:.1},SKIN);U(sph(x-s*.205,Y+.03,Z+.02,.018),RUNE);}
    {const h=max(ell(x,Y-.045,Z+.02,.212,.245,.235),-(Y-.13-(-Z)*1.25+abs(x)*.55));U(h,SNOW);}
    // a fringe of flat, pointed locks, long at both sides of the face
    {const lock=(X,V,W,P,s,o)=>slab(X,V,W,s>0?P.map(([a,b])=>[-a,b]).reverse():P,o,SNOW);
      lock(x+.09,Y,Z-.24-(Y-.1)*-.25,[[-.035,.02],[.07,.15],[.06,.26],[-.09,.24],[-.08,.12]],-1,{th:.024,b:1.2});lock(x-.1,Y,Z-.215-(Y-.1)*-.25,[[.07,.1],[.08,.17],[.05,.25],[-.08,.25],[-.02,.17]].map(([a,b])=>[-a,b]).reverse(),1,{th:.024,b:1.2});
      for(const s of[-1,1]){lock(x-s*.165,Y,Z-.15+w*.05*(.1-Y),[[.055,-.42],[.06,-.1],[.045,.2],[-.07,.22],[-.045,.02],[-.0,-.2]].map(([a,b])=>[-a,b]).reverse(),s,{th:.026,b:1.5,v:.12});lock(x-s*.2,Y,Z-.05,[[.03,-.3],[.05,.0],[.02,.18],[-.05,.18],[-.045,-.05]].map(([a,b])=>[-a,b]).reverse(),s,{th:.045});}}
    U(max(hyp(x,(Z+.2)*.8+(Y-.2)*.6)-.055,abs((Y-.2)*.8-(Z+.2)*.6)-.035),RUNE);
    {const P=[[-.02,.22,-.16],[-.12,.3,-.27-w*.05],[-.27,.14+w*.13,-.38-w*.2],[-.36,-.2+w*.32,-.42-w*.5],[-.36,-.62+w*.58,-.38-w*.88]];mane(x,Y,Z,P,[.055,.08,.092,.066,.003],SNOW,.75,.3);for(const s of[-1,1])mane(x,Y,Z,P.slice(1,4).map((p,i)=>[p[0]+s*(.015+.03*i),p[1]-.02,p[2]+.02*i]).concat([[P[4][0]+s*.12,P[4][1]+.2,P[4][2]+.14]]),[.04,.055,.04,.003],SNOW,1,.3);}}}
  // arms: full sleeves pushed up, gloves, a bright cuff, and the two blades
  const R=hold(-1,[-.5,1.76,.1],[-.5,2.88,-.4],[-.02,2.2,.95],[-.62,2.9,.25]),L=hold(1,[.5,1.8,.16],[.3,2.3,.5],[.58,2.1,-.4],[.68,2.6,.1]),DR=aim([-.42,-1,.12],[-.2,.8,-.6],[.5,.05,.9],[-.3,-.5,1]),DL=aim([.5,-1,.2],[-.6,.3,.6],[.6,-.3,-.8],[.5,.3,.9]);
  for(const[s,h,d]of[[-1,R,DR],[1,L,DL]]){const a=[s*.275,2.5,0],e=[(a[0]+h[0])/2+s*.07,(a[1]+h[1])/2-.03,(a[2]+h[2])/2-.11],m=e.map((v,i)=>mix(v,h[i],.62));let q=sm(cap(x,y,z,...a,...e,.1,.078),sph(x-a[0],y-a[1],z,.112),.05);{const[X,Y,Z]=frame(x,y,z,m,e.map((v,i)=>v-m[i]),[0,0,1]);q=sm(q,cap(X,Y,Z,0,0,0,0,.3,0,.062,.078)-.008*sin(Y*48),.04);}
    put(q,SLATE,TEAM,abs(hyp(x-a[0],y-a[1],z-a[2])-.2)<.013);U(cap(x,y,z,...m,...h,.043,.04),BLACK);{const t=e.map((v,i)=>mix(v,h[i],.8)),[X,Y,Z]=frame(x,y,z,t,e.map((v,i)=>v-t[i]),[0,0,1]);put(max(hyp(X,Z)-.056,abs(Y)-.03),WHITE,RED,Z>.02&&abs(fr(X,.03))<.008&&abs(Y)<.014);}
    const p=at3(x,y,z,h);U(box(...p,.045,.05,.052,.028),BLACK);const[X,Y,Z]=frame(x,y,z,h,d,[s*.3,.2,1]);U(cap(X,Y,Z,0,-.1,0,0,.08,0,.024),STEEL);slab(X,Y,Z,[[-.07,.07],[.07,.07],[.055,.105],[-.055,.105]],{th:.026},METAL);slab(X,Y,Z,[[-.048,.1],[.048,.1],[.058,.5],[0,.78],[-.058,.5]],{th:.022,k:.12},RUNE);}
},{size:17.6,stride:53,rad:46,tall:72,top:64,hip:1.7,ink:3.3,lean:.9});
