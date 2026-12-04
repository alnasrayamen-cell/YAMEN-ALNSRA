if(!localStorage.getItem('yamen_admin_logged')) location.href='admin-login.html';
function logout(){localStorage.removeItem('yamen_admin_logged'); location.href='admin-login.html';}
function showTab(id,btn){document.querySelectorAll('.panel').forEach(p=>p.style.display='none'); document.getElementById('tab-'+id).style.display='block'; document.querySelectorAll('.tabs button').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); if(id==='users') renderUsers(); if(id==='orders') renderOrders(); if(id==='products') renderProducts();}
function getUsers(){return JSON.parse(localStorage.getItem('yamen_users')||'[]')}
function getOrders(){return JSON.parse(localStorage.getItem('yamen_orders')||'[]')}
function renderUsers(){
 let q=(document.getElementById('userSearch').value||'').toLowerCase();
 let users=getUsers().filter(u=>(u.name+u.phone+u.user).toLowerCase().includes(q));
 document.getElementById('usersList').innerHTML=users.length?users.map((u,i)=>`<div class="card-row"><div><b>${u.name}</b><br>Username: ${u.user} • Phone: ${u.phone}<br>Password: ${u.pass} • Created: ${u.created} • Logins: ${u.logins||0} • Last: ${u.lastLogin||'-'}</div><button style="background:red" onclick="delUser(${i})">Delete</button></div>`).join(''):'<p>No users yet</p>';
 let orders=getOrders(); document.getElementById('statUsers').innerText=users.length; document.getElementById('statOrders').innerText=orders.length; document.getElementById('statRevenue').innerText=orders.reduce((s,o)=>s+(o.total||0),0)+' ₪';
 document.getElementById('latestOrders').innerHTML=orders.slice(-5).reverse().map(o=>`<div class="card-row"><span>${o.user} - ${o.phone} - ${o.city}</span><b>${o.total} ₪ - ${o.date}</b></div>`).join('')||'<p>No orders</p>';
}
function delUser(i){if(confirm('Delete this user?')){let u=getUsers(); u.splice(i,1); localStorage.setItem('yamen_users',JSON.stringify(u)); renderUsers();}}
function renderOrders(){
 let q=(document.getElementById('orderSearch').value||'').toLowerCase();
 let orders=getOrders().filter(o=>(o.user+o.phone+o.city).toLowerCase().includes(q));
 document.getElementById('ordersList').innerHTML=orders.length?orders.map((o,i)=>`<div class="card-row"><div><b>${o.user} - ${o.phone}</b><br>${o.city} - ${o.address||''}<br>${(o.items||[]).map(x=>x.name+' ('+x.size+'/'+x.color+')').join(', ')}<br>Payment: ${o.pay||''} - ${o.date}</div><b>${o.total} ₪ <button style="background:red" onclick="delOrder(${i})">Delete</button></b></div>`).join(''):'<p>No orders</p>';
}
function delOrder(i){let o=getOrders(); o.splice(i,1); localStorage.setItem('yamen_orders',JSON.stringify(o)); renderOrders(); renderUsers();}
function renderProducts(){document.getElementById('productsList').innerHTML='<p>Products are managed in app.js - Use Add Product to add new product for this session. Total products in catalog: 20 global styles.</p>';}
function addProduct(){let name=document.getElementById('pName').value; if(!name) return alert('Enter product name'); alert('Product Added ✅ '+name+' - It will appear after you add it to app.js catalog');}
function saveStoreSettings(){let s={name:document.getElementById('sStoreName').value,tagline:document.getElementById('sTagline').value,whats:document.getElementById('sWhats').value,currency:document.getElementById('sCurrency').value,lang:document.getElementById('sLang').value,freeShip:document.getElementById('sFreeShip').value,delivery:document.getElementById('sDelivery').value,status:document.getElementById('sStatus').value,banner:document.getElementById('sBanner').value}; localStorage.setItem('yamen_store_settings',JSON.stringify(s)); alert('Store Settings Saved ✅');}
function saveAdminSettings(){localStorage.setItem('yamen_admin_user',document.getElementById('aUser').value); localStorage.setItem('yamen_admin_pass',document.getElementById('aPass').value); localStorage.setItem('yamen_admin_email',document.getElementById('aEmail').value); localStorage.setItem('yamen_admin_phone',document.getElementById('aPhone').value); alert('Admin Settings Saved ✅ - New login: '+document.getElementById('aUser').value+' / '+document.getElementById('aPass').value);}
function exportCSV(){let o=getOrders(); let csv='Name,Phone,City,Total,Date\n'+o.map(x=>`${x.user},${x.phone},${x.city},${x.total},${x.date}`).join('\n'); let a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download='orders.csv'; a.click();}
function clearAll(){if(confirm('Delete ALL users and orders?')){localStorage.removeItem('yamen_users'); localStorage.removeItem('yamen_orders'); renderUsers(); renderOrders(); alert('Cleared');}}
renderUsers(); renderOrders();
