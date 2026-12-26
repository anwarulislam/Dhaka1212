// The look of the road, in metres and in street terms. The street frame says
// where the kerbs, side streets and trenches are. Anything that belongs to one
// street fades out before another street overlaps it, leaving a surface that
// depends on world position alone, so overlapping pieces agree at a junction.

export const roadVertex='attribute vec2 laneDist;attribute vec4 roadPath,roadTone,roadCut;'+
  'varying vec2 laneDistMetres;varying vec4 vRoadPath,vRoadTone,vRoadCut;\n'
export const roadVertexBody='\n laneDistMetres=laneDist;vRoadPath=roadPath;vRoadTone=roadTone;vRoadCut=roadCut;'

export const roadDeclarations=`
  uniform sampler2D tar,wearMap,kerbMap;
  uniform float roadWet,raining,kerbStep;
  varying vec2 laneDistMetres;
  varying vec4 vRoadPath,vRoadTone,vRoadCut;
  vec3 roadHash(float cell,float salt){
    vec3 p=fract(vec3(cell,vRoadPath.w>0.?floor(vRoadPath.w+.5):0.,salt)*vec3(.1031,.1030,.0973));
    p+=dot(p,p.yxz+33.33);
    return fract((p.xxy+p.yxx)*p.zyx);
  }
  // Metres along the street to the nearest covered kerb, left and right, then
  // to the nearest street or node fan that touches that half of the road.
  vec4 kerbTexel(int i){return texelFetch(kerbMap,ivec2(i&255,i>>8),0)*25.5;}
  vec4 kerbsAt(float s){
    float a=vRoadTone.w+s/kerbStep;
    int i=int(a);
    return mix(kerbTexel(i),kerbTexel(i+1),fract(a));
  }
  // Share of a pixel past an edge. Box filtering keeps a 7 cm seam steady at
  // the far end of the street, without multisampling.
  float past(float inside,float footprint){return clamp(inside/footprint+.5,0.,1.);}
  // One repair, given the distance inside its ends and sides. px is the pixel
  // footprint across and along. Later repairs cut through earlier ones.
  struct Mend{vec3 tint;float fresh,seam,sunk;};
  void mend(inout Mend m,vec2 inside,vec2 px,vec3 tint,float fresh,float sunk,float bead){
    vec2 body=clamp(inside/px+.5,0.,1.);
    float core=body.x*body.y;
    vec2 wide=clamp((inside+bead)/px+.5,0.,1.),tight=clamp((inside-bead)/px+.5,0.,1.);
    float line=wide.x*wide.y-tight.x*tight.y;
    m.tint=mix(m.tint,tint,core);
    m.fresh=mix(m.fresh,fresh,core);
    m.sunk=mix(m.sunk,sunk,core);
    m.seam=max(m.seam*(1.-core),line);
  }
`

