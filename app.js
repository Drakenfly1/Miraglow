const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const img = (name, alt = "") =>
  `<img loading="lazy" src="assets/${name}.webp" alt="${alt}">`;
const icon = (name) => `<img src="assets/${name}.svg" alt="">`;
const btn = (action, text, cls = "") =>
  `<button class="${cls}" data-action="${action}">${text}</button>`;
const arrows = (id) =>
  `<div class="arrows"><button aria-label="Previous" data-action="prev:${id}">${icon("arrow-left")}</button><button aria-label="Next" data-action="next:${id}">${icon("arrow-right")}</button></div>`;
const names = [
  "Hydrating Milk Cleanser",
  "Mineral Clay Cleanser",
  "Heartleaf Foam Cleanser",
  "Brightening Cleanser",
  "Cica Calming Cleansing Gel",
  "Berry Gel Cleanser",
  "Daily Body Lotion",
  "Exfoliating Body Scrub",
  "Gentle Body Wash",
  "Body Oil",
  "Shea Body Butter",
  "Midnight Black Matte Lipstick",
  "Classic Red Satin Lipstick",
  "Velvet Matte Lipstick",
  "Deep Garnet Satin Lipstick",
  "Vitamin C Energizing Eye Cream",
  "Under Eye Care Brightening Serum",
  "Lid Cleansing Pads",
  "Micro Eye Care Compress Mask",
  "Retinol Renewal Eye Cream",
  "Brightening Eye Serum",
  "Vitamin C Eye Serum",
  "Eye Repair Cream",
  "Soothing Eye Gel",
  "Green Tea Daily Gel Cleanser",
];
const prices = [
  20, 22, 14, 22, 18, 19, 20, 24, 18, 28, 26, 23, 22, 24, 23, 22, 20, 18, 20,
  22, 20, 24, 21, 18, 21,
];
const money = (n) => "$" + n.toFixed(2) + " USD";
const groups = {
  cleanser: [0, 1, 2, 3, 4, 5, 24],
  body: [6, 7, 8, 9, 10],
  lipstick: [12, 13, 11, 14],
  eyes: [15, 16, 17, 18, 19, 20, 21, 22, 23],
  all: names.map((_, i) => i),
};
const titles = {
  cleanser: "Cleanser",
  body: "Body Care",
  eyes: "Eye Care",
  lipstick: "Lipstick",
  all: "All Products",
  toner: "Toner",
  moisturizer: "Moisturizer",
  mask: "Face Mask",
  sun: "Sunscreen",
};
for (const [key, title, , price] of [
  ["toner", "Rosewater Toner", "cat4", 18],
  ["moisturizer", "Barrier Repair Cream", "routine2", 24],
  ["mask", "Hydrating Face Mask", "cat2", 14],
  ["sun", "Daily SPF 40", "cat3", 20],
]) {
  const id = names.length;
  names.push(title);
  prices.push(price);
  groups[key] = [id];
  groups.all.push(id);
}
const photo = (i) => ["cat4", "routine2", "cat2", "cat3"][i - 25] || "p" + i;
const category = (i) =>
  Object.keys(groups).find((k) => k !== "all" && groups[k].includes(i));
const badge = (i) =>
  [3, 4, 11, 22, 24].includes(i)
    ? `<small class="badge b${i}">${i === 3 ? "Best seller" : i === 11 ? "New" : "Sale"}</small>`
    : "";
function card(i, kit = false) {
  return `<article class="product">
<button class="photo" data-action="${kit ? "kit" : "quick"}:${i}">${img(photo(i), names[i])}${badge(i)}<span class="eye">${icon("eye")}</span><span class="choose">${kit ? "Add to routine" : "Choose options"}</span></button>
<div class="info"><small>${titles[category(i)].toUpperCase()}</small>${btn((kit ? "kit:" : "quick:") + i, names[i])}From ${money(prices[i])}</div></article>`;
}
const grid = (ids, kit = false) => ids.map((i) => card(i, kit)).join("");
const slides = [
  [
    "face",
    "Nature That Loves<br>Your Skin",
    "Powered by plant stem cells. Gentle, effective, and kind to your skin",
    "Discover More",
    "featured",
  ],
  [
    "routine1",
    "Hydration That<br>Goes Deeper",
    "A daily dose of moisture for radiant skin.",
    "Explore hydration",
    "routine",
  ],
  [
    "glow",
    "Less Steps, More<br>glow ritual",
    "Clean formulas. Real results. No extra fuss.",
    "Shop now",
    "all",
  ],
];
const cats = ["cleanser", "body", "mask", "sun", "toner", "lipstick", "eyes"];
const tabs = (keys, action) =>
  `<div class="tabs">${keys.map((k, i) => btn(action + ":" + k, img(["cat0", "cat1", "cat2", "cat3", "cat4", "edit3", "p18"][cats.indexOf(k)] || "routine2") + titles[k], i ? "" : "active")).join("")}</div>`;
