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
    .product-art {
      height: 270px;
      background: var(--photo-surface);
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
      background: var(--surface);
    }

    .product-body {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .product-body h3 { margin: 8px 0; }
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

    .brand-link:hover { background: var(--tint-hover); }

    .product-body details { margin: 15px 0 20px; }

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
      accent-color: var(--accent);
    }

    .photo-fallback {
      padding: 30px;
      text-align: center;
      color: var(--accent-ink);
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


    .empty { grid-column: 1 / -1; }


  `;

  document.head.append(style);

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  function typeHeading(heading) {
    if (!heading || reducedMotion.matches || heading.querySelector(".typed-letter")) return;
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const segmenter = typeof Intl.Segmenter === "function"
      ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
    const nodes = [];
    let next;
    while ((next = walker.nextNode())) nodes.push(next);
    const delay = Math.min(28, 1000 / Math.max(1, heading.textContent.trim().length));
    let index = 0;

    for (const node of nodes) {
      const fragment = document.createDocumentFragment();
      const segments = segmenter
        ? Array.from(segmenter.segment(node.data), item => item.segment) : Array.from(node.data);
      for (const segment of segments) {
        if (/^\s+$/.test(segment)) {
          fragment.append(segment);
          continue;
        }
        const letter = document.createElement("span");
        letter.className = "typed-letter";
        letter.style.animationDelay = `${Math.round(index++ * delay)}ms`;
        letter.textContent = segment;
        fragment.append(letter);
      }
      node.replaceWith(fragment);
    }
  }

  function setupScrollInteractions() {
    const backToTop = document.querySelector("#back-to-top");
    const pageTop = document.querySelector("#page-top");
    let frame = null;

    function updateScroll() {
      frame = null;
      backToTop.hidden = window.scrollY < Math.min(window.innerHeight / 2, 320);

    }

    function queueScrollUpdate() {
      if (frame === null) frame = requestAnimationFrame(updateScroll);
    }

    window.addEventListener("scroll", queueScrollUpdate, { passive: true });
    window.addEventListener("resize", queueScrollUpdate);
    backToTop.addEventListener("click", () => pageTop.focus({ preventScroll: true }));
    updateScroll();
    typeHeading(document.querySelector(".hero h1"));

    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        typeHeading(entry.target);
        observer.unobserve(entry.target);
      }
    }, { threshold: .2 });
    document.querySelectorAll("#explore h2, #mood-title, #approach-title")
      .forEach(heading => observer.observe(heading));
  }

  setupScrollInteractions();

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
    s5: ["light", "hyaluronic", "ceramide"],
    m1: ["natural", "medium"],
    m2: ["matte", "medium"],
    m3: ["volume"],
    m4: ["sheer"],
    b1: ["fragrance-free"],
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
      "Which textures or finishes do you enjoy?",
      [
        ["any", "No preference"],
        ["light", "Lightweight"],
        ["rich", "Creamy or rich"],
        ["gel", "Gel texture"],
        ["balm", "Balm or stick"],
        ["dewy", "Dewy finish"],
        ["fragrance-free", "Fragrance-free"],
        ["mineral", "Mineral sunscreen"],
        ["exfoliating", "Exfoliating formula"],
        ["ceramide", "Ceramides"],
        ["hyaluronic", "Hyaluronic acid"],
        ["niacinamide", "Niacinamide"],
        ["peptide", "Peptides"],
        ["vitamin-c", "Vitamin C"],
        ["retinoid", "Retinoids"]
      ]
    ],
    makeup: [
      "What look are you drawn to?",
      [
        ["any", "Open to exploring"],
        ["natural", "Natural finish"],
        ["matte", "Matte finish"],
        ["sheer", "Sheer lip color"],
        ["volume", "Fuller-looking lashes"],
        ["dewy", "Dewy finish"],
        ["satin", "Satin finish"],
        ["medium", "Medium coverage"],
        ["shimmer", "Shimmer or sparkle"],
        ["glossy", "Glossy lips"],
        ["length", "Longer-looking lashes"],
        ["curl", "Curled lashes"],
        ["metallic", "Metallic finish"],
        ["full-coverage", "Full coverage"],
        ["stain", "A lip stain"],
        ["definition", "Precise definition"],
        ["brow-volume", "Fuller-looking brows"],
        ["waterproof", "Waterproof"],
        ["grip", "Makeup grip"],
        ["soft-focus", "Soft-focus finish"]
      ]
    ],
    body: [
      "What do you enjoy in body care?",
      [
        ["any", "No preference"],
        ["light", "Lightweight"],
        ["rich", "Rich and creamy"],
        ["oil", "Oil-based texture"],
        ["exfoliating", "Exfoliating"],
        ["glow", "Glowy finish"],
        ["fragrance-free", "Fragrance-free"],
        ["scented", "Scented"],
        ["sweet", "Sweet scents"],
        ["fruity", "Fruity scents"]
      ]
    ],
    hair: [
      "What would you like from your routine?",
      [
        ["any", "Open to exploring"],
        ["detangle", "Easier detangling"],
        ["shine", "More shine"],
        ["moisture", "More moisture"],
        ["smooth", "Smoother-looking hair"],
        ["volume", "More volume"],
        ["hold", "Styling hold"],
        ["clarify", "Remove buildup"],
        ["curl", "Curl definition"],
        ["heat", "Heat protection"],
        ["refresh", "Refresh between washes"],
        ["tinted", "Tinted powder"],
        ["cooling", "Cooling feel"],
        ["scented", "Scented"],
        ["fragrance-free", "Fragrance-free"]
      ]
    ],
    fragrance: [
      "Which notes draw you in?",
      [
        ["any", "Open to exploring"],
        ["citrus", "Citrus"],
        ["floral", "Floral"],
        ["vanilla", "Vanilla"],
        ["fruit", "Fruity notes"],
        ["woody", "Woods"],
        ["musk", "Musk"],
        ["amber", "Amber"],
        ["spice", "Spices"],
        ["sweet", "Dessert-like notes"],
        ["herbal", "Green or herbal notes"],
        ["tea", "Tea notes"],
        ["rose", "Rose"],
        ["coconut", "Coconut"],
        ["nutty", "Nutty notes"],
        ["rum", "Rum"]
      ]
    ]
  };

  let personal = {
    name: "",
    remember: false,
    notes: {},
    hidden: [],
    feedback: {}, shades: {}
  };

  let accountController = null;
  preferences.care ||= 'any';
  function storePersonal() {
    accountController?.schedule();
    return true;
  }

  function greet() {
    const tagline = document.querySelector(".hero .eyebrow");
    if (tagline) tagline.textContent =
      personal.name
        ? `A space for you, ${personal.name}`
        : "Beauty chosen with you in mind";
    const signInHint = document.querySelector("#hero-sign-in");
    if (signInHint) signInHint.hidden = Boolean(personal.name);
  }

  greet();

  /* UPGRADED CONSULTATION */

  document.querySelector("#consult")
    .removeEventListener("cancel", rememberStep);

  // Cloning removes the previous three-step form listeners.
  const fresh = root.cloneNode(true);
  root.replaceWith(fresh);

  const shadeRanges = ["fair", "light", "medium", "tan", "deep", "rich"];
  const skinFeelOptions = { any: "No preference", dry: "Dry or tight", oily: "Oily or shiny", mixed: "A mix of dry and oily areas" };
  const skinGoalOptions = { any: "No preference", moisture: "More moisture", light: "A lighter feel", glow: "A dewy finish" };
  const skinFeelTags = { dry: "rich", oily: "light", mixed: "light" };
  const skinGoalTags = { moisture: "rich", light: "light", glow: "dewy" };
  const productPrompts = {
    Eyeshadow: "Which eyeshadow finish do you like?",
    Foundation: "What finish or coverage do you want?",
    Mascara: "What would you like from your mascara?",
    "Lip color": "What look do you want for your lips?",
    Cleanser: "What do you look for in a face cleanser?",
    Serum: "Which serum ingredients or textures interest you?",
    Sunscreen: "What matters most in a sunscreen?",
    Concealer: "Which concealer finish or coverage do you prefer?",
    Eyeliner: "What matters most in your eyeliner?",
    "Setting spray": "What finish or effect should your setting spray give?",
    "Body lotion": "What would you like in a body lotion?",
    "Body wash": "What do you prefer in a body wash?",
    Shampoo: "What would you like from your shampoo?",
    Conditioner: "What would you like from your conditioner?",
    Styling: "What do you want from your styling product?",
    "Scalp care": "What are you looking for in scalp care?"
  };
  const shadeLabel = value => value[0].toUpperCase() + value.slice(1);

  function hasShadeStep() {
    return preferences.category === "makeup" && ["Any", "Foundation", "Concealer", "Blush"].includes(preferences.type);
  }

  function productTags(product) {
    return product.tags || tags[product.id] || [];
  }

  function unavailable(product) {
    return typeof unavailableProducts !== "undefined" && unavailableProducts.has(product.id);
  }

  function productsForSelection() {
    return catalog.filter(product =>
      !unavailable(product) && product.category === preferences.category &&
      (preferences.type === "Any" || product.type === preferences.type)
    );
  }

  function availableTags() {
    return new Set(productsForSelection().flatMap(productTags));
  }

  function detailOptions() {
    if (preferences.type === "Any" && preferences.category !== "fragrance") return [];
    const values = [...new Set(productsForSelection().map(product => product.detail).filter(Boolean))];
    return values.length > 1 ? values.sort((a, b) => a.localeCompare(b)) : [];
  }

  function detailPrompt() {
    if (preferences.category === "fragrance") return "Which scent style appeals to you?";
    if (preferences.category === "body") return "Which size would you like?";
    return "Which product format do you prefer?";
  }

  function careOptions() {
    const available = availableTags();
    return careQuestions[preferences.category][1].filter(([value]) =>
      value === "any" || available.has(value)
    );
  }

  function skincareOptions() {
    const available = availableTags();
    const supported = (options, descriptions) => Object.fromEntries(
      Object.entries(options).filter(([value]) => value === "any" || available.has(descriptions[value]))
    );
    const feel = supported(skinFeelOptions, skinFeelTags);
    const goal = supported(skinGoalOptions, skinGoalTags);
    const fragranceFree = available.has("fragrance-free");
    return {
      feel: Object.keys(feel).length > 1 ? feel : null,
      goal: Object.keys(goal).length > 1 ? goal : null,
      fragranceFree
    };
  }

  function surveySteps() {
    const skin = preferences.category === "skincare" && skincareOptions();
    return [
      0, 1,
      ...(careOptions().length > 1 || detailOptions().length ? [2] : []),
      ...(hasShadeStep() || skin && (skin.feel || skin.goal || skin.fragranceFree) ? [3] : []),
      4
    ];
  }

  function selectOptions(options, selected) {
    return Object.entries(options).map(([value, label]) =>
      `<option value="${E(value)}"${value === selected ? " selected" : ""}>${E(label)}</option>`
    ).join("");
  }

  const undertoneOptions = { any: "Not sure", cool: "Cool", neutral: "Neutral", warm: "Warm" };

  function renderShadeStep() {
    const blush = preferences.type === "Blush";
    const concealer = preferences.type === "Concealer";
    const product = concealer ? "concealer" : "foundation";
    return `
      <h2 id="question-title" tabindex="-1">${blush ? "Preview blush placement." : `Explore your ${product} shade.`}</h2>
      <p>${blush ? "Preview two placements with your camera." : "Pick a range, try a selfie, or skip."}</p>
      <div class="consult-fields" ${blush ? "hidden" : ""}>
        <label for="shade-range">Choose a shade range manually</label>
        <select id="shade-range" name="shadeRange">
          ${selectOptions({ none: "No shade preference", ...Object.fromEntries(shadeRanges.map(range => [range, shadeLabel(range)])) }, preferences.shadeRange)}
        </select>
        <label for="shade-undertone">Undertone (optional)</label>
        <select id="shade-undertone" name="shadeUndertone">${selectOptions(undertoneOptions, preferences.shadeUndertone)}</select>
        ${concealer ? `
          <label for="concealer-goal">How will you use your concealer?</label>
          <select id="concealer-goal" name="concealerGoal">
            ${selectOptions({ match: "Match my complexion", brighten: "Brighten under my eyes" }, preferences.concealerGoal)}
          </select>` : ""}
      </div>
      <details>
        <summary>${blush ? "Use the live preview" : "Use camera or upload a selfie"}</summary>
        <p class="small">${blush ? "Video stays on this device. Rola does not upload or save it. The overlay shows placement using an illustrative color." : "Choose a front-facing selfie in soft daylight, without makeup or a filter. Rola analyzes video and photos on this device. It does not upload or save them. Only a shade range you confirm can save with your survey answers."}</p>
        ${blush ? `<div class="consult-fields">
          <label for="blush-placement">Placement</label>
          <select id="blush-placement"><option value="center">Apples of the cheeks</option><option value="high">High on the cheekbones</option></select>
        </div>` : ""}
        <div class="shade-camera-controls">
          <span class="small camera-state" id="shade-camera-state" role="status">Camera off</span>
          <button class="secondary" type="button" id="start-shade-camera">Start live camera</button>
          <button class="text-button" type="button" id="stop-shade-camera" hidden>Turn off camera</button>
        </div>
        <div class="shade-camera" id="shade-camera" hidden>
          <div class="shade-viewport">
            <video id="shade-video" autoplay muted playsinline aria-label="Live camera preview"></video>
            <canvas id="shade-overlay" aria-hidden="true"></canvas>
          </div>
          <div id="shade-live-feedback" role="status">
            <p id="shade-frame-status" class="small"></p>
            <p id="shade-live-range" hidden></p>
          </div>
          <button class="secondary" type="button" id="capture-shade" disabled ${blush ? "hidden" : ""}>Capture and review</button>
        </div>
        <div class="consult-fields" ${blush ? "hidden" : ""}>
          <label for="shade-photo">Selfie (JPG, PNG or WebP, up to 12 MB)</label>
          <input id="shade-photo" type="file" accept="image/jpeg,image/png,image/webp">
        </div>
        <button class="secondary" type="button" id="analyze-shade" ${blush ? "hidden" : ""}>Analyze selfie</button>
        <p id="shade-status" class="small" role="status"></p>
        <button class="text-button" type="button" id="apply-shade" hidden></button>
      </details>
      <button class="text-button" type="button" id="skip-shade">${blush ? "Skip placement preview" : "Continue without shade guidance"}</button>
    `;
  }

  let stopShadeCamera = null;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopShadeCamera?.();
  });
  window.addEventListener("pagehide", () => stopShadeCamera?.());

  function bindShadeStep() {
    const fileInput = fresh.querySelector("#shade-photo");
    const analyze = fresh.querySelector("#analyze-shade");
    const apply = fresh.querySelector("#apply-shade");
    const select = fresh.querySelector("#shade-range");
    const status = fresh.querySelector("#shade-status");
    let suggestion = null;
    const isCurrent = () => analyze.isConnected && fresh.closest("dialog").open;

    const start = fresh.querySelector("#start-shade-camera");
    const stop = fresh.querySelector("#stop-shade-camera");
    const panel = fresh.querySelector("#shade-camera");
    const video = fresh.querySelector("#shade-video");
    const overlay = fresh.querySelector("#shade-overlay");
    const capture = fresh.querySelector("#capture-shade");
    const frameStatus = fresh.querySelector("#shade-frame-status");
    const liveRange = fresh.querySelector("#shade-live-range");
    const cameraState = fresh.querySelector("#shade-camera-state");

    function showCameraState(message) {
      if (cameraState.textContent !== message) cameraState.textContent = message;
    }
    const placement = fresh.querySelector("#blush-placement");
    let camera;

    function showSuggestion(range) {
      if (!isCurrent() || !range) return;
      suggestion = range;
      showCameraState("Camera off · Estimate ready");
      status.textContent = `Suggested range: ${shadeLabel(range)}. Lighting and cameras can shift the estimate.`;
      apply.textContent = `Use ${shadeLabel(range).toLowerCase()} range`;
      apply.hidden = false;
    }

    function showScanError(error) {
      if (isCurrent()) status.textContent = error?.name === "ShadeScanError"
        ? error.message
        : "The selfie tool couldn’t finish. Try again or choose a shade range above.";
    }

    start.onclick = async () => {
      const controller = new AbortController();
      const { signal } = controller;
      stopShadeCamera = () => {
        stopShadeCamera = null;
        controller.abort();
        showCameraState("Camera off");
        camera = null;
        panel.hidden = stop.hidden = true;
        start.disabled = fileInput.disabled = analyze.disabled = false;
        capture.disabled = true;
      };
      panel.hidden = stop.hidden = false;
      start.disabled = fileInput.disabled = analyze.disabled = true;
      suggestion = null;
      status.textContent = "";
      apply.hidden = true;
      liveRange.hidden = true;
      liveRange.textContent = "";
      showCameraState("Waiting for camera permission");
      frameStatus.textContent = "Waiting for camera permission and face tracking…";

      try {
        const { startShadeCamera } = await import("./selfie-shade.js");
        if (signal.aborted) return;
        const session = await startShadeCamera({
          video, overlay, signal,
          getBlushPlacement: placement ? () => placement.value : null,
          onCameraOn: () => showCameraState("Camera on"),
          onFrame({ range, message }) {
            if (frameStatus.textContent !== message) frameStatus.textContent = message;
            const estimate = range ? `Live shade estimate: ${shadeLabel(range)}` : "";
            if (liveRange.textContent !== estimate) liveRange.textContent = estimate;
            liveRange.hidden = !range;
            capture.disabled = !range;
            showCameraState(range ? "Camera on · Estimate ready" : "Camera on");
          },
          onError(message) {
            stopShadeCamera?.();
            status.textContent = message;
          }
        });
        if (!signal.aborted) camera = session;
      } catch (error) {
        if (signal.aborted) return;
        stopShadeCamera?.();
        showScanError(error);
      }
    };
    stop.onclick = () => stopShadeCamera?.();
    panel.closest("details").addEventListener("toggle", event => {
      if (start.isConnected && !event.currentTarget.open) stopShadeCamera?.();
    });
    capture.onclick = () => {
      if (!camera) return;
      try {
        const range = camera.capture();
        stopShadeCamera?.();
        showSuggestion(range);
      } catch (error) {
        frameStatus.textContent = error?.name === "ShadeScanError"
          ? error.message : "The photo couldn’t be read. Try taking it again.";
      }
    };

    fresh.querySelector("#skip-shade").onclick = () => {
      if (!placement) select.value = "none";
      fresh.requestSubmit();
    };
    fileInput.onchange = () => {
      showCameraState("Camera off");
      suggestion = null;
      apply.hidden = true;
      status.textContent = "";
    };
    apply.onclick = () => {
      if (!suggestion) return;
      select.value = suggestion;
      select.focus();
      apply.hidden = true;
      status.textContent = "Shade range selected. You can change it above.";
    };
    analyze.onclick = async () => {
      const file = fileInput.files[0];
      fileInput.value = "";
      apply.hidden = true;
      suggestion = null;
      if (!file || !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 12 * 1024 ** 2) {
        status.textContent = "Choose a JPG, PNG or WebP selfie up to 12 MB.";
        return;
      }
      analyze.disabled = fileInput.disabled = true;
      showCameraState("Camera off");
      status.textContent = "Checking your selfie…";
      try {
        const { estimateShade } = await import("./selfie-shade.js");
        if (!isCurrent()) return;
        showSuggestion(await estimateShade(file, isCurrent));
      } catch (error) {
        showScanError(error);
      } finally {
        analyze.disabled = fileInput.disabled = false;
      }
    };
  }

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
      preferences.detail = "";
    }

    if (step === 1 && data.has("type")) {
      preferences.type = data.get("type");
      if (!careOptions().some(([value]) => value === preferences.care)) preferences.care = "any";
      if (!detailOptions().includes(preferences.detail)) preferences.detail = "";
    }

    if (step === 2) {
      if (data.has("care")) preferences.care = data.get("care");
      if (data.has("detail")) preferences.detail = data.get("detail");
    }

    if (step === 3 && preferences.type !== "Blush" && data.has("shadeRange")) {
      preferences.shadeRange = data.get("shadeRange");
      preferences.shadeUndertone = data.get("shadeUndertone");
      if (data.has("concealerGoal")) preferences.concealerGoal = data.get("concealerGoal");
    }
    if (step === 3 && preferences.category === "skincare") {
      if (data.has("skinFeel")) preferences.skinFeel = data.get("skinFeel");
      if (data.has("skinGoal")) preferences.skinGoal = data.get("skinGoal");
      if (fresh.querySelector('[name="fragranceFree"]')) {
        preferences.fragranceFree = data.has("fragranceFree");
      }
    }
    if (data.has("budget")) {
      preferences.budget = Number(data.get("budget"));
    }
  };

  const consult = fresh.closest("dialog");
  consult.addEventListener("cancel", () => {
    rememberStep();
    stopShadeCamera?.();
  });
  consult.addEventListener("close", () => {
    if (consult.open) return;
    stopShadeCamera?.();
    const file = fresh.querySelector("#shade-photo");
    if (file) file.value = "";
  });

  renderStep = function (moveFocus = false) {
    stopShadeCamera?.();
    const steps = surveySteps();
    const position = steps.indexOf(step);
    document.querySelector("#step-count").textContent =
      `Step ${position + 1} of ${steps.length}`;

    document.querySelector(".progress").innerHTML =
      Array.from({ length: steps.length }, (_, index) =>
        `<span class="${index <= position ? "active" : ""}"></span>`
      ).join("");

    document.querySelector("#back").style.visibility =
      step ? "visible" : "hidden";

    document.querySelector("#next").textContent =
      step === 4 ? "See my recommendations" : "Continue";

    let html = "";

    if (step === 0) {
      html = `
        <h2 id="question-title" tabindex="-1">
          What would you like to explore?
        </h2>
        <p>Your choice guides the next questions.</p>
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
        <p>Pick a type or browse all.</p>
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
      const choices = careOptions();
      const details = detailOptions();
      const question = productPrompts[preferences.type] || careQuestions[preferences.category][0];

      html = `
        <h2 id="question-title" tabindex="-1">
          ${E(choices.length > 1 ? question : detailPrompt())}
        </h2>
        <p>
          We’ll prioritize matches and explain gaps.
        </p>
        ${choices.length > 1 ? radioOptions("care", choices, preferences.care) : ""}
        ${details.length ? `
          <div class="consult-fields">
            <label for="product-detail">${choices.length > 1 ? E(detailPrompt()) : "Choose a preference"}</label>
            <select id="product-detail" name="detail">
              ${selectOptions({ "": "No preference", ...Object.fromEntries(details.map(value => [value, value])) }, preferences.detail)}
            </select>
          </div>
        ` : ""}
        <p class="small">
          These are appearance and texture preferences,
          not a skin diagnosis or allergy check.
        </p>
      `;
    }

    if (step === 3 && hasShadeStep()) html = renderShadeStep();

    if (step === 3 && preferences.category === "skincare") {
      const { feel, goal, fragranceFree } = skincareOptions();
      html = `
        <h2 id="question-title" tabindex="-1">What matters in your skincare routine?</h2>
        <p>Your answers guide the rankings.</p>
        <div class="consult-fields">
          ${feel ? `
            <label for="skin-feel">How your skin feels</label>
            <select id="skin-feel" name="skinFeel">${selectOptions(feel, preferences.skinFeel)}</select>
          ` : ""}
          ${goal ? `
            <label for="skin-goal">What you want from a product</label>
            <select id="skin-goal" name="skinGoal">${selectOptions(goal, preferences.skinGoal)}</select>
          ` : ""}
          ${fragranceFree ? `
            <label><input type="checkbox" name="fragranceFree"${preferences.fragranceFree ? " checked" : ""}> Prefer fragrance-free products</label>
          ` : ""}
        </div>
        <p class="small">Check the brand’s latest ingredient list.</p>
      `;
    }

    if (step === 4) {
      html = `
        <h2 id="question-title" tabindex="-1">
          Make yourself comfortable.
        </h2>
        <p>Set your limit per product.</p>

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

        <p class="small">${ready() ? "Your preferences save to your profile." : "Sign in to save preferences and favorites."}</p>
      `;
    }

    const element = document.querySelector("#step");
    element.innerHTML = html;
    typeHeading(element.querySelector("#question-title"));
    if (step === 3 && hasShadeStep()) bindShadeStep();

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
    if (category && category !== preferences.category) {
      preferences.category = category;
      preferences.type = "Any";
      preferences.care = "any";
      preferences.detail = "";
    }

    step = category || refining ? 1 : 0;
    renderStep();

    document.querySelector("#consult").showModal();
    document.querySelector("#question-title").focus();
  };

  document.querySelector("#close-consult")
    .addEventListener("click", () => {
      rememberStep();
      stopShadeCamera?.();
      consult.close();
    });

  document.querySelector("#back")
    .addEventListener("click", () => {
      rememberStep();
      const steps = surveySteps();
      step = steps[steps.indexOf(step) - 1];
      renderStep(true);
    });

  fresh.addEventListener("submit", event => {
    event.preventDefault();
    rememberStep();

    const steps = surveySteps();
    const nextStep = steps[steps.indexOf(step) + 1];
    if (nextStep !== undefined) {
      step = nextStep;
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
      productTags(product).includes(preferences.care);
  }

  function matchesDetail(product) {
    return Boolean(preferences.detail && product.detail === preferences.detail);
  }

  function skinMatches(product) {
    if (product.category !== "skincare") return [];
    const descriptions = productTags(product);
    const texture = skinFeelTags[preferences.skinFeel];
    const goal = skinGoalTags[preferences.skinGoal];
    return [
      texture && descriptions.includes(texture) && "your texture preference",
      goal && descriptions.includes(goal) && "your routine goal",
      preferences.fragranceFree && descriptions.includes("fragrance-free") && "your fragrance-free preference"
    ].filter(Boolean);
  }

  function shadeVariants(id) {
    if (id === "makeup-soft-glam-satin-foundation" && typeof softGlamShades !== "undefined") {
      return Object.values(softGlamShades).flat();
    }
    if (id === "makeup-soft-glam-satin-concealer" && typeof softGlamConcealerShades !== "undefined") {
      return Object.values(softGlamConcealerShades).flat();
    }
    return [];
  }

  function shadeTiles(product, shades) {
    const url = new URL(product.url);
    return `<ul class="shade-comparison">${shades.map(([name, swatch]) => {
      url.searchParams.set("Color", name);
      const kept = personal.shades[product.id]?.includes(name) || false;
      return `<li><span aria-hidden="true" class="shade-swatch" style="background-color:${E(swatch)}"></span>
        <a href="${E(url.href)}" target="_blank" rel="noopener noreferrer">${E(name)}</a>
        <button type="button" class="text-button" data-shade-product="${E(product.id)}" data-shade-name="${E(name)}"
          aria-label="Save shade ${E(name)}" aria-pressed="${kept}">${kept ? "✓ Saved" : "Save shade"}</button></li>`;
    }).join("")}</ul>`;
  }

  function shadeShortlist(product) {
    if (preferences.category !== "makeup" || !["Any", product.type].includes(preferences.type) ||
        !shadeRanges.includes(preferences.shadeRange) || typeof softGlamShades === "undefined" ||
        typeof softGlamConcealerShades === "undefined") return "";
    const concealer = product.id === "makeup-soft-glam-satin-concealer";
    if (!concealer && product.id !== "makeup-soft-glam-satin-foundation") return "";
    const variants = concealer ? softGlamConcealerShades : softGlamShades;
    const range = variants[preferences.shadeRange];
    const undertone = preferences.shadeUndertone;
    const preferred = range.filter(([name]) => name.toLowerCase().endsWith(undertone));
    const brightening = concealer && preferences.concealerGoal === "brighten";
    const brightness = hex => {
      const [red, green, blue] = hex.slice(1).match(/../g).map(channel => parseInt(channel, 16));
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    };
    const pool = brightening
      ? [...range].sort((a, b) => brightness(b[1]) - brightness(a[1]))
      : range;
    const ordered = undertone === "any" && !brightening
      ? ["cool", "neutral", "warm"].map(tone => range.find(([name]) => name.toLowerCase().endsWith(tone))).filter(Boolean)
      : [...pool.filter(entry => preferred.includes(entry)), ...pool.filter(entry => !preferred.includes(entry))];
    const shades = ordered.slice(0, 3);
    return `<details class="foundation-shades" open>
      <summary>Compare ${shadeLabel(preferences.shadeRange).toLowerCase()} shades</summary>
      <p class="small">${brightening ? "Try lighter shades in your range to brighten under-eyes." : "Compare the brand swatches for your selected range and undertone."}</p>
      ${shadeTiles(product, shades)}
    </details>`;
  }

  function preferenceLabel() {
    return careQuestions[preferences.category][1]
      .find(choice => choice[0] === preferences.care)?.[1]
      || "Open to exploring";
  }

  /* PRODUCT CARDS */

  productCard = function (product, index, inShelf = false) {
    const [url, image, photoSource] = media[product.id]
      || [product.url, product.image, product.brand];
    const isSaved = saved.includes(product.id);

    const related = product.category === preferences.category;
    const matchLabels = related ? [
      explainProduct(product),
      ...skinMatches(product),
      product.price <= preferences.budget && `Within $${preferences.budget} budget`
    ].filter(Boolean) : [];
    const savedShades = shadeVariants(product.id).filter(([name]) => personal.shades[product.id]?.includes(name));

    const ownedHint = unavailable(product) ? "Out of stock at last check" : ownershipHint(product);
    const key = (inShelf ? "shelf-" : "result-") + product.id;
    const tool = (id, text) => `<button type="button" class="text-button" data-panel
      aria-expanded="false" aria-controls="${key}-${id}">${text}</button>`;

    return `
      <article class="product-card"
        style="--delay:${Math.min(index, 8) * 60}ms">

        <div class="product-art">
          <img
            src="${E(image)}"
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
          ${inShelf ? collectionPicker(product) : ""}

          <p class="product-meta">
            ${E(product.type)} · Est. $${Number.isInteger(product.price) ? product.price : product.price.toFixed(2)}
          </p>

          ${ownedHint ? `<p class="small owned-hint">${E(ownedHint)}</p>` : ""}
          ${inShelf
            ? (savedShades.length ? `<details class="foundation-shades"><summary>Saved shades</summary>${shadeTiles(product, savedShades)}</details>` : "")
            : shadeShortlist(product)}

          <a class="brand-link product-visit" href="${E(url)}" target="_blank"
            rel="noopener noreferrer" aria-label="View ${E(product.name)} at brand (new tab)">
            View at brand <span aria-hidden="true">↗</span>
          </a>
          <div class="product-tools">
            ${tool("info", "Details")}
            <button type="button" class="text-button" data-compare="${E(product.id)}">Compare</button>
            ${ready() ? tool("notes", personal.notes[product.id] ? "My note" : "Add note") : ""}
            ${ready() ? tool("feedback", "Not for me") : ""}
          </div>
          <div class="product-panel" id="${key}-info" hidden>
            ${!inShelf && matchLabels.length ? `<p>${[...new Set(matchLabels)].map(E).join(" · ")}</p>` : ""}
            ${!inShelf && related && preferences.care !== "any" && !matchesPreference(product)
              ? "<p>The description doesn’t confirm your preferred features.</p>" : ""}
            <p>Check the formula, size and shade with the brand. Photos may vary.</p>

            ${
              product.id === "b3"
                ? `<p>
                    The manufacturer includes an AHA sun-sensitivity
                    warning. Read the current instructions and
                    warnings on the brand page.
                  </p>`
                : ""
            }

            <p class="photo-credit">Photo from ${E(photoSource)}. Images load from external sites.</p>
          </div>
          <div class="product-panel product-feedback" id="${key}-feedback" hidden>
            <div class="consult-fields">
              <label>Reason (optional)
                <select data-feedback-reason>
                  <option value="">No reason</option>
                  <option value="price">Too expensive</option>
                  <option value="finish">Wrong finish or texture</option>
                </select>
              </label>
              <label><input type="checkbox" data-use-feedback> Apply to future picks</label>
              <button type="button" class="text-button" data-hide="${product.id}">Hide product</button>
            </div>
          </div>
          <div class="product-panel" id="${key}-notes" hidden>
            <label class="small" for="note-${key}">Your note · Leave out private health details.</label>
            <textarea
              class="product-note"
              id="note-${key}"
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
              Save note
            </button>
            <p class="small">Notes sync to your account and don’t affect rankings.</p>
          </div>
        </div>
      </article>
    `;
  };

  /* PERSONAL EDIT */

  const finishTags = new Set(["matte", "natural", "satin", "dewy", "sheer", "shimmer", "glossy", "metallic", "light", "rich", "gel", "balm", "soft-focus"]);

  function feedbackPenalty(product) {
    return Object.entries(personal.feedback).some(([id, reason]) => {
      const previous = catalog.find(item => item.id === id);
      if (!previous || previous.category !== product.category || previous.type !== product.type) return false;
      if (reason === "price") return product.price >= previous.price;
      return productTags(previous).some(tag => finishTags.has(tag) && productTags(product).includes(tag));
    }) ? 1 : 0;
  }

  const moodSection = document.querySelector("#moods");
  const moodResults = document.querySelector("#mood-results");
  const moodBudget = document.querySelector("#mood-budget");
  let activeMood = "";
  let customLook = null;
  let displayedLook = [];
  const moodChoices = moodResults.querySelector("#mood-choices");
  const moodChat = document.querySelector("#mood-chat");
  const moodChatForm = document.querySelector("#mood-chat-form");
  const moodInput = document.querySelector("#mood-chat-input");
  const moodLog = document.querySelector("#mood-chat-log");
  const moodStatus = document.querySelector("#mood-chat-status");
  const moodSend = moodChatForm.querySelector("[type='submit']");

  function moodAttributes(product) {
    return [...productTags(product), ...(product.detail ? [`format:${product.detail}`] : [])];
  }

  const ownedOnly = document.querySelector("#owned-only");
  function ownedExtras() {
    return routine.flatMap((item,index) => item.owned && item.rating !== "pass" &&
      !byName.has(nameKey(item.name)) && categories.makeup.types.includes(item.kind)
      ? [{id:"owned-" + index, category:"makeup", type:item.kind, name:item.name, brand:"Your collection",
          tags:item.trait ? [item.trait] : [], custom:true, price:0}] : []);
  }
  function lookCost(product) {
    return product.custom || ratingFor(product)?.owned ? 0 : product.price;
  }
  function buildMoodLook(mood, budget) {
    const candidates = [...catalog, ...ownedExtras()].filter(p => p.category === "makeup" &&
      (!unavailable(p) || lookCost(p) === 0) && ratingFor(p)?.rating !== "pass" && (!ownedOnly.checked || lookCost(p) === 0));
    const groups = mood.slots.map(([type, descriptions, rules]) => candidates
      .filter(product => product.category === "makeup" && product.type === type &&
        !personal.hidden.includes(product.id))
      .flatMap(product => {
        const tags = moodAttributes(product);
        if (rules?.exclude.some(tag => tags.includes(tag)) ||
            rules?.require.some(tag => !tags.includes(tag)) ||
            rules?.blocked === product.id ||
            (rules?.keep && rules.keep !== product.id)) return [];
        const priorities = Object.keys(descriptions);
        const match = priorities.findIndex(tag => tags.includes(tag));
        if (!rules && match < 0) return [];
        const preferenceScore = preferences.category === "makeup"
          ? Number(matchesPreference(product)) + Number(matchesDetail(product)) : 0;
        const directMatch = rules?.prefer?.some(tag => tags.includes(tag));
        const inferredFinish = mood.skin === "dry" ? "dewy" : mood.skin === "oily" ? "matte" : "";
        const localScore = preferenceScore + routineScore(product) - feedbackPenalty(product)
          + (saved.includes(product.id) ? .15 : 0) + (tags.includes(inferredFinish) ? .12 : 0);
        return [{
          product,
          reason: match >= 0 ? descriptions[priorities[match]] : rules?.keep ? "Kept from your look" : "Fits this part of the look",
          score: (lookCost(product) === 0 ? 8 : 0) + (directMatch ? 5 : 0) + (mood.scores?.[product.id] ?? localScore) + (match >= 0 ? (priorities.length - match) / Math.max(3, priorities.length) : 0)
        }];
      })
    );
    const limit = Math.round(budget * 100);
    let best = { items: [], cost: 0, score: 0 };

    function assemble(index, items, cost, score) {
      if (index === groups.length) {
        if (items.length > best.items.length || items.length === best.items.length &&
            (score > best.score || score === best.score && cost < best.cost)) {
          best = { items, cost, score };
        }
        return;
      }
      if (!mood.slots[index][2]?.keep) assemble(index + 1, items, cost, score);
      for (const item of groups[index]) {
        const nextCost = cost + Math.round(lookCost(item.product) * 100);
        if (nextCost <= limit) assemble(index + 1, [...items, item], nextCost, score + item.score);
      }
    }

    assemble(0, [], 0, 0);
    return best;
  }

  const moodPrice = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2, minimumFractionDigits: 0 });

  function renderMoodLook() {
    const mood = customLook;
    const activeSlots = mood.slots.filter(([, , rules]) => !rules?.disabled);
    const { items, cost } = buildMoodLook({ ...mood, slots: activeSlots }, moodBudget.valueAsNumber);
    displayedLook = items;
    moodChoices.hidden = activeMood !== "custom";
    moodChoices.innerHTML = activeMood === "custom" ? mood.slots.map(([type, , rules], index) =>
      `<label><input type="checkbox" data-mood-slot="${index}"${rules.disabled ? "" : " checked"}> ${E(type)}</label>`
    ).join("") + `<p class="small">${E(mood.slots.flatMap(([type, preferred, rules]) => {
      if (rules.disabled) return [];
      const options = [
        ...Object.values(preferred),
        ...rules.require.filter(tag => !Object.hasOwn(preferred, tag)).map(tag => `Require ${attributeLabel(tag)}`),
        ...rules.exclude.map(tag => `Avoid ${attributeLabel(tag)}`)
      ];
      return options.length ? [`${type}: ${options.join(", ")}`] : [];
    }).join(" · "))}</p>` : "";
    const summary = moodResults.querySelector("#mood-result-summary");
    const title = moodResults.querySelector("#mood-result-title");
    if (title.textContent !== mood.name) {
      title.textContent = mood.name;
      typeHeading(title);
    }
    summary.textContent = items.length
      ? `Estimated new spending ${moodPrice.format(cost / 100)} · ${items.length} of ${activeSlots.length} product types included.`
      : !activeSlots.length ? "Select at least one product type for your look."
        : activeSlots.some(([, , rules]) => rules?.keep) ? "This look cannot fit with its kept products and current filters. Raise the budget or ask to release a kept product."
        : ownedOnly.checked ? "No owned matches. Mark products you own under Your shelf → My products or turn off the owned-only filter."
        : "No products fit these choices and budget. Try a wider budget or loosen a requirement.";

    moodResults.querySelector("#mood-products").innerHTML = items.map(({ product, reason }) => {
      if (product.custom) return `<article class="product-card mood-product"><div class="product-body">
        <span class="brand">Already owned · ${E(product.type)}</span><h3>${E(product.name)}</h3>
        <p class="small">${E(reason)}</p></div></article>`;
      const [url, image] = media[product.id] || [product.url, product.image];
      const kept = saved.includes(product.id);
      return `<article class="product-card mood-product">
        <div class="product-art">
          <img src="${E(image)}" alt="${E(product.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">
          <span class="photo-fallback" hidden>Photo unavailable.</span>
          <button type="button" class="save-button" data-save="${E(product.id)}"
            aria-pressed="${kept}" aria-label="${kept ? "Remove" : "Save"} ${E(product.name)}">${kept ? "♥" : "♡"}</button>
        </div>
        <div class="product-body">
          <span class="brand">${E(product.brand)} · ${E(product.type)}</span>
          <h3>${E(product.name)}</h3>
          <p class="small">${E(reason)} · ${lookCost(product) ? "Est. " + moodPrice.format(product.price) : "Already owned"}</p>
          <button class="text-button" data-compare="${E(product.id)}">Compare alternatives</button>
          <a class="brand-link" href="${E(url)}" target="_blank" rel="noopener noreferrer">View at brand (new tab)</a>
          ${activeMood === "custom" ? `<div class="mood-item-actions">
            <button type="button" class="text-button" data-mood-keep="${E(product.type)}"
              aria-pressed="${mood.slots.some(([type, , rules]) => type === product.type && rules.keep === product.id)}">Keep this product</button>
            <button type="button" class="text-button" data-mood-swap="${E(product.type)}">Swap</button>
          </div>` : ""}
        </div>
      </article>`;
    }).join("");
  }

  moodSection.querySelector("#mood-budget-form").addEventListener("submit", event => {
    event.preventDefault();
    if (activeMood && moodBudget.checkValidity()) renderMoodLook();
  });

  function attributeLabel(tag) {
    return tag.startsWith("format:") ? tag.slice(7)
      : careQuestions.makeup[1].find(([value]) => value === tag)?.[1] || tag;
  }

  function appendMoodMessage(speaker, text) {
    const entry = document.createElement("p");
    const label = document.createElement("strong");
    if (speaker === "You") entry.className = "mood-user";
    label.textContent = speaker;
    entry.append(label, document.createTextNode(text));
    moodLog.append(entry);
    if (moodLog.children.length > 12) moodLog.firstElementChild.remove();
    moodLog.scrollTop = moodLog.scrollHeight;
  }

  const productWords = {
    "Eyeshadow": /\b(?:eye ?shadows?|eyes?|lids?)\b/,
    "Mascara": /\b(?:mascara|lashes|eyelashes)\b/,
    "Eyeliner": /\b(?:eye ?liner|winged liner)\b/,
    "Brow makeup": /\b(?:eye)?brows?\b/,
    "Blush": /\b(?:blush|cheeks?)\b/,
    "Bronzer": /\bbronzer\b/,
    "Highlighter": /\bhighlighter\b/,
    "Lip liner": /\blip liner\b/,
    "Lip color": /\b(?:lip(?! liner)s?|lipstick|gloss|lipgloss|stain)\b/,
    "Foundation": /\bfoundation\b/,
    "Concealer": /\bconcealer\b/,
    "Complexion tint": /\b(?:skin|complexion) tint\b/,
    "Color corrector": /\bcolou?r corrector\b/,
    "Primer": /\bprimer\b/,
    "Setting powder": /\bpowder\b/,
    "Setting spray": /\bsetting spray\b/
  };
  const finishWords = {
    matte: /\bmatte\b/, dewy: /\b(?:dewy|glow|glowy|glowing|radiant)\b/,
    natural: /\b(?:natural|everyday|minimal|subtle|clean|soft|no makeup)\b/,
    shimmer: /\b(?:shimmer\w*|glitter\w*|sparkle|sparkly)\b/,
    metallic: /\b(?:metallic|bronze|gold|silver)\b/,
    glossy: /\b(?:gloss|glossy|lipgloss)\b/, sheer: /\bsheer\b/,
    satin: /\bsatin\b/, stain: /\bstain\b/, waterproof: /\bwaterproof\b/,
    volume: /\b(?:volume|voluminous|full lashes)\b/, length: /\b(?:length\w*|long lashes)\b/,
    "full-coverage": /\bfull[ -]coverage\b/, medium: /\bmedium coverage\b/
  };

  const pythonChat = document.querySelector('meta[name="rola-engine"]') && ["127.0.0.1", "localhost"].includes(location.hostname);
  let pendingLook = null;

  async function pythonRanking(prompt, signal) {
    const products = catalog.filter(p => p.category === "makeup" && !personal.hidden.includes(p.id)).map(p => ({
      id: p.id, tags: moodAttributes(p), saved: saved.includes(p.id),
      rating: routineScore(p), penalty: feedbackPenalty(p),
      preference: preferences.category === "makeup" ? Number(matchesPreference(p)) + Number(matchesDetail(p)) : 0
    }));
    const response = await fetch("/api/look", {
      method: "POST", signal, credentials: "omit", redirect: "error",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, products, skin: customLook?.skin || preferences.skinFeel || "any" })
    });
    if (!response.ok) throw Error("Local engine unavailable");
    return response.json();
  }

  async function askForLook(prompt) {
    if (pendingLook) return;
    moodInput.value = "";
    appendMoodMessage("You", prompt);
    const reply = message => appendMoodMessage("Rola", message);
    let ranking;
    if (pythonChat) {
      const controller = new AbortController();
      pendingLook = controller;
      moodSend.disabled = true;
      moodStatus.textContent = "Matching products…";
      const timer = setTimeout(() => controller.abort(), 4000);
      try {
        ranking = await pythonRanking(prompt, controller.signal);
      } catch {
        // The loaded page can still match products without the local server.
      } finally {
        clearTimeout(timer);
      }
      if (pendingLook !== controller) return;
      pendingLook = null;
      moodSend.disabled = false;
      moodStatus.textContent = ranking ? "" : "Using browser matching while Python is unavailable.";
    }
    const text = (prompt + " " + (ranking?.keywords || "")).toLowerCase()
      .replace(/no[ -]makeup/g, "natural")
      .replace(/\b(?:glass skin|luminous|lit from within)\b/g,"dewy")
      .replace(/\b(?:shine[ -]free|velvet|oil control)\b/g,"matte")
      .replace(/\b(?:barely there|low key|office|effortless)\b/g,"natural")
      .replace(/\b(?:no more than|less than|at most|limit of|around)\b/g,"under");
    const useOwned = /\b(?:what i (?:already )?(?:own|have)|my own products|owned products|my collection)\b/.test(text);
    if (useOwned) {
      if (!ready()) return reply("Sign in and mark products you own under Your shelf → My products to build a look from your collection.");
      ownedOnly.checked = true;
    }
    const amount = text.match(/(?:\$\s*|(?:under|below|up to|budget(?: of)?|max)\s*)(\d+(?:\.\d+)?)|\b(\d+(?:\.\d+)?)\s*(?:dollars?|usd|bucks)\b/);
    const budget = amount ? Number(amount[1] || amount[2])
      : customLook && moodBudget.checkValidity() ? moodBudget.valueAsNumber : preferences.budget;
    if (budget > 150) return reply("Choose a total budget up to $150.");
    const negative = /\b(?:no|not|without|avoid|skip|remove|exclude|drop|don’t want|don't want)\s+(?:any\s+)?$/;
    function findWords(dictionary) {
      const yes = [], no = [];
      for (const [key, pattern] of Object.entries(dictionary)) {
        const match = pattern.exec(text);
        if (match) (negative.test(text.slice(0, match.index)) ? no : yes).push(key);
      }
      return [yes, no];
    }
    const [wanted, removed] = findWords(productWords);
    const [finishes, avoid] = findWords(finishWords);
    if (/\b(?:no|without|avoid) (?:any )?(?:glitter|sparkle|shimmer)\b/.test(text)) avoid.push("metallic");
    const clauses = text.split(/,|;|\b(?:and|with|plus)\b/);
    const scoped = clauses.map(clause => ({
      types: Object.entries(productWords).filter(([,pattern]) => pattern.test(clause)).map(([type]) => type),
      tags: finishes.filter(tag => finishWords[tag].test(clause))
    }));
    const skin = ranking?.skin || (/\bdry skin\b/.test(text) ? "dry" : /\boily skin\b/.test(text) ? "oily" : customLook?.skin || preferences.skinFeel);
    const bold = /\b(?:glam|bold|smokey|smoky|party|evening|dramatic|night)\b/.test(text);
    const softGlam = /\bsoft[ -]glam\b/.test(text);
    const soft = finishes.includes("natural");
    const glow = finishes.includes("dewy");
    const previous = customLook?.slots.filter(([, , rules]) => !rules.disabled) || [];
    const restart = /\b(?:new look|start over|only|just)\b/.test(text) && !useOwned;
    const base = restart ? [] : previous.map(([type]) => type);
    if (!useOwned && !wanted.length && !finishes.length && !avoid.length && !bold && !removed.length &&
        !/\b(?:look|makeup|bridal|wedding|work|school)\b/.test(text) && !amount) {
      return reply("Which products or finish would you like? You can also set a total budget.");
    }
    const defaults = bold ? ["Eyeshadow", "Mascara", "Lip color"] : ["Blush", "Lip color", "Mascara"];
    if (finishes.includes("matte") || finishes.includes("shimmer") || finishes.includes("metallic")) defaults[2] = "Eyeshadow";
    const types = [...new Set([...base, ...wanted])].filter(type => !removed.includes(type));
    if (!types.length && !base.length) types.push(...defaults.filter(type => !removed.includes(type)));
    if (ownedOnly.checked && !base.length && !wanted.length) {
      const ownedTypes = [...new Set(routine.filter(item => item.owned && item.rating !== "pass" &&
        categories.makeup.types.includes(item.kind) && !removed.includes(item.kind)).map(item => item.kind))];
      const ordered = [...new Set([...types, ...ownedTypes])].filter(type => ownedTypes.includes(type));
      if (ordered.length) types.splice(0,types.length,...ordered.slice(0,4));
    }
    if (!types.length || types.length > 4) return reply("Choose one to four product types. Say “only” to replace your current look.");

    const slots = types.map(type => {
      const old = restart ? null : previous.find(([name]) => name === type);
      const available = new Set(catalog.filter(p => p.type === type).flatMap(moodAttributes));
      const defaults = bold ? ["metallic", "volume", "stain"] : glow ? ["dewy", "glossy", "shimmer"]
        : soft ? ["natural", "sheer", "matte", "length"] : [];
      const exclude = new Set([...(old?.[2].exclude || []), ...avoid]);
      for (const tag of finishes) exclude.delete(tag);
      const direct = scoped.filter(c => c.types.includes(type)).flatMap(c => c.tags);
      const general = scoped.filter(c => !c.types.length).flatMap(c => c.tags);
      const chosen = [...direct, ...general, ...defaults, ...Object.keys(old?.[1] || {})];
      const relevant = tag => available.has(tag) && !exclude.has(tag);
      const preferred = Object.fromEntries(chosen.filter(relevant).map(tag => [tag, attributeLabel(tag)]));
      const rules = { require: [], ...old?.[2], exclude: [...exclude].filter(tag => available.has(tag)) };
      const requested = direct.filter(relevant);
      rules.prefer = requested.length ? requested : general.length ? general.filter(relevant)
        : (old?.[2].prefer || []).filter(relevant);
      if (wanted.includes(type)) {
        const current = displayedLook.find(item => item.product.type === type)?.product.id;
        if (/\bkeep\b/.test(text)) rules.keep = current;
        if (/\b(?:release|swap)\b/.test(text)) rules.keep = "";
        if (/\bswap\b/.test(text)) rules.blocked = current;
      }
      return [type, preferred, rules];
    });
    customLook = { name: "Your custom look", slots, scores: ranking?.scores, skin };
    activeMood = "custom";
    moodBudget.value = budget;
    moodResults.hidden = false;
    renderMoodLook();
    if (!displayedLook.length) return reply(document.querySelector("#mood-result-summary").textContent);
    const total = displayedLook.reduce((sum, item) => sum + lookCost(item.product), 0);
    const reused = displayedLook.filter(item => !lookCost(item.product)).length;
    const spending = reused ? (total ? "Use " + reused + " you own and spend about " + moodPrice.format(total) + " on the rest." : "You already own everything in this selection.") : "";
    const names = displayedLook.map(item => item.product.type.toLowerCase());
    const missing = types.filter(type => !names.includes(type.toLowerCase()));
    const partial = displayedLook.filter(({product}) => {
      const requested = slots.find(([type]) => type === product.type)?.[2].prefer;
      return requested?.length && !requested.some(tag => moodAttributes(product).includes(tag));
    }).map(({product}) => product.type.toLowerCase());
    const note = (missing.length ? " I couldn’t fit " + missing.join(", ") + " within these limits." : "")
      + (partial.length ? " Closest alternatives for " + partial.join(", ") + " differ from your requested finish." : "");
    const shade = /\b(?:bronze|gold|silver|red|pink|brown|nude|peach|berry)\b/.test(text)
      ? " Check the exact shade on the brand page." : "";
    const steps = {
      eyeshadow: softGlam ? "blend a warm brown shadow across your lids" : "blend eyeshadow from your lash line toward the crease",
      mascara: "brush mascara through your lashes for definition",
      "lip color": softGlam ? "dab on a soft nude lip color" : "tap lip color onto the center of your lips and blend outward",
      blush: "tap blush high on your cheeks and blend outward",
      highlighter: "press a little highlighter onto the tops of your cheekbones",
      eyeliner: "trace your upper lash line with short strokes",
      foundation: "blend a thin layer of foundation outward from the center of your face",
      concealer: "pat concealer onto areas where you want extra coverage",
      bronzer: "sweep bronzer lightly over your temples and cheekbones"
    };
    const list = new Intl.ListFormat("en");
    if (names.every(name => steps[name])) {
      const instructions = list.format(names.map(name => steps[name]));
      const intro = softGlam ? "For soft glam, " : glow ? "For a soft glow, " : bold ? "For a bold look, " : "";
      const sentence = intro + instructions;
      const count = names.length;
      const price = count === 1 ? "This product costs" : "These " + count + " products total";
      const colorNote = softGlam && (names.includes("eyeshadow") || names.includes("lip color"))
        ? " Check shade options on the brand page." : shade;
      reply(sentence[0].toUpperCase() + sentence.slice(1) + ". " + (spending || price + " about " + moodPrice.format(total) + ".") + note + colorNote);
    } else {
      reply("I found " + list.format(names) + (spending ? ". " + spending : " for about " + moodPrice.format(total) + ".") + note + shade);
    }
  }

  ownedOnly.addEventListener("change", () => {
    if (ownedOnly.checked && !ready()) {
      ownedOnly.checked = false;
      openAccount(() => { ownedOnly.checked = true; moodInput.focus(); });
      return;
    }
    if (customLook && moodBudget.checkValidity()) renderMoodLook();
    if (ownedOnly.checked && !routine.some(item => item.owned)) moodStatus.textContent = "Mark products you own under Your shelf → My products first.";
    else moodStatus.textContent = "";
  });

  function resetMoodChat() {
    ownedOnly.checked = false;
    pendingLook?.abort();
    pendingLook = null;
    moodInput.readOnly = false;
    moodSend.disabled = false;
    moodInput.value = "";
    moodLog.replaceChildren();
    moodStatus.textContent = "";
    customLook = null;
    if (activeMood !== "custom") return;
    activeMood = "";
    displayedLook = [];
    moodResults.hidden = true;
    moodResults.querySelector("#mood-products").replaceChildren();
  }

  moodInput.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      if (!moodSend.disabled) moodChatForm.requestSubmit();
    }
  });
  moodChatForm.addEventListener("submit", event => {
    event.preventDefault();
    const prompt = moodInput.value.trim();
    if (!prompt || prompt.length > 600) return;
    askForLook(prompt);
  });
  moodChat.querySelector("#mood-chat-clear").addEventListener("click", () => {
    resetMoodChat();
    moodInput.focus();
  });
  moodChoices.addEventListener("change", event => {
    if (activeMood !== "custom" || !moodBudget.checkValidity()) return;
    const index = Number(event.target.dataset.moodSlot);
    const rules = customLook.slots[index]?.[2];
    if (!rules) return;
    rules.disabled = !event.target.checked;
    renderMoodLook();
    moodChoices.querySelector(`[data-mood-slot="${index}"]`)?.focus();
  });
  moodResults.addEventListener("click", event => {
    const button = event.target.closest("[data-mood-keep], [data-mood-swap]");
    if (!button || activeMood !== "custom" || !moodBudget.checkValidity()) return;
    const type = button.dataset.moodKeep || button.dataset.moodSwap;
    const rules = customLook.slots.find(([slot]) => slot === type)?.[2];
    const current = displayedLook.find(({ product }) => product.type === type)?.product.id;
    if (!current || !rules) return;
    if (button.dataset.moodKeep) {
      rules.keep = rules.keep === current ? "" : current;
    } else {
      const previous = { ...rules };
      rules.keep = "";
      rules.blocked = current;
      const alternate = buildMoodLook({ ...customLook, slots: customLook.slots.filter(([, , slot]) => !slot.disabled) }, moodBudget.valueAsNumber);
      if (!alternate.items.some(({ product }) => product.type === type)) {
        Object.assign(rules, previous);
        notify("No alternate fits the current budget and choices.");
        return;
      }
    }
    renderMoodLook();
    [...moodResults.querySelectorAll(button.dataset.moodKeep ? "[data-mood-keep]" : "[data-mood-swap]")]
      .find(control => (control.dataset.moodKeep || control.dataset.moodSwap) === type)?.focus();
  });

  document.querySelector("#summary").addEventListener("change", event => {
    const field = event.target;
    const { name, value } = field;
    const retainFocus = document.activeElement === field;
    if (name === "budget") {
      if (!field.checkValidity() || value === "") {
        field.value = preferences.budget;
        notify("Enter a budget from $5 to $150.");
        return;
      }
      preferences.budget = Number(value);
    } else if (["category", "type", "care", "detail", "shadeRange", "shadeUndertone", "concealerGoal"].includes(name)) {
      preferences[name] = value;
      if (name === "category") {
        preferences.type = "Any";
        preferences.care = "any";
        preferences.detail = "";
      }
      if (!careOptions().some(([option]) => option === preferences.care)) preferences.care = "any";
      if (!detailOptions().includes(preferences.detail)) preferences.detail = "";
    } else return;
    storePersonal();
    renderResults();
    if (retainFocus) document.querySelector(`#summary [name="${name}"]`)?.focus({ preventScroll: true });
    notify("Recommendations updated.");
  });

  renderResults = function () {
    if (activeMood && moodBudget.checkValidity()) renderMoodLook();
    const products = productsForSelection()
      .filter(product =>
        ratingFor(product)?.rating !== "pass" && product.price <= preferences.budget &&
        !personal.hidden.includes(product.id)
      )
      .map(product => ({ product, score: discoveryScore(product) }))
      .sort((a,b) => b.score - a.score || a.product.price - b.product.price)
      .map(entry => entry.product);

    const results = document.querySelector("#results");
    const wasHidden = results.hidden;
    results.hidden = false;

    const title = document.querySelector("#result-title");
    const titleText = personal.name ? `${personal.name}, here are your recommendations.` : "Your recommendations";
    if (title.textContent !== titleText || wasHidden) {
      title.textContent = titleText;
      typeHeading(title);
    }

    const matchingCount = products.filter(matchesPreference).length;

    const resultDescription =
      preferences.care === "any"
        ? `Field notes · Exploring ${preferences.type === "Any" ? categories[preferences.category].name.toLowerCase() : preferences.type.toLowerCase()} within your $${preferences.budget} budget.`
        : `${matchingCount} candidate${
            matchingCount === 1 ? " has" : "s have"
          } a catalog description matching your preference. ` +
          `Field notes · ${preferenceLabel()} was your starting point.`;
    document.querySelector("#result-description").textContent = resultDescription +
      (preferences.detail ? ` Additional preference: ${preferences.detail}.` : "") +
      (products.some(product => skinMatches(product).length)
        ? " Skincare preferences also guide rankings."
        : "");

    const filters = document.querySelector("#summary");
    const optionMap = pairs => Object.fromEntries(pairs);
    const category = categories[preferences.category];
    const filterFields = [
      ["category", "Category", optionMap(Object.entries(categories).map(([key, item]) => [key, item.name]))],
      ["type", "Product type", optionMap([["Any", "All types"], ...category.types.map(type => [type, type])])],
      ["care", "Preference", optionMap(careOptions())],
      ["detail", "Format or style", optionMap([["", "No preference"], ...detailOptions().map(detail => [detail, detail])])]
    ];
    if (hasShadeStep() && preferences.type !== "Blush") {
      filterFields.push(
        ["shadeRange", "Shade range", optionMap([["none", "No preference"], ...shadeRanges.map(range => [range, shadeLabel(range)])])],
        ["shadeUndertone", "Undertone", undertoneOptions]
      );
      if (preferences.type === "Concealer") {
        filterFields.push(["concealerGoal", "Concealer use", { match: "Match my complexion", brighten: "Brighten under my eyes" }]);
      }
    }
    filters.innerHTML = `
      ${filterFields.filter(([, , options]) => Object.keys(options).length > 1).map(([name, label, options]) =>
        `<label>${label}<select name="${name}">${selectOptions(options, preferences[name])}</select></label>`
      ).join("")}
      <label>Max budget (USD)<input name="budget" type="number" min="5" max="150" step="1" value="${Math.round(preferences.budget)}"></label>
      ${personal.hidden.length ? '<button type="button" class="reset-hidden" data-restore>Restore hidden products and clear feedback</button>' : ""}
    `;

    document.querySelector("#products").innerHTML =
      products.length
        ? products.map((product, index) => productCard(product, index)).join("")
        : `<div class="empty">
            No candidates meet these filters right now.
            Adjust a filter above or restore hidden products to explore more.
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
    price: 9.90
  });

  Object.assign(catalog.find(product => product.id === "h3"), {
    name: "Treatment Original · 100 mL",
    price: 50
  });

  /* PRIVACY AND PRODUCT FEEDBACK */

  const shelf = document.querySelector("#shelf");
  const collectionControls = shelf.querySelector("#shelf-collections");
  const collectionFilter = shelf.querySelector("#collection-filter");
  const renameButton = shelf.querySelector("#rename-collection");
  const renameForm = shelf.querySelector("#rename-form");
  const renameName = shelf.querySelector("#rename-name");
  let collections = [];
  let collectionMembership = {};
  let activeCollection = "";

  function collectionOptions(emptyLabel, selected) {
    return selectOptions(Object.fromEntries([["", emptyLabel], ...collections.map(name => [name, name])]), selected);
  }

  function collectionPicker(product) {
    return collections.length ? `<label class="consult-fields">
      Collection for ${E(product.name)}
      <select data-collection-product="${E(product.id)}">
        ${collectionOptions("No collection", collectionMembership[product.id] || "")}
      </select>
    </label>` : "";
  }

  const createCollection = shelf.querySelector("#collection-form");
  const newCollection = shelf.querySelector("#new-collection");
  function toggleCreate(open) {
    createCollection.hidden = !open;
    newCollection.setAttribute("aria-expanded", String(open));
    if (open) {
      closeRename();
      createCollection.querySelector("input").focus();
    } else createCollection.reset();
  }
  newCollection.onclick = () => toggleCreate(createCollection.hidden);
  shelf.querySelector("#cancel-create").onclick = () => {
    toggleCreate(false);
    newCollection.focus();
  };

  renderShelf = function () {
    shelf.querySelector("#filter-controls").hidden = !collections.length;
    collectionControls.hidden = !ready();
    renameButton.hidden = !activeCollection || !renameForm.hidden;
    collectionFilter.innerHTML = collectionOptions("All saved products", activeCollection);
    const products = catalog.filter(product => saved.includes(product.id) &&
      (!activeCollection || collectionMembership[product.id] === activeCollection));
    shelf.querySelector("#shelf-products").innerHTML = products.length
      ? products.map((product, index) => productCard(product, index, true)).join("")
      : `<div class="empty">${activeCollection
        ? "This collection is empty. Choose All saved products to add an item."
        : 'Tap a heart to save a favorite. <a href="#explore">Explore products ↗</a>'}</div>`;
    shelf.querySelector("#clear-shelf").hidden = !saved.length || Boolean(activeCollection);
  };

  function closeRename() {
    renameForm.hidden = true;
    renameName.value = "";
    renameName.setCustomValidity("");
    renameButton.hidden = !activeCollection;
  }

  renameButton.addEventListener("click", () => {
    if (!ready() || !activeCollection) return;
    toggleCreate(false);
    renameButton.hidden = true;
    renameForm.hidden = false;
    renameName.value = activeCollection;
    renameName.focus();
    renameName.select();
  });
  renameName.addEventListener("input", () => renameName.setCustomValidity(""));
  shelf.querySelector("#rename-cancel").addEventListener("click", () => {
    closeRename();
    renameButton.focus();
  });

  renameForm.addEventListener("submit", event => {
    event.preventDefault();
    const index = collections.indexOf(activeCollection);
    if (!ready() || index < 0 || renameForm.hidden) return;
    const name = renameName.value.trim();
    const duplicate = collections.some((item, i) => i !== index && item.toLowerCase() === name.toLowerCase());
    if (!name || duplicate) {
      renameName.setCustomValidity(duplicate ? "You already have a collection with that name." : "Enter a collection name.");
      renameName.reportValidity();
      return;
    }
    collections[index] = name;
    for (const id of Object.keys(collectionMembership)) {
      if (collectionMembership[id] === activeCollection) collectionMembership[id] = name;
    }
    activeCollection = name;
    closeRename();
    storePersonal();
    renderShelf();
    collectionFilter.focus();
  });

  shelf.querySelector("#collection-form").addEventListener("submit", event => {
    event.preventDefault();
    if (!ready()) return;
    const input = event.currentTarget.querySelector("#collection-name");
    const name = input.value.trim();
    if (!name || collections.some(item => item.toLowerCase() === name.toLowerCase())) {
      notify(name ? "You already have a collection with that name." : "Enter a collection name.");
      return;
    }
    if (collections.length >= 40) {
      notify("You can have up to 40 collections.");
      return;
    }
    closeRename();
    toggleCreate(false);
    collections.push(name);
    activeCollection = "";
    input.value = "";
    storePersonal();
    renderShelf();
    notify(`Created ${name}. Choose it on a saved product to add that product.`);
  });

  shelf.addEventListener("change", event => {
    if (!ready()) return;
    const select = event.target;
    if (select === collectionFilter) {
      closeRename();
      activeCollection = select.value;
      renderShelf();
      return;
    }
    const id = select.dataset.collectionProduct;
    if (!id || !saved.includes(id) || (select.value && !collections.includes(select.value))) return;
    if (select.value) collectionMembership[id] = select.value;
    else delete collectionMembership[id];
    storePersonal();
    notify(select.value ? `Added to ${select.value}.` : "Removed from the collection.");
    if (activeCollection) {
      renderShelf();
      collectionFilter.focus();
    }
  });

  const forget = document.createElement("button");
  forget.type = "button";
  forget.className = "text-button";

  forget.textContent = "Reset preferences and notes";

  document.querySelector("#reset-options").append(forget);

  forget.addEventListener("click", () => {
    if (!confirm(
      "Reset your preferences, notes, hidden products, and recommendation feedback? " +
      "Saved shelf products are managed separately."
    )) return;

    personal = {
      name: personal.name,
      remember: true,
      notes: {},
      hidden: [],
      feedback: {},
      shades: personal.shades
    };

    preferences = defaultPreferences();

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

    if (button.dataset.shadeProduct) {
      if (!ready()) return;
      const { shadeProduct: id, shadeName: name } = button.dataset;
      if (!shadeVariants(id).some(([variant]) => variant === name)) return;
      const current = personal.shades[id] || [];
      const removing = current.includes(name);
      personal.shades[id] = removing ? current.filter(shade => shade !== name) : [...current, name];
      if (!saved.includes(id)) {
        saved = [...saved, id];
        updateCount();
        document.querySelectorAll(`[data-save="${id}"]`).forEach(heart => {
          heart.textContent = "♥";
          heart.setAttribute("aria-pressed", "true");
          heart.setAttribute("aria-label", `Remove ${catalog.find(product => product.id === id).name}`);
        });
      }
      storePersonal();
      document.querySelectorAll(`[data-shade-product="${id}"]`).forEach(control => {
        if (control.dataset.shadeName !== name) return;
        control.setAttribute("aria-pressed", String(!removing));
        control.textContent = removing ? "Save shade" : "✓ Saved";
      });
      if (removing && button.closest("#shelf")) {
        renderShelf();
        document.querySelector("#shelf-title").focus();
      }
      notify(removing ? "Shade removed from your shelf." : "Shade saved to your shelf.");
      return;
    }

    if (button.hasAttribute("data-panel")) {
      const opening = button.getAttribute("aria-expanded") !== "true";
      for (const control of button.parentElement.querySelectorAll("[data-panel]")) {
        const selected = opening && control === button;
        control.setAttribute("aria-expanded", String(selected));
        const panel = document.getElementById(control.getAttribute("aria-controls"));
        panel.hidden = !selected;
        if (selected) panel.querySelector("textarea")?.focus();
      }
      return;
    }

    if ((button.dataset.hide || button.dataset.note) && !ready()) {
      openAccount();
      return;
    }
    if (button.dataset.hide) {
      if (customLook) customLook.scores = null;
      if (!ready()) return;
      const feedback = button.closest(".product-feedback");
      const reason = feedback.querySelector("[data-feedback-reason]").value;
      if (reason && feedback.querySelector("[data-use-feedback]").checked) {
        personal.feedback[button.dataset.hide] = reason;
      }
      if (!personal.hidden.includes(button.dataset.hide)) {
        personal.hidden.push(button.dataset.hide);
      }

      storePersonal();

      if (!document.querySelector("#results").hidden) {
        renderResults();
      } else if (activeMood && moodBudget.checkValidity()) {
        renderMoodLook();
      }

      if (!shelf.hidden) {
        notify(
          "Hidden from discovery. Remove its heart separately " +
          "if you want it off your shelf."
        );
      } else {
        document.querySelector("#result-title").focus({
          preventScroll: true
        });

        notify("Hidden from your recommendations. You can restore it above.");
      }
    }

    if (button.hasAttribute("data-restore")) {
      personal.hidden = [];
      personal.feedback = {};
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

      const tools = button.closest(".product-body").querySelector(".product-tools");
      const noteControl = tools.querySelector('[aria-controls$="-notes"]');
      noteControl.textContent = input.value.trim() ? "My note" : "Add note";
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
  #rola-account .account-error{color:var(--error)}
  #rola-account fieldset{padding:0;border:0;margin:0;min-width:0}
  #rola-account .photo-consent{display:flex;align-items:flex-start;gap:10px;font-size:13px;line-height:1.7}
  #rola-account .photo-consent input{margin-top:5px;accent-color:var(--accent)}
  #rola-account button:disabled{opacity:.55;cursor:wait}

  `;
  document.head.append(accountStyle);
  const projectURL='https://phwpvifscntqlvpghgbm.supabase.co';
  const publishableKey='sb_publishable_qIeRtUDL1OUupJyxviT59w_nq2kvk0V';
  let client=null,user=null,profile=null,loadPromise=null,loaded=false;
  let pendingStart=null,email='',sent=false,authBusy=false,epoch=0;
  let pendingPhoto=null,previewURL=null,saveTimer=null,saveChain=Promise.resolve();
  let cloudMessage='Connecting…',connectionError='';
  const defaultPreferences=()=>({
    category:'skincare', type:'Any', care:'any', detail:'', budget:40,
    shadeRange:'none', shadeUndertone:'any', concealerGoal:'match', skinFeel:'any', skinGoal:'any', fragranceFree:false
  });
  function report(message,error=false){
    const target=accountDialog.querySelector('#account-status');
    if(target){target.textContent=message;target.classList.toggle('account-error',error);}
  }
  const routineDialog = document.querySelector("#routine");
  const routineForm = document.querySelector("#routine-form");
  const routineList = document.querySelector("#routine-list");
  const fields = routineForm.elements;
  const removeRating = document.querySelector("#routine-remove");
  const ratingLabels = { love: "Love", okay: "Okay", pass: "Not for me" };
  const productName = p => p.brand + " " + p.name;
  const nameKey = name => name.trim().replace(/\s+/g, " ").toLowerCase();
  const byName = new Map(catalog.map(p => [nameKey(productName(p)), p]));
  const kinds = [...new Set(catalog.map(p => p.type))].sort();
  let routine = [];
  let editing = -1;

  for (const p of catalog) document.querySelector("#routine-options").append(new Option(productName(p), productName(p)));
  fields.kind.add(new Option("Choose a type", ""));
  for (const kind of kinds) fields.kind.add(new Option(kind, kind));
  fields.kind.add(new Option("Other", "Other"));

  function updateTraits() {
    const match = byName.get(nameKey(fields.product.value));
    fields.kind.disabled = !!match;
    if (match) fields.kind.value = match.type;
    const options = match ? [match] : catalog.filter(p => p.type === fields.kind.value);
    const traits = [...new Set(options.flatMap(moodAttributes))].sort();
    fields.trait.replaceChildren(new Option(match ? "Overall experience" : "Choose a feature for matching", ""));
    for (const trait of traits) fields.trait.add(new Option(attributeLabel(trait), trait));
    fields.trait.parentElement.hidden = !traits.length;
  }

  function editRating(index = -1) {
    if (!ready()) return openAccount(() => editRating());
    editing = index;
    routineForm.reset();
    fields.product.setCustomValidity("");
    const item = routine[index];
    removeRating.hidden = !item;
    if (item) {
      fields.product.value = item.name;
      fields.kind.value = item.kind;
      fields.rating.value = item.rating;
      fields.reason.value = item.reason;
      fields.owned.checked = item.owned === true;
    }
    updateTraits();
    if (item) fields.trait.value = item.trait;
    routineDialog.showModal();
    fields.product.focus();
  }

  function renderRoutine() {
    routineList.innerHTML = routine.map((item, index) => {
      const details = [item.owned && "Owned", ratingLabels[item.rating], item.trait && attributeLabel(item.trait), item.reason];
      return `<article><div>${E(item.name)}
        <p class="small">${E(details.filter(Boolean).join(" · "))}</p></div>
        <button class="text-button" data-rating-index="${index}" aria-label="Edit ${E(item.name)}">Edit</button></article>`;
    }).join("");
  }

  // An explicit feature narrows the signal. Free-form notes are never parsed.
  function routineScore(product) {
    let score = 0;
    for (const item of routine) {
      if (item.kind !== product.type || item.rating === "okay") continue;
      const source = byName.get(nameKey(item.name));
      const direction = item.rating === "love" ? 1 : -1;
      if (source === product) return direction;
      const traits = item.trait ? [item.trait] : source ? moodAttributes(source) : [];
      if (traits.some(tag => moodAttributes(product).includes(tag))) score += direction;
    }
    return Math.sign(score) * 0.5;
  }

  function commitRoutine() {
    routineDialog.close();
    if (customLook) {
      customLook.scores = null;
      for (const [, , rules] of customLook.slots) {
        if (rules.keep?.startsWith("owned-")) rules.keep = "";
        if (rules.blocked?.startsWith("owned-")) rules.blocked = "";
      }
    }
    if (!shelf.hidden) renderShelf();
    renderRoutine();
    queueSave();
    if (!document.querySelector("#results").hidden) renderResults();
    else if (activeMood && moodBudget.checkValidity()) renderMoodLook();
    document.querySelector("#routine-add").focus({ preventScroll: true });
  }

  document.querySelector("#routine-add").addEventListener("click", () => editRating());
  routineDialog.querySelector(".close").addEventListener("click", () => routineDialog.close());
  routineList.addEventListener("click", event => {
    const button = event.target.closest("[data-rating-index]");
    if (button) editRating(Number(button.dataset.ratingIndex));
  });
  fields.product.addEventListener("input", () => {
    fields.product.setCustomValidity("");
    updateTraits();
  });
  fields.kind.addEventListener("change", updateTraits);
  removeRating.addEventListener("click", () => {
    if (!ready() || editing < 0) return;
    routine.splice(editing, 1);
    commitRoutine();
  });
  routineForm.addEventListener("submit", event => {
    event.preventDefault();
    if (!ready()) return;
    const name = fields.product.value.trim();
    const duplicate = routine.some((item, i) => i !== editing && nameKey(item.name) === nameKey(name));
    if (!name || duplicate) {
      fields.product.setCustomValidity(duplicate ? "Already added. Edit your existing rating." : "Enter a product.");
      return fields.product.reportValidity();
    }
    const match = byName.get(nameKey(name));
    routine[editing < 0 ? routine.length : editing] = {
      name: match ? productName(match) : name,
      kind: match?.type || fields.kind.value,
      rating: fields.rating.value, owned: fields.owned.checked,
      trait: fields.trait.value,
      reason: fields.reason.value.trim()
    };
    commitRoutine();
  });

  // Product comparison, ownership and account-scoped price watches.
  const compareDialog = document.querySelector("#compare");
  const searchBox = document.querySelector("#compare-search");
  const comparison = document.querySelector("#comparison");
  const searchResults = document.querySelector("#search-results");
  const watchItems = document.querySelector("#watch-items");
  const dropLink = document.querySelector("#drop-link");
  const byId = new Map(catalog.map(p => [p.id, p]));
  let watches = {};
  let linkedCodes = {};

  function ratingFor(p) {
    return routine.find(item => nameKey(item.name) === nameKey(productName(p)));
  }

  function sharedFeatures(a, b) {
    return moodAttributes(a).filter(tag => moodAttributes(b).includes(tag));
  }

  function ownershipHint(p) {
    if (ratingFor(p)?.owned) return "Already in your collection";
    for (const item of routine) {
      if (!item.owned || item.kind !== p.type || item.rating === "pass") continue;
      const source = byName.get(nameKey(item.name));
      const overlap = source ? sharedFeatures(p,source) : moodAttributes(p).filter(tag => tag === item.trait);
      if (overlap.length) return "Similar to your " + item.name + " · " + attributeLabel(overlap[0]);
    }
    return "";
  }

  function explainProduct(p) {
    const parts = [];
    if (unavailable(p)) parts.push("Out of stock at last check");
    const score = routineScore(p);
    if (saved.includes(p.id)) parts.push("Saved to favorites");
    if (score === 1) parts.push("You rated this Love");
    if (score === -1) parts.push("You rated this Not for me");
    if (score === .5) parts.push("Shares features with products you love");
    if (score === -.5) parts.push("Shares features with products you disliked");
    if (feedbackPenalty(p)) parts.push("Lower priority based on your feedback");
    if (p.category === preferences.category && matchesPreference(p)) parts.push(preferenceLabel());
    if (p.category === preferences.category && matchesDetail(p)) parts.push(p.detail);
    return parts.join(" · ");
  }

  function discoveryScore(p) {
    const relevant = p.category === preferences.category;
    const specific = relevant ? 5 * Number(matchesPreference(p)) + 4 * Number(matchesDetail(p)) : 0;
    // A single rich/light attribute can satisfy both skin feel and goal.
    const skin = p.category === "skincare" ? new Set([
      skinFeelTags[preferences.skinFeel], skinGoalTags[preferences.skinGoal],
      preferences.fragranceFree && "fragrance-free"
    ].filter(tag => tag && productTags(p).includes(tag))).size : 0;
    return specific + 2 * skin + 2 * routineScore(p) - 2 * feedbackPenalty(p)
      + (saved.includes(p.id) ? .25 : 0);
  }

  function alternatives(p) {
    return catalog.filter(q => q !== p && !unavailable(q) && q.category === p.category && q.type === p.type &&
      !personal.hidden.includes(q.id) && ratingFor(q)?.rating !== "pass")
      .map(q => ({ q, shared: sharedFeatures(p, q),
        affinity: discoveryScore(q) }))
      .sort((a,b) => Number(!!b.shared.length) - Number(!!a.shared.length) ||
        Number(b.q.price < p.price) - Number(a.q.price < p.price) ||
        b.affinity - a.affinity || b.shared.length - a.shared.length || a.q.price - b.q.price);
  }

  function compareColumn(p) {
    const info = [...new Set(moodAttributes(p).map(attributeLabel))].join(" · ");
    const link = media[p.id]?.[0] || p.url;
    return `<article><span class="brand">${E(p.brand)}</span><h3>${E(p.name)}</h3>
      <strong>${moodPrice.format(p.price)}</strong>
      <p class="small">${E(info || p.type)}</p>
      <p class="small">${E(explainProduct(p))}</p>
      <p class="small owned-hint">${E(ownershipHint(p))}</p>
      <div class="compare-actions">
        <a class="text-button" href="${E(link)}" target="_blank" rel="noopener noreferrer">Brand ↗</a>
        <button class="text-button" data-watch="${E(p.id)}">${Object.hasOwn(watches,p.id) ? "Stop tracking" : "Track price"}</button>
        <button class="text-button" data-rate="${E(p.id)}">${ratingFor(p) ? "Edit rating" : "Rate product"}</button>
        ${["Blush","Lip color"].includes(p.type) ? `<button class="text-button" data-try="${p.type === "Blush" ? "center" : "lip"}">Try colors</button>` : ""}
      </div></article>`;
  }

  function showComparison(id, other) {
    const p = byId.get(id);
    if (!compareDialog.open) compareDialog.showModal();
    searchBox.value = "";
    searchResults.replaceChildren();
    comparison.replaceChildren();
    if (!p) { searchBox.focus(); return; }
    const options = alternatives(p);
    const match = options.find(entry => entry.q.id === other) || options[0];
    const diff = match ? Math.round((p.price - match.q.price) * 100) / 100 : 0;
    comparison.innerHTML = `<div class="pair">${compareColumn(p)}${match ? compareColumn(match.q) : ""}</div>`;
    if (!match) {
      comparison.insertAdjacentHTML("beforeend", '<p class="small">No other eligible products in this category and type.</p>');
      return;
    }
    const shared = match.shared.map(attributeLabel).join(", ");
    comparison.insertAdjacentHTML("beforeend", `
      <p class="small">${shared ? "Both feature " + E(shared) + "." : "Same product type. No shared features confirmed."}
      ${diff > 0 ? "Save " + moodPrice.format(diff) + " with the alternative." : diff < 0 ? "The alternative costs " + moodPrice.format(-diff) + " more." : "Same estimated price."}</p>
      <label class="consult-fields">Compare another ${E(p.type.toLowerCase())}
        <select id="other-product">${options.map(({q}) => `<option value="${E(q.id)}" ${q === match.q ? "selected" : ""}>${E(productName(q))} · ${moodPrice.format(q.price)}</option>`).join("")}</select>
      </label>`);
    comparison.querySelector("select").onchange = event => {
      showComparison(id,event.target.value);
      comparison.querySelector("select").focus();
    };
  }

  searchBox.addEventListener("input", () => {
    const terms = nameKey(searchBox.value).split(" ");
    const matches = catalog.filter(p => terms.every(word => nameKey(productName(p) + " " + p.type).includes(word)));
    searchResults.innerHTML = !searchBox.value.trim() ? "" : matches.slice(0,6).map(p =>
      `<button class="text-button" data-compare="${E(p.id)}">${E(productName(p))} · ${moodPrice.format(p.price)}</button>`).join("") || "<p>No products found.</p>";
  });

  function renderWatches() {
    let drops = 0;
    watchItems.innerHTML = Object.entries(watches).map(([id,price]) => {
      const p = byId.get(id);
      const lower = !unavailable(p) && p.price < price;
      if (lower) drops++;
      return `<article><strong>${E(productName(p))}</strong>
        <p class="small ${lower ? "price-drop" : ""}">${lower ? "Price dropped · " : ""}${unavailable(p) ? "Unavailable at last check" : moodPrice.format(p.price) + " now"} · ${moodPrice.format(price)} when tracked</p>
        <div class="compare-actions"><button class="text-button" data-compare="${E(id)}">Compare</button>
        <button class="text-button" data-watch="${E(id)}">Stop tracking</button></div></article>`;
    }).join("") || '<p class="small">Choose Track price when comparing products.</p>';
    dropLink.hidden = !drops;
    dropLink.textContent = " · " + drops;
    document.querySelector("#alert-dot").hidden = !drops;
  }

  function withProfile(callback) {
    if (ready()) return callback();
    compareDialog.close();
    scanDialog.close();
    openAccount(callback);
  }

  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    const data = button.dataset;
    if ("dismiss" in data) button.closest("dialog").close();
    if ("compare" in data) showComparison(data.compare);
    if ("try" in data) openPreview(data.try);
    if (byId.has(data.rate)) withProfile(() => {
      const p = byId.get(data.rate);
      const item = ratingFor(p);
      compareDialog.close();
      editRating(routine.indexOf(item));
      if (!item) {
        fields.product.value = productName(p);
        fields.owned.checked = false;
        updateTraits();
      }
    });
    if (byId.has(data.watch)) withProfile(() => {
      const id = data.watch;
      if (Object.hasOwn(watches,id)) delete watches[id];
      else watches[id] = byId.get(id).price;
      renderWatches();
      queueSave();
      if (!compareDialog.open && !shelf.hidden) return;
      if (!compareDialog.open) showComparison(id);
      for (const control of comparison.querySelectorAll("[data-watch]")) {
        if (control.dataset.watch === id) control.textContent = Object.hasOwn(watches,id) ? "Stop tracking" : "Track price";
      }
    });
  });

  const scanDialog = document.querySelector("#scan");
  const mirror = document.querySelector("#mirror");
  const scanVideo = scanDialog.querySelector("video");
  const scanStatus = document.querySelector("#scan-status");
  const barcode = document.querySelector("#barcode");
  const linkForm = document.querySelector("#link-code");
  const linkProduct = document.querySelector("#link-product");
  const scanStart = document.querySelector("#start-scan");
  const tryStart = document.querySelector("#start-preview");
  const tryStatus = document.querySelector("#try-status");
  const viewport = mirror.querySelector(".shade-viewport");
  let cameraJob;

  function stopToolsCamera() {
    cameraJob?.abort();
    cameraJob = null;
    scanVideo.srcObject?.getTracks().forEach(track => track.stop());
    scanVideo.srcObject = null;
    viewport.hidden = scanVideo.hidden = true;
    scanStart.textContent = "Scan with camera";
    tryStart.textContent = "Start camera";
    tryStatus.textContent = "";
  }

  for (const dialog of [scanDialog,mirror]) dialog.addEventListener("close", stopToolsCamera);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopToolsCamera(); });
  window.addEventListener("pagehide", stopToolsCamera);

  function openPreview(area) {
    document.querySelector("#try-area").value = area;
    mirror.showModal();
  }

  tryStart.onclick = async () => {
    if (cameraJob) return stopToolsCamera();
    const {signal} = cameraJob = new AbortController();
    tryStart.textContent = "Stop camera";
    tryStatus.textContent = "Starting face tracking…";
    viewport.hidden = false;
    function fail(message) {
      if (signal.aborted) return;
      stopToolsCamera();
      tryStatus.textContent = message;
    }
    try {
      const {startShadeCamera} = await import("./selfie-shade.js");
      if (signal.aborted) return;
      await startShadeCamera({
        signal, video: viewport.querySelector("video"), overlay: viewport.querySelector("canvas"),
        getBlushPlacement: () => document.querySelector("#try-area").value,
        getTint: () => ({color: document.querySelector("#try-color").value, alpha: document.querySelector("#try-strength").valueAsNumber / 100}),
        onFrame: ({message}) => { if (tryStatus.textContent !== message) tryStatus.textContent = message; },
        onError: fail
      });
    } catch { fail("Preview unavailable. Check camera permission and your connection."); }
  };

  // UPC-A and zero-padded EAN/GTIN forms share a key. Seeds come from the brand URLs in media.
  function barcodeKey(value) {
    const digits = value.replace(/[ -]/g, "");
    if (!/^(?:\d{8}|\d{12,14})$/.test(digits) || /^0+$/.test(digits)) return "";
    const sum = [...digits].reverse().reduce((n,d,i) => n + Number(d) * (i % 2 ? 3 : 1), 0);
    return sum % 10 ? "" : digits.padStart(14,"0");
  }

  const packageCodes = Object.fromEntries([["302990110227","s2"],["071249671870","m1"],["00011111396494","b1"]]
    .map(([code,id]) => [barcodeKey(code),id]).filter(([key]) => key));

  if (typeof brandBarcodes !== "undefined") {
    for (const [code,id] of Object.entries(brandBarcodes)) {
      const key = barcodeKey(code);
      if (key && byId.has(id)) packageCodes[key] = id;
    }
  }

  function lookupCode() {
    stopToolsCamera();
    const code = barcodeKey(barcode.value);
    linkForm.hidden = true;
    if (!code) { scanStatus.textContent = "Check the digits and try again."; return; }
    const id = linkedCodes[code] || packageCodes[code];
    if (id) {
      scanDialog.close();
      showComparison(id);
      return;
    }
    scanStatus.textContent = "No match yet. Choose a product to remember this barcode.";
    linkForm.hidden = false;
    linkProduct.focus();
  }

  document.querySelector("#open-scan").onclick = () => {
    barcode.value = linkProduct.value = scanStatus.textContent = "";
    linkForm.hidden = true;
    scanDialog.showModal();
  };
  barcode.oninput = () => { linkForm.hidden = true; scanStatus.textContent = ""; };
  document.querySelector("#code-form-local").onsubmit = event => { event.preventDefault(); lookupCode(); };
  linkForm.onsubmit = event => {
    event.preventDefault();
    const code = barcodeKey(barcode.value);
    const p = byName.get(nameKey(linkProduct.value));
    if (!code || !p) { scanStatus.textContent = "Select an exact product from the list."; return; }
    withProfile(() => {
      linkedCodes[code] = p.id;
      queueSave();
      scanDialog.close();
      showComparison(p.id);
    });
  };

  scanStart.onclick = async () => {
    if (cameraJob) { stopToolsCamera(); scanStatus.textContent = ""; return; }
    const {signal} = cameraJob = new AbortController();
    scanStart.textContent = "Stop scanning";
    scanStatus.textContent = "Center the barcode horizontally in the frame.";
    linkForm.hidden = true;
    try {
      let detector;
      try { if (window.BarcodeDetector) detector = new BarcodeDetector(); }
      catch { /* Use the local UPC/EAN decoder. */ }
      const {readBarcode} = await import("./barcode.js");
      if (signal.aborted) return;
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      if (signal.aborted) { stream.getTracks().forEach(t => t.stop()); return; }
      stream.getVideoTracks()[0]?.addEventListener("ended", () => {
        if (!signal.aborted) stopToolsCamera();
      }, {once:true});
      scanVideo.hidden = false;
      scanVideo.srcObject = stream;
      await scanVideo.play();
      while (!signal.aborted) {
        const hits = detector ? await detector.detect(scanVideo).catch(() => []) : [];
        if (signal.aborted) break;
        const code = hits.find(hit => barcodeKey(hit.rawValue))?.rawValue || readBarcode(scanVideo);
        if (code && barcodeKey(code)) { barcode.value = code; lookupCode(); break; }
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    } catch {
      if (!signal.aborted) {
        stopToolsCamera();
        scanStatus.textContent = "Camera unavailable. Enter the barcode digits below.";
      }
    }
  };

  function snapshot(){return JSON.parse(JSON.stringify({preferences,saved,routine,watches,linkedCodes,notes:personal.notes,hidden:personal.hidden,feedback:personal.feedback,shades:personal.shades,collections,collectionMembership}));}
  function resetState(){
    watches = {};
    linkedCodes = {};
    renderWatches();
    stopToolsCamera();
    for (const dialog of [mirror,scanDialog,compareDialog]) dialog.close();
    comparison.replaceChildren();
    searchResults.replaceChildren();
    routine = [];
    routineDialog.close();
    routineForm.reset();
    renderRoutine();
    stopShadeCamera?.();
    personal={name:'',remember:true,notes:{},hidden:[],feedback:{},shades:{}};
    collections = [];
    collectionMembership = {};
    activeCollection = "";
    preferences=defaultPreferences();saved=[];updateCount();greet();
    document.querySelector('#results').hidden=true;
    document.querySelector('#products').replaceChildren();
    resetMoodChat();
    activeMood = "";
    displayedLook = [];
    moodResults.hidden = true;
    moodBudget.value = "";
    moodResults.querySelector("#mood-products").replaceChildren();
    moodResults.querySelector("#mood-result-summary").textContent = "";
    moodResults.querySelector("#mood-result-title").textContent = "";
    document.querySelector('#shelf-products').replaceChildren();
    toggleCreate(false);
    closeRename();
    if(document.querySelector('#consult').open)document.querySelector('#consult').close();
  }
  function hydrate(row){
    resetState();personal.name=row.display_name;
    const s=row.settings||{},p=s.preferences||{};
    for (const p of catalog) {
      const price = s.watches?.[p.id];
      if (Number.isFinite(price) && price > 0) watches[p.id] = price;
    }
    for (const [code,id] of Object.entries(s.linkedCodes || {})) {
      if (code && code === barcodeKey(code) && byId.has(id)) linkedCodes[code] = id;
    }
    renderWatches();
    if (Array.isArray(s.routine)) {
      routine = s.routine.filter(item => item && Object.hasOwn(ratingLabels, item.rating) &&
        ["name", "kind", "trait", "reason", "rating"].every(key => typeof item[key] === "string"));
      renderRoutine();
    }
    if(shadeRanges.includes(p.shadeRange))preferences.shadeRange=p.shadeRange;
    if(Object.hasOwn(undertoneOptions,p.shadeUndertone))preferences.shadeUndertone=p.shadeUndertone;
    if(p.concealerGoal==='brighten')preferences.concealerGoal=p.concealerGoal;
    if(Object.hasOwn(skinFeelOptions,p.skinFeel))preferences.skinFeel=p.skinFeel;
    if(Object.hasOwn(skinGoalOptions,p.skinGoal))preferences.skinGoal=p.skinGoal;
    preferences.fragranceFree=p.fragranceFree===true;
    if(categories[p.category]){
      preferences.category=p.category;
      preferences.type=categories[p.category].types.includes(p.type)?p.type:'Any';
      preferences.care=careOptions().some(([value])=>value===p.care)?p.care:'any';
      if(detailOptions().includes(p.detail))preferences.detail=p.detail;
      if(Number.isFinite(p.budget))preferences.budget=Math.min(150,Math.max(5,p.budget));
    }
    if(Array.isArray(s.saved))saved=[...new Set(s.saved)].filter(id=>catalog.some(p=>p.id===id));
    if (Array.isArray(s.collections)) {
      for (const value of s.collections) {
        if (typeof value !== "string") continue;
        const name = value.trim().slice(0, 40);
        if (name && !collections.some(item => item.toLowerCase() === name.toLowerCase())) collections.push(name);
        if (collections.length === 40) break;
      }
    }
    for (const id of saved) {
      const name = s.collectionMembership?.[id];
      if (collections.includes(name)) collectionMembership[id] = name;
    }
    if(Array.isArray(s.hidden))personal.hidden=s.hidden.filter(id=>catalog.some(p=>p.id===id));
    for (const id of personal.hidden) {
      if (["price", "finish"].includes(s.feedback?.[id])) personal.feedback[id] = s.feedback[id];
    }
    for (const id of saved) {
      if (!Array.isArray(s.shades?.[id])) continue;
      const allowed = shadeVariants(id).map(([name]) => name);
      personal.shades[id] = [...new Set(s.shades[id])].filter(name => allowed.includes(name));
    }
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
  function header(){if(!profilePage.hidden)return '';return '<div class="modal-header"><span class="eyebrow">Your personal Rola</span><button type="button" class="close" data-account-close aria-label="Close account">×</button></div>';}
  function renderAccount(){
    clearPreview();
    if(!client){accountDialog.innerHTML=header()+'<h2 id="account-title">A moment for you.</h2><p class="account-status" id="account-status" role="status"></p><button class="secondary" type="button" data-connect>Retry connection</button>';report(connectionError||'Connecting to sign-in…',!!connectionError);return;}
    if(!loaded){accountDialog.innerHTML=header()+'<h2 id="account-title">A moment for you.</h2><p class="account-status" id="account-status" role="status"></p><button class="secondary" type="button" data-reload>Retry loading profile</button>';report(connectionError||'Loading your profile…',!!connectionError);return;}
    if(!user){
      accountDialog.innerHTML=header()+`<h2 id="account-title">Make Rola yours.</h2><p class="section-description">Sign in or join with an email link.</p><form id="email-form"><label for="account-email">Email address</label><input id="account-email" type="email" autocomplete="email" maxlength="254" required value="${E(email)}"><button class="primary" type="submit">${sent?'Send another email':'Continue with email'}</button></form>${sent?'<form id="code-form"><label for="account-code">If your email includes a code, enter it here</label><input id="account-code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" maxlength="10" required><button class="primary" type="submit">Verify and continue</button></form>':''}<p class="small">Use a trusted browser. You’ll stay signed in until you sign out.</p><p class="account-status" id="account-status" role="status"></p>`;
      return;
    }
    accountDialog.innerHTML=header()+`<h2 id="account-title">${profile?'Account details':'Let’s start with you.'}</h2><p class="small">Signed in as ${E(user.email||'your account')}</p><form id="profile-form"><fieldset><label for="account-name">What should we call you?</label><input id="account-name" maxlength="40" autocomplete="given-name" required value="${E(profile?.display_name||'')}"><img class="account-photo" id="account-photo" alt="Your profile photo" hidden><label for="account-file">Profile photo (optional)</label><input id="account-file" type="file" accept="image/jpeg,image/png,image/webp"><p class="small">JPG, PNG or WebP, up to 3 MB. Uploaded photos are resized and re-encoded. This is a profile picture, not a skin scan.</p><label class="photo-consent"><input type="checkbox" id="account-photo-consent"><span>If I select a photo, I agree to store it privately in my Rola account. It will not be used for skin analysis or model training.</span></label><button class="primary" type="submit">${profile?'Save profile':'Create my profile'}</button></fieldset></form><div class="account-actions">${profile?'<button class="text-button" type="button" data-sync>Retry sync</button>':''}${profile?.avatar_path?'<button class="text-button" type="button" data-remove-photo>Remove photo</button>':''}<button class="text-button" type="button" data-sign-out>Sign out</button></div><p class="account-status" id="account-status" role="status"></p>`;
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
  persistShelf=function(){
    for (const id of Object.keys(collectionMembership)) {
      if (!saved.includes(id)) delete collectionMembership[id];
    }
    for (const id of Object.keys(personal.shades)) {
      if (saved.includes(id)) continue;
      delete personal.shades[id];
      document.querySelectorAll(`[data-shade-product="${id}"]`).forEach(control => {
        control.setAttribute("aria-pressed", "false");
        control.textContent = "Save shade";
      });
    }
    queueSave();
    return true;
  };
  const homePage = document.querySelector("#home-page");
  const profilePage = document.querySelector("#profile-page");
  const homeTitle = document.title;

  const looksPage = document.querySelector("#looks-page");
  const shelfPanels = new Map([
    ["#saved", document.querySelector("#saved-panel")],
    ["#owned", document.querySelector("#owned-panel")],
    ["#alerts", document.querySelector("#watchlist")]
  ]);
  const destinations = [homePage, looksPage, shelf, profilePage];

  function syncPage() {
    const hash = location.hash;
    const page = hash === "#looks" || hash === "#moods" ? looksPage
      : hash === "#profile" && ready() ? profilePage
      : shelfPanels.has(hash) && ready() ? shelf : homePage;
    const changed = page.hidden;
    if (!profilePage.hidden && page !== profilePage) {
      accountDialog.close();
      accountDialog.removeAttribute("role");
      document.body.append(accountDialog);
      clearPreview();
    }
    for (const target of destinations) target.hidden = target !== page;
    if (page === profilePage && changed) {
      if (accountDialog.matches(":modal")) accountDialog.close();
      document.querySelector("#profile-settings").append(accountDialog);
      accountDialog.setAttribute("role", "region");
      renderAccount();
      if (!accountDialog.open) accountDialog.show();
    }
    if (page === shelf) {
      for (const [route,panel] of shelfPanels) panel.hidden = route !== hash;
      if (hash === "#saved") renderShelf();
      else closeRename();
    } else closeRename();
    if (page !== shelf || hash !== "#saved") toggleCreate(false);

    const current = page === shelf ? "#saved" : page === looksPage ? "#looks" : page === profilePage ? "#profile" : "#explore";
    for (const item of document.querySelectorAll("header nav > *, .shelf-nav a")) {
      const selected = item.closest(".shelf-nav") ? item.hash === hash :
        item === accountButton ? current === "#profile" : item.hash === current;
      if (selected) item.setAttribute("aria-current","page");
      else item.removeAttribute("aria-current");
    }
    document.title = page === homePage ? homeTitle : page.querySelector("h1").textContent + " · Rola";
    if (hash === "#explore" && changed) document.querySelector("#explore").scrollIntoView();
    else if (changed) {
      window.scrollTo({top:0,behavior:"instant"});
      (page.querySelector("h1[tabindex]") || document.querySelector("#page-top")).focus({preventScroll:true});
    }
  }

  window.addEventListener("hashchange", syncPage);
  accountButton.addEventListener("click", () => {
    if (!ready()) return openAccount();
    location.hash = "profile";
  });
  document.querySelector("#edit-survey").onclick = () => {
    location.hash = "page-top";
    syncPage();
    begin(null,true);
  };
  document.querySelector("#back-to-top").addEventListener("click", event => {
    event.preventDefault();
    window.scrollTo({ top: 0 });
  });
  document.addEventListener("click", event => {
    const link = event.target.closest("a[href^='#']");
    if (link && shelfPanels.has(link.hash) && !ready()) {
      event.preventDefault();
      openAccount(() => { location.hash = link.hash; });
    }
    if (event.target.closest("[data-save],[data-shade-product],#clear-shelf") && !ready()) {
      event.preventDefault();
      event.stopImmediatePropagation();
      openAccount();
    }
  },true);
  function busy(value){
    authBusy=value;accountDialog.querySelectorAll('button').forEach(b=>b.disabled=value);
    const field=accountDialog.querySelector('fieldset');if(field)field.disabled=value;
  }
  function afterProfile(){
    accountButton.textContent='Your profile';
    if (!profilePage.hidden) { renderAccount(); pendingStart=null; return; }
    accountDialog.close();clearPreview();
    syncPage();
    const start=pendingStart;pendingStart=null;if(start)start();
  }
  async function loadUser(session){
    const id=session?.user?.id||null;
    if(user?.id===id&&loadPromise)return loadPromise;
    if(user?.id===id&&loaded)return;
    if (user && !session?.user && (shelfPanels.has(location.hash) || location.hash === "#profile")) {
      history.replaceState(null,"",location.pathname + location.search);
    }
    const version=++epoch;loaded=false;user=session?.user||null;profile=null;
    syncPage();
    clearTimeout(saveTimer);resetState();accountButton.textContent=user?'Your profile':'Sign in';
    if(!user){
      loaded=true;loadPromise=null;
      if(accountDialog.open) renderAccount();
      else if(shelfPanels.has(location.hash) || location.hash === "#profile") openAccount();
      return;
    }
    loadPromise=(async()=>{
      const result=await client.from('rola_profiles').select('id,display_name,settings,avatar_path').eq('id',id).maybeSingle();
      if(version!==epoch)return;
      if(result.error){connectionError='Your profile could not load. Check the Supabase SQL setup and your connection.';throw result.error;}
      connectionError='';profile=result.data;loaded=true;cloudMessage='Saved to your account.';
      if(profile){hydrate(profile);syncPage();}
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
    if(b.hasAttribute('data-sync')){busy(true);try{await flushSettings();}catch{}finally{busy(false);}return;}
    if(b.hasAttribute('data-sign-out')){
      busy(true);try{
        if(profile){try{await flushSettings();}catch{if(!confirm('Some changes have not synced. Sign out and discard those unsynced changes?'))return;}}
        const result=await client.auth.signOut({scope:'local'});if(result.error)throw result.error;
        pendingStart=null;await loadUser(null);if(location.hash==='#profile')location.hash='page-top';accountDialog.close();notify('Signed out on this browser.');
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
  syncPage();
  connect();

})();
