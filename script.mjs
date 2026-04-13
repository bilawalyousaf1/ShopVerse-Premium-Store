gsap.registerPlugin(ScrollTrigger);

let allProducts = [];
let cartCount = 0;

function renderStars(rating) {
  let html = "";
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(rating)) {
      html += '<span class="star filled">★</span>';
    } else if (i === Math.ceil(rating) && rating % 1 >= 0.5) {
      html += '<span class="star half">★</span>';
    } else {
      html += '<span class="star empty">★</span>';
    }
  }
  return html;
}

function getCategoryLabel(cat) {
  const map = {
    "men's clothing": "Men's Fashion",
    "women's clothing": "Women's Fashion",
    electronics: "Electronics",
    jewelery: "Jewelry",
  };
  return map[cat] || cat;
}

function createCard(product) {
  const card = document.createElement("div");
  card.className = "product-card";
  card.dataset.category = product.category;

  const rating = product.rating?.rate ?? product.rating ?? 4.2;
  const ratingCount =
    product.rating?.count ?? Math.floor(Math.random() * 900 + 100);
  const price =
    typeof product.price === "number"
      ? product.price.toFixed(2)
      : parseFloat(product.price).toFixed(2);
  const title = product.title;
  const image = product.image || product.thumbnail || product.images?.[0] || "";
  const category = product.category;

  card.innerHTML = `
    <div class="card-img-wrap">
      <img src="${image}" alt="${title}" loading="lazy" onerror="this.src='https://via.placeholder.com/200x200?text=Product'">
      <div class="card-badge">NEW</div>
      <button class="card-wishlist">♡</button>
    </div>
    <div class="card-body">
      <p class="card-category">${getCategoryLabel(category)}</p>
      <h3 class="card-title">${title}</h3>
      <div class="card-rating">
        <div class="stars">${renderStars(rating)}</div>
        <span class="rating-count">(${ratingCount})</span>
      </div>
      <div class="card-footer">
        <span class="card-price">$${price}</span>
        <button class="view-details-btn" data-id="${product.id}">View Details</button>
      </div>
    </div>
  `;

  card.querySelector(".view-details-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    openModal(product);
  });

  card.addEventListener("click", () => openModal(product));

  card.querySelector(".card-wishlist").addEventListener("click", (e) => {
    e.stopPropagation();
    const btn = e.currentTarget;
    btn.textContent = btn.textContent === "♡" ? "♥" : "♡";
    btn.style.color = btn.textContent === "♥" ? "#e74c3c" : "";
  });

  return card;
}

function openModal(product) {
  const rating = product.rating?.rate ?? product.rating ?? 4.2;
  const ratingCount =
    product.rating?.count ?? Math.floor(Math.random() * 900 + 100);
  const price =
    typeof product.price === "number"
      ? product.price.toFixed(2)
      : parseFloat(product.price).toFixed(2);
  const image = product.image || product.thumbnail || product.images?.[0] || "";
  const desc =
    product.description ||
    "Premium quality product with excellent craftsmanship and modern design.";

  document.getElementById("modalInner").innerHTML = `
    <div class="modal-img-side">
      <img src="${image}" alt="${product.title}" onerror="this.src='https://via.placeholder.com/300x300?text=Product'">
    </div>
    <div class="modal-info-side">
      <p class="modal-category">${getCategoryLabel(product.category)}</p>
      <h2 class="modal-title">${product.title}</h2>
      <div class="modal-rating">
        <div class="stars">${renderStars(rating)}</div>
        <span class="modal-rating-num">${rating}</span>
        <span class="modal-rating-count">(${ratingCount} reviews)</span>
      </div>
      <div class="modal-price">$${price} <span>inc. tax</span></div>
      <p class="modal-desc">${desc}</p>
      <div class="modal-actions">
        <button class="modal-add-btn" id="modalAddBtn">Add to Cart</button>
        <button class="modal-wish-btn">♡</button>
      </div>
    </div>
  `;

  document.getElementById("modalAddBtn").addEventListener("click", () => {
    cartCount++;
    document.getElementById("cartCount").textContent = cartCount;
    gsap.from("#cartCount", { scale: 1.8, duration: 0.3, ease: "back.out(2)" });
    closeModal();
  });

  document.getElementById("modalOverlay").classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  document.getElementById("modalOverlay").classList.remove("open");
  document.body.style.overflow = "";
}

document.getElementById("modalClose").addEventListener("click", closeModal);

