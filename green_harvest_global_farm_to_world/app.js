const defaultProducts = [
  {id:1,name:"Green Chilli",category:"Vegetables",price:14500,stock:18,image:"green-chilli.jpg"},
  {id:2,name:"Coriander Bunch",category:"Vegetables",price:31000,stock:4,image:"coriander.jpg"},
  {id:3,name:"Red Onion",category:"Vegetables",price:68000,stock:42,image:"onion.jpg"},
  {id:4,name:"Desi Tomato",category:"Vegetables",price:28000,stock:25,image:"tomato.jpg"},
  {id:5,name:"Banana",category:"Fruits",price:44000,stock:12,image:"banana.jpg"},
  {id:6,name:"Potato",category:"Vegetables",price:36000,stock:31,image:"potato.jpg"},
  {id:7,name:"Basmati Rice",category:"Grains",price:92000,stock:80,image:"tomato.jpg"},
  {id:8,name:"Toor Dal",category:"Pulses",price:118000,stock:35,image:"onion.jpg"}
];
let activeCategory="All";

function getProducts(){
  const saved=localStorage.getItem("gh_products");
  if(!saved)localStorage.setItem("gh_products",JSON.stringify(defaultProducts));
  return JSON.parse(localStorage.getItem("gh_products"));
}
function getCart(){return JSON.parse(localStorage.getItem("gh_cart")||"[]");}
function saveCart(c){localStorage.setItem("gh_cart",JSON.stringify(c));}
function money(n){return "₹"+Number(n).toLocaleString("en-IN");}

function renderProducts(){
  const q=(document.getElementById("search")?.value||"").toLowerCase();
  const products=getProducts().filter(p=>(activeCategory==="All"||p.category===activeCategory)&&p.name.toLowerCase().includes(q));
  document.getElementById("productGrid").innerHTML=products.map(p=>`
    <article class="product-card">
      <div class="product-image">
        <img src="assets/${p.image}" alt="${p.name}" onerror="this.style.display='none'">
        <span class="availability">${p.stock} tons available</span>
      </div>
      <div class="product-info">
        <span class="category-label">${p.category}</span>
        <h3>${p.name}</h3>
        <div class="price">${money(p.price)} <small>/ TON</small></div>
        <div class="ton-row">
          <input id="qty-${p.id}" type="number" min="0.01" max="${p.stock}" step="0.01" value="1">
          <button class="add-btn" onclick="addToCart(${p.id})">ADD</button>
        </div>
      </div>
    </article>`).join("") || "<p>No products found.</p>";
  updateCartCount();
}
function addToCart(id){
  if(!requireLogin()){
    return;
  }
  const p=getProducts().find(x=>x.id===id);
  const qty=Number(document.getElementById("qty-"+id).value);
  if(!qty||qty<=0||qty>p.stock){alert("Enter a valid quantity within available tons.");return;}
  const cart=getCart(), existing=cart.find(x=>x.id===id);
  if(existing){existing.qty=Number((existing.qty+qty).toFixed(2));}
  else cart.push({id:p.id,name:p.name,price:p.price,qty});
  saveCart(cart);updateCartCount();alert(p.name+" added to cart.");
}
function updateCartCount(){
  const el=document.getElementById("cartCount"); if(!el)return;
  el.textContent=getCart().reduce((a,b)=>a+b.qty,0).toFixed(2).replace(".00","");
}
function openCart(){
  const items=getCart();
  document.getElementById("cartModal").classList.remove("hidden");
  const box=document.getElementById("cartItems");
  box.innerHTML=items.length?items.map((i,index)=>`
    <div class="cart-item"><div><b>${i.name}</b><br><small>${i.qty} tons × ${money(i.price)}/ton</small></div>
    <strong>${money(i.qty*i.price)}</strong></div>`).join(""):"<p>Your cart is empty.</p>";
  document.getElementById("cartTotal").textContent=money(items.reduce((a,b)=>a+b.qty*b.price,0));
}
function closeCart(){document.getElementById("cartModal").classList.add("hidden");}
function placeOrder(){
  if(!requireLogin()){
    return;
  }
  const items=getCart(); if(!items.length){alert("Cart is empty.");return;}
  const total=items.reduce((a,b)=>a+b.qty*b.price,0);
  const orders=JSON.parse(localStorage.getItem("gh_orders")||"[]");
  orders.push({id:"GH-"+Date.now().toString().slice(-6),customer:localStorage.getItem("gh_user")||"Guest",items,total,status:"Pending"});
  localStorage.setItem("gh_orders",JSON.stringify(orders));
  localStorage.removeItem("gh_cart"); closeCart(); updateCartCount();
  alert("Order placed successfully. Green Harvest Global will contact you.");
}
function logout(){localStorage.removeItem("gh_user");location.href="user-login.html";
 localStorage.removeItem("isLoggedIn");
  alert("Logged out successfully!");
  window.location.href = "index.html";
}

document.querySelectorAll("#categories button").forEach(btn=>{
  btn.addEventListener("click",()=>{
    document.querySelectorAll("#categories button").forEach(b=>b.classList.remove("active"));
    btn.classList.add("active"); activeCategory=btn.dataset.cat; renderProducts();
  });
});
renderProducts();

// Check whether the user is logged in

function isUserLoggedIn() {
    return localStorage.getItem("gh_loggedIn") === "true";
}

// Check login before purchasing

function requireLogin() {
    if (!isUserLoggedIn()) {
        alert("Please Login or Create an Account to purchase products!");

        window.location.href = "user-login.html";
        return false;
    }

    return true;
}

