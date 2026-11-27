(() => {
  "use strict";

  const root = document.querySelector("#consult-form");

  if (!root || typeof catalog === "undefined") {
    console.error("Load this update after the existing Rola script.");
    return;
  }

  const E = escapeHTML;

  /* VISUAL REFRESH */

  const style = document.createElement("style");

  style.textContent = `
    .hero {
      display: block;
      min-height: 0;
      max-width: 1000px;
      margin: auto;
      padding: 90px 0 70px;
      text-align: center;
    }

    .hero h1 {
      font-size: clamp(72px, 9vw, 128px);
      line-height: .92;
      margin: 28px 0;
    }

    .hero .hero-copy {
      max-width: 520px;
      margin: 25px auto;
      line-height: 1.85;
    }

    .hero .small { margin: 12px auto; }
    .hero-art { display: none; }

    .hero .eyebrow::before {
      content: "";
      display: block;
      width: 32px;
      height: 1px;
      background: var(--olive);
      margin: 0 auto 25px;
    }

    .product-art {
      height: 270px;
      background: white;
      isolation: isolate;
    }

    .product-art img {
      width: 100%;
      height: 100%;
      max-height: 270px;
      padding: 30px;
      object-fit: contain;
      transition: transform .6s var(--ease);
    }

    .product-card:hover .product-art img {
      transform: scale(1.035);
    }

    .product-card {
      display: flex;
      flex-direction: column;
      background: var(--paper);
    }

    .product-body {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .product-body h3 { min-height: 62px; }
    .save-button {
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      line-height: 1;
      font-family: Arial, sans-serif;
      font-size: 23px;
    }
    .save-button[aria-pressed="true"] {
      color: #C43746;
      background: #FFFBF4D9;
      border-color: #FFFBF4;
    }

    .product-match {
      padding: 12px 14px;
      background: #D8CFBC40;
      border-radius: 5px;
      font-size: 13px;
      line-height: 1.7;
    }

    .brand-link {
      display: inline-flex;
      justify-content: center;
      margin-top: auto;
      padding: 12px 15px;
      border: 1px solid var(--line);
      border-radius: 5px;
      text-decoration: none;
      font-size: 14px;
      transition: background .25s;
    }

    .brand-link:hover { background: #D8CFBC65; }

    .product-body details { margin: 15px 0 20px; }

    .product-tools {
      display: flex;
      flex-wrap: wrap;
      gap: 15px;
      margin-top: 12px;
    }

    .product-tools button { font-size: 13px; }

    .personal-label {
      display: block;
      margin: 18px 0 8px;
      font-size: 14px;
    }

    .personal-input,
    .product-note {
      width: 100%;
      padding: 13px;
      border: 1px solid var(--line);
      border-radius: 6px;
      background: transparent;
      color: var(--ink);
      font: inherit;
    }

    .product-note {
      min-height: 85px;
      margin-top: 10px;
      resize: vertical;
      font-size: 14px;
    }

    .consent {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      margin-top: 22px;
      color: var(--olive);
      font-size: 13px;
      line-height: 1.7;
    }

    .consent input {
      margin-top: 5px;
      accent-color: var(--ink);
    }

    .photo-fallback {
      padding: 30px;
      text-align: center;
      color: var(--olive);
      font-size: 14px;
    }

    .photo-credit {
      color: var(--olive);
      font-size: 12px;
    }

    .summary .reset-hidden {
      padding: 8px 14px;
      border: 1px solid var(--line);
      border-radius: 30px;
      background: none;
      color: var(--olive);
      font-size: 13px;
    }

    #shelf h2 { margin-top: 20px; }
    .empty { grid-column: 1 / -1; }

    @media (max-width: 650px) {
      .hero { padding: 65px 0 45px; }
      .hero h1 { font-size: 78px; }
      .product-body h3 { min-height: 0; }
    }
  `;

  document.head.append(style);

  document.querySelector(".hero-art")?.remove();

  document.querySelector(".hero h1").innerHTML =
    "Beauty that<br>feels like <em>you.</em>";

  document.querySelector(".hero-copy").textContent =
    "We value what you value. Let’s understand what you enjoy, " +
    "what you’re looking for, and what you’d rather leave behind.";

  /* PRODUCT PHOTOS AND OFFICIAL LINKS
     Images are externally hosted and can change or block embedding.
     Some photos come from retailer listings; credits appear on cards.
  */

  const media = {
    s1: [
      "https://www.cerave.com/skincare/cleansers/hydrating-facial-cleanser",
      "https://africa.cerave.com/en/-/media/Project/Loreal/BrandSites/CeraVe/Master/US/Product/cleansers/Gallery/Hydrating-Cleanser-angle-420X420-v1.png",
      "CeraVe"
    ],
    s2: [
      "https://www.cetaphil.com/products/product-categories/all-cleansers/cetaphil-gentle-skin-cleanser/302990110227.html",
      "https://www.cetaphil.com/dw/image/v2/bggn_prd/on/demandware.static/-/Sites-galderma-us-m-catalog/default/dw554054cc/302990100624/GSC-RESIZE-1.2X.png?q=85&sh=900&sm=fit&sw=900",
      "Cetaphil"
    ],
    s3: [
      "https://www.cerave.com/skincare/moisturizers/moisturizing-cream",
      "https://media.ulta.com/i/ulta/2541604?fmt=auto&h=800&w=800",
      "Ulta Beauty"
    ],
    s4: [
      "https://www.vanicream.com/product/vanicream-daily-facial-moisturizer",
      "https://www.vanicream.com/dynamic-media/product/images/refreshed_dfm-carton-and-tube-front.jpg?gravity=center&k=lRSmLS6C%2BvvTjGkDhqaZPw&v=galleryMedia",
      "Vanicream"
    ],
    s5: [
      "https://theordinary.com/en-us/hyaluronic-acid-2-b5-serum-with-ceramides-100637.html",
      "https://theordinary.com/dw/image/v2/BFKJ_PRD/on/demandware.static/-/Sites-deciem-master/default/dw67286abd/Images/products/The%20Ordinary/ord-hyaluronic-acid-2pct-B5-30ml-Clr-Acu.png?sh=800&sm=fit&sw=800",
      "The Ordinary"
    ],
    m1: [
      "https://www.lorealparisusa.com/makeup/face/foundation-makeup/true-match-super-blendable-makeup",
      "https://www.lorealparisusa.com/-/media/project/loreal/brand-sites/oap/americas/us/products/makeup/face/foundation-makeup/true-match-super-blendable-makeup/n1-soft-ivory-neutral/n1-light/071249671870_t1-v2.png",
      "L’Oréal Paris"
    ],
    m2: [
      "https://www.maybelline.com/face-makeup/foundation-makeup/fit-me-matte-poreless-foundation",
      "https://www.maybelline.com/-/media/project/loreal/brand-sites/mny/americas/us/face-makeup/foundation/fit-me-matte-poreless-foundation/new-swatches/maybelline-foundation-fit-me-matte-poreless-334-warm-sun-41554539639-t.jpg?ch=562&cw=375&cx=0&cy=0&hash=703BECD197425CB58F9AD413E1AFD50B&rev=f1762ffc8d2240a380a8d9997cba0965",
      "Maybelline"
    ],
    m3: [
      "https://www.maybelline.com/eye-makeup/mascara/lash-sensational-washable-mascara",
      "https://www.farmacosmo.it/1919782-large_default/lash-sensational-full-fan-effect-mascara-volumizzante-very-black-186815.jpg",
      "Farmacosmo"
    ],
    m4: [
      "https://www.clinique.com/products/almost-lipstick-in-black-honey-pink-honey-and-nude-honey?shade=Black+Honey",
      "https://www.clinique.com/cdn/shop/files/cl_sku_635906_3000x3000_0.png?format=webp&v=1795712836&width=800",
      "Clinique"
    ],
    b1: [
      "https://www.dove.com/us/en/p/sensitive-body-wash.html/00011111396494-dove-new-theme-two",
      "https://assets.unileversolutions.com/v1/92273268.png",
      "Dove"
    ],
    b2: [
      "https://www.cerave.com/skincare/moisturizers/daily-moisturizing-lotion",
      "https://media.ulta.com/i/ulta/2559602?fmt=auto&h=600&w=600",
      "Ulta Beauty"
    ],
    b3: [
      "https://www.eucerinus.com/products/advanced-repair/eucerin-smoothing-repair-dry-skin-lotion",
      "https://cdn.mafrservices.com/sys-master-root/h09/hf7/27442283872286",
      "Carrefour"
    ],
    h1: [
      "https://www.vanicream.com/product/free-and-clear-shampoo",
      "https://www.vanicream.com/dynamic-media/product/images/1000x1000-0012-shampoo-12oz-front-1053-ret.jpg?gravity=center&k=Qo6X4tSkI1FmwZ70YBPtCg&v=galleryMedia",
      "Vanicream"
    ],
    h2: [
      "https://www.vanicream.com/product/free-and-clear-conditioner",
      "https://www.vanicream.com/dynamic-media/product/images/conditioner-12oz-front-1309-ret.jpg?gravity=center&k=eYiJ4bd%2BPW41720I15DOmw&v=galleryMedia",
      "Vanicream"
    ],
    h3: [
      "https://www.moroccanoil.com/products/moroccanoil-treatment-original",
      "https://www.moroccanoil.com/cdn/shop/files/153_TREATMENT_ORIGINAL_100mL_v3.jpg?v=1774983361&width=1000",
      "Moroccanoil"
    ],
    f1: [
      "https://www.dolcegabbana.com/en-us/beauty/perfumes-for-her/light-blue/new-lb-edt-50ml---158057971188185.html",
      "https://www.dolcegabbana.com/dw/image/v2/BKDB_PRD/on/demandware.static/-/Sites-15/default/dw8a77087f/images/zoom/VT01JMVT000_9V000_0.jpg?sh=944&sw=740",
      "Dolce & Gabbana"
    ],
    f2: [
      "https://www.marcjacobs.com/us-en/daisy-eau-de-toilette-50-ml/31655513027-000.html",
      "https://media.marcjacobs.com/match/Product_Style_Code/31655513027/NRF/000/Sequence/MAIN/",
      "Marc Jacobs"
    ],
    f3: [
      "https://store.billieeilish.com/products/eilish-eau-de-parfum",
      "https://store.billieeilish.com/cdn/shop/files/Eilish_9_1.0oz.png?v=1795633296&width=1000",
      "Billie Eilish"
    ]
  };

  /* DESCRIPTIVE PERSONALIZATION
     These editorial tags are not clinical compatibility claims.
  */

  const tags = {
    s1: ["light"],
    s2: ["rich"],
    s3: ["rich"],
    s4: ["light"],
    s5: ["light"],
    m1: ["natural", "medium"],
    m2: ["matte", "medium"],
    m3: ["volume"],
    m4: ["sheer"],
    b1: [],
    b2: ["light"],
    b3: ["light"],
    h1: [],
    h2: ["detangle"],
    h3: ["shine", "detangle"],
    f1: ["citrus"],
    f2: ["floral"],
    f3: ["vanilla"]
  };

  const careQuestions = {
    skincare: [
      "What kind of texture do you enjoy?",
      [
        ["any", "No preference"],
        ["light", "Lightweight"],
        ["rich", "Creamy or rich"]
      ]
    ],
    makeup: [
      "What look are you drawn to?",
      [
        ["any", "Open to exploring"],
        ["natural", "Natural finish"],
        ["matte", "Matte finish"],
        ["sheer", "Sheer lip color"],
        ["volume", "Fuller-looking lashes"]
      ]
    ],
    body: [
      "How do you like body care to feel?",
      [
        ["any", "No preference"],
        ["light", "Lightweight"],
        ["rich", "Rich and creamy"]
      ]
    ],
    hair: [
      "What would you like from your routine?",
      [
        ["any", "Open to exploring"],
        ["detangle", "Easier detangling"],
        ["shine", "More shine"]
      ]
    ],
    fragrance: [
      "Which notes draw you in?",
      [
        ["any", "Open to exploring"],
        ["citrus", "Citrus"],
        ["floral", "Floral"],
        ["vanilla", "Vanilla"]
      ]
    ]
  };

  let personal = {
    name: "",
    remember: false,
    notes: {},
    hidden: []
  };

  let accountController = null;
  preferences.care ||= 'any';
  function storePersonal() {
    accountController?.schedule();
    return true;
  }

  function greet() {
    document.querySelector(".hero .eyebrow").textContent =
      personal.name
        ? `A space for you, ${personal.name}`
        : "Your space for considered beauty";
  }

  greet();

  /* UPGRADED CONSULTATION */

  document.querySelector("#consult")
    .removeEventListener("cancel", rememberStep);

  // Cloning removes the previous three-step form listeners.
  const fresh = root.cloneNode(true);
  root.replaceWith(fresh);

  rememberStep = function () {
    const data = new FormData(
      document.querySelector("#consult-form")
    );

    if (
      step === 0 &&
      categories[data.get("category")] &&
      preferences.category !== data.get("category")
    ) {
      preferences.category = data.get("category");
      preferences.type = "Any";
      preferences.care = "any";
    }

    if (step === 1 && data.has("type")) {
      preferences.type = data.get("type");
    }

    if (step === 2 && data.has("care")) {
      preferences.care = data.get("care");
    }

    if (step === 3) {
      preferences.budget = Number(data.get("budget"));


    }
  };

  document.querySelector("#consult")
    .addEventListener("cancel", rememberStep);

  renderStep = function (moveFocus = false) {
    document.querySelector("#step-count").textContent =
      `Step ${step + 1} of 4`;

    document.querySelector(".progress").innerHTML =
      Array.from({ length: 4 }, (_, index) =>
        `<span class="${index <= step ? "active" : ""}"></span>`
      ).join("");

    document.querySelector("#back").style.visibility =
      step ? "visible" : "hidden";

    document.querySelector("#next").textContent =
      step === 3 ? "See your edit" : "Continue";

    let html = "";

    if (step === 0) {
      html = `
        <h2 id="question-title" tabindex="-1">
          What would you like to explore?
        </h2>
        <p>We’ll shape the next questions around your choice.</p>
        ${radioOptions(
          "category",
          Object.entries(categories).map(([key, item]) =>
            [key, item.name]
          ),
          preferences.category
        )}
      `;
    }

    if (step === 1) {
      html = `
        <h2 id="question-title" tabindex="-1">
          Let’s find your ${
            categories[preferences.category].name.toLowerCase()
          } starting point.
        </h2>
        <p>Choose a product type, or leave room to explore.</p>
        ${radioOptions(
          "type",
          [
            ["Any", "Open to exploring"],
            ...categories[preferences.category].types.map(type =>
              [type, type]
            )
          ],
          preferences.type
        )}
      `;
    }

    if (step === 2) {
      const question = careQuestions[preferences.category];

      html = `
        <h2 id="question-title" tabindex="-1">
          ${E(question[0])}
        </h2>
        <p>
          We’ll give matching descriptions more weight
          and explain any gaps.
        </p>
        ${radioOptions("care", question[1], preferences.care)}
        <p class="small">
          These are appearance and texture preferences,
          not a skin diagnosis or allergy check.
        </p>
      `;
    }

    if (step === 3) {
      html = `
        <h2 id="question-title" tabindex="-1">
          Make yourself comfortable.
        </h2>
        <p>A budget that works for you. Your profile is already personal.</p>

        <div class="budget">
          <output id="budget-value" for="budget">
            $${preferences.budget}
          </output>
        </div>

        <label class="small" for="budget">
          Maximum per product · USD · estimated catalog prices
        </label>

        <input id="budget" name="budget" type="range"
          min="5" max="150" value="${preferences.budget}">

        <div class="range-labels">
          <span>$5</span><span>$150</span>
        </div>

        <p class="small">Your preferences save to your signed-in account. You can change your name and profile photo from Your profile.</p>
      `;
    }

    const element = document.querySelector("#step");
    element.innerHTML = html;

    element.classList.remove("enter");
    void element.offsetWidth;
    element.classList.add("enter");

    document.querySelector("#budget")
      ?.addEventListener("input", event => {
        document.querySelector("#budget-value").textContent =
          `$${event.target.value}`;
      });

    if (moveFocus) {
      document.querySelector("#question-title").focus();
    }
  };

  begin = function (category, refining = false) {
    if (!accountController?.ready()) {
      if (accountController) accountController.request(() => begin(category, refining));
      else notify('Sign-in is connecting. Please try again in a moment.');
      return;
    }
    if (category && category !== preferences.category) {
      preferences.category = category;
      preferences.type = "Any";
      preferences.care = "any";
    }

    step = category || refining ? 1 : 0;
    renderStep();

    document.querySelector("#consult").showModal();
    document.querySelector("#question-title").focus();
  };

  document.querySelector("#close-consult")
    .addEventListener("click", () => {
      rememberStep();
      document.querySelector("#consult").close();
    });

  document.querySelector("#back")
    .addEventListener("click", () => {
      rememberStep();
      step--;
      renderStep(true);
    });

  fresh.addEventListener("submit", event => {
    event.preventDefault();
    rememberStep();

    if (step < 3) {
      step++;
      renderStep(true);
      return;
    }

    storePersonal();
    greet();
    renderResults();

    document.querySelector("#consult").close();

    document.querySelector("#result-title").focus({
      preventScroll: true
    });

    document.querySelector("#results").scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth"
    });
  });

  function matchesPreference(product) {
    return preferences.care !== "any" &&
      (tags[product.id] || []).includes(preferences.care);
  }

  function preferenceLabel() {
    return careQuestions[preferences.category][1]
      .find(choice => choice[0] === preferences.care)?.[1]
      || "Open to exploring";
  }

  /* PRODUCT CARDS */

  productCard = function (product, index) {
    const item = media[product.id];
    const isSaved = saved.includes(product.id);

    const related = product.category === preferences.category;

    const reason = related && matchesPreference(product)
      ? `Its catalog description matches your preference: ${
          preferenceLabel().toLowerCase()
        }.`
      : "Compare its description with what you enjoy; " +
        "a personal fit has not been established.";

    return `
      <article class="product-card"
        style="--delay:${index * 60}ms">

        <div class="product-art">
          <img
            src="${E(item[1])}"
            alt="${E(product.brand + " " + product.name)}"
            loading="lazy"
            decoding="async"
            referrerpolicy="no-referrer"
          >

          <span class="photo-fallback" hidden>
            Photo unavailable. View the product at the brand below.
          </span>

          <button
            class="save-button"
            data-save="${product.id}"
            aria-label="${isSaved ? "Remove" : "Save"} ${E(product.name)}"
            aria-pressed="${isSaved}">
            ${isSaved ? "♥" : "♡"}
          </button>
        </div>

        <div class="product-body">
          <span class="brand">${E(product.brand)}</span>
          <h3>${E(product.name)}</h3>

          <p class="product-meta">
            ${E(product.type)} · Est. $${product.price}
          </p>

          <p class="product-match">${E(reason)}</p>

          <details>
            <summary>Why it’s here, and what to check</summary>

            <p>
              In your edit, category, product type, budget,
              and your hidden-product list are filters.
              A matching texture, finish, or note description
              ranks a candidate higher; lower price breaks ties.
              Your name does not affect ranking.
            </p>

            <p>
              ${
                related &&
                preferences.care !== "any" &&
                !matchesPreference(product)
                  ? "We do not have a matching description for your chosen preference. "
                  : ""
              }
              These editorial descriptions are not proof of
              tolerability, effectiveness, or shade suitability.
              Confirm the exact formula and size with the brand;
              photos may show another size or shade.
            </p>

            ${
              product.id === "b3"
                ? `<p>
                    The manufacturer includes an AHA sun-sensitivity
                    warning. Read the current instructions and
                    warnings on the brand page.
                  </p>`
                : ""
            }

            <p class="photo-credit">
              Photo source: ${E(item[2])}.
              External image hosts receive a request when photos load.
            </p>
          </details>

          <a
            class="brand-link"
            href="${E(item[0])}"
            target="_blank"
            rel="noopener noreferrer">
            View at brand
            <span class="small">&nbsp; (new tab)</span>
          </a>

          <div class="product-tools">
            <button class="text-button"
              data-hide="${product.id}">
              Not for me
            </button>
          </div>

          <details>
            <summary>Your experience with this product</summary>

            <label class="small" for="note-${product.id}">
              What did you like or want to change?
              Avoid adding private health details.
            </label>

            <textarea
              class="product-note"
              id="note-${product.id}"
              maxlength="1000"
              placeholder="Texture, finish, scent, wear…">${
                E(
                  typeof personal.notes[product.id] === "string"
                    ? personal.notes[product.id]
                    : ""
                )
              }</textarea>

            <button type="button" class="text-button"
              data-note="${product.id}">
              Save my note
            </button>

            <p class="small">
              ${
                personal.remember
                  ? "Saved to your account after sync succeeds."
                  : "Changes are queued for your account."
              }
              Notes are for your reference and do not
              train a model or change rankings.
            </p>
          </details>
        </div>
      </article>
    `;
  };

  /* PERSONAL EDIT */

  renderResults = function () {
    const products = catalog
      .filter(product =>
        product.category === preferences.category &&
        (
          preferences.type === "Any" ||
          product.type === preferences.type
        ) &&
        product.price <= preferences.budget &&
        !personal.hidden.includes(product.id)
      )
      .sort((a, b) =>
        Number(matchesPreference(b)) -
        Number(matchesPreference(a)) ||
        a.price - b.price
      );

    document.querySelector("#results").hidden = false;

    document.querySelector("#result-title").textContent =
      personal.name
        ? `${personal.name}, this is your edit.`
        : "Your personal edit.";

    const matchingCount = products.filter(matchesPreference).length;

    document.querySelector("#result-description").textContent =
      preferences.care === "any"
        ? "Your selected category, product type, and budget set the boundaries. " +
          "Lower-priced candidates appear first."
        : `${matchingCount} candidate${
            matchingCount === 1 ? " has" : "s have"
          } a catalog description matching your preference. ` +
          "We show those first, with any gaps explained.";

    document.querySelector("#summary").innerHTML = [
      categories[preferences.category].name,
      preferences.type === "Any"
        ? "Open to exploring"
        : preferences.type,
      preferenceLabel(),
      `Up to $${preferences.budget}`
    ].map(text => `<span>${E(text)}</span>`).join("") +
      (
        personal.hidden.length
          ? `<button class="reset-hidden" data-restore>
              Restore hidden products
            </button>`
          : ""
      );

    document.querySelector("#products").innerHTML =
      products.length
        ? products.map(productCard).join("")
        : `<div class="empty">
            Your preferences are valid; our starter catalog is small.
            No candidates meet these filters right now.
            Refine your edit or restore hidden products to explore more.
          </div>`;

    const note = document.querySelector("#results > p.small");

    if (note) {
      note.textContent =
        "Estimated US prices, not live quotes. Sizes and formulas vary. " +
        "Official links are optional references; shop wherever you prefer. " +
        "No affiliate parameters are added.";
    }
  };

  // Align selected labels with the linked variants.
  Object.assign(catalog.find(product => product.id === "s5"), {
    name: "Hyaluronic Acid 2% + B5 (with Ceramides) · 30 mL",
    price: 10
  });

  Object.assign(catalog.find(product => product.id === "h3"), {
    name: "Treatment Original · 100 mL",
    price: 50
  });

  Object.assign(catalog.find(product => product.id === "f1"), {
    price: 116
  });

  Object.assign(catalog.find(product => product.id === "f2"), {
    price: 112
  });

  Object.assign(catalog.find(product => product.id === "m2"), {
    price: 12
  });

  Object.assign(catalog.find(product => product.id === "m3"), {
    price: 14
  });

  /* PRIVACY AND PRODUCT FEEDBACK */

  const shelfInfo = document.querySelector("#shelf > p.small");

  if (shelfInfo) {
    shelfInfo.textContent =
      "Your shelf and notes belong to your signed-in account. Photos load from external brand or retailer servers.";
  }

  const forget = document.createElement("button");
  forget.type = "button";
  forget.className = "text-button";
  forget.style.marginLeft = "20px";
  forget.textContent = "Reset preferences and notes";

  document.querySelector("#shelf").append(forget);

  forget.addEventListener("click", () => {
    if (!confirm(
      "Reset your preferences, notes, and hidden products? " +
      "Saved shelf products are managed separately."
    )) return;

    personal = {
      name: personal.name,
      remember: true,
      notes: {},
      hidden: []
    };

    preferences = {
      category: "skincare",
      type: "Any",
      care: "any",
      budget: 40
    };

    const stored = storePersonal();

    greet();
    document.querySelector("#results").hidden = true;
    renderShelf();

    if (stored) notify("Reset queued for account sync.");
  });

  // Keep a useful product card if an external photo fails.
  document.addEventListener("error", event => {
    if (!event.target.matches?.(".product-art img")) return;

    event.target.hidden = true;

    const fallback = event.target.nextElementSibling;
    if (fallback) fallback.hidden = false;
  }, true);

  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;

    if (button.dataset.hide) {
      if (!personal.hidden.includes(button.dataset.hide)) {
        personal.hidden.push(button.dataset.hide);
      }

      storePersonal();

      if (!document.querySelector("#results").hidden) {
        renderResults();
      }

      if (document.querySelector("#shelf").open) {
        notify(
          "Hidden from discovery. Remove its heart separately " +
          "if you want it off your shelf."
        );
      } else {
        document.querySelector("#result-title").focus({
          preventScroll: true
        });

        notify("Hidden from your edit. You can restore it above.");
      }
    }

    if (button.hasAttribute("data-restore")) {
      personal.hidden = [];
      storePersonal();
      renderResults();

      document.querySelector("#result-title").focus({
        preventScroll: true
      });

      notify("Hidden products restored.");
    }

    if (button.dataset.note) {
      const input = button.closest(".product-body")
        .querySelector(".product-note");

      personal.notes[button.dataset.note] =
        input.value.slice(0, 1000);

      if (storePersonal()) {
        notify(
          personal.remember
            ? "Note queued for account sync."
            : "Note queued for account sync."
        );
      }
    }
  });

  const story = document.querySelector(".story > div:last-child");

  if (story) {
    story.innerHTML = `
      <p>
        Your edit should reflect how you want a product to look,
        feel, and fit your day. The consultation adapts to your
        category, and you can refine your answers at any time.
      </p>
      <p>
        Keep a shelf, record what you enjoy, and hide what you’d
        rather leave behind. We’ll explain the descriptive
        preferences behind each shortlist.
      </p>
      <p class="small">
        This pilot uses editorial matching rules, not a clinically
        validated model. Notes do not alter rankings.
        We don’t infer allergies, diagnose skin, or predict
        individual reactions. Scientific validation and a larger
        verified catalog remain next steps.
      </p>
    `;
  }
  /* REAL ACCOUNTS: Supabase email codes, private profiles and photos. */
  const accountDialog=document.createElement('dialog');
  accountDialog.id='rola-account';
  accountDialog.setAttribute('aria-labelledby','account-title');
  document.body.append(accountDialog);
  const accountButton=document.createElement('button');
  accountButton.type='button';accountButton.className='text-button';accountButton.textContent='Sign in';
  document.querySelector('header nav').append(accountButton);
  const accountStyle=document.createElement('style');
  accountStyle.textContent=`
  #rola-account{width:min(580px,calc(100% - 24px))}
  #rola-account h2{font-size:44px;margin-top:25px}
  #rola-account label{display:block;font-size:14px;margin:18px 0 8px}
  #rola-account input:not([type=checkbox]){width:100%;padding:13px;border:1px solid var(--line);border-radius:6px;font:inherit;background:transparent;color:var(--ink)}
  #rola-account .primary{margin-top:22px}
  #rola-account .account-actions{display:flex;flex-wrap:wrap;gap:18px;margin-top:20px;align-items:center}
  #rola-account .account-photo{width:80px;height:80px;border-radius:50%;object-fit:cover;background:var(--bone);display:block;margin:20px 0}
  #rola-account .account-status{font-size:14px;line-height:1.7;color:var(--olive)}
  #rola-account .account-error{color:#A42C39}
  #rola-account fieldset{padding:0;border:0;margin:0;min-width:0}
  #rola-account .photo-consent{display:flex;align-items:flex-start;gap:10px;font-size:13px;line-height:1.7}
  #rola-account .photo-consent input{margin-top:5px;accent-color:var(--ink)}
  #rola-account button:disabled{opacity:.55;cursor:wait}
  @media(max-width:650px){header nav{gap:15px;flex-wrap:wrap}}
  `;
  document.head.append(accountStyle);
  const projectURL='https://phwpvifscntqlvpghgbm.supabase.co';
  const publishableKey='sb_publishable_qIeRtUDL1OUupJyxviT59w_nq2kvk0V';
  let client=null,user=null,profile=null,loadPromise=null,loaded=false;
  let pendingStart=null,email='',sent=false,authBusy=false,epoch=0;
  let pendingPhoto=null,previewURL=null,saveTimer=null,saveChain=Promise.resolve();
  let cloudMessage='Connecting…',connectionError='';
  const defaultPreferences=()=>({category:'skincare',type:'Any',care:'any',budget:40});
  function report(message,error=false){
    const target=accountDialog.querySelector('#account-status');
    if(target){target.textContent=message;target.classList.toggle('account-error',error);}
  }
  function snapshot(){return JSON.parse(JSON.stringify({preferences,saved,notes:personal.notes,hidden:personal.hidden}));}
  function resetState(){
    personal={name:'',remember:true,notes:{},hidden:[]};
    preferences=defaultPreferences();saved=[];updateCount();greet();
    document.querySelector('#results').hidden=true;
    document.querySelector('#products').replaceChildren();
    document.querySelector('#shelf-products').replaceChildren();
    if(document.querySelector('#shelf').open)document.querySelector('#shelf').close();
    if(document.querySelector('#consult').open)document.querySelector('#consult').close();
  }
  function hydrate(row){
    resetState();personal.name=row.display_name;
    const s=row.settings||{},p=s.preferences||{};
    if(categories[p.category]){
      preferences.category=p.category;
      preferences.type=categories[p.category].types.includes(p.type)?p.type:'Any';
      preferences.care=careQuestions[p.category][1].some(x=>x[0]===p.care)?p.care:'any';
      if(Number.isFinite(p.budget))preferences.budget=Math.min(150,Math.max(5,p.budget));
    }
    if(Array.isArray(s.saved))saved=[...new Set(s.saved)].filter(id=>catalog.some(p=>p.id===id));
    if(Array.isArray(s.hidden))personal.hidden=s.hidden.filter(id=>catalog.some(p=>p.id===id));
    if(s.notes&&typeof s.notes==='object')for(const p of catalog){if(typeof s.notes[p.id]==='string')personal.notes[p.id]=s.notes[p.id].slice(0,1000);}
    updateCount();greet();
  }
  function queueSave(){
    if(!user||!profile||!loaded)return;
    cloudMessage='Changes waiting to sync…';
    clearTimeout(saveTimer);saveTimer=setTimeout(()=>flushSettings().catch(()=>{}),450);
  }
  async function flushSettings(){
    clearTimeout(saveTimer);
    if(!user||!profile||!loaded)return;
    const id=user.id,version=epoch,data=snapshot();
    const task=saveChain.catch(()=>{}).then(async()=>{
      if(version!==epoch||user?.id!==id)return;
      cloudMessage='Saving…';
      const result=await client.from('rola_profiles').update({settings:data}).eq('id',id).select('id').single();
      if(version!==epoch)return;
      if(result.error){cloudMessage='Not synced. Open your profile and choose Retry sync.';report(cloudMessage,true);notify(cloudMessage);throw result.error;}
      profile.settings=data;cloudMessage='Saved to your account.';report(cloudMessage);
    });
    saveChain=task;return task;
  }
  function clearPreview(){if(previewURL)URL.revokeObjectURL(previewURL);previewURL=null;pendingPhoto=null;}
  function header(){return '<div class="modal-header"><span class="eyebrow">Your personal Rola</span><button type="button" class="close" data-account-close aria-label="Close account">×</button></div>';}
  function renderAccount(){
    clearPreview();
    if(!client){accountDialog.innerHTML=header()+'<h2 id="account-title">A moment for you.</h2><p class="account-status" id="account-status" role="status"></p><button class="secondary" type="button" data-connect>Retry connection</button>';report(connectionError||'Connecting to sign-in…',!!connectionError);return;}
    if(!loaded){accountDialog.innerHTML=header()+'<h2 id="account-title">A moment for you.</h2><p class="account-status" id="account-status" role="status"></p><button class="secondary" type="button" data-reload>Retry loading profile</button>';report(connectionError||'Loading your profile…',!!connectionError);return;}
    if(!user){
      accountDialog.innerHTML=header()+`<h2 id="account-title">Make Rola yours.</h2><p class="section-description">Sign in or create an account with a verification link sent to your email. No password to remember.</p><form id="email-form"><label for="account-email">Email address</label><input id="account-email" type="email" autocomplete="email" maxlength="254" required value="${E(email)}"><button class="primary" type="submit">${sent?'Send another email':'Continue with email'}</button></form>${sent?'<form id="code-form"><label for="account-code">If your email includes a code, enter it here</label><input id="account-code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" maxlength="10" required><button class="primary" type="submit">Verify and continue</button></form>':''}<p class="small">You’ll stay signed in on this browser until you sign out. Only use this on a device you trust.</p><p class="account-status" id="account-status" role="status"></p>`;
      return;
    }
    accountDialog.innerHTML=header()+`<h2 id="account-title">${profile?'Your space, your details.':'Let’s start with you.'}</h2><p class="small">Signed in as ${E(user.email||'your account')}</p><form id="profile-form"><fieldset><label for="account-name">What should we call you?</label><input id="account-name" maxlength="40" autocomplete="given-name" required value="${E(profile?.display_name||'')}"><img class="account-photo" id="account-photo" alt="Your profile photo" hidden><label for="account-file">Profile photo (optional)</label><input id="account-file" type="file" accept="image/jpeg,image/png,image/webp"><p class="small">JPG, PNG or WebP, up to 3 MB. Uploaded photos are resized and re-encoded. This is a profile picture, not a skin scan.</p><label class="photo-consent"><input type="checkbox" id="account-photo-consent"><span>If I select a photo, I agree to store it privately in my Rola account. It will not be used for skin analysis or model training.</span></label><button class="primary" type="submit">${profile?'Save profile':'Create my profile'}</button></fieldset></form><div class="account-actions">${profile?'<button class="text-button" type="button" data-edit-preferences>Edit beauty preferences</button><button class="text-button" type="button" data-sync>Retry sync</button>':''}${profile?.avatar_path?'<button class="text-button" type="button" data-remove-photo>Remove photo</button>':''}<button class="text-button" type="button" data-sign-out>Sign out</button></div><p class="account-status" id="account-status" role="status"></p>`;
    report(profile?cloudMessage:'A name is all you need. Your photo is optional.');
    if(profile?.avatar_path)showPrivatePhoto(profile.avatar_path);
  }
  async function showPrivatePhoto(path){
    const version=epoch;
    const result=await client.storage.from('rola-avatars').createSignedUrl(path,120);
    const image=accountDialog.querySelector('#account-photo');
    if(version!==epoch||!image||pendingPhoto)return;
    if(result.error){report('Your saved photo could not load. You can retry by reopening your profile.',true);return;}
    image.src=result.data.signedUrl;image.hidden=false;
  }
  function openAccount(continuation=null){
    if(continuation)pendingStart=continuation;
    renderAccount();if(!accountDialog.open)accountDialog.showModal();
  }
  function ready(){return !!(client&&loaded&&user&&profile?.display_name);}
  accountController={ready,request:openAccount,schedule:queueSave};
  persistShelf=function(){queueSave();return true;};
  accountButton.addEventListener('click',()=>openAccount());
  document.addEventListener('click',e=>{
    const button=e.target.closest('#open-shelf,[data-save],#clear-shelf');
    if(button&&!ready()){
      e.preventDefault();e.stopImmediatePropagation();
      openAccount(()=>{if(button.id==='open-shelf'){renderShelf();document.querySelector('#shelf').showModal();}});
    }
  },true);
  function busy(value){
    authBusy=value;accountDialog.querySelectorAll('button').forEach(b=>b.disabled=value);
    const field=accountDialog.querySelector('fieldset');if(field)field.disabled=value;
  }
  function afterProfile(){
    accountButton.textContent='Your profile';accountDialog.close();clearPreview();
    const start=pendingStart;pendingStart=null;if(start)start();
  }
  async function loadUser(session){
    const id=session?.user?.id||null;
    if(user?.id===id&&loadPromise)return loadPromise;
    if(user?.id===id&&loaded)return;
    const version=++epoch;loaded=false;user=session?.user||null;profile=null;
    clearTimeout(saveTimer);resetState();accountButton.textContent=user?'Your profile':'Sign in';
    if(!user){loaded=true;loadPromise=null;if(accountDialog.open)renderAccount();return;}
    loadPromise=(async()=>{
      const result=await client.from('rola_profiles').select('id,display_name,settings,avatar_path').eq('id',id).maybeSingle();
      if(version!==epoch)return;
      if(result.error){connectionError='Your profile could not load. Check the Supabase SQL setup and your connection.';throw result.error;}
      connectionError='';profile=result.data;loaded=true;cloudMessage='Saved to your account.';
      if(profile)hydrate(profile);
      if(!profile){renderAccount();if(!accountDialog.open)accountDialog.showModal();}
      else if(accountDialog.open){if(pendingStart)afterProfile();else renderAccount();}
    })();
    try{await loadPromise;}finally{if(version===epoch)loadPromise=null;}
  }
  async function connect(){
    connectionError='';
    try{
      if(!client){
        const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/+esm');
        client=createClient(projectURL,publishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
        client.auth.onAuthStateChange((event,session)=>{
          if(event==='SIGNED_OUT'||session?.user?.id!==user?.id){
            setTimeout(()=>loadUser(session).catch(()=>{if(accountDialog.open)renderAccount();notify('Your account could not load. Open your profile to retry.');}),0);
          }
        });
      }
      const result=await client.auth.getSession();if(result.error)throw result.error;
      await loadUser(result.data.session);if(accountDialog.open)renderAccount();
    }catch(error){connectionError=connectionError||'Sign-in could not connect. Check your connection, Supabase project, and email settings.';if(accountDialog.open)renderAccount();}
  }
  accountDialog.addEventListener('cancel',e=>{if(authBusy){e.preventDefault();return;}pendingStart=null;clearPreview();});
  accountDialog.addEventListener('close',()=>clearPreview());
  accountDialog.addEventListener('click',async e=>{
    const b=e.target.closest('button');if(!b||authBusy)return;
    if(b.hasAttribute('data-account-close')){pendingStart=null;accountDialog.close();return;}
    if(b.hasAttribute('data-connect')||b.hasAttribute('data-reload')){await connect();return;}
    if(b.hasAttribute('data-edit-preferences')){accountDialog.close();begin(null,true);return;}
    if(b.hasAttribute('data-sync')){busy(true);try{await flushSettings();}catch{}finally{busy(false);}return;}
    if(b.hasAttribute('data-sign-out')){
      busy(true);try{
        if(profile){try{await flushSettings();}catch{if(!confirm('Some changes have not synced. Sign out and discard those unsynced changes?'))return;}}
        const result=await client.auth.signOut({scope:'local'});if(result.error)throw result.error;
        pendingStart=null;await loadUser(null);accountDialog.close();notify('Signed out on this browser.');
      }catch{report('Sign-out did not complete. Check your connection or retry syncing first.',true);}finally{busy(false);}
    }
    if(b.hasAttribute('data-remove-photo')){
      busy(true);const oldPath=profile.avatar_path,id=user.id;
      try{
        const removal=await client.storage.from('rola-avatars').remove([oldPath]);if(removal.error)throw removal.error;
        const result=await client.from('rola_profiles').update({avatar_path:null}).eq('id',id).select('id').single();if(result.error)throw result.error;
        profile.avatar_path=null;renderAccount();report('Photo removed.');
      }catch{report('Photo removal did not fully complete. Reopen your profile and retry.',true);}finally{busy(false);}
    }
  });
  accountDialog.addEventListener('change',async e=>{
    if(e.target.id!=='account-file')return;
    const file=e.target.files[0];if(!file){clearPreview();const image=accountDialog.querySelector('#account-photo');if(image)image.hidden=true;if(profile?.avatar_path)showPrivatePhoto(profile.avatar_path);return;}
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>3145728){e.target.value='';report('Choose a JPG, PNG or WebP no larger than 3 MB.',true);return;}
    busy(true);const version=epoch;
    try{
      const bitmap=await createImageBitmap(file);
      const canvas=document.createElement('canvas'),scale=Math.min(1,512/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.85));if(!blob)throw Error('Image encoding failed');
      if(version!==epoch||!accountDialog.open)return;
      clearPreview();pendingPhoto=blob;previewURL=URL.createObjectURL(blob);
      const image=accountDialog.querySelector('#account-photo');image.src=previewURL;image.hidden=false;
      report('Preview only. Your photo uploads when you consent and save your profile.');
    }catch{report('This image could not be opened. Try another JPG, PNG or WebP.',true);}finally{busy(false);}
  });
  accountDialog.addEventListener('submit',async e=>{
    e.preventDefault();if(authBusy)return;
    busy(true);
    try{
      if(e.target.id==='email-form'){
        const nextEmail=accountDialog.querySelector('#account-email').value.trim();
        if(!['http:','https:'].includes(location.protocol))throw Error('Open Rola using VS Code Live Server before signing in.');
        const result=await client.auth.signInWithOtp({email:nextEmail,options:{shouldCreateUser:true,emailRedirectTo:location.origin+location.pathname}});if(result.error)throw result.error;
        email=nextEmail;sent=true;renderAccount();report('Check your inbox and follow the verification link to return to Rola. If your email includes a code instead, enter it here.');
        accountDialog.querySelector('#account-code')?.focus();
      }
      if(e.target.id==='code-form'){
        if(accountDialog.querySelector('#account-email').value.trim()!==email)throw Error('Your email changed. Send a new code to that address first.');
        const token=accountDialog.querySelector('#account-code').value.trim();
        const result=await client.auth.verifyOtp({email,token,type:'email'});if(result.error)throw result.error;
        await loadUser(result.data.session);
        if(profile)afterProfile();else renderAccount();
      }
      if(e.target.id==='profile-form'){
        const name=accountDialog.querySelector('#account-name').value.trim().slice(0,40);
        if(!name)throw Error('Enter the name you would like us to use.');
        if(pendingPhoto&&!accountDialog.querySelector('#account-photo-consent').checked)throw Error('Please agree to private photo storage, or clear the selected file.');
        const id=user.id,version=epoch,oldPath=profile?.avatar_path||null;
        let path=oldPath,uploaded=null;
        if(pendingPhoto){
          path=id+'/'+crypto.randomUUID()+'.jpg';
          const result=await client.storage.from('rola-avatars').upload(path,pendingPhoto,{contentType:'image/jpeg',cacheControl:'0',upsert:false});if(result.error)throw result.error;
          uploaded=path;
        }
        if(version!==epoch)throw Error('Your session changed. Reopen your profile.');
        const payload={display_name:name,avatar_path:path};
        const result=profile
          ? await client.from('rola_profiles').update(payload).eq('id',id).select('id,display_name,settings,avatar_path').single()
          : await client.from('rola_profiles').insert({id,...payload,settings:snapshot()}).select('id,display_name,settings,avatar_path').single();
        if(result.error){if(uploaded)await client.storage.from('rola-avatars').remove([uploaded]);throw result.error;}
        if(version!==epoch)return;
        profile=result.data;personal.name=name;greet();cloudMessage='Saved to your account.';
        if(uploaded&&oldPath){
          const cleanup=await client.storage.from('rola-avatars').remove([oldPath]);
          if(cleanup.error)notify('New photo saved, but the previous photo could not be removed.');
        }
        afterProfile();notify('Your profile is saved.');
      }
    }catch(error){report(error.message||'That did not complete. Please try again.',true);}finally{busy(false);}
  });
  resetState();
  connect();

})();
