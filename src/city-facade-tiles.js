// Original facade art for the free-roam atlas. It repaints the sixteen old
// window cells in this copy of the canvas, so the texture stays the same size
// and the campaign atlas is untouched. Walls are painted pale and clean: the
// lot tint supplies the paint colour and the shader adds age, rain and dirt.
//
// A bay is one structural bay of one storey, about 2.8 by 3.12 metres.
// A strip is a whole storey, 11 metres wide, for party walls and backdrops.
import {random} from './city-build-plots.js'

export const bays=['slider0','slider1','slider2','vent','veranda0','veranda1','ribbon0','ribbon1',
  'steel0','steel1','louvre0','louvre1','louvre2','surround0','surround1','coursing',
  'cage0','cage1','jali','fins','bronze','emerald','infill','rough']
export const strips=['flats','gallery','cement','redbrick','offices','party','townhouse','works']
// Shader classes. 8 ages the wall and reflects in its panes, 3 is glass.
const finishes={sheet:9,cage0:2,cage1:2,jali:1,fins:1,coursing:1,bronze:3,emerald:3,ribbon0:8,ribbon1:8,party:1}
const plaster='#f3efe5'

export function paintFacades({g,tiles,finish,width,height}){
  const rnd=random(804417),pick=l=>l[Math.floor(rnd()*l.length)]
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function fade(x,y,w,h,from,to,side=false){
    const l=g.createLinearGradient(x,y,side?x+w:x,side?y:y+h)
    l.addColorStop(0,from);l.addColorStop(1,to);rect(x,y,w,h,l)
  }
  function glow(x,y,w,h,amount){
    g.save();g.globalCompositeOperation='destination-out'
    rect(x,y,w,h,'rgba(0,0,0,'+amount+')');g.restore()
  }
  function line(points,color,size){
    g.beginPath();for(const [x,y] of points)g.lineTo(x,y)
    g.strokeStyle=color;g.lineWidth=size;g.stroke()
  }
  function cell(key,x,y,w,h,paint){
    tiles[key]=[(x+3)/width,1-(y+h-3)/height,(x+w-3)/width,1-(y+3)/height]
    finish.set(key,finishes[key]??8)
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
    g.clearRect(0,0,w,h);paint(w,h);g.restore()
  }
  function wall(w,h,color=plaster){
    rect(0,0,w,h,color)
    for(let i=0;i<70;i++)rect(rnd()*w,rnd()*h,4+rnd()*26,2+rnd()*9,rnd()<.5?'#8d867909':'#ffffff14')
    // Rain runs off the slab above, dust splashes back from the slab below.
    for(let i=0;i<w/9;i++)fade(rnd()*w,0,1+rnd()**3*9,8+rnd()**3*h*.55,'#3d372c2e','#3d372c00')
    fade(0,0,w,15,'#2b272052','#2b272000')
    fade(0,h-20,w,20,'#4a423300','#4a42332e')
  }
  function weep(x,y,h){
    for(let i=0;i<5;i++)fade(x+rnd()*9-4,y,1+rnd()*3,h*(.35+rnd()*.65),'#3a33283a','#3a332800')
  }
  function pleats(x,y,w,h,light,dark){
    for(let u=0;u<w;u+=7)fade(x+u,y,Math.min(7,w-u),h,light,dark,true)
  }
  // Aluminium sliders with security bars, in a rendered reveal.
  function sash(x,y,w,h,{lit=0,curtain=0,bars='#e6e3d8',frame='#cfd2cd',leaves=2,sill=true,top='#1f323e',base='#5b8198'}={}){
    rect(x-5,y-5,w+10,h+9,'#6b6459')
    rect(x-5,y-5,w+10,6,'#39342d')
    fade(x,y,w,h,top,base)
    if(lit){
      fade(x,y,w,h,'#4b4a42','#7d7a68')
      if(curtain)pleats(x,y,w*curtain,h,'#a39a82','#6b6351')
      rect(x+w*.2,y+7,w*.55,4,'#fff3cf')
      glow(x,y,w,h,.24);glow(x+w*.2,y+6,w*.55,6,.3)
    }else{
      if(curtain){
        const c=pick([['#8fa3a8','#4a606b'],['#a9b0a0','#5b6d6c'],['#8c9cab','#415769']])
        const u=rnd()<.5?x:x+w*(1-curtain)
        pleats(u,y,w*curtain,h,c[0],c[1])
      }
      // The opposite roofline and a wedge of bright sky in the pane.
      g.save();g.beginPath();g.rect(x,y,w,h);g.clip()
      g.fillStyle='#a9cbd926';g.beginPath();g.moveTo(x+w*.1,y);g.lineTo(x+w*.55,y);g.lineTo(x+w*.2,y+h);g.lineTo(x-w*.2,y+h);g.fill()
      g.restore()
    }
    if(bars){
      for(let u=x+13;u<x+w-3;u+=14)rect(u,y,1.7,h,bars)
      for(let v=y+h*.2;v<y+h-4;v+=h*.2)rect(x,v,w,1.7,bars)
    }
    rect(x-1,y,w+2,4,frame);rect(x-1,y+h-5,w+2,5,frame);rect(x-1,y,4,h,frame);rect(x+w-3,y,4,h,frame)
    for(let i=1;i<leaves;i++){rect(x+w*i/leaves-3,y,6,h,frame);rect(x+w*i/leaves+2,y,1,h,'#4a4f4c')}
    if(!sill)return
    rect(x-10,y+h+4,w+20,7,'#fffdf5');rect(x-10,y+h+11,w+20,3,'#5b534755')
    weep(x-8,y+h+13,58);weep(x+w+3,y+h+13,50)
  }
  function pipe(x,h,color='#c9c4b6'){
    fade(x,0,9,h,color,'#6d685e',true)
    for(let v=30;v<h;v+=118){rect(x-3,v,15,6,'#857f73');rect(x-3,v+6,15,2,'#4b463e')}
  }
  function bricks(w,h,size=1,mortar='#b9a594'){
    rect(0,0,w,h,mortar)
    const bw=21*size,bh=8.35*size
    for(let v=0,j=0;v<h;v+=bh,j++)for(let u=-(j%2)*bw/2;u<w;u+=bw)
      rect(u,v,bw-1.4,bh-1.4,pick(['#9c5240','#914a3a','#a65c47','#9f5642','#86443a','#ad6852','#964c3c']))
    for(let i=0;i<w/14;i++)fade(rnd()*w,0,2+rnd()*9,h*(.2+rnd()*.7),'#3b1d1530','#3b1d1500')
  }
  function louvres(x,y,w,h,light,dark){
    rect(x,y,w,h,dark)
    for(const s of [0,1]){
      const u=x+s*w/2+2,span=w/2-4
      rect(u,y+2,span,h-4,light)
      for(let v=y+8;v<y+h-9;v+=7)fade(u+4,v,span-8,6,light,dark)
      rect(u,y+h*.52,span,5,light)
    }
  }

  const art={
    slider0(w,h){wall(w,h);sash(54,121,148,162,{curtain:.36})},
    slider1(w,h){wall(w,h);sash(54,121,148,162,{lit:1,curtain:.42})},
    slider2(w,h){
      // Three leaves under a ventilator, with a deeper box grille.
      wall(w,h)
      sash(36,146,184,138,{leaves:3,curtain:.3,bars:'#40464a',frame:'#8d7a63'})
      sash(36,102,184,32,{leaves:3,bars:'',frame:'#8d7a63',sill:false})
    },
    vent(w,h){
      wall(w,h)
      sash(92,112,72,64,{leaves:1,bars:'#dcd9cf',base:'#7fa0ad'})
      pipe(196,h);pipe(212,h,'#b9b6ae')
      rect(100,190,40,3,'#8f8a7e')
    },
    veranda0(w,h){
      // Rear wall of a veranda: a flush door, a window and the ceiling shadow.
      wall(w,h,'#ded8ca')
      rect(27,112,76,272,'#4b3a2c');fade(32,117,66,267,'#8a5a38','#5e3a25')
      for(const v of [130,220,304])rect(41,v,48,68,'#6b4229')
      sash(126,128,108,146,{curtain:.5,sill:false})
      fade(0,0,w,128,'#1b1a1899','#1b1a1800')
    },
    veranda1(w,h){
      wall(w,h,'#ded8ca')
      rect(142,112,82,272,'#2c2e2d');fade(147,117,72,267,'#394e58','#6b8590')
      rect(181,117,3,267,'#c5c4ba')
      sash(22,128,100,146,{lit:1,curtain:.4,sill:false})
      fade(0,0,w,112,'#1b1a188c','#1b1a1800')
      rect(92,58,86,5,'#fffbe8');glow(90,56,90,9,.44)
    },
    ribbon0(w,h){
      fade(0,0,w,h,'#26404d','#6d93a5')
      for(let i=0;i<3;i++){
        const x=i*w/3
        if(rnd()<.7)for(let v=26;v<120+rnd()*150;v+=7)rect(x+5,v,w/3-8,4,'#a9b8b86b')
        rect(x,0,5,h,'#d5d4ca');rect(x+5,0,2,h,'#4c5456')
      }
      rect(0,h*.36,w,4,'#c5c5bb');rect(0,h-7,w,7,'#d5d4ca')
      fade(0,0,w,46,'#1419199c','#14191900')
    },
    ribbon1(w,h){
      fade(0,0,w,h,'#35464a','#7d9296')
      for(let i=0;i<3;i++){
        const x=i*w/3
        rect(x+12,58,w/3-22,5,'#fff6da');glow(x+10,56,w/3-18,9,.45)
        for(let v=0;v<5;v++)rect(x+8+rnd()*40,h-60-rnd()*50,14+rnd()*18,70,'#2a343740')
        rect(x,0,5,h,'#d5d4ca');rect(x+5,0,2,h,'#4c5456')
      }
      rect(0,h*.36,w,4,'#c5c5bb');rect(0,h-7,w,7,'#d5d4ca')
      fade(0,0,w,40,'#1419199c','#14191900')
    },
    steel0(w,h){steel(w,h,false)},
    steel1(w,h){steel(w,h,true)},
    louvre0(w,h){shuttered(w,h,['#4a8fc4','#1c4468'],'#e8e2d2')},
    louvre1(w,h){shuttered(w,h,['#4f9079','#163f36'],'#e8e2d2',true)},
    louvre2(w,h){shuttered(w,h,['#c9743a','#5e2c17'],'#e8e2d2')},
    surround0(w,h){bricks(w,h);surround(w,h,0)},
    surround1(w,h){bricks(w,h);surround(w,h,1)},
    coursing(w,h){
      bricks(w,h)
      for(let u=0;u<w;u+=10)rect(u,0,8.5,22,pick(['#8f4634','#a5543c','#7f3b2c']))
      rect(0,22,w,3,'#5b2d22')
    },
    cage0(w,h){
      // Flat bars with a row of welded lozenges at hand height.
      for(let u=2;u<w;u+=15.8){rect(u,0,4,h,'#55534b');rect(u,0,1.5,h,'#c9c5b7')}
      for(const v of [0,64,128,192,256,320,h-8]){rect(0,v,w,6,'#55534b');rect(0,v,w,2,'#c9c5b7')}
      for(let u=10;u<w;u+=31.6)line([[u,160],[u+8,134],[u+16,160],[u+8,186],[u,160]],'#a9a596',4)
    },
    cage1(w,h){
      // Wide horizontal rhythm, common on newer sliding verandas.
      for(let v=0;v<h;v+=24){rect(0,v,w,5,'#4d4f4c');rect(0,v,w,2,'#bfc0b8')}
      for(let u=0;u<w;u+=50){rect(u,0,6,h,'#4d4f4c');rect(u,0,2,h,'#bfc0b8')}
      for(let u=25;u<w;u+=100)for(let v=60;v<h;v+=144)line([[u-19,v],[u,v-20],[u+19,v],[u,v+20],[u-19,v]],'#8f9088',5)
    },
    jali(w,h){
      // Pierced concrete blocks. Each block has a splayed opening.
      rect(0,0,w,h,'#d9d3c5')
      const s=42.6
      for(let j=0;j<9;j++)for(let k=0;k<6;k++){
        const x=k*s,y=j*s
        rect(x,y,s-2,s-2,'#eee8da');rect(x+6,y+6,s-14,s-14,'#8a8375');rect(x+9,y+10,s-18,s-18,'#1d2224')
        line([[x+6,y+s/2-1],[x+s-8,y+s/2-1]],'#e4decf',4);line([[x+s/2-1,y+6],[x+s/2-1,y+s-8]],'#e4decf',4)
        weep(x+s/2,y+s-6,16)
      }
    },
    sheet(w,h){
      // Corrugated tin, painted once and patched since.
      for(let u=0;u<w;u+=8){fade(u,0,4,h,'#8f9593','#f0f2ee',true);fade(u+4,0,4,h,'#f0f2ee','#8f9593',true)}
      for(const v of [0,128,256]){rect(0,v,w,2,'#4c504f88');rect(0,v+2,w,3,'#ffffff55')}
      for(let i=0;i<10;i++)fade(rnd()*w,rnd()*h,3+rnd()*12,30+rnd()*150,'#7a4a2e30','#7a4a2e00')
    },
    fins(w,h){
      // Deep vertical concrete louvres over a dark service lobby.
      rect(0,0,w,h,'#20292d')
      for(let u=0;u<w;u+=32){fade(u,0,17,h,'#fbf7ec','#a39d8f',true);rect(u+17,0,4,h,'#12171a')}
      rect(0,0,w,17,'#ece6d8');rect(0,17,w,4,'#2c2a25')
    },
    bronze(w,h){curtain(w,h,['#9c7a4c','#4a3a29'],'#c7a873')},
    emerald(w,h){curtain(w,h,['#3f8b81','#1b3d40'],'#9fc3b8')},
    infill(w,h){
      // Brick panel laid between raw columns, before render or windows.
      bricks(w,h,1,'#a99a8b')
      rect(84,118,92,170,'#14181a');rect(78,104,104,16,'#b7b3a8');rect(78,286,104,8,'#b7b3a8')
      for(let u=88;u<172;u+=17)fade(u,186,15,102,'#8d6a45','#5f4530',true)
      for(let i=0;i<9;i++)rect(8+rnd()*230,rnd()*h,6+rnd()*18,4,'#d2c8b7')
      rect(0,0,w,18,'#aeaaa0');rect(0,18,w,3,'#4d4a44')
    },
    rough(w,h){
      // Bare cement render with a small window and patched conduit.
      wall(w,h,'#cfccc3')
      for(let i=0;i<36;i++)rect(rnd()*w,rnd()*h,20+rnd()*70,8+rnd()*34,rnd()<.55?'#6f6c6414':'#f6f3ea17')
      for(const v of [96,300])rect(0,v,w,1.5,'#6f6c6440')
      sash(66,128,118,146,{curtain:.24,bars:'#3c4143',frame:'#a8aba7'})
      line([[220,0],[220,190],[196,190]],'#9a968b',5)
    }
  }
  function steel(w,h,lit){
    // Shallow steel casements above a painted dado, wall to wall.
    wall(w,h)
    rect(8,78,w-16,214,'#4a4c46')
    for(let k=0;k<6;k++)for(let j=0;j<5;j++){
      const x=13+k*38.6,y=83+j*41.5
      if(j===0&&k===4){rect(x,y,35,38,'#2a2d2b');for(let a=0;a<6;a++)rect(x+3+a*5,y+4,2,30,'#8b8e85');continue}
      const blind=rnd()<.16
      fade(x,y,35,38,blind?'#c4c4b4':'#2f4b57',blind?'#9ea294':'#6f94a2')
      if(rnd()<.1)rect(x,y,35,38,'#b4a07e')
    }
    if(lit){for(const x of [30,146]){rect(x,104,82,5,'#fffbe6');glow(x-2,102,86,9,.42)}}
    for(let k=0;k<=6;k++)rect(9+k*38.6,78,4,214,'#b4b7ab')
    for(let j=0;j<=5;j++)rect(8,79+j*41.5,w-16,3.4,'#b4b7ab')
    rect(2,292,w-4,8,'#fffdf5');for(let u=14;u<w;u+=48)weep(u,300,70)
  }
  function shuttered(w,h,[light,dark],frame,open=false){
    wall(w,h)
    // Raised plaster architrave, a pierced ventilator and timber leaves.
    rect(56,58,144,300,frame);rect(56,58,144,4,'#fffcf2');rect(196,58,4,300,'#7d7364')
    rect(66,70,124,38,'#2b2a26')
    for(let u=70;u<186;u+=19)line([[u,89],[u+9,73],[u+18,89],[u+9,105],[u,89]],'#e9dfc6',4)
    rect(66,116,124,236,'#1a1f20')
    if(open){
      fade(66,116,124,236,'#1c2a30','#40545a')
      louvres(66,116,40,236,light,dark);louvres(150,116,40,236,light,dark)
    }else louvres(66,116,124,236,light,dark)
    rect(46,356,164,9,'#fffaf0');rect(46,365,164,4,'#5e564877');weep(50,369,14);weep(200,369,14)
  }
  function surround(w,h,lit){
    // A deep cast frame set into facing brick.
    rect(40,98,176,206,'#4a221a');rect(36,92,176,206,'#f0ebdf')
    rect(36,92,176,5,'#fffef8');rect(206,92,6,206,'#aaa294')
    sash(56,112,136,164,{lit,curtain:.4,bars:'',sill:false,frame:'#5a4c40'})
    weep(42,300,60);weep(204,300,60)
  }
  function curtain(w,h,[light,dark],frame){
    rect(0,0,w,h,'#20262a')
    for(let k=0;k<2;k++){
      const x=k*w/2
      fade(x+3,3,w/2-5,h-78,light,dark);fade(x+3,h-72,w/2-5,69,dark,light)
      fade(x+3,3,w/2-5,h,'#0f1a1f'+pick(['10','2a','3c']),'#0f1a1f00',true)
      if(rnd()<.5){rect(x+20,34,w/2-42,4,'#fff0cc');glow(x+18,32,w/2-38,8,.4)}
      rect(x,0,4,h,frame);rect(x,h-76,w/2,5,frame)
    }
    rect(0,0,w,4,frame)
  }

  const storey={
    flats(w,h){
      wall(w,h)
      for(let i=0;i<4;i++){small(24+i*126,56,72,82,i===1||i===2);rect(14+i*126,43,92,7,'#d5cfc0');rect(14+i*126,50,92,8,'#3f39305c')}
      pipe2(124);pipe2(378)
    },
    gallery(w,h){
      wall(w,h)
      for(const x of [16,272]){
        rect(x,20,128,122,'#39393699');fade(x,20,128,122,'#2b3336','#6a6f6a')
        small(x+72,54,42,64,false);rect(x+18,48,36,94,'#6d4a32')
        rect(x-6,118,140,50,'#efe9dc');rect(x-6,166,140,6,'#6d665877')
        for(let u=x;u<x+128;u+=8)rect(u,20,2,98,'#8f8d83')
        for(const v of [44,72,100])rect(x,v,128,2,'#8f8d83')
        small(x+166,56,58,82,x>100)
      }
    },
    cement(w,h){
      wall(w,h,'#c9c6bd')
      for(let i=0;i<40;i++)rect(rnd()*w,rnd()*h,20+rnd()*80,8+rnd()*34,rnd()<.5?'#6a686012':'#f6f3ea12')
      small(58,58,62,76,false);small(236,58,62,76,true);small(408,64,34,40,false)
      pipe2(166);pipe2(466);pipe2(476)
    },
    redbrick(w,h){
      bricks(w,h,.72)
      rect(0,0,w,13,'#d8d0c1');rect(0,13,w,3,'#4b2a20')
      for(let i=0;i<4;i++){rect(30+i*122,48,78,98,'#e9e2d4');small(36+i*122,54,66,86,i===2,false)}
    },
    offices(w,h){
      wall(w,h)
      rect(0,38,w,104,'#d5d4ca');fade(0,42,w,96,'#27414e','#6b91a3')
      for(let u=0;u<w;u+=32){rect(u,42,3,96,'#d0d0c6');if(rnd()<.3){rect(u+7,52,20,3,'#fff4d2');glow(u+6,51,22,5,.42)}}
      rect(0,142,w,5,'#7c7568');for(let u=8;u<w;u+=40)weep(u,146,38)
    },
    party(w,h){
      // Unpainted flank with formwork lines, one ventilator and soil pipes.
      wall(w,h,'#d3cfc5')
      rect(0,0,w,13,'#bab5a9');rect(0,13,w,2,'#77726655')
      for(let i=0;i<46;i++)rect(rnd()*w,rnd()*h,24+rnd()*96,8+rnd()*40,rnd()<.55?'#5f5c5412':'#fdfbf414')
      for(let i=0;i<8;i++)fade(rnd()*w,0,4+rnd()*18,h,'#2b28213b','#2b282105')
      small(330,60,32,34,false,false);pipe2(384);pipe2(396)
    },
    townhouse(w,h){
      wall(w,h)
      for(let i=0;i<5;i++){
        const x=18+i*102,c=[['#4a8fc4','#1c4468'],['#4f9079','#163f36'],['#b9824f','#54301b']][i%3]
        rect(x-6,30,72,142,'#e9e1cf');rect(x-6,30,72,3,'#fffcf2');rect(x,38,60,20,'#2b2a26')
        for(let u=x+3;u<x+56;u+=11)rect(u,38,3,20,'#e2d8c0')
        louvres(x,62,60,104,c[0],c[1])
      }
      rect(0,h-13,w,6,'#e4dcc9');rect(0,h-7,w,7,'#6b61524f')
    },
    works(w,h){
      wall(w,h,'#dad6cb')
      for(const x of [12,182,352]){
        rect(x,40,148,96,'#4a4c46')
        for(let k=0;k<8;k++)for(let j=0;j<4;j++)fade(x+3+k*18.2,43+j*23.4,16,21,rnd()<.14?'#b9b9a8':'#33505c','#6b8f9d')
        rect(x-5,136,158,6,'#f5f1e6')
      }
      for(const x of [0,170,340,502])fade(x,0,10,h,'#efeadf','#a39c8d',true)
    }
  }
  function small(x,y,w,h,lit,sill=true){
    rect(x-3,y-3,w+6,h+6,'#5f594f')
    fade(x,y,w,h,lit?'#4b4a42':'#233842',lit?'#7d7a68':'#62889b')
    if(lit){rect(x+8,y+7,w-16,3,'#fff4d2');glow(x,y,w,h,.24);glow(x+7,y+6,w-14,5,.3)}
    rect(x+w/2-1.5,y,3,h,'#cfcfc6');rect(x,y+h*.28,w,2,'#cfcfc6')
    if(sill){rect(x-6,y+h+3,w+12,4,'#fffdf5');weep(x-4,y+h+7,28);weep(x+w+1,y+h+7,28)}
  }
  function pipe2(x){fade(x,0,5,192,'#cbc6b8','#6d685e',true)}

  bays.forEach((key,i)=>{
    const x=i%16*256,y=Math.floor(i/16)*384
    cell(key,x,y,key==='fins'?128:256,384,art[key])
    if(key==='fins')cell('sheet',x+128,y,128,384,art.sheet)
  })
  strips.forEach((key,i)=>cell(key,2048+i%4*512,384+Math.floor(i/4)*192,512,192,storey[key]))
  // Plain render, cut from the clear plaster below the ventilator.
  const [l,b,,t]=tiles.vent
  tiles.render=[l+6/width,b+18/height,l+80/width,t-214/height];finish.set('render',1)
  // A curtained room with its lamp on, cut from the lit brick bay. The wide
  // glass tiles only have strip lights, which leaves homes dark at night.
  const [u,,,v]=tiles.surround1
  tiles.room=[u+57/width,v-267/height,u+185/width,v-114/height];finish.set('room',8)
  // Its half without the curtain, lit as an office is: neutral, not warm.
  tiles.desks=[u+126/width,v-267/height,u+184/width,v-114/height];finish.set('desks',3)
  // Older callers name window tiles by number. Point them at the new strips.
  for(let n=0;n<26;n++){tiles['facade'+n]=tiles[strips[n%strips.length]];finish.set('facade'+n,8)}
}