const benefits = [
  [
    "truck",
    "Free & Fast Delivery",
    "Free delivery over $50. Your glow arrives in 2–3 days.",
  ],
  [
    "shield-check",
    "100% Secure Checkout",
    "Your payment is safe with us. We never store your card info.",
  ],
  [
    "messages-square",
    "Chat With Experts",
    "Stuck? Chat with our team. We actually know what niacinamide is.",
  ],
  [
    "box",
    "30-Day Free Returns",
    "Not your match? Send it back in 30 days. No questions asked.",
  ],
];
const form =
  '<form><input type="email" required placeholder="Enter email" aria-label="Email"><button class="pill">Subscribe</button></form>';
$("#home").innerHTML = `
<div class="hero"><div id="slides"></div><div class="thumbs">${slides.map(([pic], i) => btn("slide:" + i, img(pic, "Slide " + (i + 1)))).join("")}</div>${arrows("slides")}</div>
<section class="wrap"><div class="row"><div><h2>Shop by category</h2><p>Browse our care by what your skin needs. From cleansers to glow-boosters, find<br> your daily favorites in one place</p></div>${arrows("cats")}</div>
<div class="track" id="cats">${cats.map((k, i) => `<a href="#${k}"><b>${i ? titles[k] : "Cleansers"}</b><span>→</span><p>${["Soft wash, fresh skin.", "Soft lips, smooth skin head to toe.", "Weekly treat for instant freshness.", "Light protection, every day.", "Your skin’s calm reset.", "A touch of color.", "Brighten and refresh."][i]}</p>${img(i < 5 ? "cat" + i : photo(i === 5 ? 12 : 18))}</a>`).join("")}</div></section>
<section class="wrap center" id="featured"><h2>Featured Products</h2><p>A curated edit of bestsellers. From daily cleansers to glow-boosting serums, find the essentials<br> that make your ritual simple and your skin happy.</p>${tabs(["cleanser", "toner", "moisturizer", "lipstick"], "feature")}<div class="track" id="products">${grid(groups.cleanser)}</div>${arrows("products")}</section>
<div class="marquee">${"✧　　 Cruelty-free　　 ✧　　 Clean formulas　　 ✧　　 Dermatologist tested　　 ✧　　 Gentle on skin　　 ".repeat(6)}</div>
<section class="wrap center" id="edit"><h2>The Glow Edit</h2><p>Everything your routine needs, from everyday cleanse to overnight repair.</p><div class="mosaic">${["Glowing Skin Season - Up To 40% Off", "New arrivals", "Super Glow Vitamin C Serum", "Lipstick", "Gift sets for every skin type", "Self-Care Week - Buy Serum Get Toner 20% Off"].map((t, i) => `<a href="#${["all", "body", "eyes", "lipstick", "kit", "video"][i]}">${img("edit" + i)}<strong>${t}</strong>${i === 5 ? "<em>▶</em>" : ""}</a>`).join("")}</div></section>
<section id="video" class="center"><video autoplay loop muted playsinline src="assets/ritual.webm"></video><div><h2>Your Daily Glow Routine</h2><p>From cleanser to moisturizer — learn the 3 steps that keep your skin glowing.</p><a class="pill" href="#routine">Shop The Ritual</a></div></section>
<section id="routine" class="wrap split"><div class="panel center"><h2>Build your routine</h2><p>Start with the basics. Your glow begins here.</p><div id="mini"></div>${["Hydrate and plump", "Brighten and glow", "Soothe and protect"].map((t, i) => btn("routine:" + i, `<small>0${i + 1}</small> ${t}<span>→</span>`)).join("")}</div><div id="scene"></div></section>
<section class="wrap" id="trend"><div class="row"><div><h2>Trending now</h2><p>This curated collection delivers soft, clean, and effective care for everyday glow.</p></div>${arrows("trending")}</div><div class="track" id="trending">${grid([6, 7, 8, 9, 10, 11, 14, 12])}</div></section>
<section class="wrap" id="sale"><div class="panel center">Don’t Miss Out!<h2>Glow Sale Ends Tonight</h2><p>Hurry, 20% Off ends in</p><div id="clock"></div>${btn("discount", "Claim My Discount", "pill purple")}</div></section>
<section class="wrap" id="kit"><h2>Build Your Glow Kit</h2><p>Mix and match your favorites. Pick three products for your routine.</p><div class="split"><div>${tabs(["lipstick", "toner", "cleanser"], "pick")}<div class="grid" id="picks">${grid(groups.lipstick, true)}</div></div><aside class="panel" id="bundle"></aside></div></section>
<section id="ingredients"><div class="wrap"><h2>Key ingredients</h2><p>Every formula starts with ingredients chosen for how they feel on your skin.</p></div><div class="keys">${["Nourish Your Skin", "Calm The Redness", "Restore Balance", "Lock The Glow"].map((t, i) => `<a href="#${["body", "cleanser", "toner", "eyes"][i]}" class="${i === 1 ? "active" : ""}">${img("key" + i)}<strong>${t}<br><span class="pill">Explore now</span></strong><b>0${i + 1}</b></a>`).join("")}</div></section>
<section class="wrap center" id="morning"><h2>The morning routine</h2><p>Everything you need for a fresh start, from first cleanse to final glow.</p><div class="split"><div class="still">${img("morning")}${[9, 0, 14].map((id, i) => btn("quick:" + id, "+", "spot s" + i)).join("")}</div><div><div class="track" id="pair">${grid([24, 14, 5, 0])}</div>${arrows("pair")}</div></div></section>
<section class="wrap" id="benefits"><h2>Why Olvena Loves Your Skin</h2><p>Clean, gentle, and made for glow every day.</p><div class="grid">${benefits.map(([ic, t, d]) => `<div>${icon(ic)}<b>${t}</b>${d}</div>`).join("")}</div></section>
<section class="wrap split" id="daily"><div class="grid">${["green0", "green1", "p7", "routine2"].map((n) => img(n)).join("")}</div><div class="panel" id="detail"></div></section>
<section id="subscribe" class="center"><h2>Get 15% Off Your First Order</h2><p>Be the first to know about new arrivals, exclusive offers, and glow tips.</p>${form}${[12, 18, 1, 14, 6, 2].map((i) => img(photo(i))).join("")}</section>
<section id="results" class="wrap split"><div class="panel"><h2>Real skin, real results</h2><p>Dermatologist-tested improvement in hydration, texture and barrier.</p>✓　Hydrated in 7 days<br>✓　Blurs pores instantly<br>✓　Softer, smoother glow<div class="row"><div>+42%<small>Hydration</small></div><div>+78%<small>Smoothness</small></div><div>+91%<small>Radiance</small></div></div></div>
<div><div class="compare">${img("skin0")}${img("skin1")}<div class="line"><span>‹ Before　 ◉　 After ›</span></div><input type="range" aria-label="Before and after" value="50">${btn("quick:3", 'From $22.00 USD<br>Brightening Cleanser<br><span class="pill">Choose options</span>')}</div><div class="tabs">${["Fair skin", "Light skin", "Deep skin"].map((t, i) => btn("skin:" + i, img(["skin0", "green0", "key3"][i]) + t, i ? "" : "active")).join("")}</div></div></section>
<section class="wrap" id="reviews"><h2>Loved by real skin</h2><p>Loved by 15,000+ real beauties. No filters, just honest reviews.</p><div class="track" id="quotes">${["My skin has never felt this soft. The serum sinks in fast and my face stays hydrated all day.", "Finally a routine that does not irritate my skin. Gentle, calming and it smells amazing.", "The cleanser is so gentle but leaves my skin perfectly clean. It is now a staple in my routine."].map((t, i) => `<div class="panel">${img("menu" + i)} ☆ ☆ ☆ ☆ ☆　5.00<p>${t}</p><b>${["Sarah J.", "Sofia L.", "Jessica W."][i]}</b></div>`).join("")}</div>${arrows("quotes")}</section>`;
let slide = 0,
  bag = JSON.parse(localStorage.bag || "[]"),
  kit = [],
  discount = Number(localStorage.discount || 0);