// Shared by both materials. lite leaves out the second look at the base map
// and the smaller repairs.
export const roadSurface=lite=>`
  #include <map_fragment>
  vec2 baseUV=vMapUv,ground=vMapUv*4.68493;
  float halfWidth=laneDistMetres.y,t=vRoadPath.x,s=vRoadPath.y;
  float kerb=halfWidth-abs(t);
  vec2 px=max(vec2(fwidth(t),fwidth(vRoadPath.y)),.006);

  vec4 broad=texture2D(wearMap,ground*.0217);
  vec4 close=texture2D(wearMap,ground.yx*vec2(.173,-.173)+.37);
  vec4 mid=texture2D(wearMap,vec2(ground.x+ground.y,ground.y-ground.x)*.0613);
  float grain=texture2D(tar,baseUV).r;
  float chip=(.77-grain)*3.;

  // How far this kerb is real here, away from side streets and junctions.
  float side=smoothstep(-.5,.5,t);
  vec4 clear=kerbsAt(s);
  float open=smoothstep(.3,3.6,mix(clear.x,clear.y,side));
  float major=smoothstep(4.1,7.4,halfWidth);

  // Traffic. The same lanes as the paint, with a slow wander.
  float laneWidth=halfWidth>5.35?halfWidth*.5:halfWidth;
  float lane=abs(mod(abs(t),max(1.,laneWidth))-laneWidth*.5)+(broad.r-.5)*.34;
  float track=(1.-smoothstep(.06,.52,abs(lane-.76)))*open;
  float drip=(1.-smoothstep(.0,.46,lane))*open*major;

  // Repairs, oldest first.
  float rough=close.g-.5,vary=mid.g-.5;
  Mend m=Mend(vec3(1.),0.,0.,0.);
  float shift=s-vRoadTone.z+rough*.12;
  float tone=mix(vRoadTone.x,vRoadTone.y,past(shift,px.y));
  float joint=(past(shift+.05,px.y)-past(shift-.05,px.y))*step(.01,abs(vRoadTone.x-vRoadTone.y));
  m.fresh=max(0.,-tone);
  m.tint=tone<0.?mix(vec3(1.),vec3(.68,.685,.7),-tone):mix(vec3(1.),vec3(1.32,1.29,1.24),tone);
  m.seam=joint;
  float far=${lite?'75.':'115.'};
  if(vRoadPath.w>=0.&&vViewPosition.z<far){
    Mend plain=m;
    float own=t<0.?clear.z:clear.w,span=vRoadPath.z;
    vec2 jag=vec2(rough*.045,rough*.075),k;
    // Most pixels are nowhere near a repair. Reach is as far as a seam, its
    // ragged edge and the pixel footprint can spread, so skipping is exact.
    vec2 reach=px*.5+.13;
    // Overlay on one side of the crown, laid from joint to joint.
    float cell=floor(s/31.);
    vec3 h=roadHash(cell,3.);
    if(h.x<mix(.45,.66,major)){
      k=roadHash(cell,5.).xy;
      float size=9.+20.*h.y,from=cell*31.+(31.-size)*h.z;
      float in1=min(min(s-from,from+size-s),own-.5);
      float in2=k.x<.5?t:-t;
      in2=min(in2-.05,halfWidth-.46-in2);
      if(in1>-reach.y&&in2>-reach.x)mend(m,vec2(in2,in1)+jag*.5,px,k.y<.62?vec3(.7,.705,.72):vec3(1.26,1.23,1.18),k.y<.62?.75:.1,0.,.028);
    }

    // The long utility trench. Asphalt on wide roads, sand and broken brick
    // under a thin skin of tar in the lanes.
    float c0=vRoadCut.z,c1=vRoadCut.w;
    float middle=c1<0.?vRoadCut.x:c0>9e4?mix(vRoadCut.x,vRoadCut.y,smoothstep(halfWidth,max(halfWidth+.1,span-halfWidth),s)):s<c0?vRoadCut.x:vRoadCut.y;
    float across=.33+.1*major+vary*.1-abs(t-middle);
    if(across>-reach.x){
      float in1=min(c1<0.?min(s-c0,-c1-s):max(c0-s,s-c1),(t<0.?clear.x:clear.y)-.6);
      float bare=(1.-major*.86)*smoothstep(.46,.72,mid.r);
      mend(m,vec2(across,in1)+jag,px,mix(vec3(.72,.715,.72),vec3(1.62,1.21,.92),bare),.55-.55*bare,.5,.045);
    }
    ${lite?'':`
    // A narrow service crossing from one kerb to a house on the other side.
    cell=floor(s/21.);
    h=roadHash(cell,11.);
    if(h.x<mix(.6,.34,major)){
      vec3 cut=roadHash(cell,13.);
      float from=cell*21.+2.+17.*h.y;
      float along=.21+.2*cut.x-abs(s-from+t*(cut.z-.5)*.24);
      if(along>-reach.y){
        vec4 there=kerbsAt(clamp(from,0.,span));
        float in1=min(along,(max(there.z,there.w)-1.8)*99.);
        float in2=h.z<.55?halfWidth-.34-abs(t):h.z<.78?t+halfWidth*.12:halfWidth*.12-t;
        // Beside a second carriageway the crew only dug up its own half.
        if(min(there.z,there.w)<1.8)in2=(there.z>there.w?-t:t)-.12;
        mend(m,vec2(in2,in1)+jag.yx,px,cut.y<.58?vec3(.66,.67,.69):vec3(1.44,1.36,1.24),cut.y<.58?.6:0.,.4,.04);
      }
    }
    `}
    // Small squared patches where a pothole or a leak was filled.
    cell=floor(s/8.7);
    h=roadHash(cell,17.);
    if(h.x<mix(.74,.68,major)){
      vec3 fill=roadHash(cell,19.);
      vec2 box=vec2(.34+(.75+.35*major)*fill.x*fill.x,.4+(1.5+1.2*major)*fill.y*fill.y);
      float from=cell*8.7+box.y+(8.7-2.*box.y)*h.y;
      float at=(h.z*2.-1.)*(halfWidth-box.x-.5);
      float along=box.y-abs(s-from+(t-at)*(fill.z-.5)*.2),beside=box.x-abs(t-at);
      if(along>-reach.y&&beside>-reach.x){
        vec4 spot=kerbsAt(clamp(from,0.,span));
        float in1=min(along,((abs(at)>box.x+.15?(at<0.?spot.z:spot.w):min(spot.z,spot.w))-box.y-.5)*99.);
        float type=fract(fill.z*7.3);
        mend(m,vec2(beside,in1)+jag.yx,px,
          type<.6?vec3(.55,.565,.59):type<.84?vec3(1.2,1.17,1.12):vec3(1.86,1.78,1.64),type<.6?.8:0.,type<.6?.1:.35,type<.6?.05:.03);
      }
    }
    // Ease repairs in with distance, so none appears all at once at speed.
    float gone=smoothstep(far*.62,far,vViewPosition.z);
    m.tint=mix(m.tint,plain.tint,gone);
    m.fresh=mix(m.fresh,plain.fresh,gone);
    m.seam=mix(m.seam,plain.seam,gone);
    m.sunk*=1.-gone;
  }

  // The aggregate. New mixes are fine and even. Old ones lose tar, show pale
  // stone and open up in hairline nets along the wheel paths.
  float old=clamp((broad.r-.5)*1.1+.5+(mid.r-.5)*.4,0.,1.)*(1.-m.fresh);
  float crackArea=smoothstep(.56,.86,old*.72+mid.a*.34+track*.1)*(1.-m.fresh);
  vec3 stone=diffuseColor.rgb;
  // The base photo repeats one long crack every 4.7 m. Its roughness marks
  // it, so patch over most copies with stone from elsewhere in the tile.
  float scar=smoothstep(.828,.872,grain)*(1.-smoothstep(.8,.95,broad.a));
  stone=mix(stone,${lite?'diffuse*(.088-chip*.02)':'texture2D(map,baseUV.yx*vec2(-1.,1.)+vec2(.31,.58)).rgb*diffuse'},scar);
  float luma=dot(stone,vec3(.3,.59,.11));
  stone=mix(vec3(luma),stone,.5);
  stone=mix(stone,vec3(dot(diffuse,vec3(.3,.59,.11))*.092),.2+m.fresh*.35);
  vec3 tarmac=stone*mix(vec3(4.75,4.05,3.2),vec3(3.72,3.28,2.74),major)*m.tint;
  tarmac*=.8+.36*old+.16*(mid.r-.5)+.1*rough;
  tarmac*=1.+chip*.16*(1.-m.fresh*.6);
  tarmac*=1.-close.b*crackArea*.58;
  tarmac*=1.-drip*(.08+.12*mid.r);
  // Tyres press rubber and tar into the wheel paths of busy roads. In a lane
  // they only sweep the dust away.
  tarmac*=1.-track*(.05+(.06+.13*mid.a)*major);

  // Silt gathers against a real kerb and thins out where wheels sweep it.
  float ragged=(broad.g-.5)*.2+(mid.r-.5)*.95+rough*.24;
  float shoulder=(1.-smoothstep(.12,mix(1.5,1.15,major),kerb+ragged))*open;
  float gutter=(1.-smoothstep(.02,.3,kerb+rough*.06))*open;
  float dust=clamp(shoulder*(.62+.5*close.g)+(mid.g-.42)*.34*(1.-track)*(1.-m.fresh*.5)*mix(.55,1.,open),0.,1.);
  vec3 silt=dot(diffuse,vec3(.333))*vec3(1.02,.82,.6);
  // Avenues have a cast concrete channel beside the kerb.
  float channel=past(.42-kerb,px.x)*open*smoothstep(.35,.6,major);
  float lip=(past(.45-kerb,px.x)-past(.41-kerb,px.x))*open*smoothstep(.35,.6,major);
  tarmac=mix(tarmac,dot(diffuse,vec3(.333))*vec3(.83,.79,.71)*(.78+.3*mid.r+.12*rough),channel*.82);
  // Lane edges have lost their tar in bites, down to brick chips and soil.
  float bite=smoothstep(-.05,.5,.36+(mid.g-.5)*.62+(broad.r-.5)*.5+rough*.42+chip*.12-kerb*.62)*open*(1.-major);
  tarmac=mix(tarmac,silt*(vec3(.92,.76,.64)+vec3(.4,.2,.12)*(close.r-.4)+chip*.1),bite*.72);
  tarmac=mix(tarmac,silt*(.84+.3*close.g+chip*.08),dust*.5);
  tarmac*=1.-gutter*.34;
  ${lite?`// Without sky reflections this surface needs its own light in the shade.
  tarmac*=vec3(1.4,1.47,1.6);`:''}
  float seamDark=clamp(m.seam*(.62+.5*close.g)+lip*.6,0.,1.);
  tarmac*=1.-seamDark*.62;

  // Water. Wheels dry the tracks first after a shower, seams and silt last.
  float hollow=broad.a*.35+mid.a*.31+close.a*.15+close.r*.11+rough*.07+chip*.035;
  hollow+=shoulder*.13+gutter*.1+track*(.05+.05*major)+m.sunk*.16+bite*.12+m.seam*.05-m.fresh*.06-major*.05*open;
  float drying=1.-raining;
  float soak=smoothstep(.03,.4,roadWet-drying*(.3*track+.2*m.fresh+.25*(close.g-.5)-.16*m.seam-.12*shoulder)*(1.-.7*smoothstep(.6,.85,roadWet)));
  // Even the last damp seams dry out when the weather cycle reaches zero.
  soak*=smoothstep(0.,.05,roadWet);
  // The first drops darken separate spots before they join.
  float spots=smoothstep(.95-roadWet*1.7,1.02-roadWet*1.2,close.g*.55+mid.g*.2+chip*.3);
  soak*=mix(1.,spots,raining*(1.-smoothstep(.3,.62,roadWet)));
  float brim=mix(.93,.64,smoothstep(.12,1.,roadWet));
  float puddle=smoothstep(brim,brim+.115,hollow)*smoothstep(.12,.4,roadWet);
  float rim=smoothstep(brim-.09,brim,hollow)*(1.-puddle)*smoothstep(.12,.4,roadWet);
  float film=soak*(1.-puddle);
  vec3 wetTar=tarmac*mix(vec3(.61,.585,.555),vec3(.76,.745,.73),m.fresh);
  tarmac=mix(tarmac,wetTar,soak);
  tarmac*=1.-rim*.16;
  // Shallow Dhaka water carries silt, so a pool is brown rather than black.
  tarmac=mix(tarmac,silt*vec3(.4,.4,.42),puddle*(.42+.3*shoulder));
  diffuseColor.rgb=tarmac;
`