document.getElementById("modalOverlay").addEventListener("click", (e) => {
  if (e.target === document.getElementById("modalOverlay")) closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

function animateCards(cards) {
  cards.forEach((card, i) => {
    gsap.fromTo(
      card,
      { opacity: 0, y: 40, scale: 0.96 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.55,
        delay: (i % 8) * 0.07,
        ease: "power3.out",
        scrollTrigger: {
          trigger: card,
          start: "top 92%",
          toggleActions: "play none none none",
        },
      },
    );
  });
}

function renderProducts(products) {
  const grid = document.getElementById("productsGrid");
  grid.innerHTML = "";

  if (products.length === 0) {
    grid.innerHTML =
      '<div class="loading-state"><p>No products found.</p></div>';
    return;
  }

  const fragment = document.createDocumentFragment();
  products.forEach((p) => {
    const card = createCard(p);
    fragment.appendChild(card);
  });
  grid.appendChild(fragment);

  animateCards(grid.querySelectorAll(".product-card"));
}

async function fetchProducts() {
  const grid = document.getElementById("productsGrid");
  grid.innerHTML =
    '<div class="loading-state"><div class="spinner"></div><p>Loading amazing products...</p></div>';

  try {
    const res = await fetch("https://fakestoreapi.com/products");
    if (!res.ok) throw new Error("Fakestoreapi failed");
    const data = await res.json();
    const base = data;
    allProducts = [];
    for (let i = 0; i < 5; i++) {
      base.forEach((p) => {
        allProducts.push({ ...p, id: p.id + "_" + i });
      });
    }
    allProducts = allProducts.slice(0, 100);
    renderProducts(allProducts);
  } catch {
    try {
      const res = await fetch(
        "https://dummyjson.com/products?limit=100&skip=0",
      );
      if (!res.ok) throw new Error("dummyjson failed");
      const data = await res.json();
      allProducts = data.products.map((p) => ({
        ...p,
        image: p.thumbnail,
        price: p.price,
        rating: {
          rate: p.rating,
          count: p.reviews?.length ?? Math.floor(Math.random() * 800 + 100),
        },
        description: p.description,
        category:
          p.category === "smartphones" ||
          p.category === "laptops" ||
          p.category === "tablets"
            ? "electronics"
            : p.category === "mens-shirts" ||
                p.category === "mens-shoes" ||
                p.category === "mens-watches"
              ? "men's clothing"
              : p.category === "womens-dresses" ||
                  p.category === "womens-shoes" ||
                  p.category === "womens-watches" ||
                  p.category === "womens-bags" ||
                  p.category === "womens-jewellery" ||
                  p.category === "tops"
                ? "women's clothing"
                : p.category === "sunglasses" || p.category === "fragrances"
                  ? "jewelery"
                  : p.category,
      }));
      renderProducts(allProducts);
    } catch {
      grid.innerHTML =
        '<div class="loading-state"><p>Failed to load products. Please refresh.</p></div>';
    }
  }
}

document.getElementById("filterBar").addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;

  document
    .querySelectorAll(".filter-btn")
    .forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");

  gsap.from(btn, { scale: 0.9, duration: 0.3, ease: "back.out(2)" });

  const cat = btn.dataset.cat;
  const filtered =
    cat === "all"
      ? allProducts
      : allProducts.filter(
          (p) => p.category === cat || p.category?.includes(cat),
        );

  const grid = document.getElementById("productsGrid");
  gsap.to(grid, {
    opacity: 0,
    y: 10,
    duration: 0.2,
    onComplete: () => {
      renderProducts(filtered);
      gsap.to(grid, { opacity: 1, y: 0, duration: 0.3 });
    },
  });
});

document.getElementById("hamburger").addEventListener("click", function () {
  this.classList.toggle("active");
  document.getElementById("navLinks").classList.toggle("open");
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    document.getElementById("hamburger").classList.remove("active");
    document.getElementById("navLinks").classList.remove("open");
  });
});

