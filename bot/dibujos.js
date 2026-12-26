// Dibujos del tutor (Pitágoras y trigonometría). Antes los hacía n8n; ahora se dibujan aquí mismo.
function trig(v, tema){
// v: {a,b,c,t,al} strings or '?'
const T=(x,y,sz,col,t,anc,w)=>'<text x="'+x+'" y="'+y+'" font-size="'+sz+'" fill="'+col+'" text-anchor="'+(anc||'middle')+'"'+(w?' font-weight="normal"':'')+'>'+t+'</text>';
const R='#c0392b',B='#1f3fd1',G='#1e8449',K='#14213d';
const known = x => x !== '?';
const deg = x => known(x) ? x+'°' : '?';
const lab = (n,x,d) => tema ? n : n+' = '+(d?deg(x):x);
let s='<svg xmlns="http://www.w3.org/2000/svg" width="420" height="600" viewBox="0 0 420 600" font-family="Arial,Helvetica,sans-serif" font-weight="bold"><rect width="420" height="600" fill="#eef4f8"/>';
s+=T(210,36,21,K, tema ? 'Paso 1: letras de ángulos y lados' : 'Tu ejercicio: ¿qué columna gana?');
s+='<polygon points="110,300 370,300 110,90" fill="#fff6c8" stroke="'+R+'" stroke-width="5"/>';
s+='<polyline points="128,300 128,282 110,282" fill="none" stroke="#000" stroke-width="2"/>';
s+='<path d="M 322,300 A 48 48 0 0 0 332,271" fill="none" stroke="'+G+'" stroke-width="3"/>';
s+='<path d="M 110,138 A 48 48 0 0 0 148,121" fill="none" stroke="'+G+'" stroke-width="3"/>';
s+=T(240,328,21,B,lab('a',v.a))+T(100,200,21,B,lab('b',v.b),'end')+T(250,182,21,R,lab('c',v.c),'start');
s+=T(370,328,19,G,lab('θ',v.t,1),'end')+T(118,80,19,G,lab('α',v.al,1),'start')+T(100,322,19,G,tema?'β':'β = 90°','end');
// tabla
const angs=[['θ',v.t,1],['α',v.al,1],['β','90',1]], lads=[['a',v.a],['b',v.b],['c',v.c]];
const ka=angs.filter(r=>known(r[1])).length, kl=lads.filter(r=>known(r[1])).length;
const win = tema ? '' : (ka>kl?'A':(kl>ka?'L':''));
const col=(x,title,rows,isWin,d)=>{ let o='<rect x="'+x+'" y="355" width="170" height="160" rx="8" fill="#ffffff" stroke="'+(isWin?G:'#888')+'" stroke-width="'+(isWin?5:2)+'"/>';
 o+='<rect x="'+x+'" y="355" width="170" height="36" rx="8" fill="'+(isWin?G:'#dfe6ff')+'"/>'+T(x+85,380,isWin?16:18,isWin?'#fff':K,title+(isWin?' · GANA':''));
 rows.forEach((r,i)=>{ const y=420+i*34; const k=known(r[1]); o+=T(x+14,y,19,K, tema? r[0] : r[0]+' = '+(k?(r[1]+(d?'°':'')):'?'),'start')+(tema?'':(k?'<polyline points="'+(x+138)+','+(y-8)+' '+(x+145)+','+(y-1)+' '+(x+158)+','+(y-16)+'" fill="none" stroke="'+G+'" stroke-width="4"/>':T(x+156,y,20,'#c0392b','?','end'))); });
 return o; };
s+=col(35,'ÁNGULOS',angs,win==='A',1)+col(215,'LADOS',lads,win==='L',0);
if(!tema) s+=T(210,545,17,K,'Ángulos: '+ka+' de 3   ·   Lados: '+kl+' de 3');
s+=T(210,585,13,'#555','Profe Alirio · Matemáticas','middle',1)+'</svg>';
return s;}
function draw(L, fr, fb){
const T=(x,y,sz,col,t,w)=>'<text x="'+x+'" y="'+y+'" font-size="'+sz+'" fill="'+col+'" text-anchor="middle"'+(w?' font-weight="normal"':'')+'>'+t+'</text>';
return '<svg xmlns="http://www.w3.org/2000/svg" width="420" height="560" viewBox="0 0 420 560" font-family="Arial,Helvetica,sans-serif" font-weight="bold">'
+'<rect width="420" height="560" fill="#eef4f8"/>'+T(210,38,22,'#14213d',L.t)
+'<polygon points="290,350 130,230 250,70 410,190" fill="'+fr+'" stroke="#c0392b" stroke-width="4"/>'
+'<polygon points="290,350 130,350 130,510 290,510" fill="'+fb+'" stroke="#1f3fd1" stroke-width="4"/>'
+'<polygon points="130,350 130,230 10,230 10,350" fill="'+fb+'" stroke="#1f3fd1" stroke-width="4"/>'
+'<polygon points="290,350 130,350 130,230" fill="#fff6c8" stroke="#c0392b" stroke-width="5"/>'
+'<polyline points="148,350 148,332 130,332" fill="none" stroke="#000" stroke-width="2"/>'
+T(205,340,20,'#1f3fd1',L.a)+T(168,300,20,'#1f3fd1',L.b)+T(240,284,20,'#c0392b',L.c)
+T(210,443,L.f[0],'#1f3fd1',L.A)+T(70,302,L.f[1],'#1f3fd1',L.B)+T(272,205,L.f[2],'#c0392b',L.C)
+T(210,545,13,'#555','Profe Alirio · Matemáticas',1)+'</svg>';}
function dibujoSVG(n) {
n = String(n || '');
let out;
if (n.startsWith('trig_tema')) { out = trig({a:'?',b:'?',c:'?',t:'?',al:'?'}, true); }
else if (n.startsWith('trig_')) { const v = n.split('_').slice(1,6).map(x => /^[0-9]+([.][0-9]+)?$/.test(String(x||'')) ? String(x) : '?'); while (v.length < 5) v.push('?'); out = trig({a:v[0],b:v[1],c:v[2],t:v[3],al:v[4]}, false); }
else if (n.startsWith('ej_')) {
  const v = n.split('_').slice(1,7).map(x => { x = String(x||'x'); if (!/^r?[0-9]+([.,][0-9]+)?$/.test(x)) return '?'; return x.startsWith('r') ? '√' + x.slice(1) : x; });
  while (v.length < 6) v.push('?');
  const sz = s => s.length > 7 ? 22 : 28;
  const L = {a:'a = '+v[0], b:'b = '+v[1], c:'c = '+v[2], A:'a² = '+v[3], B:'b² = '+v[4], C:'c² = '+v[5], t:'Tu ejercicio:  c² = a² + b²'};
  L.f = [sz(L.A)+4, Math.min(sz(L.B),24), sz(L.C)+4];
  out = draw(L, '#ffe0dc', '#dfe6ff');
} else if (n.startsWith('pitagoras_2')) {
  out = draw({a:'a = 4',b:'b = 3',c:'c = 5',A:'a² = 16',B:'b² = 9',C:'c² = 25',t:'16 + 9 = 25  →  c² = a² + b²',f:[30,24,34]}, '#ffe0dc', '#dfe6ff');
} else {
  out = draw({a:'a',b:'b',c:'c',A:'a²',B:'b²',C:'c²',t:'Un cuadrado sobre cada lado',f:[38,34,42]}, '#ffffff', '#ffffff');
}
return out;
}

