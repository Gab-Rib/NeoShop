// =====================================
// NeoShop — Backend Fake + Integração Front
// =====================================

// Base de produtos original
window.initialProducts = [
  {
    title: "Headset Gamer Neo",
    price: 199.90,
    img: "img/headset.jpg",
    desc: "Qualidade sonora imersiva, design confortável e microfone com redução de ruído.",
    features: ["Conector P2 3.5mm", "Compatível com PC/Console", "Iluminação LED azul"]
  },
  {
    title: "Teclado Mecânico Azul",
    price: 349.90,
    img: "img/teclado.jpg",
    desc: "Switches táteis, construção robusta e retroiluminação personalizável.",
    features: ["Layout ABNT2", "Anti-ghosting", "Keycaps PBT"]
  },
  {
    title: "Mouse Óptico Pro",
    price: 129.90,
    img: "img/mouse.jpg",
    desc: "Sensor preciso, leve e confortável para longas sessões.",
    features: ["8000 DPI", "6 botões programáveis", "Cabo trançado"]
  },
  {
    title: "Smartwatch Neo",
    price: 499.90,
    img: "img/smartwatch.jpg",
    desc: "Monitoramento de saúde, notificações e bateria para o dia todo.",
    features: ["Oxímetro", "Resistente à água", "GPS integrado"]
  },
  {
    title: "Caixa de Som Bluetooth",
    price: 219.90,
    img: "img/caixa_som.jpg",
    desc: "Som potente em um corpo compacto. Ideal para viagens.",
    features: ["12h de bateria", "Bluetooth 5.0", "Modo festa"]
  },
  {
    title: "Webcam Full HD",
    price: 159.90,
    img: "img/webcam.jpg",
    desc: "Chamadas nítidas em 1080p com microfone embutido.",
    features: ["Auto foco", "Capa de privacidade", "Clip universal"]
  },
  {
    title: "SSD 1TB NVMe",
    price: 499.90,
    img: "img/ssd.jpg",
    desc: "Velocidade extrema para jogos e edição de vídeo.",
    features: ["Leitura 3500MB/s", "Escrita 3000MB/s", "5 anos de garantia"]
  },
  {
    title: "Notebook Neo 14\"",
    price: 3499.90,
    img: "img/notebook.jpg",
    desc: "Desempenho e portabilidade com tela de 14\" e bateria de longa duração.",
    features: ["Intel i5 / 16GB / 512GB", "Tela IPS 14\"", "Teclado retroiluminado"]
  }
];

// ====== BANCO DE DADOS ======
function getDB() {
  return JSON.parse(localStorage.getItem("ecommerceDB")) || {
    users: [],
    products: [],
    purchases: []
  };
}

function saveDB(db) {
  localStorage.setItem("ecommerceDB", JSON.stringify(db));
}

function ensureProducts() {
  const db = getDB();
  if (!db.products || db.products.length === 0) {
    db.products = window.initialProducts.map((p, i) => ({
      id: Date.now() + i,
      ...p
    }));
    saveDB(db);
  }
}

// ====== USUÁRIOS ======
function registerUser(data) {
  const db = getDB();
  if (db.users.some(u => u.email === data.email))
    return { success: false, message: "Email já cadastrado." };

  if (!/^\d{11}$/.test(data.cpf.replace(/\D/g, "")))
    return { success: false, message: "CPF inválido." };

  const user = { id: Date.now(), ...data };
  db.users.push(user);
  saveDB(db);

  localStorage.setItem("loggedUser", JSON.stringify(user));
  return { success: true, user };
}

function loginUser(email, senha) {
  const db = getDB();
  const user = db.users.find(u => u.email === email && u.senha === senha);

  if (!user) return { success: false, message: "Credenciais inválidas." };

  localStorage.setItem("loggedUser", JSON.stringify(user));
  return { success: true, user };
}

function logout() {
  localStorage.removeItem("loggedUser");
}

function getLoggedUser() {
  return JSON.parse(localStorage.getItem("loggedUser"));
}

// ====== CARRINHO ======
function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function addToCartById(id) {
  const db = getDB();
  const product = db.products.find(p => p.id === id);
  if (!product) return;

  const cart = getCart();
  const existing = cart.find(i => i.id === id);

  if (existing) existing.qty++;
  else cart.push({ ...product, qty: 1 });

  saveCart(cart);
}

function removeFromCart(id) {
  let cart = getCart();
  cart = cart.filter(item => item.id !== id);
  saveCart(cart);
}

function clearCart() {
  localStorage.removeItem("cart");
}

// ====== COMPRA ======
function calcularFrete(cep) {
  if (!cep) return 30;
  const s = cep.replace(/\D/g, "");
  if (s.startsWith("1")) return 20;
  if (s.startsWith("2")) return 25;
  return 30;
}

function finalizePurchase(cartItems, pagamento, cep) {
  const user = getLoggedUser();
  if (!user) return { success: false, message: "Usuário não logado." };

  const db = getDB();

  const subtotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
  const frete = calcularFrete(cep);
  const total = subtotal + frete;

  const purchase = {
    id: Date.now(),
    userId: user.id,
    items: cartItems,
    subtotal,
    frete,
    total,
    pagamento,
    cep,
    date: new Date().toISOString()
  };

  db.purchases.push(purchase);
  saveDB(db);
  clearCart();

  return { success: true, purchase };
}

