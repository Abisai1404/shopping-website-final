

// This is the new code block to replace the old one:
// ======= GLOBAL PRODUCTS ARRAY (Now populated by fetch) =======
let products = [];
    
// ======= ASYNCHRONOUSLY FETCH AND DISPLAY PRODUCTS (New Logic) =======
// PASTE THIS NEW CODE HERE (This defines three new functions and the initial call)

// ======= ASYNCHRONOUSLY FETCH PRODUCTS (Function 1) =======
const productList = document.getElementById("productList");

async function fetchProducts() {
    try {
        const response = await fetch('/api/products');
        const fetchedProducts = await response.json();
        products = fetchedProducts;
    } catch (error) {
        console.error('Failed to fetch products:', error);
        if (productList) {
            productList.innerHTML = '<p style="color: red;">Could not load products. Check server status.</p>';
        }
    }
}

// ======= RENDER PRODUCTS (Function 2 - Reusable rendering) =======
function renderProducts(productsToRender) {
    if (!productList) return;

    productList.innerHTML = ""; // Clear existing products

    productsToRender.forEach(p => {
        const div = document.createElement("div");
        div.className = "product";
        
        div.innerHTML = `
          <img src="${p.image}" alt="${p.name}" class="product-img">
          <h3>${p.name}</h3>
          <p>Price: $${p.price}</p>
          <button onclick="addToCart(${p.id})">Add to Cart</button>
        `;

        productList.appendChild(div);
    });
}

// ======= SORT AND RENDER FUNCTION (Function 3 - Called by the HTML selector) =======
function sortAndRenderProducts(sortOption) {
    let sortedProducts = [...products]; // Create a copy of the global array

    if (sortOption === "price_asc") {
        sortedProducts.sort((a, b) => a.price - b.price);
    } else if (sortOption === "price_desc") {
        sortedProducts.sort((a, b) => b.price - a.price);
    } 

    renderProducts(sortedProducts);
}
// ======= FILTER PRODUCTS BY CATEGORY (New Function) =======
// ======= FILTER PRODUCTS BY CATEGORY (New & Improved Function) =======
function filterProducts(category) {
    let productsToFilter = [...products];

    // 1. Apply Filtering
    if (category !== 'all') {
        productsToFilter = productsToFilter.filter(p => p.category === category);
    }
    
    // 2. Clear Search (UX Improvement)
    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
        searchInput.value = '';
    }

    // 3. Apply Current Sort Setting to the Filtered List
    const sortOption = document.getElementById('sortSelector').value;
    let productsToRender = [...productsToFilter]; // Start with filtered list

    if (sortOption === "price_asc") {
        productsToRender.sort((a, b) => a.price - b.price);
    } else if (sortOption === "price_desc") {
        productsToRender.sort((a, b) => b.price - a.price);
    } 

    // 4. Render the Final List
    renderProducts(productsToRender);
}

// 5. Update the existing sortAndRenderProducts function slightly
//    to ensure it only sorts the currently displayed filtered list. 
//    (No change needed if you just call renderProducts(sortedProducts) inside sortAndRenderProducts)

    

// ======= INITIAL CALL ON PAGE LOAD (Replaces the old initial function call) =======
async function initialLoad() {
    await fetchProducts(); // Fetch data and populate the global 'products' array
    sortAndRenderProducts('default'); // Render the products in default order
}

if (productList) {
    initialLoad();
}
// ======= SEARCH BAR FILTER (The Original Logic) =======
const searchInput = document.getElementById("searchInput");

if (searchInput && productList) {
  searchInput.addEventListener("input", () => {
    const term = searchInput.value.toLowerCase();
    // This selects all product cards that are currently in the DOM
    const cards = productList.querySelectorAll(".product");

    cards.forEach(card => {
      const name = card.querySelector("h3").textContent.toLowerCase();
      // Show or hide the card based on the search term
      card.style.display = name.includes(term) ? "block" : "none";
    });
  });
}

// ======= ADD TO CART WITH QUANTITY =======
function addToCart(id) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  const product = products.find(p => p.id === id);

  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  alert("Added to cart ✅");
  updateCartCount();
}

// ======= CART PAGE ELEMENTS =======
const cartItems = document.getElementById("cartItems");
const totalPrice = document.getElementById("totalPrice");

// ======= UPDATE PRODUCT QUANTITY =======
function updateQuantity(id, newQuantity) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  
  // Ensure quantity is not negative
  if (newQuantity < 1) {
    // If quantity is set to 0, remove the item entirely
    removeFromCart(id);
    return;
  }

  // Find the item and update its quantity
  cart = cart.map(item => 
    item.id === id ? { ...item, quantity: newQuantity } : item
  );

  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
  updateCartCount();
}
// ======= RENDER CART (CART.HTML) =======
function renderCart() {
  if (!cartItems || !totalPrice) return;

  const cart = JSON.parse(localStorage.getItem("cart")) || [];

  cartItems.innerHTML = "";
  let total = 0;

  cart.forEach(item => {
    const div = document.createElement("div");
    div.className = "cart-item";

    const itemTotal = item.price * item.quantity;
    total += itemTotal;

    // Inside the renderCart function, replace the div.innerHTML assignment:

    div.innerHTML = `
      <div>
        <strong>${item.name}</strong><br>
        $${item.price} × 
        <input 
            type="number" 
            value="${item.quantity}" 
            min="1" 
            style="width: 50px; text-align: center;" 
            onchange="updateQuantity(${item.id}, parseInt(this.value))"
        >
        = $${itemTotal}
      </div>
      <button onclick="removeFromCart(${item.id})">Remove</button>
    `;

    cartItems.appendChild(div);
  });

  totalPrice.textContent = "Total: $" + total;
}

// ======= REMOVE SINGLE PRODUCT =======
function removeFromCart(id) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart = cart.filter(item => item.id !== id);
  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
  updateCartCount();
}

// ======= CLEAR WHOLE CART =======
function clearCart() {
  localStorage.setItem("cart", JSON.stringify([]));
  renderCart();
  updateCartCount();
}

// ======= UPDATE CART COUNT BADGE =======
function updateCartCount() {
  const cartCountSpan = document.getElementById("cartCount");
  if (!cartCountSpan) return;

  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCountSpan.textContent = count;
}

function checkout() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  // read customer form values
  const name = document.getElementById("customerName")?.value.trim();
  const email = document.getElementById("customerEmail")?.value.trim();
  const address = document.getElementById("customerAddress")?.value.trim();
  const phone = document.getElementById("customerPhone")?.value.trim();

  if (!name || !email || !address) {
    alert("Please fill in name, email and address.");
    return;
  }

  // calculate total
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // 1) create / find customer, then 2) save order
  fetch("/api/customers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, address, phone })
  })
    .then(res => res.json())
    .then(customerData => {
      const customerId = customerData.customerId;

      return fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cart, total, customerId })
      });
    })
    .then(res => res.json())
    .then(orderData => {
      alert(`Order placed successfully! Order ID: ${orderData.orderId}`);
      clearCart();
      // optional: clear form
      document.getElementById("customerName").value = "";
      document.getElementById("customerEmail").value = "";
      document.getElementById("customerAddress").value = "";
      document.getElementById("customerPhone").value = "";
    })
    .catch(err => {
      console.error("Error placing order:", err);
      alert("There was an error placing your order.");
    });
}


// ======= INITIAL CALLS ON PAGE LOAD =======
renderCart();
updateCartCount();