// Rings spread and fade in fixed places on the street.
export const roadDrops=`
  vec2 waterRing(vec2 p){
    vec2 cell=floor(p);
    vec3 h=fract(vec3(cell.xyx)*vec3(.1031,.103,.0973));
    h+=dot(h,h.yzx+33.33);
    vec3 rnd=fract((h.xxy+h.yzz)*h.zyx);
    vec2 delta=fract(p)-.5-(rnd.xy-.5)*.38;
    float r=length(delta);
    float age=fract(timeNow*1.47+rnd.z);
    float ripple=1.-smoothstep(.008,.063,abs(r-age*.325));
    return delta*(ripple*(1.-age)*1.9);
  }
`

export const roadRoughness=`
  #include <roughnessmap_fragment>
  // Wheels and new tar are smoother. Silt, brick and old stone are not. A wet
  // film still follows the stones and only standing water is smooth.
  float wear=clamp(.16+.42*track*(1.-.45*m.fresh)+.36*m.fresh+.2*(mid.r-.5)-.5*dust-.3*crackArea,0.,1.);
  float roughStone=clamp(.95-.36*wear+.1*chip,.5,1.);
  float roughFilm=.5-.12*track-.1*m.fresh+.12*rough;
  roughnessFactor=mix(mix(roughStone,roughFilm,soak*.86),.13+.05*close.g,puddle);
`

