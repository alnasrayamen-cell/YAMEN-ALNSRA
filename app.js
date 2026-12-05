
const DEFAULTS=[
{id:1,name:'هودي أسود أوفرسايز',cat:'هوديز',price:149,old:189,stock:15,badge:'الأكثر مبيعاً',img:'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&q=80',desc:'هودي ثقيل ودافي، خامة ممتازة'},
{id:2,name:'تيشيرت أبيض أساسي',cat:'تيشيرتات',price:69,old:0,stock:30,badge:'جديد',img:'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80',desc:'تيشيرت قطن 100%'},
{id:3,name:'جينز أزرق كلاسيك',cat:'جينز',price:129,old:0,stock:12,badge:'',img:'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80',desc:'جينز مريح وقصّة حلوة'},
{id:4,name:'جاكيت جلد أسود',cat:'جاكيتات',price:299,old:349,stock:5,badge:'خصم',img:'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&q=80',desc:'جاكيت جلد فخم'},
{id:5,name:'بنطلون كارجو بيج',cat:'بناطيل',price:119,old:0,stock:20,badge:'',img:'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600&q=80',desc:'كارجو عملي وستايل'},
{id:6,name:'سويت شيرت رمادي',cat:'هوديز',price:99,old:0,stock:18,badge:'جديد',img:'https://images.unsplash.com/photo-1578681994506-b8f463449011?w=600&q=80',desc:'سويت شيرت خفيف للشتا'},
];
function getProds(){try{return JSON.parse(localStorage.getItem('yamen_prods'))||DEFAULTS}catch(e){return DEFAULTS}}
function getCart(){try{return JSON.parse(localStorage.getItem('yamen_cart'))||[]}catch(e){return []}}
function saveCart(c){localStorage.setItem('yamen_cart',JSON.stringify(c));updateCount()}
function updateCount(){let el=document.getElementById('cartCount');if(el)el.textContent=getCart().reduce((s,i)=>s+i.qty,0)}
let curCat='الكل';
function filterCat(c,btn){curCat=c;document.querySelectorAll('.filters button').forEach(b=>b.classList.remove('active'));if(btn)btn.classList.add('active');renderGrid()}
function renderGrid(){
let grid=document.getElementById('grid');if(!grid)return;
let q=(document.getElementById('search')?.value||'').toLowerCase();
let list=getProds().filter(p=>(curCat==='الكل'||p.cat===curCat)&&(p.name.toLowerCase().includes(q)));
grid.innerHTML=list.map(p=>`<div class="card"><img src="${p.img}"><div class="p">${p.badge?`<span class="badge">${p.badge}</span>`:''}<h3>${p.name}</h3><p>${p.desc||''}</p><div><span class="price">${p.price}₪</span> ${p.old?`<span class="old">${p.old}₪</span>`:''}</div><p>المخزون: ${p.stock} | المقاسات: S M L XL</p><button onclick="addToCart(${p.id})">${p.stock<=0?'نفذت الكمية':'أضف للسلة 🛒'}</button></div></div>`).join('')||'<p style="text-align:center">ما في منتجات بهاد التصنيف</p>';
updateCount();
}
function addToCart(id){let c=getCart();let f=c.find(i=>i.id===id);if(f)f.qty++;else c.push({id,qty:1});saveCart(c);alert('✅ انضاف للسلة!')}
function renderCartPage(){
let wrap=document.getElementById('cartItems');if(!wrap)return;
let cart=getCart(),prods=getProds(),total=0;
wrap.innerHTML=cart.map(i=>{let p=prods.find(x=>x.id===i.id);if(!p)return '';total+=p.price*i.qty;return `<div class="cart-row"><img src="${p.img}"><div style="flex:1"><b>${p.name}</b><br>${p.price}₪ × ${i.qty} = ${p.price*i.qty}₪</div><button onclick="changeQty(${p.id},1)">+</button><button onclick="changeQty(${p.id},-1)">-</button></div>`}).join('')||'<p>السلة فاضية، روح تسوق 😊</p>';
let del=cart.length?15:0;if(total>=200)del=0;
document.getElementById('total').textContent=`المجموع: ${total}₪ + توصيل ${del}₪ = ${total+del}₪ ${total>=200?'(شحن مجاني 🔥)':''}`;
}
function changeQty(id,d){let c=getCart();let f=c.find(i=>i.id===id);if(!f)return;f.qty+=d;if(f.qty<=0)c=c.filter(i=>i.id!==id);saveCart(c);renderCartPage()}
function placeOrder(){
let name=document.getElementById('cName').value,phone=document.getElementById('cPhone').value,city=document.getElementById('cCity').value,addr=document.getElementById('cAddr').value;
if(!name||!phone||!city||!addr){document.getElementById('msg').textContent='❌ عبي كل البيانات';return}
let cart=getCart();if(!cart.length){document.getElementById('msg').textContent='❌ السلة فاضية';return}
let prods=getProds(),total=0;let items=cart.map(i=>{let p=prods.find(x=>x.id===i.id);total+=p.price*i.qty;return {name:p.name,qty:i.qty,price:p.price}});
let orders=JSON.parse(localStorage.getItem('yamen_orders')||'[]');
let num='YM-'+Math.floor(1000+Math.random()*9000);
orders.push({num,name,phone,city,addr,pay:document.getElementById('cPay').value,items,total,status:'جديد',date:new Date().toLocaleString('ar')});
localStorage.setItem('yamen_orders',JSON.stringify(orders));localStorage.setItem('yamen_last_order',num);localStorage.removeItem('yamen_cart');
document.getElementById('msg').innerHTML=`✅ تم استلام طلبك! رقم طلبك: <b>${num}</b> - احفظه لتتبع طلبك`;updateCount();
}
document.getElementById('search')?.addEventListener('input',renderGrid);
renderGrid();
