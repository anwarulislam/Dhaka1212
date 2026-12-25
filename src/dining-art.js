// Small overhead menu illustrations. Ingredients, glazed rims, grain,
// serving colour and garnish match the individual dishes in dining-food.
const path=(d,fill,stroke='none',w=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>'
const spot=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
const turn=(deg,svg)=>'<g transform="rotate('+deg+' 36 36)">'+svg+'</g>'
const cream='#fff0ce',green='#235747'
const plate=spot(36,36,33,'#c49864')+spot(36,35,32,'#fff8e4')+spot(36,35,30,green)+spot(36,35,29,'#efe8d0')+spot(36,35,25,'#d5cdb4')
const leaves=(x,y)=>'<g transform="translate('+x+' '+y+')">'+path('M0 0Q-11 4-9-5Q-3-6 0 0M0 0Q-6-4 1-9Q7-5 0 0M0 0Q3-6 9-4Q10 2 0 0','#398248')+'</g>'
function hot(item){
  const tea=item.kind==='tea'
  const handle=path('M53 30C70 26 70 47 53 42','none',tea?'#8abab3':'#417565',6)
  let art=handle+spot(35,36,22,tea?'#60817b':green)+spot(35,35,20,cream)+spot(35,35,18,tea?'#a9531d':'#9b4317')+spot(35,35,16,tea?'#d38b40':'#ba6d34')
  if(tea){
    for(let j=0;j<20;j++)art+=turn(j*18,spot(35,20,j%3===0?1:.65,'#ffe9ae'))
    art+=path('M22 33Q23 26 30 23','none','#ffcc84',2)
  }else{
    art+=turn(-35,path('M35 46C31 41 19 38 23 31Q26 35 35 36Q44 35 47 31C50 38 40 41 35 46M35 34C17 30 29 22 35 28C40 22 53 30 35 34',cream)+path('M35 25Q34 35 35 46','none','#c27e4f'))
  }
  return art
}
function cold(item){
  const lime=item.id==='lemon',coffee=item.id==='cold'
  const drink=item.id==='juice'?'#ffab29':lime?'#b6ce5a':coffee?'#ae5c2c':'#fdd2a1'
  const art=spot(36,36,23,'#7daba6')+spot(36,35,21,'#f4ffff')+spot(36,35,19,drink)
  let ice=''
  for(let i=0;i<6;i++)ice+=turn(i*60,path('M30 19Q30 18 41 19L40 29L31 28Z',coffee?'#edaa73':'#fff0c1','#ffffff88'))
  const top=lime?spot(49,21,10,'#739433')+spot(49,21,8,'#f8e995')+path('M44 16L54 26M41 21H57M49 13V29M44 26L54 16','none','#fff6c5',1.5):''
  return art+ice+path('M35 34L51 10L60 8','none',green,3)+top+leaves(32,38)
}
function rice(item){
  const fish=item.kind==='fish',khichuri=item.id==='khichuri'
  let art=spot(35,34,23,fish?'#f9e9bb':khichuri?'#f1b525':'#edac44')
  for(let k=0;k<54;k++){
    const x=36+Math.round(17*Math.cos(k*1.23)),y=35+Math.round(10*Math.sin(k*.94))
    art+=turn(k*9,path('M'+x+' '+y+'l1 2','none',k%3?cream:'#cf6928',1.4))
  }
  if(fish)art+=turn(-28,path('M12 36Q36 11 51 30L58 27L56 37L60 42L51 41Q35 57 12 36','#cc6e24','#943a13')+spot(21,35,2,'#481d17')+path('M30 29L33 40M37 27L41 39M44 30L47 38','none','#ffe3a3',2))
  else if(khichuri)art+=spot(34,34,14,'#fff6db')+spot(35,33,8,'#ee841e')
  else art+=path('M17 29L25 22L35 25L36 35L31 39L22 36ZM34 40L46 32L52 40L48 48L39 50Z','#914317','#723517',2)+spot(25,46,7,'#f6c55b')
  return art+leaves(42,23)+spot(46,53,5,'#be4421')+spot(54,45,4.5,'#739345')+spot(54,45,3,'#c8e480')
}
function bread(item){
  let art=''
  if(item.id==='paratha'){
    for(let k=0;k<3;k++)art+=turn(k*120,spot(32,32,19,'#ae5628')+spot(32,32,18,'#ebae55')+path('M16 34Q34 29 48 34M23 24Q38 31 44 23','none','#ffd287',2)+spot(26,26,2,'#a1511d')+spot(35,41,1,'#bd592b'))
  }else if(item.id==='singara'){
    for(const k of [0,167])art+=turn(k,path('M14 23L39 11L39 35L17 40Z','#d98429','#aa4915',2)+path('M14 23L25 29L39 11L34 28L26 33Z','#ffbd58'))
  }else{
    for(let i=0;i<3;i++)art+=turn(34,'<g transform="translate('+(i*13)+' 0)">'+path('M17 18H28V53H17Z','#f3bc67','#a96227')+path('M18 25L26 32M18 38L26 45','none','#ffd78a',3)+'</g>')
  }
  return art+spot(49,23,8,'#fff5db')+spot(49,23,6,item.id==='paratha'?'#f1ac2e':'#98372b')+leaves(26,50)
}

export function dishArt(item){
  const food=item.kind==='iced'?cold(item):item.drink?hot(item):item.kind==='rice'||item.kind==='fish'?rice(item):bread(item)
  return '<svg viewBox="0 0 72 72" aria-hidden="true">'+plate+food+'</svg>'
}