function getUserHistory() {
  const user = getLoggedUser();
  if (!user) return [];
  const db = getDB();
  return db.purchases.filter(p => p.userId === user.id);
}

// ====== HOME ======
function renderProductsHomepage() {
  const container = document.querySelector("#products-container");
  if (!container) return;

  const db = getDB();
  container.innerHTML = "";

  db.products.forEach(prod => {
    const card = document.createElement("article");
    card.className = "card";

    card.innerHTML = `
      <img src="${prod.img}" onerror="this.src='https://picsum.photos/seed/${prod.id}/600/400'" />
      <div class="card-body">
        <h3 class="card-title">${prod.title}</h3>
        <p class="price">R$ ${prod.price.toFixed(2).replace('.', ',')}</p>
        <div class="card-actions">
          <a href="produto.html?id=${prod.id}" class="btn btn-outline">Ver detalhes</a>
          <button class="btn btn-add" data-id="${prod.id}">Adicionar ao carrinho</button>
        </div>
      </div>
    `;

    container.appendChild(card);
  });

  container.querySelectorAll(".btn-add").forEach(btn => {
    btn.addEventListener("click", e => {
      addToCartById(Number(e.target.dataset.id));
      btn.innerText = "Adicionado!";
      btn.disabled = true;
    });
  });
}

// ====== PRODUTO ======
function loadProductDetail() {
  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id"));

  const db = getDB();
  const prod = db.products.find(p => p.id === id);
  if (!prod) return;

  document.getElementById("product-title").textContent = prod.title;
  document.getElementById("product-price").textContent =
    `R$ ${prod.price.toFixed(2).replace('.', ',')}`;
  document.getElementById("product-desc").textContent = prod.desc;
  document.getElementById("product-image").src = prod.img;

  const list = document.getElementById("features-list");
  list.innerHTML = "";
  prod.features.forEach(f => {
    const li = document.createElement("li");
    li.textContent = f;
    list.appendChild(li);
  });

  const btn = document.getElementById("btn-add");
  if (btn) {
    btn.addEventListener("click", () => {
      addToCartById(id);
      alert("Adicionado ao carrinho!");
    });
  }
}

// ====== CARRINHO ======
function renderCart(containerSelector) {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  const cart = getCart();
  container.innerHTML = "";

  if (cart.length === 0) {
    container.innerHTML = "<p>Carrinho vazio.</p>";
    return;
  }

  cart.forEach(item => {
    const div = document.createElement("div");
    div.className = "cart-item";

    div.innerHTML = `
      <img src="${item.img}" />
      <div>
        <h4>${item.title}</h4>
        <p>R$ ${item.price.toFixed(2).replace('.', ',')} x ${item.qty}</p>
        <button class="remove" data-id="${item.id}">Remover</button>
      </div>
    `;

    container.appendChild(div);
  });

  container.querySelectorAll(".remove").forEach(btn => {
    btn.addEventListener("click", e => {
      removeFromCart(Number(e.target.dataset.id));
      renderCart(containerSelector);
    });
  });
}

// ====== HISTÓRICO ======
function renderHistory(containerSelector) {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  const history = getUserHistory();
  container.innerHTML = history.length === 0
    ? "<p>Nenhuma compra registrada.</p>"
    : "";

  history.forEach(h => {
    const div = document.createElement("div");
    div.className = "history-item";

    div.innerHTML = `
      <h3>Pedido #${h.id}</h3>
      <p>Total: R$ ${h.total.toFixed(2).replace('.', ',')}</p>
      <p>Itens: ${h.items.length}</p>
      <p>Data: ${new Date(h.date).toLocaleString()}</p>
    `;

    container.appendChild(div);
  });
}

// ====== INICIALIZAÇÃO ======
document.addEventListener("DOMContentLoaded", () => {
  ensureProducts();

  if (document.querySelector("#products-container"))
    renderProductsHomepage();

  if (document.querySelector("#cart-container"))
    renderCart("#cart-container");

  if (document.querySelector("#history-container"))
    renderHistory("#history-container");

  // Cadastro
  const cadForm = document.getElementById("form-cadastro");
  if (cadForm) {
    cadForm.addEventListener("submit", e => {
      e.preventDefault();

      const data = {
        nome: document.getElementById("cad-nome").value,
        email: document.getElementById("cad-email").value,
        cpf: document.getElementById("cad-cpf").value,
        endereco: document.getElementById("cad-endereco").value,
        telefone: document.getElementById("cad-telefone").value,
        senha: document.getElementById("cad-senha").value
      };

      const r = registerUser(data);
      if (!r.success) return alert(r.message);

      alert("Cadastro realizado!");
      window.location.href = "index.html";
    });
  }

  // Login
  const loginForm = document.getElementById("form-login");
  if (loginForm) {
    loginForm.addEventListener("submit", e => {
      e.preventDefault();

      const email = document.getElementById("login-email").value;
      const senha = document.getElementById("login-senha").value;

      const r = loginUser(email, senha);
      if (!r.success) return alert(r.message);

      alert("Login efetuado!");
      window.location.href = "index.html";
    });
  }
});
