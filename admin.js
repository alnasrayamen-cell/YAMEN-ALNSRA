function login(){
  let u=document.getElementById('user').value,
      p=document.getElementById('pass').value;
  if(u==='yamen' && p==='1234'){
    localStorage.setItem('yamen_admin','1');
    location.href='admin.html';
  } else {
    document.getElementById('msg').innerText='❌ خطأ في الدخول';
  }
}
function logout(){
  localStorage.removeItem('yamen_admin');
  location.href='admin-login.html';
}
if(location.pathname.includes('admin.html') && localStorage.getItem('yamen_admin')!=='1'){
  location.href='admin-login.html';
}
function loadAdmin(){
  let list=JSON.parse(localStorage.getItem('yamen_projects')||'[]');
  let c=document.getElementById('count');
  if(c) c.innerText=list.length;
  let v=parseInt(localStorage.getItem('yamen_visits')||'0')+1;
  localStorage.setItem('yamen_visits',v);
  let vv=document.getElementById('visitors');
  if(vv) vv.innerText=v;
  let box=document.getElementById('allProjects');
  if(box) box.innerHTML=list.map(p=>`<div>${p.name} - ${p.date}</div>`).join('')||'لا يوجد مشاريع';
  let n=JSON.parse(localStorage.getItem('yamen_notices')||'[]');
  let nb=document.getElementById('notices');
  if(nb) nb.innerHTML=n.map(x=>`<div style="background:#2a2a44;padding:10px;border-radius:10px;margin:6px 0"><b>${x.title}</b><p>${x.text}</p></div>`).join('');
}
function addNotice(){
  let t=document.getElementById('noticeTitle').value,
      tx=document.getElementById('noticeText').value;
  if(!t||!tx) return alert('عبي كل الحقول');
  let n=JSON.parse(localStorage.getItem('yamen_notices')||'[]');
  n.push({title:t,text:tx});
  localStorage.setItem('yamen_notices',JSON.stringify(n));
  alert('تم النشر ✅');
  loadAdmin();
}
document.addEventListener('DOMContentLoaded',loadAdmin);
