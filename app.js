let products=[
{id:1,name:'Men Boardshorts - Pro Surf',cat:'men-swim',price:120,old:170,emoji:'🩳',rating:4.9,desc:'Global Pro Fit • Quick-Dry • 4-Way Stretch • UPF 50+'},
{id:2,name:'Men Swim Trunks - Classic',cat:'men-swim',price:85,old:115,emoji:'🏊',rating:4.8,desc:'Classic International Cut • Mesh Lining • Chlorine Resistant'},
{id:3,name:'Men Swim Briefs - Sport',cat:'men-swim',price:75,old:100,emoji:'🏊‍♂️',rating:4.7,desc:'Sport Performance • Athletic Fit • Fast Dry'},
{id:4,name:'Men Long Swim Jammers',cat:'men-swim',price:110,old:150,emoji:'🏊',rating:4.8,desc:'Professional Jammers • Compression Fit • Competition'},
{id:5,name:'Women One-Piece - Elegance',cat:'women-swim',price:160,old:220,emoji:'👙',rating:4.9,desc:'Elegant Global Design • Sculpting Fit • UV Protection'},
{id:6,name:'Women Burkini - Modest Pro',cat:'women-swim',price:210,old:280,emoji:'🧕',rating:5.0,desc:'Modest Full Coverage • Lightweight • Non-Stick Fabric • Hijab Included'},
{id:7,name:'Women Bikini Set - Summer',cat:'women-swim',price:130,old:175,emoji:'👙',rating:4.8,desc:'2-Piece Set • Adjustable • Premium Fabric'},
{id:8,name:'Women Sport Swimsuit',cat:'women-swim',price:145,old:190,emoji:'🏊‍♀️',rating:4.8,desc:'Sport • Racerback • Training & Competition'},
{id:9,name:'Men Boxer Briefs - Premium Cotton 3 Pack',cat:'men-under',price:75,old:105,emoji:'🩲',rating:4.9,desc:'100% Premium Cotton • 3 Pack • No-Ride Fit • Global Brand Quality'},
{id:10,name:'Men Trunks - Ultra Soft 3 Pack',cat:'men-under',price:70,old:95,emoji:'🩲',rating:4.8,desc:'Ultra Soft • Breathable • Seamless Comfort'},
{id:11,name:'Men Briefs - Classic Fit 3 Pack',cat:'men-under',price:65,old:90,emoji:'🩲',rating:4.7,desc:'Classic International Briefs • Elastic Waistband'},
{id:12,name:'Women Bikini Briefs - Cotton 4 Pack',cat:'women-under',price:70,old:95,emoji:'🩲',rating:4.9,desc:'Soft Cotton • 4 Pack • Everyday Comfort'},
{id:13,name:'Women High-Waist Briefs - 3 Pack',cat:'women-under',price:68,old:92,emoji:'🩲',rating:4.8,desc:'High-Waist • Full Comfort • Premium Cotton'},
{id:14,name:'Women Hipster - Seamless 4 Pack',cat:'women-under',price:72,old:98,emoji:'🩲',rating:4.8,desc:'Seamless • Invisible Under Clothes • Soft Stretch'},
{id:15,name:'Kids Boys Swim Set',cat:'kids',price:80,old:110,emoji:'👦',rating:4.9,desc:'Ages 4-12 • Shirt + Shorts • UPF 50+'},
{id:16,name:'Kids Girls Swim Set',cat:'kids',price:85,old:115,emoji:'👧',rating:4.9,desc:'Ages 4-12 • Cute Global Designs • Quick Dry'},
{id:17,name:'Kids Cotton Underwear - 3 Pack',cat:'kids',price:45,old:65,emoji:'🧒',rating:4.8,desc:'100% Soft Cotton • 3 Pack • Kids 4-12'},
{id:18,name:'Swim Goggles Pro',cat:'accessories',price:55,old:75,emoji:'🥽',rating:4.7,desc:'Anti-Fog • UV Protection • Pro'},
{id:19,name:'Beach Towel XXL',cat:'accessories',price:60,old:85,emoji:'🏖️',rating:4.8,desc:'100% Cotton • 100x180cm • Ultra Absorbent'},
{id:20,name:'Beach Cap / Hat',cat:'accessories',price:40,old:60,emoji:'🧢',rating:4.7,desc:'Sun Protection • Adjustable • Premium'},
];
let cart=[], currentCat='all', currency='₪', currentUser=null;
function getUsers(){return JSON.parse(localStorage.getItem('yamen_users')||'[]')}
function saveUsers(u){localStorage.setItem('yamen_users',JSON.stringify(u))}
function switchAuth(mode){
 document.getElementById('tabLogin').classList.toggle('active',mode==='login');
 document.getElementById('tabSignup').classList.toggle('active',mode==='signup');
 document.getElementById('signupFields').style.display=mode==='signup'?'block':'none';
 document.getElementById('confirmWrap').style.display=mode==='signup'?'block':'none';
 document.getElementById('authTitle').innerText=mode==='signup'?'Create Your Account':'Welcome Back';
}
function handleAuth(){
 let user=document.getElementById('authUser').value.trim(), pass=document.getElementById('authPass').value;
 let isSignup=document.getElementById('signupFields').style.display==='block';
 if(isSignup){
   let name=document.getElementById('regName').value.trim(), phone=document.getElementById('regPhone').value.trim(), conf=document.getElementById('authConfirm').value;
   if(!name||!phone||!user||!pass) return alert('Please fill all fields: Name, Phone, Username, Password');
   if(pass!==conf) return alert('Passwords do not match!');
   if(pass.length<4) return alert('Password must be at least 4 characters');
   let users=getUsers(); if(users.find(u=>u.user===user)) return alert('Username already exists');
   let newUser={name,phone,user,pass,created:new Date().toLocaleString(),logins:1};
   users.push(newUser); saveUsers(users); currentUser=newUser; enterStore();
 } else {
   if(user==='yamen' && pass==='yamenms1'){ window.location.href='admin-login.html'; return; }
   let users=getUsers(); let found=users.find(u=>(u.user===user||u.phone===user)&&u.pass===pass);
   if(!found) return alert('Wrong username or password. Please create account first.');
   found.logins=(found.logins||0)+1; found.lastLogin=new Date().toLocaleString(); saveUsers(users);
   currentUser=found; enterStore();
 }
}
function enterStore(){
 document.getElementById('authGate').style.display='none';
 document.getElementById('app').style.display='block';
 document.getElementById('welcomeUser').innerText='👋 Hi, '+(currentUser?currentUser.name:'Guest');
 document.getElementById('setName').value=currentUser?currentUser.name:''; document.getElementById('setPhone').value=currentUser?currentUser.phone:'';
 render();
}
function logout(){location.reload();}
function setCat(c,btn){currentCat=c; document.querySelectorAll('.cats button').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); render();}
function render(){
 let q=(document.getElementById('searchInput').value||'').toLowerCase();
 let sort=document.getElementById('sortSelect').value;
 let list=products.filter(p=>(currentCat==='all'||p.cat===currentCat)&&p.name.toLowerCase().includes(q));
 if(sort==='low') list.sort((a,b)=>a.price-b.price); if(sort==='high') list.sort((a,b)=>b.price-a.price); if(sort==='rating') list.sort((a,b)=>b.rating-a.rating);
 document.getElementById('grid').innerHTML=list.map(p=>`<div class="card"><div class="pimg">${p.emoji}</div><h3>${p.name}</h3><p>${p.desc}</p><div>⭐ ${p.rating} • <span class="price">${p.price} ${currency}</span> <span class="old">${p.old} ${currency}</span></div><div><select id="s-${p.id}"><option>XS</option><option>S</option><option selected>M</option><option>L</option><option>XL</option><option>XXL</option></select><select id="c-${p.id}"><option>Black</option><option>White</option><option>Blue</option><option>Red</option><option>Beige</option></select></div><button class="add" onclick="addCart(${p.id})">Add to Cart 🛒</button></div>`).join('');
}
function addCart(id){let p=products.find(x=>x.id===id); cart.push({...p,size:document.getElementById('s-'+id).value,color:document.getElementById('c-'+id).value}); document.getElementById('cartCount').innerText=cart.length; alert('Added ✅ '+p.name);}
function openCart(){document.getElementById('cartModal').style.display='flex'; let tot=cart.reduce((s,x)=>s+x.price,0); document.getElementById('cartTotal').innerText=tot+' '+currency; document.getElementById('cartList').innerHTML=cart.length?cart.map((x,i)=>`<div style="display:flex;justify-content:space-between;padding:8px;background:#f8fafc;border-radius:10px;margin:5px 0"><span>${x.emoji} ${x.name} - ${x.size} - ${x.color}</span><b>${x.price} ${currency} <button onclick="delItem(${i})">✕</button></b></div>`).join(''):'<p>Cart is empty</p>';}
function delItem(i){cart.splice(i,1); document.getElementById('cartCount').innerText=cart.length; openCart();}
function closeCart(){document.getElementById('cartModal').style.display='none';}
function checkout(){if(!cart.length) return alert('Cart is empty'); let city=document.getElementById('shipCity').value, addr=document.getElementById('shipAddress').value; if(!city) return alert('Please enter city'); let total=cart.reduce((s,x)=>s+x.price,0); let orders=JSON.parse(localStorage.getItem('yamen_orders')||'[]'); orders.push({user:currentUser?currentUser.name:'Guest',phone:currentUser?currentUser.phone:'',city,address:addr,items:cart,total,date:new Date().toLocaleString(),pay:document.getElementById('payMethod').value}); localStorage.setItem('yamen_orders',JSON.stringify(orders)); let msg='New Order YAMENNASRA%0AName: '+(currentUser?currentUser.name:'')+'%0APhone: '+(currentUser?currentUser.phone:'')+'%0ACity: '+city+'%0A'+cart.map(x=>x.name+' - '+x.size+' - '+x.color).join('%0A')+'%0ATotal: '+total+currency; window.open('https://wa.me/970599000000?text='+msg,'_blank'); cart=[]; document.getElementById('cartCount').innerText=0; closeCart(); alert('Order sent ✅');}
function openSettings(){document.getElementById('settingsModal').style.display='flex';}
function closeSettings(){document.getElementById('settingsModal').style.display='none';}
function changeLang(v){ if(v==='ar'){document.documentElement.lang='ar'; document.documentElement.dir='rtl'; alert('تم تغيير اللغة للعربية ✅');} else {document.documentElement.lang='en'; document.documentElement.dir='ltr';}}
function changeCurrency(v){currency=v; render(); if(cart.length) openCart();}
function changeTheme(v){document.body.className=v==='light'?'':v;}
function saveSettings(){ if(currentUser){let users=getUsers(); let u=users.find(x=>x.user===currentUser.user); if(u){u.name=document.getElementById('setName').value||u.name; u.phone=document.getElementById('setPhone').value||u.phone; let np=document.getElementById('setPass').value; if(np) u.pass=np; saveUsers(users); currentUser=u; document.getElementById('welcomeUser').innerText='👋 Hi, '+u.name;}} alert('Settings Saved ✅'); closeSettings();}
