let tool='pen', drawing=false, startX=0,startY=0, snapshot=null, history=[], redoStack=[], currentPage=0, pages=[], zoom=1;
let pendingText='';
const canvas=document.getElementById('canvas'), ctx=canvas.getContext('2d');
function getUsers(){return JSON.parse(localStorage.getItem('yamen_users')||'[]')}
function saveUsers(u){localStorage.setItem('yamen_users',JSON.stringify(u))}
function showAuth(type){
 document.getElementById('tabLogin').classList.toggle('active',type==='login');
 document.getElementById('tabRegister').classList.toggle('active',type==='register');
 document.getElementById('auth-login').style.display=type==='login'?'block':'none';
 document.getElementById('auth-register').style.display=type==='register'?'block':'none';
}
function doRegister(){
 let n=document.getElementById('regName').value.trim(), p=document.getElementById('regPass').value, p2=document.getElementById('regPass2').value;
 let msg=document.getElementById('regMsg');
 if(!n||!p) return msg.innerText='❌ عبي الاسم وكلمة السر';
 if(p!==p2) return msg.innerText='❌ كلمة السر وتأكيدها مش متطابقات';
 if(p.length<4) return msg.innerText='❌ كلمة السر لازم 4 أحرف على الأقل';
 let users=getUsers();
 if(users.find(u=>u.name===n)) return msg.innerText='❌ هذا الاسم مسجل قبل هيك، سجل دخول';
 users.push({name:n, pass:p, date:new Date().toLocaleString(), visits:1});
 saveUsers(users);
 localStorage.setItem('yamen_current', n);
 enterApp(n);
}
function doLogin(){
 let n=document.getElementById('loginName').value.trim(), p=document.getElementById('loginPass').value;
 let msg=document.getElementById('loginMsg');
 let users=getUsers();
 let u=users.find(x=>x.name===n && x.pass===p);
 if(!u) return msg.innerText='❌ الاسم أو كلمة السر غلط - إذا جديد اعمل تسجيل جديد';
 u.visits=(u.visits||0)+1; u.lastLogin=new Date().toLocaleString(); saveUsers(users);
 localStorage.setItem('yamen_current', n);
 enterApp(n);
}
function enterApp(name){
 document.getElementById('authScreen').style.display='none';
 document.getElementById('mainApp').style.display='block';
 document.getElementById('welcomeName').innerText='أهلا '+name+' 👋';
 document.getElementById('currentUserLabel').innerText='المستخدم: '+name;
 initPages();
}
function logoutUser(){localStorage.removeItem('yamen_current'); location.reload();}
function checkSession(){let n=localStorage.getItem('yamen_current'); if(n) enterApp(n);}
function setTool(t,btn){
 tool=t;
 document.querySelectorAll('.tool').forEach(b=>b.classList.remove('active'));
 if(btn && btn.classList.contains('tool')) btn.classList.add('active');
 document.getElementById('currentTool').innerText=t;
 if(t==='text'){document.getElementById('textBox').style.display='flex';}
 else {document.getElementById('textBox').style.display='none';}
}
function confirmText(){pendingText=document.getElementById('textInput').value; if(!pendingText) return alert('اكتب نص أول'); alert('تمام، هسا اضغط على اللوحة وين بدك النص');}
function closeText(){document.getElementById('textBox').style.display='none'; pendingText='';}
function applyStyle(){ctx.strokeStyle=document.getElementById('color').value; ctx.fillStyle=document.getElementById('fillColor').value; ctx.lineWidth=document.getElementById('size').value; ctx.globalAlpha=parseFloat(document.getElementById('opacity').value); let ls=document.getElementById('lineStyle').value; ctx.setLineDash(ls==='dashed'?[12,8]:ls==='dotted'?[2,6]:[]); ctx.lineCap='round'; ctx.lineJoin='round';}
function saveHistory(){history.push(ctx.getImageData(0,0,canvas.width,canvas.height)); if(history.length>30) history.shift(); redoStack=[];}
function undo(){if(history.length){redoStack.push(ctx.getImageData(0,0,canvas.width,canvas.height)); let prev=history.pop(); ctx.putImageData(prev,0,0); savePage();}}
function redo(){if(redoStack.length){history.push(ctx.getImageData(0,0,canvas.width,canvas.height)); ctx.putImageData(redoStack.pop(),0,0); savePage();}}
function getPos(e){let r=canvas.getBoundingClientRect(); let t=e.touches?e.touches[0]:e; return {x:(t.clientX-r.left)*canvas.width/r.width, y:(t.clientY-r.top)*canvas.height/r.height};}
function drawShape(shape,x1,y1,x2,y2){
 let w=x2-x1, h=y2-y1, mode=document.getElementById('fillMode').value;
 ctx.beginPath();
 if(shape==='line'){ctx.moveTo(x1,y1); ctx.lineTo(x2,y2);}
 else if(shape==='square'){let s=Math.min(Math.abs(w),Math.abs(h)); ctx.rect(x1,y1, Math.sign(w||1)*s, Math.sign(h||1)*s);}
 else if(shape==='rect'){ctx.rect(x1,y1,w,h);}
 else if(shape==='circle'){let r=Math.hypot(w,h); ctx.arc(x1,y1,r,0,Math.PI*2);}
 else if(shape==='ellipse'){ctx.ellipse((x1+x2)/2,(y1+y2)/2,Math.abs(w)/2,Math.abs(h)/2,0,0,Math.PI*2);}
 else if(shape==='triangle'){ctx.moveTo((x1+x2)/2,y1); ctx.lineTo(x2,y2); ctx.lineTo(x1,y2); ctx.closePath();}
 else if(shape==='star'){let cx=(x1+x2)/2, cy=(y1+y2)/2, R=Math.hypot(w,h)/2; for(let i=0;i<10;i++){let r=i%2===0?R:R*0.45; let a=-Math.PI/2 + i*Math.PI/5; let px=cx+Math.cos(a)*r, py=cy+Math.sin(a)*r; i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);} ctx.closePath();}
 else if(shape==='heart'){let cx=(x1+x2)/2, cy=(y1+y2)/2, s=Math.abs(w)/2||30; ctx.moveTo(cx,cy+s*0.8); ctx.bezierCurveTo(cx-s*1.4,cy-s*0.2,cx-s*0.7,cy-s*1.4,cx,cy-s*0.4); ctx.bezierCurveTo(cx+s*0.7,cy-s*1.4,cx+s*1.4,cy-s*0.2,cx,cy+s*0.8); ctx.closePath();}
 else if(shape==='hexagon'){let cx=(x1+x2)/2, cy=(y1+y2)/2, R=Math.hypot(w,h)/2; for(let i=0;i<6;i++){let a=i*Math.PI/3; let px=cx+Math.cos(a)*R, py=cy+Math.sin(a)*R; i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);} ctx.closePath();}
 else if(shape==='diamond'){ctx.moveTo((x1+x2)/2,y1); ctx.lineTo(x2,(y1+y2)/2); ctx.lineTo((x1+x2)/2,y2); ctx.lineTo(x1,(y1+y2)/2); ctx.closePath();}
 else if(shape.startsWith('arrow')){
   ctx.moveTo(x1,y1); ctx.lineTo(x2,y2);
   let ang=Math.atan2(y2-y1,x2-x1);
   if(shape==='arrow-right'||shape==='arrow-left'||shape==='arrow-up'||shape==='arrow-down'||shape==='arrow-thick'){ctx.moveTo(x2,y2); ctx.lineTo(x2-22*Math.cos(ang-0.4), y2-22*Math.sin(ang-0.4)); ctx.moveTo(x2,y2); ctx.lineTo(x2-22*Math.cos(ang+0.4), y2-22*Math.sin(ang+0.4));}
   if(shape==='arrow-double'){ctx.moveTo(x1,y1); ctx.lineTo(x1+22*Math.cos(ang-0.4), y1+22*Math.sin(ang-0.4)); ctx.moveTo(x1,y1); ctx.lineTo(x1+22*Math.cos(ang+0.4), y1+22*Math.sin(ang+0.4)); ctx.moveTo(x2,y2); ctx.lineTo(x2-22*Math.cos(ang-0.4), y2-22*Math.sin(ang-0.4)); ctx.moveTo(x2,y2); ctx.lineTo(x2-22*Math.cos(ang+0.4), y2-22*Math.sin(ang+0.4));}
   if(shape==='arrow-curve'){ctx.quadraticCurveTo((x1+x2)/2, y1-80, x2, y2);}
   if(shape==='arrow-circle'){ctx.moveTo(x2,y2); ctx.arc(x2,y2,12,0,Math.PI*2);}
 }
 if(mode==='fill') ctx.fill(); else if(mode==='both'){ctx.fill(); ctx.stroke();} else ctx.stroke();
 ctx.setLineDash([]);
}
canvas.addEventListener('mousedown',e=>{
 let p=getPos(e);
 if(tool==='text'){let txt=pendingText||prompt('اكتب النص داخل الشكل:'); if(txt){applyStyle(); ctx.font=document.getElementById('textSize').value+'px system-ui'; ctx.fillStyle=document.getElementById('color').value; ctx.fillText(txt,p.x,p.y); saveHistory(); savePage();} return;}
 drawing=true; startX=p.x; startY=p.y; snapshot=ctx.getImageData(0,0,canvas.width,canvas.height); saveHistory();
 if(tool==='pen'||tool==='brush'||tool==='marker'||tool==='eraser'){ctx.beginPath(); ctx.moveTo(p.x,p.y);}
});
canvas.addEventListener('mousemove',e=>{
 if(!drawing) return; let p=getPos(e); applyStyle();
 if(tool==='pen'){ctx.lineTo(p.x,p.y); ctx.stroke();}
 else if(tool==='brush'){ctx.lineWidth=parseInt(document.getElementById('size').value)*2; ctx.lineTo(p.x,p.y); ctx.stroke();}
 else if(tool==='marker'){ctx.globalAlpha=0.4; ctx.lineWidth=14; ctx.lineTo(p.x,p.y); ctx.stroke();}
 else if(tool==='eraser'){ctx.strokeStyle='white'; ctx.lineWidth=24; ctx.lineTo(p.x,p.y); ctx.stroke();}
 else {ctx.putImageData(snapshot,0,0); drawShape(tool,startX,startY,p.x,p.y);}
});
window.addEventListener('mouseup',()=>{if(drawing){drawing=false; savePage();}});
canvas.addEventListener('touchstart',e=>{e.preventDefault(); canvas.dispatchEvent(new MouseEvent('mousedown',{clientX:e.touches[0].clientX,clientY:e.touches[0].clientY}));},{passive:false});
canvas.addEventListener('touchmove',e=>{e.preventDefault(); canvas.dispatchEvent(new MouseEvent('mousemove',{clientX:e.touches[0].clientX,clientY:e.touches[0].clientY}));},{passive:false});
canvas.addEventListener('touchend',()=>window.dispatchEvent(new MouseEvent('mouseup')));
document.getElementById('size').addEventListener('input',e=>document.getElementById('sizeVal').innerText=e.target.value);
function clearCanvas(){ctx.clearRect(0,0,canvas.width,canvas.height); saveHistory(); savePage();}
function downloadDraw(){let a=document.createElement('a'); a.download='YAMENNASRA-draw-page-'+(currentPage+1)+'.png'; a.href=canvas.toDataURL(); a.click();}
function saveDraw(){savePage(); alert('✅ تم حفظ الرسمة في صفحتك');}
function initPages(){let user=localStorage.getItem('yamen_current'); let key='yamen_pages_'+user; pages=JSON.parse(localStorage.getItem(key)||'[]'); if(!pages.length){pages=[null];} currentPage=0; renderPages(); loadPage(0);}
function renderPages(){let el=document.getElementById('pagesList'); el.innerHTML=pages.map((_,i)=>`<button class="page-btn ${i===currentPage?'active':''}" onclick="loadPage(${i})">صفحة ${i+1}</button>`).join(''); document.getElementById('currentPageLabel').innerText=currentPage+1;}
function savePage(){let user=localStorage.getItem('yamen_current'); if(!user) return; pages[currentPage]=canvas.toDataURL(); localStorage.setItem('yamen_pages_'+user, JSON.stringify(pages));}
function loadPage(i){savePage(); currentPage=i; ctx.clearRect(0,0,canvas.width,canvas.height); let imgData=pages[i]; if(imgData){let img=new Image(); img.onload=()=>ctx.drawImage(img,0,0); img.src=imgData;} renderPages();}
function addPage(){savePage(); pages.push(null); loadPage(pages.length-1);}
function zoomIn(){zoom=Math.min(2,zoom+0.2); canvas.style.width=(zoom*100)+'%';}
function zoomOut(){zoom=Math.max(0.5,zoom-0.2); canvas.style.width=(zoom*100)+'%';}
checkSession();
