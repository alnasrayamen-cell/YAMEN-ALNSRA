const products=[
 {id:1,name:'مايوه رجالي - شورت بحر',cat:'swim',price:85,old:120,emoji:'🩳',desc:'خامة سريعة الجفاف - مقاسات M حتى XXL - ألوان: أزرق / أسود / أحمر',colors:['أزرق','أسود','أحمر']},
 {id:2,name:'مايوه رجالي - طويل',cat:'swim',price:95,old:130,emoji:'🏊',desc:'طويل ومريح للسباحة - خامة رياضية',colors:['أسود','رمادي','أزرق غامق']},
 {id:3,name:'مايوه نسائي محتشم - بوركيني',cat:'swim',price:180,old:240,emoji:'🧕',desc:'محتشم وكامل - خامة خفيفة لا تلتصق - مقاسات S حتى XXL',colors:['أسود','كحلي','زيتي']},
 {id:4,name:'مايوه نسائي - قطعة واحدة',cat:'swim',price:140,old:180,emoji:'👙',desc:'قطعة واحدة مريحة - خامة مقاومة للكلور',colors:['أسود','وردي','أزرق']},
 {id:5,name:'مايوه بناتي - أطفال',cat:'kids',price:70,old:95,emoji:'👧',desc:'للأطفال من 4 لـ 12 سنة - ألوان زاهية',colors:['وردي','بنفسجي','أصفر']},
 {id:6,name:'مايوه ولادي - أطفال',cat:'kids',price:65,old:90,emoji:'👦',desc:'للأطفال من 4 لـ 12 سنة - شورت + قميص',colors:['أزرق','أخضر','أحمر']},
 {id:7,name:'كلاسين رجالي - قطن 100% - 3 قطع',cat:'under',price:60,old:85,emoji:'🩲',desc:'قطن طبيعي - 3 قطع في العلبة - مقاسات M حتى XXL',colors:['أبيض','أسود','رمادي']},
 {id:8,name:'كلاسين نسائي - قطن - 4 قطع',cat:'under',price:55,old:75,emoji:'🩲',desc:'قطن مريح - 4 قطع - مقاسات S حتى XL',colors:['أبيض','بيج','وردي']},
 {id:9,name:'كلاسين أطفال - 3 قطع',cat:'kids',price:40,old:60,emoji:'🧒',desc:'قطن ناعم للأطفال - 3 قطع',colors:['أبيض','أزرق','وردي']},
 {id:10,name:'قبعة بحر - كاب',cat:'access',price:35,old:50,emoji:'🧢',desc:'حماية من الشمس - مقاس واحد',colors:['أبيض','أسود','بيج']},
 {id:11,name:'نظارة سباحة',cat:'access',price:45,old:65,emoji:'🥽',desc:'ضد الضباب - للكبار والأطفال',colors:['شفاف','أزرق','أسود']},
 {id:12,name:'منشفة بحر كبيرة',cat:'access',price:50,old:70,emoji:'🏖️',desc:'قطن 100% - حجم كبير 100x180',colors:['أزرق','أخضر','أصفر']},
];
let cart=[], filter='all';
function filterCat(c,btn){filter=c; document.querySelectorAll('.filters button').forEach(b=>b.classList.remove('active')); if(btn) btn.classList.add('active'); render();}
function render(){
 let q=(document.getElementById('search').value||'').toLowerCase();
 let list=products.filter(p=>(filter==='all'||p.cat===filter) && p.name.toLowerCase().includes(q));
 document.getElementById('products').innerHTML=list.map(p=>`
 <div class="card">
  <div class="img" style="background:#e0f2fe">${p.emoji}</div>
  <h3>${p.name}</h3><p>${p.desc}</p>
  <div><span class="price">${p.price} ₪</span> <span class="old">${p.old} ₪</span></div>
  <select id="size-${p.id}"><option>S</option><option selected>M</option><option>L</option><option>XL</option><option>XXL</option></select>
  <select id="color-${p.id}">${p.colors.map(c=>`<option>${c}</option>`).join('')}</select>
  <button onclick="addToCart(${p.id})">🛒 أضف للسلة</button>
 </div>`).join('');
}
function addToCart(id){
 let p=products.find(x=>x.id===id);
 let size=document.getElementById('size-'+id).value, color=document.getElementById('color-'+id).value;
 cart.push({...p,size,color});
 updateCart(); alert('تمت الإضافة ✅ '+p.name);
}
function updateCart(){
 document.getElementById('cartCount').innerText=cart.length;
 let el=document.getElementById('cartItems');
 let total=cart.reduce((s,x)=>s+x.price,0);
 document.getElementById('total').innerText=total+' ₪';
 el.innerHTML=cart.length?cart.map((x,i)=>`<div style="display:flex;justify-content:space-between;background:#f8fafc;padding:8px;border-radius:10px;margin:5px 0"><span>${x.emoji} ${x.name} - ${x.size} - ${x.color}</span><b>${x.price} ₪ <button onclick="removeItem(${i})">✕</button></b></div>`).join(''):'<p>السلة فاضية</p>';
}
function removeItem(i){cart.splice(i,1); updateCart();}
function showCart(){document.getElementById('cartModal').style.display='flex'; updateCart();}
function closeCart(){document.getElementById('cartModal').style.display='none';}
function checkout(){
 let name=document.getElementById('custName').value.trim(), phone=document.getElementById('custPhone').value.trim(), city=document.getElementById('custCity').value;
 if(!cart.length) return alert('السلة فاضية');
 if(!name||!phone) return alert('اكتب اسمك ورقم جوالك');
 let total=cart.reduce((s,x)=>s+x.price,0);
 let msg='طلب جديد من متجر YAMENNASRA%0Aالاسم: '+name+'%0Aالجوال: '+phone+'%0Aالمدينة: '+city+'%0A---%0A'+cart.map(x=>x.name+' - '+x.size+' - '+x.color+' - '+x.price+'₪').join('%0A')+'%0Aالمجموع: '+total+'₪';
 let orders=JSON.parse(localStorage.getItem('yamen_orders')||'[]');
 orders.push({name,phone,city,items:cart,total,date:new Date().toLocaleString()});
 localStorage.setItem('yamen_orders',JSON.stringify(orders));
 window.open('https://wa.me/970599000000?text='+msg,'_blank');
 cart=[]; updateCart(); closeCart(); alert('تم إرسال طلبك ✅ رح نتواصل معك');
}
function showAdmin(){document.getElementById('adminPanel').style.display='flex';}
function closeAdmin(){document.getElementById('adminPanel').style.display='none';}
function adminLogin(){
 let u=document.getElementById('adminUser').value.trim(), p=document.getElementById('adminPass').value;
 if(u==='yamen' && p==='yamenms1'){
   document.getElementById('adminContent').style.display='block';
   let orders=JSON.parse(localStorage.getItem('yamen_orders')||'[]');
   document.getElementById('ordersList').innerHTML=orders.length?orders.map((o,i)=>`<div style="background:#f8fafc;padding:10px;border-radius:10px;margin:6px 0"><b>${i+1}. ${o.name} - ${o.phone} - ${o.city}</b><br>${o.items.map(x=>x.name+' ('+x.size+')').join(', ')}<br><b>المجموع: ${o.total} ₪ - ${o.date}</b></div>`).join(''):'لا يوجد طلبات بعد';
 } else alert('خطأ في الدخول');
}
function exportOrders(){
 let orders=JSON.parse(localStorage.getItem('yamen_orders')||'[]');
 let csv='Name,Phone,City,Total,Date\n'+orders.map(o=>`${o.name},${o.phone},${o.city},${o.total},${o.date}`).join('\n');
 let a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download='orders.csv'; a.click();
}
render();