function initAnimations() {
  gsap.to(".navbar", {
    y: 0,
    duration: 0.9,
    ease: "power3.out",
    delay: 0.1,
  });

  const heroTl = gsap.timeline({ delay: 0.3 });
  heroTl
    .to(".hero-bg-text", { opacity: 1, duration: 0.8, ease: "power2.out" }, 0)
    .to(".hero-content", { opacity: 1, duration: 0 }, 0)
    .from(
      ".hero-tag",
      { y: 24, opacity: 0, duration: 0.6, ease: "power3.out" },
      0.2,
    )
    .from(
      ".hero-title",
      { y: 40, opacity: 0, duration: 0.7, ease: "power3.out" },
      0.35,
    )
    .from(
      ".hero-subtitle",
      { y: 30, opacity: 0, duration: 0.6, ease: "power3.out" },
      0.5,
    )
    .from(
      ".hero-btns",
      { y: 20, opacity: 0, duration: 0.55, ease: "power3.out" },
      0.65,
    )
    .to(".hero-visual", { opacity: 1, duration: 0 }, 0.3)
    .from(
      ".c1",
      { scale: 0.3, opacity: 0, duration: 1, ease: "back.out(1.5)" },
      0.3,
    )
    .from(
      ".c2",
      { scale: 0.3, opacity: 0, duration: 0.9, ease: "back.out(1.5)" },
      0.5,
    )
    .from(
      ".c3",
      { scale: 0, opacity: 0, duration: 0.7, ease: "back.out(2)" },
      0.65,
    )
    .from(".fc1", { x: 30, opacity: 0, duration: 0.6, ease: "power3.out" }, 0.8)
    .from(
      ".fc2",
      { x: -30, opacity: 0, duration: 0.6, ease: "power3.out" },
      0.9,
    )
    .to(
      ".hero-scroll-hint",
      { opacity: 1, duration: 0.6, ease: "power2.out" },
      1.1,
    );

  gsap.to([".c1", ".c2"], {
    y: -18,
    duration: 3.5,
    ease: "sine.inOut",
    yoyo: true,
    repeat: -1,
    stagger: 0.5,
  });

  gsap.to(".c3", {
    rotation: 360,
    duration: 18,
    ease: "none",
    repeat: -1,
  });

  gsap.to(".fc1", {
    y: -10,
    duration: 2.5,
    ease: "sine.inOut",
    yoyo: true,
    repeat: -1,
  });

  gsap.to(".fc2", {
    y: 10,
    duration: 3,
    ease: "sine.inOut",
    yoyo: true,
    repeat: -1,
  });

  ScrollTrigger.create({
    trigger: ".stats-strip",
    start: "top 85%",
    onEnter: () => {
      gsap.to(".stats-strip", { opacity: 1, duration: 0 });
      gsap.from(".stat-item", {
        y: 30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.12,
        ease: "power3.out",
      });
      gsap.from(".stat-num", {
        textContent: 0,
        duration: 1.5,
        ease: "power2.out",
        snap: { textContent: 1 },
        stagger: 0.1,
      });
    },
  });

  ScrollTrigger.create({
    trigger: ".section-header",
    start: "top 85%",
    onEnter: () => {
      gsap.to(".section-header", { opacity: 1, duration: 0 });
      gsap.from(".section-header > *", {
        y: 30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.12,
        ease: "power3.out",
      });
    },
  });

  ScrollTrigger.create({
    trigger: ".filter-bar",
    start: "top 90%",
    onEnter: () => {
      gsap.to(".filter-bar", { opacity: 1, duration: 0 });
      gsap.from(".filter-btn", {
        y: 20,
        opacity: 0,
        duration: 0.4,
        stagger: 0.08,
        ease: "back.out(1.5)",
      });
    },
  });

  ScrollTrigger.create({
    trigger: ".banner-section",
    start: "top 80%",
    onEnter: () => {
      gsap.to(".banner-section", { opacity: 1, duration: 0 });
      gsap.from(".banner-tag", {
        y: 20,
        opacity: 0,
        duration: 0.5,
        ease: "power3.out",
      });
      gsap.from(".banner-title", {
        y: 30,
        opacity: 0,
        duration: 0.6,
        delay: 0.1,
        ease: "power3.out",
      });
      gsap.from(".banner-feat", {
        y: 40,
        opacity: 0,
        duration: 0.6,
        stagger: 0.12,
        delay: 0.25,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".banner-features",
          start: "top 85%",
        },
      });
    },
  });

  ScrollTrigger.create({
    trigger: ".footer",
    start: "top 90%",
    onEnter: () => {
      gsap.to(".footer", { opacity: 1, duration: 0 });
      gsap.from(".footer-brand", {
        y: 30,
        opacity: 0,
        duration: 0.6,
        ease: "power3.out",
      });
      gsap.from(".footer-links-group", {
        y: 30,
        opacity: 0,
        duration: 0.5,
        stagger: 0.1,
        delay: 0.15,
        ease: "power3.out",
      });
      gsap.from(".footer-newsletter", {
        y: 30,
        opacity: 0,
        duration: 0.5,
        delay: 0.4,
        ease: "power3.out",
      });
      gsap.from(".footer-bottom", {
        opacity: 0,
        duration: 0.5,
        delay: 0.6,
        ease: "power2.out",
      });
    },
  });

  let lastScrollY = window.scrollY;
  const navbar = document.getElementById("navbar");
  window.addEventListener("scroll", () => {
    const currentScrollY = window.scrollY;
    if (currentScrollY > lastScrollY && currentScrollY > 80) {
      navbar.style.transform = "translateY(-100%)";
      navbar.style.transition = "transform 0.4s ease";
    } else {
      navbar.style.transform = "translateY(0)";
    }
    lastScrollY = currentScrollY;

    if (currentScrollY > 60) {
      navbar.style.background = "rgba(248, 244, 239, 0.97)";
    } else {
      navbar.style.background = "rgba(248, 244, 239, 0.85)";
    }
  });
}

initAnimations();
fetchProducts();
