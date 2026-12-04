// بيانات الأدمن الخاصة - لا تغيرها الا انت
const ADMIN_USER='yamen';
const ADMIN_PASS='yamenms1';
function adminLogin(){
 let u=document.getElementById('adminUser').value.trim(), p=document.getElementById('adminPass').value;
 if(u===ADMIN_USER && p===ADMIN_PASS){localStorage.setItem('yamen_admin','1'); location.href='admin.html';}
 else document.getElementById('msg').innerText='❌ اسم الأدمن أو كلمة السر غلط';
}
function adminLogout(){localStorage.removeItem('yamen_admin'); location.href='admin-login.html';}
if(location.pathname.includes('admin.html') && localStorage.getItem('yamen_admin')!=='1'){location.href='admin-login.html';}
function getUsers(){return JSON.parse(localStorage.getItem('yamen_users')||'[]')}
function renderUsers(){
 let q=(document.getElementById('search')?.value||'').toLowerCase();
 let users=getUsers().filter(u=>u.name.toLowerCase().includes(q));
 document.getElementById('totalUsers').innerText=getUsers().length;
 document.getElementById('visits').innerText=localStorage.getItem('yamen_visits')||getUsers().length;
 let total=0; getUsers().forEach(u=>{let p=JSON.parse(localStorage.getItem('yamen_pages_'+u.name)||'[]'); total+=p.filter(x=>x).length;});
 document.getElementById('totalPages').innerText=total;
 let tb=document.getElementById('usersTable');
 if(tb) tb.innerHTML=users.map((u,i)=>`<tr><td>${i+1}</td><td>${u.name}</td><td>${u.pass}</td><td>${u.date||'-'}</td><td>${u.lastLogin||u.date||'-'}</td><td>${u.visits||1}</td><td><button onclick="delUser('${u.name}')">حذف</button></td></tr>`).join('')||'<tr><td colspan=7>لا يوجد مستخدمين بعد</td></tr>';
}
function delUser(name){if(!confirm('حذف '+name+' ؟')) return; let users=getUsers().filter(u=>u.name!==name); localStorage.setItem('yamen_users',JSON.stringify(users)); localStorage.removeItem('yamen_pages_'+name); renderUsers();}
function clearUsers(){if(!confirm('مسح كل المستخدمين؟')) return; localStorage.removeItem('yamen_users'); renderUsers();}
function exportUsers(){let users=getUsers(); let csv='Name,Password,Date,Visits\n'+users.map(u=>`${u.name},${u.pass},${u.date||''},${u.visits||1}`).join('\n'); let a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download='yamen-users.csv'; a.click();}
function saveNotice(){let t=document.getElementById('notice').value; localStorage.setItem('yamen_notice',t); alert('تم النشر ✅');}
document.addEventListener('DOMContentLoaded',()=>{renderUsers(); let n=localStorage.getItem('yamen_notice'); if(n && document.getElementById('noticeShow')) document.getElementById('noticeShow').innerText='الرسالة الحالية: '+n;});