export const roadNormal=`
  vec3 smoothNormal=normal;
  #include <normal_fragment_maps>
  normal=normalize(mix(normal,smoothNormal,clamp(max(puddle*.95,scar)+m.fresh*.35+film*.22,0.,1.)));
`

export const roadReflection=`
  // Direct specular already includes the directional shadow map. Worn stone
  // gains a little sheen in the sun. A film broken by stones loses most of
  // its glare, or a low sun would bleach a wet highway from kerb to kerb.
  outgoingLight+=reflectedLight.directSpecular*(.4*wear*(1.-soak)-.74*film-.35*puddle);
  float asphaltMask=0.;
  if(filmReflection>.001&&mirrorCoord.w>.01){
    vec2 addr=mirrorCoord.xy/max(.001,mirrorCoord.w);
    vec3 viewDir=normalize(vViewPosition);
    float facing=clamp(dot(viewDir,normalize(mix(smoothNormal,normal,.3))),0.,1.);
    float glancing=1.-facing;
    float water=.022+.978*glancing*glancing*glancing*glancing*sqrt(glancing);
    // Stones break the film into glints. It never becomes a second street.
    float filmShare=film*(.19+.2*track+.12*m.fresh+.17*raining)*min(water,.5);
    float poolShare=puddle*min(water*1.04+.012,.48);
    float gloss=dryPolish*(.004+.17*glancing*glancing*glancing)*wear*(1.-soak);
    asphaltMask=(filmShare+poolShare+gloss*(1.-smoothstep(.62,.93,facing)))*filmReflection;
    if(asphaltMask>.003){
      vec2 slope=texture2D(normalMap,baseUV).rg-.5;
      vec2 distortion=slope*mix(.15,.006,puddle);
      float splash=0.;
      if(puddle>.02){
        // A light breeze keeps even still pools moving a little.
        vec2 drift=texture2D(wearMap,ground*.31+timeNow*vec2(.021,.013)).ga+texture2D(wearMap,ground.yx*.27-timeNow*vec2(.012,.019)).ag-1.;
        distortion+=drift*puddle*(.0045+.006*raining);
      }
      if(raining>.02&&vViewPosition.z<29.){
        vec2 rings=waterRing(baseUV*12.6);
        if(desktopDetail)rings+=waterRing(baseUV.yx*14.3+19.3).yx*.7;
        distortion+=rings*(raining*mix(.02,.075,puddle));
        // One side of a ring faces the bright sky and the other faces away.
        splash=dot(rings,vec2(.36,.93))*raining*(puddle*4.+film*.3)*(1.-smoothstep(9.,24.,vViewPosition.z));
      }
      vec2 coord=clamp(addr+distortion,.001,.999);
      vec3 lightFilm=texture2D(roadMirror,coord).rgb;
      float spread=mix(.05-.014*wear,.0012+.002*raining,puddle);
      vec2 smear=vec2(.12,1.)*spread;
      lightFilm=(lightFilm*2.+texture2D(roadMirror,clamp(coord+smear,.001,.999)).rgb+
                 texture2D(roadMirror,clamp(coord-smear,.001,.999)).rgb)*.25;
      if(desktopDetail){
        vec2 side=vec2(.52,-.18)*spread;
        lightFilm=(lightFilm*4.+texture2D(roadMirror,clamp(coord+side,.001,.999)).rgb+
                   texture2D(roadMirror,clamp(coord-side,.001,.999)).rgb)/6.;
      }
      // A broken film mixes neighbouring colours, so its glints are greyer.
      lightFilm=mix(lightFilm,vec3(dot(lightFilm,vec3(.24,.64,.12)))*vec3(1.02,1.,.97),.45*(1.-puddle*.6));
      // Compress the reflected sky on dry stone. Bright vehicles and
      // dark undercarriages keep their contrast against the aggregate.
      vec3 bounced=lightFilm/(1.+lightFilm*mix(1.94,.36,soak));
      outgoingLight=mix(outgoingLight,bounced,asphaltMask)*(1.+clamp(splash,-.42,.8));
    }
  }
  #include <opaque_fragment>
  // Store a local reflection weight for the near-field ray pass in
  // the HDR target's spare alpha. Opaque geometry replaces this mask.
  gl_FragColor.a=1.-asphaltMask;
`

// Performance has no mirror. The haze colour stands in for a pale sky, so
// pools and damp tracks still catch some light at a low angle.
export const roadSheen=`
  #ifdef USE_FOG
    float skim=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);
    outgoingLight=mix(outgoingLight,fogColor*.78,(puddle*.6+film*.09)*(.03+.97*skim*skim*skim*skim));
  #endif
  #include <opaque_fragment>
`
