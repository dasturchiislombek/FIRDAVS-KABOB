

/* =========================================
   FIRDAVS KABOB - JAVASCRIPT
   Website interactions and shopping cart
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. MOBILE NAVIGATION
    // =====================================

    const menuToggle = document.getElementById("menuToggle");
    const navbar = document.getElementById("navbar");

    let mobileMenuOpen = false;

    function updateNavigation() {
        const isMobile = window.matchMedia("(max-width: 768px)").matches;

        if (!isMobile) {
            navbar.hidden = false;
            return;
        }

        navbar.hidden = !mobileMenuOpen;

        menuToggle.setAttribute(
            "aria-expanded",
            String(mobileMenuOpen)
        );

        menuToggle.setAttribute(
            "aria-label",
            mobileMenuOpen ? "Menyuni yopish" : "Menyuni ochish"
        );

        menuToggle.textContent = mobileMenuOpen ? "✕" : "☰";
    }

    if (menuToggle && navbar) {

        updateNavigation();

        menuToggle.addEventListener("click", () => {
            mobileMenuOpen = !mobileMenuOpen;
            updateNavigation();
        });

        navbar.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                mobileMenuOpen = false;
                updateNavigation();
            });
        });

        window.addEventListener("resize", updateNavigation);
    }


    // =====================================
    // 2. MENU CATEGORY FILTER
    // =====================================

    const categoryButtons = document.querySelectorAll(".category-btn");

    const productCards = document.querySelectorAll(".product-card");

    categoryButtons.forEach(button => {

        button.addEventListener("click", () => {

            const selectedCategory = button.dataset.category;

            // Active category
            categoryButtons.forEach(btn => {
                btn.classList.remove("active");
                btn.setAttribute("aria-pressed", "false");
            });

            button.classList.add("active");
            button.setAttribute("aria-pressed", "true");

            // Filter products
            productCards.forEach(card => {

                const productCategory = card.dataset.category;

                const isVisible =
                    selectedCategory === "all" ||
                    selectedCategory === productCategory;

                card.hidden = !isVisible;

            });

        });

    });


    // =====================================
    // 3. SHOPPING CART
    // =====================================

    const CART_STORAGE_KEY = "firdavsKabobCart";

    let cart = [];

    // Load saved cart
    try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);

        if (savedCart) {
            const parsedCart = JSON.parse(savedCart);

            if (Array.isArray(parsedCart)) {
                cart = parsedCart.filter(item =>
                    typeof item.id === "string" &&
                    typeof item.name === "string" &&
                    Number.isInteger(item.quantity) &&
                    item.quantity > 0
                );
            }
        }

    } catch (error) {
        console.error("Savatchani yuklashda xatolik:", error);
    }


    // Save cart
    function saveCart() {

        try {
            localStorage.setItem(
                CART_STORAGE_KEY,
                JSON.stringify(cart)
            );

        } catch (error) {
            console.error("Savatchani saqlashda xatolik:", error);
        }

    }


    // Count products
    function getCartCount() {

        return cart.reduce((total, item) => {
            return total + item.quantity;
        }, 0);

    }


    // =====================================
    // 4. CREATE CART INTERFACE
    // =====================================

    const orderContent = document.querySelector(".order-content");

    const orderButton = orderContent?.querySelector(".btn");

    let cartSummary = document.getElementById("cartSummary");

    if (orderContent && orderButton && !cartSummary) {

        cartSummary = document.createElement("div");
        cartSummary.id = "cartSummary";
        cartSummary.className = "cart-summary";

        cartSummary.setAttribute("aria-live", "polite");

        orderButton.after(cartSummary);

    }


    // =====================================
    // 5. RENDER CART
    // =====================================

    function renderCart() {

        if (!cartSummary) return;

        const totalCount = getCartCount();

        // Update order button
        if (orderButton) {

            orderButton.textContent = totalCount > 0
                ? `Buyurtma berish (${totalCount})`
                : "Buyurtma berish";

        }

        cartSummary.replaceChildren();

        const title = document.createElement("h3");

        title.textContent = `Savatcha (${totalCount} ta mahsulot)`;

        cartSummary.appendChild(title);


        // Empty cart
        if (cart.length === 0) {

            const emptyMessage = document.createElement("p");

            emptyMessage.textContent =
                "Savatchangiz hozircha bo'sh. Menyudan taom tanlang.";

            cartSummary.appendChild(emptyMessage);

            return;
        }


        // Products list
        const productList = document.createElement("ul");

        productList.className = "cart-list";

        cart.forEach(item => {

            const listItem = document.createElement("li");

            listItem.className = "cart-item";

            const productName = document.createElement("span");

            productName.textContent =
                `${item.name} — ${item.quantity} dona`;


            const removeButton = document.createElement("button");

            removeButton.type = "button";

            removeButton.textContent = "O'chirish";

            removeButton.dataset.removeProduct = item.id;

            removeButton.setAttribute(
                "aria-label",
                `${item.name} savatchadan o'chirilsin`
            );

            listItem.appendChild(productName);
            listItem.appendChild(removeButton);

            productList.appendChild(listItem);

        });

        cartSummary.appendChild(productList);


        // Clear cart button
        const clearButton = document.createElement("button");

        clearButton.type = "button";

        clearButton.textContent = "Savatchani tozalash";

        clearButton.className = "clear-cart";

        cartSummary.appendChild(clearButton);

    }


    // =====================================
    // 6. ADD PRODUCT TO CART
    // =====================================

    const addButtons = document.querySelectorAll(".add-to-cart");

    addButtons.forEach(button => {

        button.addEventListener("click", () => {

            const productId = button.dataset.product;

            const productCard = button.closest(".product-card");

            if (!productId || !productCard) return;

            const productName =
                productCard.querySelector("h3")?.textContent.trim();

            const productCategory =
                productCard.dataset.category;

            if (!productName) return;


            // Check existing product
            const existingProduct = cart.find(item =>
                item.id === productId
            );


            if (existingProduct) {

                existingProduct.quantity += 1;

            } else {

                cart.push({
                    id: productId,
                    name: productName,
                    category: productCategory,
                    quantity: 1
                });

            }


            saveCart();
            renderCart();


            // Button animation
            const originalText = button.textContent;

            button.textContent = "✓";

            button.disabled = true;

            setTimeout(() => {
                button.textContent = originalText;
                button.disabled = false;
            }, 600);

        });

    });


    // =====================================
    // 7. REMOVE PRODUCT FROM CART
    // =====================================

    if (cartSummary) {

        cartSummary.addEventListener("click", event => {

            const removeButton = event.target.closest(
                "[data-remove-product]"
            );

            if (removeButton) {

                const productId =
                    removeButton.dataset.removeProduct;

                cart = cart.filter(item =>
                    item.id !== productId
                );

                saveCart();
                renderCart();

                return;
            }


            // Clear entire cart
            if (event.target.closest(".clear-cart")) {

                cart = [];

                saveCart();
                renderCart();

            }

        });

    }


    // =====================================
    // 8. INITIALIZE WEBSITE
    // =====================================

    renderCart();

    console.log("Firdavs Kabob website ishga tushdi!");

});
