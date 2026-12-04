let current='html', tool='pen', drawing=false, startX=0, startY=0, snapshot=null;
const canvas=document.getElementById('canvas');
const ctx=canvas?canvas.getContext('2d'):null;

function showTab(t){
  ['code','draw','projects'].forEach(x=>document.getElementById('tab-'+x).style.display=(x===t?'block':'none'));
  if(t==='projects') loadProjects();
}
function switchEditor(type,btn){
  current=type;
  document.querySelectorAll('.tab').forEach(b=>b.classList.remove('active'));
  if(btn) btn.classList.add('active');
  ['html','css','js'].forEach(k=>document.getElementById('editor-'+k).style.display=(k===type?'block':'none'));
}
function runCode(){
  const h=document.getElementById('editor-html').value,
        c=document.getElementById('editor-css').value,
        j=document.getElementById('editor-js').value;
  const out=document.getElementById('preview');
  out.srcdoc=`<style>${c}</style>${h}<script>${j}<\/script>`;
  localStorage.setItem('yamen_last', JSON.stringify({h,c,j}));
}
function saveProject(){
  const name=document.getElementById('projectName')?.value||('مشروع-'+Date.now());
  const data={name, html:document.getElementById('editor-html').value, css:document.getElementById('editor-css').value, js:document.getElementById('editor-js').value, date:new Date().toLocaleString()};
  let list=JSON.parse(localStorage.getItem('yamen_projects')||'[]');
  list.push(data);
  localStorage.setItem('yamen_projects',JSON.stringify(list));
  alert('تم الحفظ ✅ '+name);
  loadProjects();
}
function loadProjects(){
  const el=document.getElementById('projectsList');
  if(!el) return;
  let list=JSON.parse(localStorage.getItem('yamen_projects')||'[]');
  el.innerHTML=list.length?list.map((p,i)=>`<div style="background:#2a2a44;padding:10px;border-radius:10px;margin:6px 0;display:flex;justify-content:space-between"><b>${p.name}</b><span>${p.date} <button onclick="loadOne(${i})">فتح</button> <button onclick="delOne(${i})">حذف</button></span></div>`).join(''):'<p>لا يوجد مشاريع بعد</p>';
}
function loadOne(i){
  let list=JSON.parse(localStorage.getItem('yamen_projects')||'[]');
  let p=list[i];
  document.getElementById('editor-html').value=p.html;
  document.getElementById('editor-css').value=p.css;
  document.getElementById('editor-js').value=p.js;
  showTab('code'); runCode();
}
function delOne(i){
  let list=JSON.parse(localStorage.getItem('yamen_projects')||'[]');
  list.splice(i,1);
  localStorage.setItem('yamen_projects',JSON.stringify(list));
  loadProjects();
}
function setTool(t){tool=t;}
function getPos(e){
  const r=canvas.getBoundingClientRect();
  const touch=e.touches?e.touches[0]:e;
  return {x:(touch.clientX-r.left)*canvas.width/r.width, y:(touch.clientY-r.top)*canvas.height/r.height};
}
if(canvas){
  canvas.addEventListener('mousedown',e=>{
    drawing=true; let p=getPos(e); startX=p.x; startY=p.y;
    snapshot=ctx.getImageData(0,0,canvas.width,canvas.height);
    if(tool==='pen'||tool==='eraser'){ctx.beginPath(); ctx.moveTo(p.x,p.y);}
  });
  canvas.addEventListener('mousemove',e=>{
    if(!drawing) return; let p=getPos(e);
    ctx.strokeStyle=document.getElementById('color').value;
    ctx.lineWidth=document.getElementById('size').value;
    ctx.lineCap='round';
    if(tool==='pen'){ctx.lineTo(p.x,p.y); ctx.stroke();}
    else if(tool==='eraser'){ctx.strokeStyle='white'; ctx.lineWidth=20; ctx.lineTo(p.x,p.y); ctx.stroke();}
    else if(snapshot){
      ctx.putImageData(snapshot,0,0); ctx.beginPath();
      if(tool==='rect') ctx.rect(startX,startY,p.x-startX,p.y-startY);
      if(tool==='circle'){ctx.arc(startX,startY,Math.hypot(p.x-startX,p.y-startY),0,Math.PI*2);}
      if(tool==='arrow'){ctx.moveTo(startX,startY); ctx.lineTo(p.x,p.y); ctx.lineTo(p.x-15,p.y-8); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-15,p.y+8);}
      ctx.stroke();
    }
  });
  window.addEventListener('mouseup',()=>drawing=false);
  canvas.addEventListener('touchstart',e=>{e.preventDefault(); canvas.dispatchEvent(new MouseEvent('mousedown',{clientX:e.touches[0].clientX,clientY:e.touches[0].clientY}));},{passive:false});
  canvas.addEventListener('touchmove',e=>{e.preventDefault(); canvas.dispatchEvent(new MouseEvent('mousemove',{clientX:e.touches[0].clientX,clientY:e.touches[0].clientY}));},{passive:false});
}
function clearCanvas(){if(ctx) ctx.clearRect(0,0,canvas.width,canvas.height);}
function downloadDraw(){let a=document.createElement('a'); a.download='yamen-draw.png'; a.href=canvas.toDataURL(); a.click();}
runCode();
