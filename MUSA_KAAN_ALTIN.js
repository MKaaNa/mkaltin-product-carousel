(function () {
  'use strict';

  const DATA_URL = "https://gist.githubusercontent.com/sevindi/8bcbde9f02c1d4abe112809c974e1f49/raw/9bf93b58df623a9b16f1db721cd0a7a539296cf0/products.json";
  const CACHE_KEY = "carousel_products_cache";
  const FAVORITE_KEY = "carousel_favorites";
  const TITLE_TEXT = "Beğenebileceğinizi düşündüklerimiz";

  function isHomePage() {
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical && canonical.href.includes("e-bebek.com") && location.pathname === "/") {
      return true;
    }
    if (location.hostname === "www.e-bebek.com" && (location.pathname === "/" || location.pathname === "")) {
      return true;
    }
    return false;
  }

  function readFavorites() {
    try {
      let raw = localStorage.getItem(FAVORITE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
      return [];
    } catch (e) {
      return [];
    }
  }

  function saveFavorites(list) {
    localStorage.setItem(FAVORITE_KEY, JSON.stringify(list));
  }

  async function loadProducts() {
    const stored = localStorage.getItem(CACHE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {}
    }
    try {
      const res = await fetch(DATA_URL);
      if (!res.ok) throw new Error("Fetch failed " + res.status);
      let data = await res.json();
      if (!Array.isArray(data)) {
        data = Object.values(data);
      }
      localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      return data;
    } catch (e) {
      return [];
    }
  }

  function heartSvg(active) {
    if (active) {
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="#f28e00"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 6.01 4.01 4 6.5 4c1.54 0 3.04.99 3.57 2.36h.87C13.46 4.99 14.96 4 16.5 4 18.99 4 21 6.01 21 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
    } else {
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="1.5"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 6.01 4.01 4 6.5 4c1.54 0 3.04.99 3.57 2.36h.87C13.46 4.99 14.96 4 16.5 4 18.99 4 21 6.01 21 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
    }
  }

  function renderCard(item, favs) {
    const card = document.createElement("div");
    card.className = "card";
    card.setAttribute("data-url", item.url);
    card.setAttribute("data-id", item.id);

    if (Math.random() < 0.2) {
      const badge = document.createElement("div");
      badge.className = "bestseller-badge";
      badge.innerText = "EN ÇOK SATAN";
      card.appendChild(badge);
    }

    const favBtn = document.createElement("button");
    favBtn.className = "fav-btn";
    favBtn.innerHTML = heartSvg(favs.includes(item.id));

    const imgBox = document.createElement("div");
    imgBox.className = "image-box";

    const img = document.createElement("img");
    img.setAttribute("src", item.img);
    img.setAttribute("alt", item.name);
    img.setAttribute("loading", "lazy");

    imgBox.appendChild(img);

    const title = document.createElement("h3");
    title.className = "product-name";
    title.innerText = item.brand + " - " + item.name;

    let priceBox = document.createElement("div");
    priceBox.className = "price-box";

    if (item.original_price && item.original_price > item.price) {
      const discount = Math.round((1 - item.price / item.original_price) * 100);

      const oldPrice = document.createElement("div");
      oldPrice.className = "old-price";
      oldPrice.innerText = item.original_price.toFixed(2) + " TL";

      const row = document.createElement("div");
      row.className = "new-price-row";

      const newPrice = document.createElement("span");
      newPrice.className = "new-price";
      newPrice.innerText = item.price.toFixed(2) + " TL";

      const discountEl = document.createElement("span");
      discountEl.className = "discount";
      discountEl.innerText = "%" + discount;

      row.appendChild(newPrice);
      row.appendChild(discountEl);

      priceBox.appendChild(oldPrice);
      priceBox.appendChild(row);
    } else {
      const newPrice = document.createElement("div");
      newPrice.className = "new-price";
      newPrice.innerText = item.price.toFixed(2) + " TL";
      priceBox.appendChild(newPrice);
    }

    const stars = document.createElement("div");
    stars.className = "stars";

    const s1 = document.createElement("span");
    s1.innerText = "☆";
    stars.appendChild(s1);

    const s2 = document.createElement("span");
    s2.innerText = "☆";
    stars.appendChild(s2);

    const s3 = document.createElement("span");
    s3.innerText = "☆";
    stars.appendChild(s3);

    const s4 = document.createElement("span");
    s4.innerText = "☆";
    stars.appendChild(s4);

    const s5 = document.createElement("span");
    s5.innerText = "☆";
    stars.appendChild(s5);

    const cartBtn = document.createElement("button");
    cartBtn.className = "cart-btn";
    cartBtn.innerText = "Sepete Ekle";

    card.appendChild(favBtn);
    card.appendChild(imgBox);
    card.appendChild(title);
    card.appendChild(priceBox);
    card.appendChild(stars);
    card.appendChild(cartBtn);

    card.addEventListener("click", function (e) {
      if (e.target.closest(".fav-btn") || e.target.closest(".cart-btn")) {
        return;
      }
      window.open(item.url, "_blank");
    });

    favBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      let favList = readFavorites();
      const idx = favList.indexOf(item.id);
      if (idx === -1) {
        favList.push(item.id);
      } else {
        favList.splice(idx, 1);
      }
      saveFavorites(favList);
      favBtn.innerHTML = heartSvg(favList.includes(item.id));
    });

    cartBtn.addEventListener("click", function (e) {
      e.stopPropagation();
    });

    return card;
  }

  function renderCarousel(productList) {
    const old = document.querySelector(".carousel-container");
    if (old) {
      old.remove();
    }

    const favs = readFavorites();

    let target = document.querySelector("eb-product-carousel")
      || document.querySelector("eb-hero-banner-carousel")
      || document.querySelector(".stories-container")
      || document.querySelector("main")
      || document.body;

    const container = document.createElement("div");
    container.className = "carousel-container";

    const title = document.createElement("div");
    title.className = "carousel-title";

    const h2 = document.createElement("h2");
    h2.innerText = TITLE_TEXT;

    title.appendChild(h2);

    const track = document.createElement("div");
    track.className = "carousel-track";

    for (let i = 0; i < productList.length; i++) {
      const product = productList[i];
      const card = renderCard(product, favs);
      track.appendChild(card);
    }

    const prevBtn = document.createElement("button");
    prevBtn.className = "nav-btn prev";

    const nextBtn = document.createElement("button");
    nextBtn.className = "nav-btn next";

    container.appendChild(title);
    container.appendChild(prevBtn);
    container.appendChild(track);
    container.appendChild(nextBtn);

    target.after(container);

    prevBtn.addEventListener("click", function () {
      track.scrollBy({ left: -track.clientWidth, behavior: "smooth" });
    });

    nextBtn.addEventListener("click", function () {
      track.scrollBy({ left: track.clientWidth, behavior: "smooth" });
    });
  }

  function addStyles() {
    if (document.getElementById("carousel-style")) {
      return;
    }
    const css = `
      .carousel-container {
        max-width: 1200px;
      }
      .carousel-container {
        margin: 30px auto;
      }
      .carousel-container {
        background: #fff;
      }
      .carousel-container {
        border-radius: 20px;
      }
      .carousel-container {
        padding: 20px;
      }
      .carousel-container {
        box-shadow: 0 4px 15px rgba(0,0,0,.1);
      }
      .carousel-container {
        position: relative;
      }

      .carousel-title {
        background: #fef6eb;
      }
      .carousel-title {
        padding: 20px;
      }
      .carousel-title {
        border-radius: 15px;
      }
      .carousel-title {
        margin-bottom: 15px;
      }
      .carousel-title {
        color: #f28e00;
      }
      .carousel-title {
        font-weight: 700;
      }
      .carousel-title {
        font-size: 24px;
      }

      .carousel-track {
        display: flex;
      }
      .carousel-track {
        overflow: hidden;
      }
      .carousel-track {
        gap: 15px;
      }

      .card {
        flex: 0 0 240px;
      }
      .card {
        border: 1px solid #eee;
      }
      .card {
        border-radius: 10px;
      }
      .card {
        padding: 10px;
      }
      .card {
        display: flex;
      }
      .card {
        flex-direction: column;
      }
      .card {
        position: relative;
      }
      .card:hover {
        box-shadow: 0 2px 10px rgba(0,0,0,.1);
      }

      .fav-btn {
        position: absolute;
      }
      .fav-btn {
        top: 10px;
      }
      .fav-btn {
        right: 10px;
      }
      .fav-btn {
        background: #fff;
      }
      .fav-btn {
        border-radius: 50%;
      }
      .fav-btn {
        border: none;
      }
      .fav-btn {
        width: 40px;
      }
      .fav-btn {
        height: 40px;
      }
      .fav-btn {
        cursor: pointer;
      }

      .image-box {
        height: 180px;
      }
      .image-box {
        display: flex;
      }
      .image-box {
        align-items: center;
      }
      .image-box {
        justify-content: center;
      }
      .image-box {
        margin-bottom: 10px;
      }

      .image-box img {
        max-width: 100%;
      }
      .image-box img {
        max-height: 100%;
      }
      .image-box img {
        object-fit: contain;
      }

      .product-name {
        font-size: 15px;
      }
      .product-name {
        color: #333;
      }
      .product-name {
        margin: 8px 0;
      }
      .product-name {
        height: 40px;
      }
      .product-name {
        overflow: hidden;
      }

      .price-box {
        margin-top: auto;
      }

      .old-price {
        text-decoration: line-through;
      }
      .old-price {
        color: #999;
      }
      .old-price {
        font-size: 14px;
      }

      .new-price {
        font-size: 18px;
      }
      .new-price {
        font-weight: 600;
      }
      .new-price {
        color: #333;
      }

      .discount {
        background: #00a651;
      }
      .discount {
        color: #fff;
      }
      .discount {
        font-size: 13px;
      }
      .discount {
        font-weight: 600;
      }
      .discount {
        padding: 2px 6px;
      }
      .discount {
        border-radius: 6px;
      }
      .discount {
        display: inline-block;
      }
      .discount {
        margin-left: 8px;
      }

      .cart-btn {
        margin-top: 12px;
      }
      .cart-btn {
        padding: 10px;
      }
      .cart-btn {
        border-radius: 20px;
      }
      .cart-btn {
        border: none;
      }
      .cart-btn {
        background: #fff7ec;
      }
      .cart-btn {
        color: #f28e00;
      }
      .cart-btn {
        font-weight: 600;
      }
      .cart-btn {
        cursor: pointer;
      }
      .cart-btn {
        font-size: 14px;
      }

      .nav-btn {
        position: absolute;
      }
      .nav-btn {
        top: 50%;
      }
      .nav-btn {
        transform: translateY(-50%);
      }
      .nav-btn {
        width: 50px;
      }
      .nav-btn {
        height: 50px;
      }
      .nav-btn {
        border-radius: 50%;
      }
      .nav-btn {
        border: none;
      }
      .nav-btn {
        cursor: pointer;
      }
      .nav-btn {
        box-shadow: 0 2px 5px rgba(0,0,0,0.1);
      }
      .nav-btn {
        background-color: #fef6eb;
      }
      .nav-btn:hover {
        background-color: #fff;
      }
      .nav-btn:hover {
        border: 1px solid #f28e00;
      }

      .prev {
        left: -65px;
      }
      .prev {
        background: url("https://cdn06.e-bebek.com/assets/svg/prev.svg") no-repeat center;
      }

      .next {
        right: -65px;
      }
      .next {
        background: url("https://cdn06.e-bebek.com/assets/svg/next.svg") no-repeat center;
      }

      .bestseller-badge {
        position: absolute;
      }
      .bestseller-badge {
        top: 10px;
      }
      .bestseller-badge {
        left: 10px;
      }
      .bestseller-badge {
        background: #009FE3;
      }
      .bestseller-badge {
        color: #fff;
      }
      .bestseller-badge {
        font-size: 10px;
      }
      .bestseller-badge {
        font-weight: 700;
      }
      .bestseller-badge {
        width: 60px;
      }
      .bestseller-badge {
        height: 60px;
      }
      .bestseller-badge {
        border-radius: 50%;
      }
      .bestseller-badge {
        display: flex;
      }
      .bestseller-badge {
        align-items: center;
      }
      .bestseller-badge {
        justify-content: center;
      }
      .bestseller-badge {
        text-align: center;
      }
      .bestseller-badge {
        line-height: 1.2;
      }
      .bestseller-badge {
        padding: 4px;
      }
      .bestseller-badge {
        box-sizing: border-box;
      }

      .stars {
        color: #ddd;
      }
      .stars {
        font-size: 14px;
      }
      .stars {
        margin-top: 6px;
      }

      @media(max-width:992px){
        .card{ flex:0 0 200px; }
      }
      @media(max-width:768px){
        .card{ flex:0 0 160px; }
        .carousel-title{ font-size:20px; }
      }
      @media(max-width:576px){
        .card{ flex:0 0 140px; }
        .carousel-title{ font-size:16px; }
      }
    `;
    const style = document.createElement("style");
    style.id = "carousel-style";
    style.innerHTML = css;
    document.head.appendChild(style);
  }

  (async function init() {
    if (!isHomePage()) {
      console.log("wrong page");
      return;
    }
    addStyles();
    const productList = await loadProducts();
    renderCarousel(productList);
  })();

})();