const dialog = $("dialog");
function popup(html) {
  dialog.innerHTML = btn("close", "×", "close") + html;
  if (!dialog.open) dialog.showModal();
}
function hero(i, animate = true) {
  const direction = i < slide ? -1 : 1;
  slide = (i + 3) % 3;
  const el = $("#slides");
  el.innerHTML = [-1, 0, 1]
    .map((offset) => {
      const [pic, title, desc, label, url] = slides[(slide + offset + 3) % 3];
      return `<div style="background-image:url(assets/${pic}.webp)"><div class="caption"><h1>${title}</h1><p>${desc}</p><a class="pill dark" href="#${url}">${label}</a></div></div>`;
    })
    .join("");
  if (animate && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    el.animate(
      [
        { transform: "translateX(" + direction * 92.12 + "%)" },
        { transform: "translateX(0)" },
      ],
      { duration: 650, easing: "cubic-bezier(.2,.65,.3,1)" },
    );
  $$(".thumbs button").forEach((b, j) =>
    b.classList.toggle("active", slide === j),
  );
}
hero(0, false);
setInterval(() => {
  if (
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !document.hidden &&
    !dialog.open &&
    scrollY < innerHeight &&
    !$(".hero").matches(":hover")
  )
    hero(slide + 1);
}, 5200);
function routine(i) {
  $("#scene").innerHTML = img("routine" + i);
  $("#mini").innerHTML = [
    [13, 1, 22],
    [7, 0, 20],
    [15, 16, 17],
  ][i]
    .map((j) => btn("quick:" + j, img(photo(j), names[j])))
    .join("");
  $$("#routine .panel>button").forEach((b, j) =>
    b.classList.toggle("active", i === j),
  );
}
routine(0);
function sizesFor(i) {
  if (category(i) === "lipstick") return ["3.5 g"];
  if (i === 18 || i === 17) return ["30 Pads", "60 Pads"];
  if (category(i) === "eyes")
    return i === 22 ? ["30 g", "50 g"] : ["15 ml", "30 ml", "60 ml"];
  return i === 24 ? ["150 ml", "300 ml"] : ["250 ml", "500 ml"];
}
function details(i) {
  const lip = category(i) === "lipstick";
  const options = lip
    ? ["Single", "Duo Set"]
    : i === 24
      ? ["Pump Bottle", "Eco Refill Pouch", "Glass Bottle"]
      : ["Single", "Duo Set"];
  const sizes = sizesFor(i);
  return `<div class="details" data-id="${i}"><h2>${names[i]}</h2><b>${money(prices[i])}</b><p>${i === 24 ? "Green Tea Daily Gel Cleanser is a refreshing, clarifying gel made for oily and combination skin. Enriched with green tea, gentle BHAs and calming botanicals." : i === 10 ? "Shea Body Butter is a rich, concentrated body butter for dry and rough skin. Shea butter gives deep nourishment and leaves skin feeling soft and comfortable." : titles[category(i)] + " · Olvena"}</p><hr>●　70 items in stock<hr>
 ${[sizes, options].map((list, j) => `<div class="variants"><p>${j ? "Pack" : "Size"}</p>${list.map((t, n) => btn("variant", t, n ? "" : "active")).join("")}</div>`).join("")}
 <div class="row">${btn("minus", "−")}<output>1</output>${btn("plus", "+")}${btn("add", "＋　Add to cart", "pill purple")}</div>${i === 24 ? btn("add", "Buy it now", "pill") : ""}</div>`;
}
$("#detail").innerHTML = details(24);
function quick(i) {
  const pics = [
    photo(i),
    category(i) === "lipstick"
      ? "edit3"
      : i === 24
        ? "green1"
        : i === 10
          ? "routine0"
          : "cat0",
    "edit5",
  ];
  popup(
    `<div class="split quick"><div><div id="big">${img(pics[0])}</div>${pics.map((pic) => btn("photo:" + pic, img(pic, pic))).join("")}</div>${details(i)}</div>`,
  );
}
function updateBag() {
  localStorage.bag = JSON.stringify(bag);
  $("sup").textContent = bag.reduce((n, item) => n + item.qty, 0) || "";
}
updateBag();
function cart() {
  updateBag();
  const total = bag.reduce((n, item) => n + item.qty * prices[item.i], 0);
  popup(
    `<h2>Your bag</h2>${bag.map(({ i, qty, variant }, j) => `<div class="item">${img(photo(i))}<div>${names[i]}<p>${variant} × ${qty}</p></div>${money(prices[i] * qty)}${btn("remove:" + j, "×")}</div>`).join("") || "<p>Your bag is empty.</p>"}<h3>Total ${discount ? "(−" + discount + "%)" : ""}　${money(total * (1 - discount / 100))}</h3>${btn("close", "Continue shopping", "pill")}`,
  );
}
function bundle() {
  $("#bundle").innerHTML =
    "<h2>Your routine</h2>" +
    [0, 1, 2]
      .map(
        (j) =>
          `<div class="item">${j < kit.length ? img(photo(kit[j])) + names[kit[j]] + btn("delete:" + j, "×") : "<span></span>Choose a product"}</div>`,
      )
      .join("") +
    "<h3>Total　" +
    money(kit.reduce((n, i) => n + prices[i], 0)) +
    '</h3><button class="pill purple" data-action="bundle" ' +
    (kit.length < 3 ? "disabled" : "") +
    ">Add to cart</button>";
}
bundle();
let startX;
$(".hero").addEventListener(
  "touchstart",
  (e) => (startX = e.touches[0].clientX),
  { passive: true },
);
$(".hero").addEventListener("touchend", (e) => {
  const diff = startX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 50) hero(slide + Math.sign(diff));
});
const menu = $("#mega");
const lists = [
  [
    "Favorites",
    "Lip Sleeping Mask",
    "Tinted Moisturizer SPF",
    "Vitamin C Brightening Drops",
    "Carbon Fiber Hood",
    "Eye Care",
    "Gentle Foaming Cleanser",
    "Azelaic Acid Serum",
    "Jade Gua Sha Tool",
    "Rose Quartz Facial Roller",
  ],
  [
    "Exclusive Deals",
    "Micellar Cleansing Water",
    "Barrier Repair Cream",
    "Rosewater Toner",
    "Performance Radiator",
    "Calm Root Serum",
    "New & Noteworthy",
    "Vitamin C + E Serum",
    "Daily SPF 40 Stick",
    "Ceramide Night Cream",
  ],
  [
    "Trending Now",
    "Retinol Renewal Oil",
    "Overnight Lipstick",
    "Petal Cleansing Balm",
    "Niacinamide Serum",
    "Daily Rituals",
    "Overnight Recovery Mask",
    "Peptide Eye Cream",
    "Exfoliating Enzyme",
    "Hyaluronic Acid Serum",
  ],
];
function showMenu(name) {
  const links = lists.map(
    (list, j) =>
      "<div>" +
      list
        .map(
          (label, i) =>
            `<a class="${i === 0 || label === "Eye Care" || label === "Daily Rituals" || label === "New & Noteworthy" ? "bold" : ""}" href="#${
              [
                [
                  "all",
                  "lipstick",
                  "sun",
                  "eyes",
                  "body",
                  "eyes",
                  "cleanser",
                  "eyes",
                  "body",
                  "body",
                ],
                [
                  "sale",
                  "cleanser",
                  "moisturizer",
                  "toner",
                  "body",
                  "toner",
                  "trend",
                  "eyes",
                  "sun",
                  "moisturizer",
                ],
                [
                  "trend",
                  "body",
                  "lipstick",
                  "cleanser",
                  "toner",
                  "routine",
                  "mask",
                  "eyes",
                  "cleanser",
                  "toner",
                ],
              ][j][i]
            }">${label}</a>`,
        )
        .join("") +
      "</div>",
  );
  menu.innerHTML =
    '<div class="wrap columns">' +
    (name === "Shop"
      ? links.join("") +
        '<a href="#all"><b>Your Glow Starts Here</b>' +
        img("shop") +
        "New Arrivals — 20% Off<br><u>Shop now</u></a>"
      : name === "Collections"
        ? links[2] +
          ["Glow Essentials", "Renewal Ritual Bundle", "Barrier & Glow Bundle"]
            .map(
              (t, i) =>
                `<a href="#${["cleanser", "body", "kit"][i]}">${img("menu" + i)}${t}</a>`,
            )
            .join("")
        : ["routine", "ingredients", "results", "reviews", "contact"]
            .map((k) => `<a href="#${k}">${k.toUpperCase()}</a>`)
            .join("")) +
    "</div>";
}
$$("[data-menu]").forEach((b) => {
  b.onmouseenter = () => {
    if (innerWidth > 760) showMenu(b.dataset.menu);
  };
  b.onclick = () => showMenu(b.dataset.menu);
});
$("header").onmouseleave = () => menu.replaceChildren();
$$("nav a,.tools,.logo").forEach(
  (b) => (b.onmouseenter = () => menu.replaceChildren()),
);
$$(".keys a").forEach(
  (a) =>
    (a.onmouseenter = () => {
      $$(".keys a").forEach((el) => el.classList.toggle("active", el === a));
    }),
);
$(".compare input").oninput = (e) =>
  $(".compare").style.setProperty("--pos", e.target.value + "%");
