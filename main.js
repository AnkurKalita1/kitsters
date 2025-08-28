// main.js - simple cart implementation using localStorage
(function () {
    const CART_KEY = 'kitsters_cart_v1';
  
    // Utilities
    function readCart(){
      try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
      catch(e){ return []; }
    }
    function writeCart(cart){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); updateCartCount(); }
    function updateCartCount(){
      const countEl = document.getElementById('cart-count');
      if(countEl){
        const qty = readCart().reduce((s,i)=>s+i.quantity,0);
        countEl.textContent = qty;
      }
    }
  
    // Product Page: qty controls + add to cart
    const qtyInput = document.getElementById('qty');
    const qtyInc = document.getElementById('qtyInc');
    const qtyDec = document.getElementById('qtyDec');
    if(qtyInc) qtyInc.addEventListener('click', ()=> qtyInput.value = Math.max(1, Number(qtyInput.value)+1));
    if(qtyDec) qtyDec.addEventListener('click', ()=> qtyInput.value = Math.max(1, Number(qtyInput.value)-1));
  
    // image thumbnails
    document.querySelectorAll('.thumb').forEach(btn=>{
      btn.addEventListener('click', (e)=>{
        const src = btn.getAttribute('data-src');
        const main = document.getElementById('mainProductImage');
        if(main && src) main.src = src;
      });
    });
  
    // Tabs
    document.querySelectorAll('.tab').forEach(t=>{
      t.addEventListener('click', ()=>{
        document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));
        t.classList.add('active');
        const tab = t.getAttribute('data-tab');
        document.querySelectorAll('.tab-content').forEach(tc => tc.classList.add('hidden'));
        const show = document.getElementById(tab);
        if(show) show.classList.remove('hidden');
      });
    });
  
    // Add to cart behavior (product page)
    const addForm = document.getElementById('addToCartForm');
    if(addForm){
      addForm.addEventListener('submit', function(e){
        e.preventDefault();
        const qty = Number(document.getElementById('qty').value || 1);
        const product = {
          id: 'KS-GANPATI-01',
          title: document.getElementById('productTitle').textContent.trim(),
          price: 499,
          image: document.getElementById('mainProductImage').src,
          quantity: qty
        };
        const cart = readCart();
        const existing = cart.find(i=>i.id===product.id);
        if(existing){ existing.quantity += qty; }
        else cart.push(product);
        writeCart(cart);
        alert('Added to cart ✅');
      });
  
      // Buy now -> add + go to cart
      const buyNow = document.getElementById('buyNowBtn');
      if(buyNow){
        buyNow.addEventListener('click', ()=>{
          const qty = Number(document.getElementById('qty').value || 1);
          const product = {
            id: 'KS-GANPATI-01',
            title: document.getElementById('productTitle').textContent.trim(),
            price: 499,
            image: document.getElementById('mainProductImage').src,
            quantity: qty
          };
          const cart = readCart();
          const existing = cart.find(i=>i.id===product.id);
          if(existing){ existing.quantity += qty; }
          else cart.push(product);
          writeCart(cart);
          window.location.href = 'cart.html';
        });
      }
    }
  
    // Mobile sticky add
    const sticky = document.getElementById('mobileSticky');
    if(sticky){
      // show sticky on small screens
      function checkSticky(){
        if(window.innerWidth < 900){
          sticky.classList.remove('hidden');
        } else {
          sticky.classList.add('hidden');
        }
      }
      checkSticky();
      window.addEventListener('resize', checkSticky);
  
      const stickyAdd = document.getElementById('stickyAdd');
      if(stickyAdd) stickyAdd.addEventListener('click', ()=>{
        const product = {
          id: 'KS-GANPATI-01',
          title: document.getElementById('productTitle').textContent.trim(),
          price: 499,
          image: document.getElementById('mainProductImage').src,
          quantity: 1
        };
        const cart = readCart();
        const existing = cart.find(i=>i.id===product.id);
        if(existing){ existing.quantity += 1; }
        else cart.push(product);
        writeCart(cart);
        alert('Added to cart ✅');
      });
    }
  
    // CART PAGE: render items and allow qty changes
    function renderCartPage(){
      const container = document.getElementById('cartContainer');
      if(!container) return;
      const cart = readCart();
      container.innerHTML = '';
      if(cart.length === 0){
        container.innerHTML = '<p>Your cart is empty. <a href="index.html">Shop now</a></p>';
        document.getElementById('subtotal').textContent = '₹0';
        document.getElementById('total').textContent = '₹0';
        return;
      }
  
      cart.forEach(item=>{
        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.style.display = 'flex';
        itemEl.style.gap = '12px';
        itemEl.style.marginBottom = '12px';
        itemEl.innerHTML = `
          <img src="${item.image}" alt="${item.title}" style="width:120px;height:100px;object-fit:cover;border-radius:8px">
          <div style="flex:1">
            <h3 style="margin:0 0 6px">${item.title}</h3>
            <div style="color:var(--muted)">Price: ₹${item.price}</div>
            <div style="margin-top:8px;display:flex;gap:8px;align-items:center">
              <button class="qty-btn-cart" data-id="${item.id}" data-op="dec">−</button>
              <span class="qty-val">${item.quantity}</span>
              <button class="qty-btn-cart" data-id="${item.id}" data-op="inc">+</button>
              <button class="remove-item" data-id="${item.id}" style="margin-left:12px;color:#b00;background:none;border:0;cursor:pointer">Remove</button>
            </div>
          </div>
          <div style="font-weight:700;align-self:center">₹${item.price * item.quantity}</div>
        `;
        container.appendChild(itemEl);
      });
  
      // attach handlers
      document.querySelectorAll('.qty-btn-cart').forEach(btn=>{
        btn.addEventListener('click', ()=>{
          const id = btn.getAttribute('data-id');
          const op = btn.getAttribute('data-op');
          const cart = readCart();
          const item = cart.find(i=>i.id === id);
          if(!item) return;
          if(op === 'inc') item.quantity += 1;
          else item.quantity = Math.max(1, item.quantity - 1);
          writeCart(cart);
          renderCartPage();
        });
      });
  
      document.querySelectorAll('.remove-item').forEach(btn=>{
        btn.addEventListener('click', ()=>{
          const id = btn.getAttribute('data-id');
          let cart = readCart();
          cart = cart.filter(i=>i.id !== id);
          writeCart(cart);
          renderCartPage();
        });
      });
  
      // update summary
      const subtotal = cart.reduce((s,i)=>s + i.price * i.quantity, 0);
      document.getElementById('subtotal').textContent = '₹' + subtotal;
      document.getElementById('total').textContent = '₹' + subtotal;
    }
  
    // CHECKOUT PAGE: render summary and place order
    function renderCheckout(){
      const container = document.getElementById('checkoutItems');
      if(!container) return;
      const cart = readCart();
      if(cart.length === 0){
        container.innerHTML = '<p>No items to checkout. <a href="index.html">Shop</a></p>';
        document.getElementById('checkoutTotal').textContent = '₹0';
        return;
      }
      container.innerHTML = cart.map(i => `
        <div style="display:flex;gap:12px;align-items:center;padding:8px 0;border-bottom:1px solid #f1f1f1">
          <img src="${i.image}" alt="${i.title}" style="width:60px;height:48px;object-fit:cover;border-radius:6px">
          <div style="flex:1">
            <div style="font-weight:700">${i.title}</div>
            <div style="color:var(--muted);font-size:13px">${i.quantity} × ₹${i.price}</div>
          </div>
          <div style="font-weight:700">₹${i.quantity * i.price}</div>
        </div>
      `).join('');
      const total = cart.reduce((s,i)=>s + i.price * i.quantity, 0);
      document.getElementById('checkoutTotal').textContent = '₹' + total;
    }
  
    // On checkout submit
    const checkoutForm = document.getElementById('checkoutForm');
    if(checkoutForm){
      checkoutForm.addEventListener('submit', function(e){
        e.preventDefault();
        // simple validation
        const formData = new FormData(checkoutForm);
        if(!formData.get('name') || !formData.get('phone') || !formData.get('address')){
          alert('Please fill shipping info');
          return;
        }
        // simulate order placement
        localStorage.removeItem(CART_KEY);
        updateCartCount();
        const msg = document.getElementById('orderMsg');
        if(msg){
          msg.textContent = 'Order placed successfully! Thank you — your order is being processed.';
          msg.classList.remove('hidden');
        }
        setTimeout(()=> window.location.href = 'index.html', 2200);
      });
    }
  
    // Initialize on load
    document.addEventListener('DOMContentLoaded', function(){
      updateCartCount();
      renderCartPage();
      renderCheckout();
    });
  
  })();
  