function route() {
  const k = location.hash.slice(1) || "home";
  const listing = Object.hasOwn(groups, k);
  $("#catalog").hidden = !listing;
  $("#home").hidden = listing;
  menu.replaceChildren();
  if (listing) {
    $("#catalog").innerHTML =
      `<div class="banner"><h1>${titles[k]}</h1>Home　›　${titles[k]}<p>${k === "eyes" ? "Eye creams and treatments made for the delicate under-eye area. Help reduce the look of puffiness, dark circles and fine lines." : ""}</p></div>
 <div class="split"><aside><details open><summary>Product type</summary>${Object.keys(
   titles,
 )
   .map(
     (key) =>
       `<a href="#${key}">${key === k ? "☑" : "□"}　${titles[key]} (${groups[key].length})</a>`,
   )
   .join(
     "",
   )}</details><details open class="sizes"><summary>Size</summary>${[...new Set(groups[k].flatMap(sizesFor))].map((v) => "<button>" + v + "</button>").join("")}</details><details open><summary>Price</summary><input aria-label="Maximum price" type="range" min="14" max="28" value="28"><p id="max"></p></details></aside><div><div class="row"><span id="count"></span><select aria-label="Sort by"><option>Featured</option><option>Price, low to high</option><option>Price, high to low</option></select></div><div class="grid"></div></div></div>`;
    const filter = () => {
      const limit = $("#catalog input").value,
        sort = $("select").selectedIndex,
        size = $(".sizes .active")?.textContent,
        ids = groups[k].filter(
          (i) => prices[i] <= limit && (!size || sizesFor(i).includes(size)),
        );
      if (sort)
        ids.sort((a, b) => (sort === 1 ? 1 : -1) * (prices[a] - prices[b]));
      $("#max").textContent = "Up to " + money(+limit);
      $("#count").textContent =
        "Showing " + ids.length + " of " + groups[k].length + " results";
      $("#catalog .grid").innerHTML = grid(ids);
    };
    $$(".sizes button").forEach(
      (b) =>
        (b.onclick = () => {
          const was = b.matches(".active");
          $$(".sizes button").forEach((v) => v.classList.remove("active"));
          if (!was) b.classList.add("active");
          filter();
        }),
    );
    $("#catalog input").oninput = $("select").onchange = filter;
    filter();
  }
  requestAnimationFrame(() => {
    if (listing || k === "home") scrollTo(0, 0);
    else document.getElementById(k)?.scrollIntoView();
  });
}
onhashchange = route;
route();
document.onclick = (e) => {
  const b = e.target.closest("[data-action]");
  if (!e.target.closest("[data-menu]")) menu.replaceChildren();
  if (e.target === dialog) dialog.close();
  if (!b) return;
  const [act, key] = b.dataset.action.split(":"),
    i = Number(key);
  const active = () =>
    [...b.parentElement.children].forEach((el) =>
      el.classList.toggle("active", el === b),
    );
  const d = b.closest(".details"),
    qty = d?.querySelector("output");
  switch (act) {
    case "up":
      scrollTo({ top: 0, behavior: "smooth" });
      break;
    case "slide":
      hero(i);
      break;
    case "next":
    case "prev": {
      const dir = act === "next" ? 1 : -1,
        el = $("#" + key);
      if (key === "slides") hero(slide + dir);
      else
        el.scrollBy({
          left:
            dir *
            (el.children[1]?.offsetLeft - el.children[0].offsetLeft ||
              el.clientWidth),
          behavior: "smooth",
        });
      break;
    }
    case "routine":
      routine(i);
      break;
    case "feature":
    case "pick": {
      active();
      const el = $(act === "pick" ? "#picks" : "#products");
      el.innerHTML = grid(groups[key], act === "pick");
      el.scrollLeft = 0;
      break;
    }
    case "quick":
      quick(i);
      break;
    case "photo":
      $("#big").innerHTML = img(key);
      break;
    case "close":
      dialog.close();
      break;
    case "variant":
      active();
      break;
    case "plus":
      qty.value = +qty.value + 1;
      break;
    case "minus":
      qty.value = Math.max(1, +qty.value - 1);
      break;
    case "add":
      bag.push({
        i: +d.dataset.id,
        qty: +qty.value,
        variant: [...d.querySelectorAll(".variants .active")]
          .map((el) => el.textContent)
          .join(" / "),
      });
      cart();
      break;
    case "remove":
      bag.splice(i, 1);
      cart();
      break;
    case "cart":
      cart();
      break;
    case "discount":
      localStorage.discount = discount = 20;
      b.textContent = "20% applied";
      break;
    case "kit":
      if (kit.length < 3) kit.push(i);
      bundle();
      break;
    case "delete":
      kit.splice(i, 1);
      bundle();
      break;
    case "bundle":
      bag.push(...kit.map((i) => ({ i, qty: 1, variant: "Glow Kit" })));
      kit = [];
      bundle();
      cart();
      break;
    case "skin":
      active();
      $$(".compare img").forEach(
        (el, j) =>
          (el.src =
            "assets/" + (i ? ["", "green0", "key3"][i] : "skin" + j) + ".webp"),
      );
      break;
    case "search":
      popup(
        '<h2>Search</h2><input id="query" type="search" placeholder="Search products" autofocus><div id="matches"></div>',
      );
      $("#query").oninput = () => {
        $("#matches").innerHTML =
          groups.all
            .filter((i) =>
              names[i].toLowerCase().includes($("#query").value.toLowerCase()),
            )
            .map((i) => btn("quick:" + i, img(photo(i)) + names[i], "item"))
            .join("") || "No results";
      };
      $("#query").oninput();
      break;
    case "profile":
      popup(
        '<h2>Your profile</h2><p>Local guest profile</p><form><input required placeholder="Your name" maxlength="60"><button class="pill">Save</button></form>',
      );
      $("dialog input").value = localStorage.profile || "";
      break;
  }
};
document.onsubmit = (e) => {
  e.preventDefault();
  const input = e.target.querySelector("input");
  if (input.type === "email") {
    localStorage.discount = discount = Math.max(15, discount);
    e.target.textContent =
      "Discount applied locally. Email delivery unavailable in demo.";
  } else {
    localStorage.profile = input.value;
    dialog.close();
  }
};
onscroll = () => ($("#up").hidden = scrollY < 400);
const end = Number(localStorage.end) || Date.now() + 373 * 86400000 + 21500000;
localStorage.end = end;
function tick() {
  const t = Math.max(0, Math.floor((end - Date.now()) / 1000));
  $("#clock").innerHTML = [
    Math.floor(t / 86400),
    Math.floor(t / 3600) % 24,
    Math.floor(t / 60) % 60,
    t % 60,
  ]
    .map(
      (v, i) =>
        `<div><b>${String(v).padStart(2, "0")}</b>${["Days", "Hours", "Min", "Sec"][i]}</div>`,
    )
    .join("");
}
tick();
setInterval(tick, 1000);
const observer = new IntersectionObserver((entries) =>
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  }),
);
$$("section,footer .wrap>img").forEach((el) => observer.observe(el));
