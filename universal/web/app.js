(() => {
"use strict";
const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "globe-and-homestead-browser-test-v1";
const LEGACY_STORAGE_KEY = "audio-city-life-browser-test-v1";
const root = document.documentElement;
const setup = $("character-setup"), game = $("game");
let saved = {};
try {
  saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY) || "{}") || {};
  if (!localStorage.getItem(STORAGE_KEY) && localStorage.getItem(LEGACY_STORAGE_KEY)) localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
} catch (_) {
  saved = {};
}
const persist = () => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(saved)); return true; }
  catch (_) { return false; }
};
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
const focusNotificationDestination = () => {
  const rawTarget = window.location.hash;
  if (!rawTarget || !/^#[a-z0-9-]+$/i.test(rawTarget)) return;
  const destination = document.querySelector(rawTarget);
  if (!destination || destination.closest("[hidden]")) return;
  if (!destination.hasAttribute("tabindex") && !/^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(destination.tagName)) {
    destination.setAttribute("tabindex", "-1");
  }
  destination.focus({ preventScroll: false });
  const heading = destination.closest("section")?.querySelector("h1,h2,h3");
  if (heading && heading !== destination) {
    $("notification-summary").textContent = "Opened the part of Global Homestead that needs your attention: " + heading.textContent + ".";
  }
};
window.addEventListener("hashchange", focusNotificationDestination);
if (window.location.hash) window.addEventListener("DOMContentLoaded", focusNotificationDestination, { once: true });
if (saved.profile) {
  $("player-name").value = saved.profile.name || "";
  $("character-style").value = saved.profile.style || "adventurer";
  $("starter-home").value = saved.profile.home || "cozy";
  $("character-footwear").value = saved.profile.footwear || "sneakers";
  (saved.profile.accessNeeds || []).forEach((need) => {
    const option = Array.from(document.querySelectorAll('input[name="character-access"]')).find((item) => item.value === need);
    if (option) option.checked = true;
  });
  const savedUsername = saved.profile.username || saved.profile.name || "player";
  $("saved-profile-status").textContent = "Welcome back, " + savedUsername + ". Your profile is saved on this device only.";
  $("continue-saved").textContent = "Continue as " + savedUsername;
  $("continue-saved").hidden = false;
}
const playSound = (name, testMode = false) => {
  if (!$("sound-toggle").checked || !$("sound-volume").valueAsNumber) {
    if (testMode) $("sound-description").textContent = "Sound effects are muted or the volume is at zero. Turn them on and raise the volume to test original synthesized footsteps.";
    return Promise.resolve(false);
  }
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    if (testMode) $("sound-description").textContent = "Sound playback is not supported in this browser. Written descriptions remain available.";
    return Promise.resolve(false);
  }
  let context;
  try {
    context = new AudioContextClass();
    if (context.state === "suspended") context.resume().catch(() => {});
    const now = context.currentTime;
    const master = context.createGain();
    master.gain.value = $("sound-volume").valueAsNumber / 100 * 0.42;
    master.connect(context.destination);
    const shoe = saved.profile?.footwear || "sneakers";
    const shoeTone = shoe === "boots" ? 1150 : shoe === "high-heels" ? 2100 : shoe === "dress-shoes" ? 1650 : shoe === "barefoot" ? 420 : 900;
    const makeStep = (at, index) => {
      const duration = shoe === "boots" ? 0.22 : 0.16;
      const buffer = context.createBuffer(1, Math.floor(context.sampleRate * duration), context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2.8);
      const noise = context.createBufferSource();
      noise.buffer = buffer;
      const filter = context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(shoeTone, at);
      filter.frequency.exponentialRampToValueAtTime(Math.max(240, shoeTone * 0.42), at + duration);
      const stepGain = context.createGain();
      stepGain.gain.setValueAtTime(0.0001, at);
      stepGain.gain.exponentialRampToValueAtTime(index % 2 ? 0.28 : 0.34, at + 0.012);
      stepGain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      noise.connect(filter); filter.connect(stepGain); stepGain.connect(master);
      noise.start(at); noise.stop(at + duration);
      const thud = context.createOscillator();
      const thudGain = context.createGain();
      thud.type = "sine";
      thud.frequency.setValueAtTime(shoe === "boots" ? 88 : 118, at);
      thud.frequency.exponentialRampToValueAtTime(48, at + 0.11);
      thudGain.gain.setValueAtTime(0.0001, at);
      thudGain.gain.exponentialRampToValueAtTime(0.2, at + 0.008);
      thudGain.gain.exponentialRampToValueAtTime(0.0001, at + 0.12);
      thud.connect(thudGain); thudGain.connect(master);
      thud.start(at); thud.stop(at + 0.13);
      if (shoe === "high-heels" || shoe === "dress-shoes") {
        const click = context.createOscillator();
        const clickGain = context.createGain();
        click.type = "triangle";
        click.frequency.setValueAtTime(shoeTone * 1.25, at + 0.018);
        clickGain.gain.setValueAtTime(0.0001, at + 0.018);
        clickGain.gain.exponentialRampToValueAtTime(0.075, at + 0.025);
        clickGain.gain.exponentialRampToValueAtTime(0.0001, at + 0.07);
        click.connect(clickGain); clickGain.connect(master);
        click.start(at + 0.018); click.stop(at + 0.075);
      }
    };
    [0, 0.34, 0.68, 1.02].forEach((offset, index) => makeStep(now + offset, index));
    if (testMode) $("sound-description").textContent = "Sound test: four original synthesized footsteps on a hard path, shaped for " + shoe.replace("-", " ") + ".";
    window.setTimeout(() => context.close().catch(() => {}), 1750);
    return Promise.resolve(true);
  } catch (_) {
    if (context) context.close().catch(() => {});
    if (testMode) $("sound-description").textContent = "The synthesized footstep effect could not play. Written instructions remain available.";
    return Promise.resolve(false);
  }
};
const applySettings = () => {
  const settings = saved.settings || {};
  $("large-text").checked = Boolean(settings.largeText);
  $("high-contrast").checked = Boolean(settings.highContrast);
  $("reduce-motion").checked = settings.reduceMotion !== false;
  $("sound-toggle").checked = Boolean(settings.sound);
  $("sound-volume").value = Number.isFinite(settings.volume) ? settings.volume : 60;
  $("sound-volume-value").textContent = $("sound-volume").value + " percent";
  const notificationSettings = saved.notificationSettings || {};
  $("notification-sounds").checked = notificationSettings.enabled !== false;
  $("notification-sound-style").value = notificationSettings.style || "bell";
  $("notification-volume").value = Number.isFinite(notificationSettings.volume) ? notificationSettings.volume : 60;
  $("notification-volume-value").textContent = $("notification-volume").value + " percent";
  root.classList.toggle("large-text", Boolean(settings.largeText));
  root.classList.toggle("high-contrast", Boolean(settings.highContrast));
  root.dataset.reduceMotion = String(settings.reduceMotion !== false);
};
const saveSettings = () => {
  saved.settings = {
    largeText: $("large-text").checked,
    highContrast: $("high-contrast").checked,
    reduceMotion: $("reduce-motion").checked,
    sound: $("sound-toggle").checked,
    volume: $("sound-volume").valueAsNumber
  };
  persist();
};
applySettings();
const notificationStore = () => {
  if (!Array.isArray(saved.notifications)) saved.notifications = [];
  return saved.notifications;
};
const refreshNotifications = () => {
  const items = notificationStore();
  const unread = items.filter((item) => !item.read).length;
  $("notification-bell").textContent = "Notifications bell. " + unread + " unread";
  $("notification-bell").setAttribute("aria-label", "Notifications bell. " + unread + " unread");
  $("notification-summary").textContent = items.length
    ? items.length + " notifications. " + unread + " unread."
    : "No new notifications.";
  const list = $("notification-list");
  list.replaceChildren();
  if (!items.length) {
    const empty = document.createElement("li");
    empty.textContent = "No notifications yet.";
    list.append(empty);
    return;
  }
  items.slice().reverse().forEach((item) => {
    const li = document.createElement("li");
    li.textContent = (item.read ? "Read: " : "Unread: ") + item.title + ". " + item.message;
    list.append(li);
  });
};
const saveNotificationSettings = () => {
  saved.notificationSettings = {
    enabled: $("notification-sounds").checked,
    style: $("notification-sound-style").value,
    volume: $("notification-volume").valueAsNumber
  };
  persist();
};
const playNotificationTone = () => {
  const prefs = saved.notificationSettings || {};
  if (prefs.enabled === false || prefs.style === "quiet" || !prefs.volume) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    $("notification-sound-status").textContent = "This browser does not support notification sound preview.";
    return;
  }
  try {
    const context = new AudioContextClass();
    if (context.state === "suspended") context.resume().catch(() => {});
    const volume = (prefs.volume || 60) / 100 * 0.12;
    const patterns = {
      bell: [{ f: 880, t: 0, d: 0.42 }, { f: 1175, t: 0.08, d: 0.5 }],
      "soft-chime": [{ f: 660, t: 0, d: 0.34 }, { f: 880, t: 0.16, d: 0.48 }],
      "double-tone": [{ f: 740, t: 0, d: 0.16 }, { f: 990, t: 0.24, d: 0.2 }]
    };
    (patterns[prefs.style] || patterns.bell).forEach((tone) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = tone.f;
      gain.gain.setValueAtTime(0.0001, context.currentTime + tone.t);
      gain.gain.exponentialRampToValueAtTime(volume, context.currentTime + tone.t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + tone.t + tone.d);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(context.currentTime + tone.t);
      oscillator.stop(context.currentTime + tone.t + tone.d + 0.03);
    });
    window.setTimeout(() => context.close().catch(() => {}), 1100);
  } catch (_) {
    $("notification-sound-status").textContent = "The notification tone could not be played in this browser.";
  }
};
const addNotification = (title, message) => {
  const items = notificationStore();
  items.push({ id: Date.now() + "-" + items.length, title, message, read: false, createdAt: new Date().toISOString() });
  if (items.length > 100) items.splice(0, items.length - 100);
  persist();
  refreshNotifications();
  $("notification-summary").textContent = "New notification: " + title + ". " + message;
  playNotificationTone();
};
refreshNotifications();
$("notification-bell").addEventListener("click", () => {
  const panel = $("notification-panel");
  const opening = panel.hidden;
  panel.hidden = !opening;
  $("notification-bell").setAttribute("aria-expanded", String(opening));
  if (opening) $("notification-summary").textContent = notificationStore().length + " notifications. " + notificationStore().filter((item) => !item.read).length + " unread.";
});
$("mark-notifications-read").addEventListener("click", () => {
  notificationStore().forEach((item) => { item.read = true; });
  persist();
  refreshNotifications();
  $("notification-summary").textContent = "All notifications marked as read.";
});
$("notification-sounds").addEventListener("change", saveNotificationSettings);
$("notification-sound-style").addEventListener("change", saveNotificationSettings);
$("notification-volume").addEventListener("input", () => {
  $("notification-volume-value").textContent = $("notification-volume").value + " percent";
  saveNotificationSettings();
});
$("preview-notification-sound").addEventListener("click", () => {
  saveNotificationSettings();
  if (!$("notification-sounds").checked || $("notification-sound-style").value === "quiet" || !$("notification-volume").valueAsNumber) {
    $("notification-sound-status").textContent = "Notification sounds are muted. Turn them on and raise the volume to preview.";
    return;
  }
  $("notification-sound-status").textContent = "Playing the selected notification tone.";
  playNotificationTone();
});


const MARKET_CATALOG = [
{id:"orchard-apples",name:"Orchard Fresh Apples",brand:"Orchard Day",category:"Fresh produce",price:3,description:"A bag of crisp red apples from the fictional Orchard Day brand."},
{id:"whole-milk",name:"Farmhouse Whole Milk",brand:"MeadowMorn",category:"Dairy",price:4,description:"A one-quart carton of whole milk from MeadowMorn."},
{id:"sandwich-bread",name:"Soft Sandwich Bread",brand:"DailyLoaf",category:"Bakery",price:3,description:"A fresh loaf of soft sliced sandwich bread from DailyLoaf."},
{id:"crunch-cereal",name:"Honey Crunch Cereal",brand:"Sunny Spoon",category:"Breakfast",price:5,description:"A family-size box of honey-flavored cereal from Sunny Spoon."},
{id:"spring-water",name:"Spring Water",brand:"ClearBrook",category:"Drinks",price:2,description:"A bottle of drinking water from ClearBrook."},
{id:"potato-chips",name:"Sea Salt Potato Chips",brand:"Crisp Harbor",category:"Snacks",price:3,description:"A share-size bag of sea salt potato chips from Crisp Harbor."},
{id:"pasta",name:"Classic Pasta",brand:"Golden Table",category:"Pantry",price:2,description:"A one-pound package of dry pasta from Golden Table."},
{id:"dish-soap",name:"Fresh Citrus Dish Soap",brand:"BrightNest",category:"Household",price:4,description:"A bottle of citrus-scented dish soap from BrightNest."}
];
const marketCart=()=>{if(!Array.isArray(saved.marketCart))saved.marketCart=[];return saved.marketCart;};
const marketOwned=()=>{if(!Array.isArray(saved.marketOwned))saved.marketOwned=[];return saved.marketOwned;};
const marketTotal=()=>marketCart().reduce((sum,line)=>{const p=MARKET_CATALOG.find(x=>x.id===line.id);return sum+(p?p.price*line.quantity:0);},0);
const updateMarketUI=()=>{
const atMarket=saved.lastLocation==="FreshWay Market";
$("market-location-status").textContent=atMarket?"You are inside FreshWay Market. Browse the shelves and add products to your basket.":"You are not at FreshWay Market. Visit the store in the starter neighborhood to shop.";
const productList=$("market-product-list");productList.replaceChildren();
MARKET_CATALOG.forEach(product=>{
const li=document.createElement("li");li.className="product-row";const details=document.createElement("div");const name=document.createElement("strong");name.textContent=product.name;
const info=document.createElement("p");info.textContent=product.brand+" · "+product.category+" · "+product.price+" game credits. "+product.description;details.append(name,info);
const add=document.createElement("button");add.type="button";add.textContent="Add "+product.name+" to basket";add.disabled=!atMarket;
add.addEventListener("click",()=>{if(saved.lastLocation!=="FreshWay Market")return;const line=marketCart().find(x=>x.id===product.id);if(line)line.quantity+=1;else marketCart().push({id:product.id,quantity:1});persist();updateMarketUI();$("market-purchase-status").textContent=product.name+" added to your shopping basket.";});
li.append(details,add);productList.append(li);
});
const cartList=$("market-cart-list");cartList.replaceChildren();
if(!marketCart().length){const empty=document.createElement("li");empty.textContent="Your shopping basket is empty.";cartList.append(empty);}
else marketCart().forEach(line=>{const p=MARKET_CATALOG.find(x=>x.id===line.id);if(!p||!Number.isInteger(line.quantity)||line.quantity<1)return;
const li=document.createElement("li");li.className="product-row";const details=document.createElement("span");details.textContent=p.name+", quantity "+line.quantity+", line total "+(p.price*line.quantity)+" credits.";
const remove=document.createElement("button");remove.type="button";remove.textContent="Remove one "+p.name;remove.disabled=!atMarket;remove.addEventListener("click",()=>{line.quantity-=1;if(line.quantity<1)saved.marketCart=marketCart().filter(x=>x.id!==line.id);persist();updateMarketUI();});
li.append(details,remove);cartList.append(li);});
const total=marketTotal();$("market-cart-total").textContent="Basket total: "+total+" game credits.";
$("market-checkout").disabled=!atMarket||total===0||total>(saved.credits||0);$("market-clear-cart").disabled=!atMarket||total===0;
const ownedList=$("market-owned-list");ownedList.replaceChildren();
if(!marketOwned().length){const empty=document.createElement("li");empty.textContent="No FreshWay Market products purchased yet.";ownedList.append(empty);}
else marketOwned().forEach(entry=>{const p=MARKET_CATALOG.find(x=>x.id===entry.id);if(!p)return;const li=document.createElement("li");li.textContent=p.name+", quantity "+entry.quantity+". "+p.description;ownedList.append(li);});
$("market-owned-status").textContent=marketOwned().length?"Your shopping bag contains "+marketOwned().reduce((sum,x)=>sum+x.quantity,0)+" products across "+marketOwned().length+" product types. Purchases are saved on this device.":"You have not purchased any FreshWay Market products yet.";
};

const updateJobUI = () => {
  const status = saved.job ? saved.job.status : "not-started";
  $("accept-job").hidden = status !== "not-started";
  $("pickup-job").hidden = !(status === "accepted" && saved.lastLocation === "Corner Market");
  $("complete-job").hidden = !(status === "picked-up" && saved.lastLocation === "Community Plaza");
  $("job-state").textContent = status === "completed"
    ? "Delivery completed. You earned 25 game credits."
    : status === "accepted"
      ? "Delivery accepted. Visit Corner Market to pick up the parcel."
      : status === "picked-up"
        ? "Parcel picked up. Visit Community Plaza to deliver it."
        : "No delivery job accepted yet.";
  const stockStatus = saved.stockJob ? saved.stockJob.status : "not-started";
  $("accept-stock-job").hidden = stockStatus !== "not-started";
  $("complete-stock-job").hidden = !(stockStatus === "accepted" && saved.lastLocation === "Corner Market");
  $("stock-job-state").textContent = stockStatus === "completed"
    ? "Restocking shift completed. You earned 15 game credits."
    : stockStatus === "accepted"
      ? "Restocking shift accepted. Visit Corner Market to stock the shelves."
      : "No restocking shift accepted yet.";
  $("wallet-status").textContent = "Wallet: " + (saved.credits || 0) + " game credits.";
};
const SERVICE_APPS = {
  gotogether: {
    id: "gotogether", name: "GoTogether", category: "Passenger rides",
    description: "Accept a simulated passenger request, drive to the pickup point, collect your in-game passenger, and complete the trip.",
    pickup: "Community Plaza", dropoff: "FreshWay Market", reward: 30
  },
  dashbasket: {
    id: "dashbasket", name: "DashBasket", category: "Restaurant delivery",
    description: "Collect a prepared meal from the fictional Copper Kettle Café and deliver it to the community plaza.",
    pickup: "Copper Kettle Café", dropoff: "Community Plaza", reward: 25
  },
  cartharbor: {
    id: "cartharbor", name: "CartHarbor", category: "Grocery delivery",
    description: "Collect a grocery order from FreshWay Market and deliver it to your customer's home.",
    pickup: "FreshWay Market", dropoff: "your home", reward: 35
  },
  parcelpath: {
    id: "parcelpath", name: "ParcelPath", category: "Parcel courier",
    description: "Collect a parcel from Corner Market and deliver it to Community Plaza.",
    pickup: "Corner Market", dropoff: "Community Plaza", reward: 25
  }
};
const activeServiceJob = () => saved.serviceJob && typeof saved.serviceJob === "object" ? saved.serviceJob : null;
const renderServiceApps = () => {
  const app = SERVICE_APPS[$("service-app-choice").value] || SERVICE_APPS.gotogether;
  const job = activeServiceJob();
  const matching = job && job.appId === app.id;
  $("service-app-description").textContent = app.category + ". " + app.description + " Pickup: " + app.pickup + ". Drop-off: " + app.dropoff + ". Reward: " + app.reward + " game credits.";
  $("service-app-accept").textContent = "Accept " + app.name + " request";
  $("service-app-accept").hidden = Boolean(matching && job.status !== "completed");
  $("service-app-accept").disabled = Boolean(job && job.status !== "completed");
  $("service-app-pickup").hidden = !(matching && job.status === "accepted" && saved.lastLocation === app.pickup);
  $("service-app-complete").hidden = !(matching && job.status === "picked-up" && saved.lastLocation === app.dropoff);
  if (!job) {
    $("service-app-status").textContent = "No active service request. Choose an app and accept a practice request.";
  } else if (matching && job.status === "accepted") {
    $("service-app-status").textContent = "Request accepted with " + app.name + ". Go to " + app.pickup + " to collect the " + (app.id === "gotogether" ? "passenger" : "order") + ". Your current location is " + (saved.lastLocation || "your home") + ".";
  } else if (matching && job.status === "picked-up") {
    $("service-app-status").textContent = (app.id === "gotogether" ? "Passenger is in your vehicle. " : "Order is loaded. ") + "Go to " + app.dropoff + " to complete the trip.";
  } else if (matching && job.status === "completed") {
    $("service-app-status").textContent = app.name + " request completed. You earned " + app.reward + " game credits. Accept another request whenever you are ready.";
  } else if (job.status !== "completed") {
    $("service-app-status").textContent = "You have an active " + (SERVICE_APPS[job.appId]?.name || "service") + " request. Finish it before accepting another.";
  } else {
    $("service-app-status").textContent = "Your last " + (SERVICE_APPS[job.appId]?.name || "service") + " request is complete. Choose an app to accept another.";
  }
};
$("service-app-choice").addEventListener("change", renderServiceApps);
$("service-app-accept").addEventListener("click", () => {
  const app = SERVICE_APPS[$("service-app-choice").value] || SERVICE_APPS.gotogether;
  const job = activeServiceJob();
  if (job && job.status !== "completed") return;
  saved.serviceJob = { appId: app.id, status: "accepted", pickup: app.pickup, dropoff: app.dropoff, reward: app.reward, createdAt: new Date().toISOString() };
  persist();
  addNotification(app.name + " request accepted", "Go to " + app.pickup + " to begin your " + app.category.toLowerCase() + " job.");
  renderServiceApps();
});
$("service-app-pickup").addEventListener("click", () => {
  const job = activeServiceJob();
  if (!job || job.status !== "accepted" || saved.lastLocation !== job.pickup) return;
  job.status = "picked-up";
  persist();
  const app = SERVICE_APPS[job.appId];
  addNotification(app.name + " pickup complete", "Continue to " + app.dropoff + " to finish the request.");
  renderServiceApps();
});
$("service-app-complete").addEventListener("click", () => {
  const job = activeServiceJob();
  if (!job || job.status !== "picked-up" || saved.lastLocation !== job.dropoff) return;
  const app = SERVICE_APPS[job.appId];
  job.status = "completed";
  saved.credits = (saved.credits || 0) + app.reward;
  persist();
  updateJobUI();
  addNotification(app.name + " trip completed", "You earned " + app.reward + " game credits.");
  renderServiceApps();
});
const updateHomeUI = () => {
  const items = Array.isArray(saved.homeItems) ? saved.homeItems : [];
  const catalog = [
    { id: "lamp", name: "Warm bedside lamp", cost: 10, description: "A small lamp with a warm, soft glow beside the bed." },
    { id: "chair", name: "Comfortable reading chair", cost: 15, description: "A cushioned chair with armrests for relaxing or reading." },
    { id: "plant", name: "Leafy houseplant", cost: 10, description: "A leafy green plant in a ceramic pot." },
    { id: "table", name: "Wooden side table", cost: 20, description: "A sturdy wooden table for keeping everyday items nearby." }
  ];
  const select = $("home-furniture");
  Array.from(select.options).forEach((option) => {
    if (!option.value) return;
    const item = catalog.find((entry) => entry.id === option.value);
    option.disabled = items.some((owned) => owned.id === option.value);
    option.textContent = item.name + " — " + item.cost + " credits" + (option.disabled ? " (already owned)" : "");
  });
  $("buy-home-furniture").disabled = saved.lastLocation !== "your home" || !select.value || items.some((owned) => owned.id === select.value);
  const ownedSelect = $("home-owned-furniture");
  const selectedOwned = ownedSelect.value;
  ownedSelect.replaceChildren(new Option(items.length ? "Choose owned furniture" : "No furniture owned yet", ""));
  items.forEach((item) => ownedSelect.add(new Option(item.name, item.id)));
  if (items.some((item) => item.id === selectedOwned)) ownedSelect.value = selectedOwned;
  ownedSelect.disabled = items.length === 0 || saved.lastLocation !== "your home";
  $("home-room").disabled = saved.lastLocation !== "your home";
  $("move-home-furniture").disabled = saved.lastLocation !== "your home" || !ownedSelect.value;
  $("home-items-status").textContent = items.length
    ? "Furniture in your home: " + items.map((item) => item.name + " in the " + (item.room || "Bedroom") + ". " + item.description).join(" ")
    : "Your home is ready for its first furnishing. No furniture purchased yet.";
  $("home-purchase-status").textContent = "Home furnishing is available while you are at home. Each item is a one-time purchase.";
};
const enterGame = (profile, announce) => {
  const accessSummary = profile.accessNeeds && profile.accessNeeds.length ? " · Access needs: " + profile.accessNeeds.join(", ") : "";
  const footwearLabels = { sneakers: "Everyday sneakers", boots: "Work boots", "high-heels": "High heels", "dress-shoes": "Dress shoes", barefoot: "Barefoot" };
  const footwearLabel = footwearLabels[profile.footwear] || footwearLabels.sneakers;
  $("player-summary").textContent = profile.name + " · " + profile.styleLabel + " · Home: " + profile.homeLabel + " · Footwear: " + footwearLabel + accessSummary;
  setup.hidden = true;
  $("welcome").hidden = true;
  game.hidden = false;
  const place = saved.lastLocation || "your home";
  $("location-status").textContent = announce
    ? "Welcome back, " + profile.name + ". Your last saved location is " + place + "."
    : "Welcome home, " + profile.name + ". You are starting at your " + profile.homeLabel.toLowerCase() + ". Choose a neighborhood location to visit.";
  updateJobUI();
  updateHomeUI();
  updateMarketUI();
  renderServiceApps();
  $("game").scrollIntoView({block:"start"});
  if (window.location.hash && document.querySelector(window.location.hash)) focusNotificationDestination();
  else $("neighborhood-heading").focus();
};
$("begin").addEventListener("click", () => {
  $("welcome").hidden = true;
  setup.hidden = false;
  $("player-name").focus();
});
$("enter-world").addEventListener("click", () => {
  const name = $("player-name").value.trim();
  if (!name) {
    $("setup-status").textContent = "Please enter a character name before entering the neighborhood.";
    $("player-name").focus();
    return;
  }
  const styleOption = $("character-style").selectedOptions[0];
  const homeOption = $("starter-home").selectedOptions[0];
  const profile = {
    name,
    username: name,
    style: $("character-style").value,
    home: $("starter-home").value,
    footwear: $("character-footwear").value,
    styleLabel: styleOption.textContent,
    homeLabel: homeOption.textContent,
    accessNeeds: Array.from(document.querySelectorAll('input[name="character-access"]:checked')).map((item) => item.value)
  };
  saved.profile = profile;
  $("continue-saved").textContent = "Continue as " + profile.username;
  $("saved-profile-status").textContent = "Your profile is saved on this device. Online account login is not enabled in this preview yet.";
  saved.lastLocation = "your home";
  const stored = persist();
  $("settings-status").textContent = stored
    ? "Your character and settings are saved on this device."
    : "Your character is active, but this browser could not save it for next time.";
  enterGame(profile, false);
});
$("continue-saved").addEventListener("click", () => {
  if (saved.profile) enterGame(saved.profile, true);
});

$("home-furniture").addEventListener("change", updateHomeUI);
$("market-checkout").addEventListener("click",()=>{
if(saved.lastLocation!=="FreshWay Market"){$("market-purchase-status").textContent="Visit FreshWay Market before checking out.";return;}
const total=marketTotal();if(!total||total>(saved.credits||0)){$("market-purchase-status").textContent="Your basket is empty or your wallet does not have enough credits.";updateMarketUI();return;}
const receipt=marketCart().map(line=>{const p=MARKET_CATALOG.find(x=>x.id===line.id);return p?p.name+" x "+line.quantity+" — "+(p.price*line.quantity)+" credits":"";}).filter(Boolean);
marketCart().forEach(line=>{const owned=marketOwned().find(x=>x.id===line.id);if(owned)owned.quantity+=line.quantity;else marketOwned().push({id:line.id,quantity:line.quantity});});
saved.credits=(saved.credits||0)-total;saved.marketCart=[];saved.lastReceipt={store:"FreshWay Market",lines:receipt,total,createdAt:new Date().toISOString()};persist();updateMarketUI();updateJobUI();
$("market-purchase-status").textContent="Purchase complete at FreshWay Market. Receipt: "+receipt.join(". ")+". Total paid: "+total+" game credits. Remaining wallet: "+(saved.credits||0)+" credits. Your shopping bag has been updated.";
addNotification("FreshWay Market purchase complete","You spent "+total+" game credits. Your receipt is available in the shopping area.");
});
$("market-clear-cart").addEventListener("click",()=>{if(saved.lastLocation!=="FreshWay Market")return;saved.marketCart=[];persist();updateMarketUI();$("market-purchase-status").textContent="Your shopping basket has been cleared.";});

$("home-owned-furniture").addEventListener("change", () => {
  $("move-home-furniture").disabled = saved.lastLocation !== "your home" || !$("home-owned-furniture").value;
});
$("move-home-furniture").addEventListener("click", () => {
  if (saved.lastLocation !== "your home") {
    $("home-layout-status").textContent = "Return home before moving furniture.";
    return;
  }
  const item = (saved.homeItems || []).find((entry) => entry.id === $("home-owned-furniture").value);
  if (!item) {
    $("home-layout-status").textContent = "Choose a furnishing you already own.";
    return;
  }
  item.room = $("home-room").value;
  persist();
  updateHomeUI();
  $("home-owned-furniture").value = item.id;
  $("move-home-furniture").disabled = false;
  $("home-layout-status").textContent = item.name + " moved to the " + item.room + ". " + item.description;
});
$("buy-home-furniture").addEventListener("click", () => {
  if (saved.lastLocation !== "your home") {
    $("home-purchase-status").textContent = "Return home before buying or placing furniture.";
    return;
  }
  const catalog = {
    lamp: { name: "Warm bedside lamp", cost: 10, description: "A small lamp with a warm, soft glow beside the bed." },
    chair: { name: "Comfortable reading chair", cost: 15, description: "A cushioned chair with armrests for relaxing or reading." },
    plant: { name: "Leafy houseplant", cost: 10, description: "A leafy green plant in a ceramic pot." },
    table: { name: "Wooden side table", cost: 20, description: "A sturdy wooden table for keeping everyday items nearby." }
  };
  const item = catalog[$("home-furniture").value];
  if (!item) return;
  const items = Array.isArray(saved.homeItems) ? saved.homeItems : [];
  if (items.some((owned) => owned.id === $("home-furniture").value)) {
    $("home-purchase-status").textContent = "You already own this furnishing.";
    return;
  }
  if ((saved.credits || 0) < item.cost) {
    $("home-purchase-status").textContent = item.name + " costs " + item.cost + " credits. Earn more credits from neighborhood jobs first.";
    return;
  }
  saved.credits -= item.cost;
  items.push({ id: $("home-furniture").value, name: item.name, description: item.description, room: "Bedroom" });
  saved.homeItems = items;
  persist();
  updateHomeUI();
  updateJobUI();
  $("home-purchase-status").textContent = item.name + " purchased and placed in your home. " + item.description;
});
$("accept-job").addEventListener("click", () => {
  saved.job = { id: "neighborhood-parcel", status: "accepted" };
  addNotification("Delivery accepted", "Visit Corner Market to pick up your parcel.");
  persist();
  updateJobUI();
  $("job-state").textContent = "Job accepted. Visit Corner Market to pick up the parcel, then Community Plaza.";
});
$("accept-stock-job").addEventListener("click", () => {
  if (saved.stockJob && saved.stockJob.status !== "not-started") return;
  saved.stockJob = { id: "market-restocking", status: "accepted" };
  addNotification("Shift accepted", "Your market shelf-restocking shift is ready.");
  persist();
  updateJobUI();
  $("stock-job-state").textContent = "Restocking shift accepted. Visit Corner Market and complete the shelf-restocking task.";
});
$("complete-stock-job").addEventListener("click", () => {
  if (!saved.stockJob || saved.stockJob.status !== "accepted" || saved.lastLocation !== "Corner Market") return;
  saved.stockJob.status = "completed";
  addNotification("Reward received", "You earned 15 game credits for completing the market shift.");
  saved.credits = (saved.credits || 0) + 15;
  persist();
  updateJobUI();
});
$("pickup-job").addEventListener("click", () => {
  if (!saved.job || saved.job.status !== "accepted" || saved.lastLocation !== "Corner Market") return;
  saved.job.status = "picked-up";
  addNotification("Parcel picked up", "Your parcel is ready to deliver to Community Plaza.");
  persist();
  updateJobUI();
  $("job-state").textContent = "Parcel picked up at Corner Market. Now visit Community Plaza to deliver it.";
});
$("complete-job").addEventListener("click", () => {
  if (!saved.job || saved.job.status !== "picked-up") return;
  if (saved.lastLocation !== "Community Plaza") {
    $("job-state").textContent = "Visit Community Plaza before completing this delivery.";
    return;
  }
  saved.job.status = "completed";
  addNotification("Reward received", "You earned 25 game credits for completing the delivery.");
  saved.credits = (saved.credits || 0) + 25;
  persist();
  updateJobUI();
});
const travelSelect = $("travel-destination");
if (saved.travelDestination) {
  travelSelect.value = saved.travelDestination;
  $("travel-directory-status").textContent = "Saved destination: " + saved.travelDestination + ". The interactive driving simulator is available for the Charlotte-to-Toronto corridor.";
}
$("save-travel-destination").addEventListener("click", () => {
  const destination = travelSelect.value;
  if (!destination) {
    $("travel-directory-status").textContent = "Choose a city before saving a destination.";
    return;
  }
  saved.travelDestination = destination;
  persist();
  $("travel-directory-status").textContent = "Your destination is saved: " + destination + ". Your destination is saved. The interactive driving simulator currently supports its documented sample corridor.";
});
$("save-road-trip").addEventListener("click", () => {
  saved.savedRoadTrip = "Charlotte, North Carolina, United States → Toronto, Ontario, Canada";
  persist();
  $("road-trip-status").textContent = "Saved road trip: Charlotte, North Carolina, United States to Toronto, Ontario, Canada. Highway corridor and border crossing are listed above.";
});
if (saved.savedRoadTrip) {
  $("road-trip-status").textContent = "Saved road trip: " + saved.savedRoadTrip + ". Highway corridor and border crossing are listed above.";
}

const drivingRoute = [
  {road:"I-77 North",instruction:"From Charlotte, join Interstate 77 North. Continue toward the I-79 connection.",type:"highway"},
  {road:"I-79 North",instruction:"Follow Interstate 79 North toward Erie, Pennsylvania.",type:"highway"},
  {road:"I-90 East",instruction:"Join Interstate 90 East toward Buffalo, New York.",type:"highway"},
  {road:"I-90 Exit 53 to I-190 North",instruction:"Take I-90 Exit 53 for Interstate 190 North toward downtown Buffalo and the Peace Bridge approach.",type:"exit"},
  {road:"I-190 Exit 9",instruction:"Take I-190 Exit 9 for the Peace Bridge approach. Follow posted border-crossing signs.",type:"exit"},
  {road:"Peace Bridge",instruction:"Cross the Peace Bridge into Fort Erie, Ontario, Canada. Border inspection requirements apply.",type:"border"},
  {road:"Queen Elizabeth Way (QEW)",instruction:"Continue on the Queen Elizabeth Way toward the Greater Toronto Area.",type:"highway"},
  {road:"Highway 403 and Gardiner Expressway",instruction:"Follow Highway 403 and the Gardiner Expressway toward Toronto. Use local signs for your final destination.",type:"highway"},
  {road:"Toronto arrival",instruction:"You have arrived in Toronto, Ontario, Canada. Your in-game road trip is complete.",type:"arrival"}
];

const vehicleDetails={
 compact:{name:"Compact car",description:"A small car that is easy to maneuver through city streets.",engineBase:38},
 sedan:{name:"Family sedan",description:"A comfortable everyday car for neighborhood and highway travel.",engineBase:42},
 suv:{name:"SUV",description:"A taller vehicle with extra passenger and cargo space.",engineBase:46},
 pickup:{name:"Pickup truck",description:"A pickup truck with an open cargo bed.",engineBase:36},
 electric:{name:"Electric car",description:"An electric vehicle with quiet, smooth acceleration.",engineBase:92,electric:true},
 van:{name:"Delivery van",description:"A practical van for passenger trips and neighborhood deliveries.",engineBase:40},
 boxtruck:{name:"Box truck",description:"A medium-duty truck for furniture, parcels, and business deliveries.",engineBase:31},
 semitruck:{name:"Semi-truck",description:"A heavy tractor-trailer for long-distance freight and large cargo.",engineBase:27},
 motorcycle:{name:"Motorcycle",description:"A compact two-wheeled vehicle for solo city and country travel.",engineBase:66},
 bus:{name:"City bus",description:"A large passenger vehicle for scheduled neighborhood and city routes.",engineBase:33}
};
const vehicleSelect=$("driving-vehicle");
vehicleSelect.value=saved.drivingVehicle||"sedan";
const updateVehicle=()=>{
 const vehicle=vehicleDetails[vehicleSelect.value]||vehicleDetails.sedan;
 saved.drivingVehicle=vehicleSelect.value;persist();
 $("vehicle-description").textContent=vehicle.name+". "+vehicle.description+" Your choice is saved on this device.";
};
vehicleSelect.addEventListener("change",updateVehicle);
updateVehicle();
const previewVehicleSound=()=>{
 const status=$("driving-sound-status");
 if(!$("sound-toggle").checked||!$("sound-volume").valueAsNumber){
  status.textContent="Game sounds are muted or volume is zero. Turn on sound effects to preview this optional sound.";
  return;
 }
 const AudioContextClass=window.AudioContext||window.webkitAudioContext;
 if(!AudioContextClass){status.textContent="Vehicle sound preview is not supported by this browser. Written instructions remain available.";return;}
 try{
  const context=new AudioContextClass();
  if(context.state==="suspended")context.resume().catch(()=>{});
  const oscillator=context.createOscillator();
  const gain=context.createGain();
  const now=context.currentTime;
  oscillator.type="sawtooth";
  oscillator.frequency.setValueAtTime(vehicleDetails[vehicleSelect.value].engineBase*1.35,now);
  oscillator.frequency.exponentialRampToValueAtTime(vehicleDetails[vehicleSelect.value].engineBase*1.9,now+0.18);
  gain.gain.setValueAtTime(0.0001,now);
  gain.gain.exponentialRampToValueAtTime(0.035*($("sound-volume").valueAsNumber/100),now+0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001,now+0.32);
  oscillator.connect(gain);gain.connect(context.destination);
  oscillator.start(now);oscillator.stop(now+0.34);
  oscillator.addEventListener("ended",()=>context.close(),{once:true});
  status.textContent="Playing a short, original synthesized vehicle tone for "+vehicleDetails[vehicleSelect.value].name+". This is a prototype sound, not a field recording.";
 }catch(_){status.textContent="Vehicle sound preview could not start. Written instructions remain available.";}
};
$("preview-driving-sound").addEventListener("click",previewVehicleSound);

const currentTrip=()=>saved.drivingTrip&&typeof saved.drivingTrip==="object"?saved.drivingTrip:null;
const renderDriving=()=>{
  const trip=currentTrip(), mode=$("travel-mode").value;
  $("travel-mode-description").textContent=mode==="walking"?"Walking mode uses sidewalks, pedestrian paths, and marked crossings. It does not route the character through active traffic lanes.":"Driving mode: follow the Charlotte-to-Toronto route and make the indicated highway and exit choices.";
  if(!trip){$("driving-progress").textContent="No active trip."; $("advance-driving").disabled=true;$("take-side-street").disabled=true;$("miss-driving-turn").disabled=true;return;}
  const step=drivingRoute[Math.min(trip.step,drivingRoute.length-1)];
  $("driving-instruction").textContent=trip.complete?"Arrived: "+trip.destination+". Your trip progress is saved on this device.":(trip.detour?"Side-street detour: "+trip.detour+". Rejoin the main route when ready. ":"")+step.instruction;
  $("driving-progress").textContent="Route progress: "+Math.min(trip.step+1,drivingRoute.length)+" of "+drivingRoute.length+". Current road: "+step.road+". Vehicle: "+(vehicleDetails[trip.vehicle]||vehicleDetails.sedan).name+". Destination: "+trip.destination+".";
  $("advance-driving").disabled=trip.complete||(step.type==="exit"&&!trip.detour);
  $("take-exit").disabled=trip.complete||Boolean(trip.detour)||step.type!=="exit";
  $("take-side-street").disabled=trip.complete||Boolean(trip.detour);
  $("miss-driving-turn").disabled=trip.complete||trip.detour==="Recalculating after a missed turn";
  renderDrivingMotion();
};
const navigationSpeechStatus = $("navigation-speech-status");
const speakNavigationInstruction = () => {
  const instruction = $("driving-instruction").textContent.trim();
  if (!instruction || !currentTrip()) {
    navigationSpeechStatus.textContent = "Start an interactive trip to hear a navigation instruction.";
    return;
  }
  if (!("speechSynthesis" in window) || typeof window.SpeechSynthesisUtterance !== "function") {
    navigationSpeechStatus.textContent = "Spoken navigation is not supported in this browser. Written instructions and screen-reader announcements remain available.";
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(instruction);
  utterance.onstart = () => { navigationSpeechStatus.textContent = "Speaking the current navigation instruction."; };
  utterance.onend = () => { navigationSpeechStatus.textContent = "Spoken instruction finished."; };
  utterance.onerror = () => { navigationSpeechStatus.textContent = "The spoken instruction could not be played. Written navigation remains available."; };
  navigationSpeechStatus.textContent = "Preparing spoken navigation.";
  window.speechSynthesis.speak(utterance);
};
$("speak-navigation-instruction").addEventListener("click", speakNavigationInstruction);
$("stop-navigation-speech").addEventListener("click", () => {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  navigationSpeechStatus.textContent = "Spoken navigation stopped. Written instructions remain available.";
});
const refreshNavigationSpeechControl = () => {
  $("speak-navigation-instruction").disabled = !currentTrip();
};
$("travel-mode").addEventListener("change",renderDriving);
$("start-driving").addEventListener("click",()=>{
  const destination="Toronto, Ontario, Canada";
  saved.drivingTrip={destination,step:0,complete:false,detour:"",vehicle:vehicleSelect.value};
  persist();renderDriving();
  refreshNavigationSpeechControl();
  startMotionLoop();
  $("driving-instruction").textContent="Trip started. "+drivingRoute[0].instruction;
});
$("advance-driving").addEventListener("click",()=>{
  const trip=currentTrip();if(!trip||trip.complete)return;
  if(trip.detour){trip.detour="";persist();renderDriving();$("driving-instruction").textContent="You rejoined the main route. "+drivingRoute[trip.step].instruction;return;}
  if(trip.step<drivingRoute.length-1)trip.step++;
  if(trip.step===drivingRoute.length-1)trip.complete=true;
  persist();renderDriving();
});
$("take-exit").addEventListener("click",()=>{
  const trip=currentTrip();if(!trip||trip.complete||trip.detour)return;
  const step=drivingRoute[trip.step];if(step.type!=="exit")return;
  trip.step=Math.min(trip.step+1,drivingRoute.length-1);
  if(trip.step===drivingRoute.length-1)trip.complete=true;
  persist();renderDriving();
  $("driving-instruction").textContent="Exit taken: "+step.road+". "+(trip.complete?"You have arrived.":drivingRoute[trip.step].instruction);
});
$("take-side-street").addEventListener("click",()=>{
  const trip=currentTrip();if(!trip||trip.complete||trip.detour)return;
  trip.detour="a local side street";persist();renderDriving();
  $("driving-instruction").textContent="You turned onto a local side street. Follow the side-street prompt, then choose Continue along route to rejoin the main route. This is a simulated game detour, not a mapped real-world street.";
});
$("miss-driving-turn").addEventListener("click",()=>{
  const trip=currentTrip();if(!trip||trip.complete)return;
  trip.detour="Recalculating after a missed turn";persist();renderDriving();
  $("driving-instruction").textContent="You missed the turn. The in-game navigator is recalculating a simplified route. Choose Continue along route to rejoin the next verified route segment.";
});
refreshNavigationSpeechControl();

// Accessible driving-motion prototype. Speed, lane selection, and distance are
// simulated locally; this deliberately does not claim to be a 3D physics engine
// or a source of real-world navigation.
const motionDefaults = { speed: 0, lane: 1, distance: 0 };
let drivingMotion = { ...motionDefaults, ...(saved.drivingMotion || {}) };
let motionFrame = 0;
let lastMotionFrame = 0;
const motionControls = ["driving-accelerate","driving-brake","driving-stop","driving-steer-left","driving-steer-center","driving-steer-right"];
const laneNames = ["left","center","right"];
const trafficCars = [
  { id: "traffic-car-blue", lane: 0, top: 16, speed: 43, label: "Blue sedan in the left lane" },
  { id: "traffic-car-white", lane: 2, top: 48, speed: 57, label: "White delivery van in the right lane" },
  { id: "traffic-car-red", lane: 1, top: 78, speed: 34, label: "Red SUV in the center lane" }
];
const renderTraffic = (announce = false) => {
  trafficCars.forEach((car) => {
    const element = $(car.id);
    element.style.left = ["18%", "50%", "82%"][car.lane];
    element.style.top = car.top + "%";
  });
  if (announce) {
    const active = Boolean(currentTrip() && !currentTrip().complete && $("travel-mode").value === "driving");
    $("traffic-description").textContent = active
      ? "Nearby traffic: " + trafficCars.map((car) => car.label).join("; ") + ". Vehicles move at different simulated speeds. This is local game traffic, not live road traffic."
      : "Traffic preview: " + trafficCars.map((car) => car.label).join("; ") + ". Start a driving trip to activate simulated traffic movement.";
  }
};
let engineAudio = null;
const stopEngineAudio = () => {
  if (!engineAudio) return;
  const audio = engineAudio;
  engineAudio = null;
  try {
    audio.master.gain.setTargetAtTime(0.0001, audio.context.currentTime, 0.06);
    window.setTimeout(() => audio.context.close().catch(() => {}), 280);
  } catch (_) {
    audio.context.close().catch(() => {});
  }
  $("driving-sound-status").textContent = "Engine loop stopped. Vehicle sounds remain optional and can be muted at any time.";
};
const syncEngineAudio = () => {
  const active = Boolean(currentTrip() && !currentTrip().complete && $("travel-mode").value === "driving" && drivingMotion.speed > 0);
  const volume = $("sound-volume").valueAsNumber / 100;
  if (!active || !$("sound-toggle").checked || volume <= 0) {
    if (engineAudio) stopEngineAudio();
    return;
  }
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    $("driving-sound-status").textContent = "This browser does not support the procedural engine loop. Written driving cues remain available.";
    return;
  }
  try {
    if (!engineAudio) {
      const context = new AudioContextClass();
      if (context.state === "suspended") context.resume().catch(() => {});
      const master = context.createGain();
      master.gain.value = 0.0001;
      master.connect(context.destination);
      const primary = context.createOscillator();
      const secondary = context.createOscillator();
      const filter = context.createBiquadFilter();
      const toneGain = context.createGain();
      primary.type = "sawtooth";
      secondary.type = "triangle";
      filter.type = "lowpass";
      filter.frequency.value = 420;
      toneGain.gain.value = 0.22;
      primary.connect(filter);
      secondary.connect(filter);
      filter.connect(toneGain);
      toneGain.connect(master);
      primary.start();
      secondary.start();
      const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * 0.24;
      const roadNoise = context.createBufferSource();
      const noiseFilter = context.createBiquadFilter();
      const noiseGain = context.createGain();
      roadNoise.buffer = buffer;
      roadNoise.loop = true;
      noiseFilter.type = "lowpass";
      noiseFilter.frequency.value = 260;
      noiseGain.gain.value = 0.12;
      roadNoise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(master);
      roadNoise.start();
      engineAudio = { context, master, primary, secondary, filter, roadNoise, noiseFilter };
    }
    const audio = engineAudio;
    if (audio.context.state === "suspended") audio.context.resume().catch(() => {});
    const speed = drivingMotion.speed;
    const profile = vehicleDetails[vehicleSelect.value] || vehicleDetails.sedan;
    const basePitch = profile.engineBase + speed * (profile.electric ? 1.25 : 1.85);
    audio.primary.frequency.setTargetAtTime(basePitch, audio.context.currentTime, 0.08);
    audio.secondary.frequency.setTargetAtTime(basePitch * (profile.electric ? 1.48 : 2.03), audio.context.currentTime, 0.08);
    audio.filter.frequency.setTargetAtTime(300 + speed * 17, audio.context.currentTime, 0.1);
    audio.noiseFilter.frequency.setTargetAtTime(180 + speed * 7, audio.context.currentTime, 0.12);
    audio.master.gain.setTargetAtTime(volume * 0.055, audio.context.currentTime, 0.08);
    $("driving-sound-status").textContent = "Procedural engine and road-noise loop active for " + vehicleDetails[vehicleSelect.value].name + ". The pitch responds to simulated speed. This is synthesized prototype audio, not a field recording.";
  } catch (_) {
    if (engineAudio) stopEngineAudio();
    $("driving-sound-status").textContent = "The procedural engine loop could not start. Written driving cues remain available.";
  }
};

const renderDrivingMotion = (announce = false) => {
  const active = Boolean(currentTrip() && !currentTrip().complete && $("travel-mode").value === "driving");
  motionControls.forEach((id) => { $(id).disabled = !active; });
  $("driving-speed").textContent = "Speed: " + Math.round(drivingMotion.speed) + " mph. Lane: " + laneNames[drivingMotion.lane] + ". Distance traveled: " + drivingMotion.distance.toFixed(1) + " miles.";
  if (announce) $("driving-motion-description").textContent = "Vehicle " + (drivingMotion.speed > 0 ? "moving at " + Math.round(drivingMotion.speed) + " miles per hour" : "stopped") + " in the " + laneNames[drivingMotion.lane] + " lane. " + drivingMotion.distance.toFixed(1) + " simulated miles traveled.";
  renderTraffic(announce);
  syncEngineAudio();
};
const saveDrivingMotion = () => {
  saved.drivingMotion = { ...drivingMotion };
  persist();
  renderDrivingMotion(true);
};
const stopMotionLoop = () => {
  if (motionFrame) window.cancelAnimationFrame(motionFrame);
  motionFrame = 0;
  lastMotionFrame = 0;
};
const motionTick = (timestamp) => {
  if (!currentTrip() || currentTrip().complete || $("travel-mode").value !== "driving") {
    stopMotionLoop();
    return;
  }
  if (lastMotionFrame) {
    const elapsed = Math.min((timestamp - lastMotionFrame) / 1000, 0.25);
    if (drivingMotion.speed > 0) drivingMotion.distance += drivingMotion.speed * elapsed / 3600;
    if (!$("reduce-motion").checked) {
      trafficCars.forEach((car) => {
        car.top += (drivingMotion.speed - car.speed) * elapsed * 0.12;
        if (car.top > 112) car.top = -14;
        if (car.top < -14) car.top = 112;
      });
      renderTraffic(false);
    }
    $("driving-speed").textContent = "Speed: " + Math.round(drivingMotion.speed) + " mph. Lane: " + laneNames[drivingMotion.lane] + ". Distance traveled: " + drivingMotion.distance.toFixed(1) + " miles.";
  }
  lastMotionFrame = timestamp;
  motionFrame = window.requestAnimationFrame(motionTick);
};
const startMotionLoop = () => {
  if (!motionFrame && currentTrip() && !currentTrip().complete && $("travel-mode").value === "driving") motionFrame = window.requestAnimationFrame(motionTick);
};
$("sound-toggle").addEventListener("change", syncEngineAudio);
$("sound-volume").addEventListener("input", syncEngineAudio);
$("driving-accelerate").addEventListener("click", () => {
  if (!currentTrip() || currentTrip().complete) return;
  drivingMotion.speed = Math.min(75, drivingMotion.speed + 5);
  saveDrivingMotion();
  syncEngineAudio();
  startMotionLoop();
});
$("driving-brake").addEventListener("click", () => {
  if (!currentTrip() || currentTrip().complete) return;
  drivingMotion.speed = Math.max(0, drivingMotion.speed - 5);
  saveDrivingMotion();
  syncEngineAudio();
});
$("driving-stop").addEventListener("click", () => {
  drivingMotion.speed = 0;
  saveDrivingMotion();
  syncEngineAudio();
});
const setDrivingLane = (lane) => {
  if (!currentTrip() || currentTrip().complete) return;
  drivingMotion.lane = lane;
  saveDrivingMotion();
};
$("driving-steer-left").addEventListener("click", () => setDrivingLane(0));
$("driving-steer-center").addEventListener("click", () => setDrivingLane(1));
$("driving-steer-right").addEventListener("click", () => setDrivingLane(2));
$("travel-mode").addEventListener("change", () => {
  if ($("travel-mode").value !== "driving") {
    drivingMotion.speed = 0;
    stopMotionLoop();
    saveDrivingMotion();
  } else {
    startMotionLoop();
  }
  renderDrivingMotion(true);
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    drivingMotion.speed = 0;
    stopMotionLoop();
    saveDrivingMotion();
  }
});
if (currentTrip() && !currentTrip().complete && $("travel-mode").value === "driving") startMotionLoop();
renderTraffic(true);
if (currentTrip()) renderDriving(); else renderDrivingMotion();

const airports={
 CLT:"Charlotte Douglas International Airport",
 RDU:"Raleigh-Durham International Airport",
 BUF:"Buffalo Niagara International Airport",
 YYZ:"Toronto Pearson International Airport"
};
const airportSteps=[
 (origin,destination)=>"Welcome to "+airports[origin]+". You are at the terminal entrance. Find the fictional Skyway North check-in desk.",
 ()=>"Check-in complete. Your fictional boarding pass is ready. Keep your identification and travel documents accessible.",
 ()=>"Proceed to the security screening area. Follow airport staff instructions and screening requirements.",
 ()=>"Security screening complete. Follow terminal signs to your assigned gate area. This is a practice gate, not a live gate assignment.",
 ()=>"Your fictional flight is ready for boarding. Listen for your boarding group and follow the accessible boarding instructions.",
 ()=>"You are aboard the fictional Skyway North flight. The flight segment is simulated; no real aircraft or schedule is being tracked.",
 (origin,destination)=>"Welcome to "+airports[destination]+". You have arrived. Follow airport signs to baggage claim or ground transportation."
];
const airportJourney=()=>saved.airportJourney&&typeof saved.airportJourney==="object"?saved.airportJourney:null;
const renderAirportJourney=()=>{
 const journey=airportJourney();
 if(!journey){$("next-airport-step").disabled=true;return;}
 const step=Math.min(journey.step,airportSteps.length-1);
 $("airport-status").textContent="Airport journey step "+(step+1)+" of "+airportSteps.length+". "+airportSteps[step](journey.origin,journey.destination);
 $("next-airport-step").disabled=journey.complete;
};
$("start-airport-journey").addEventListener("click",()=>{
 const origin=$("airport-origin").value,destination=$("airport-destination").value;
 if(origin===destination){$("airport-status").textContent="Choose two different airports for your practice journey.";return;}
 saved.airportJourney={origin,destination,step:0,complete:false};persist();renderAirportJourney();
});
$("next-airport-step").addEventListener("click",()=>{
 const journey=airportJourney();if(!journey||journey.complete)return;
 journey.step=Math.min(journey.step+1,airportSteps.length-1);
 journey.complete=journey.step===airportSteps.length-1;
 persist();renderAirportJourney();
});
if(airportJourney())renderAirportJourney();

const walkingSteps=[
  "Leave home and follow the sidewalk toward the neighborhood corner.",
  "Reach the marked pedestrian crossing. Wait for the crossing signal before crossing.",
  "Continue along the local side street sidewalk past the neighborhood homes.",
  "Follow the pedestrian path to Community Plaza. Your neighborhood walk is complete."
];
let walkingStep=-1;
$("start-walking").addEventListener("click",()=>{
  walkingStep=0;$("next-walking-step").disabled=false;
  $("walking-instruction").textContent=walkingSteps[walkingStep];
});
$("next-walking-step").addEventListener("click",()=>{
  if(walkingStep<0)return;
  walkingStep=Math.min(walkingStep+1,walkingSteps.length-1);
  $("walking-instruction").textContent=walkingSteps[walkingStep];
  if(walkingStep===walkingSteps.length-1){$("next-walking-step").disabled=true;$("walking-instruction").textContent+=" Walk complete.";}
});


const petStore=()=>{if(!Array.isArray(saved.pets))saved.pets=[];return saved.pets;};
const selectedPet=()=>petStore().find(p=>p.id===$("pet-select").value)||petStore()[0]||null;
const renderPets=()=>{
 const pets=petStore(),atCenter=saved.lastLocation==="Animal Welcome Center";
 $("adopt-pet").disabled=!atCenter||pets.length>=3;
 $("pet-adoption-status").textContent=pets.length>=3?"You have adopted the maximum of three companions in this browser test.":atCenter?"Choose a companion and adopt them here. Adoption is free.":"Visit the Animal Welcome Center to adopt a companion.";
 const select=$("pet-select"),previous=select.value;
 select.replaceChildren();
 if(!pets.length){select.add(new Option("No companion adopted yet",""));select.disabled=true;}
 else{pets.forEach(p=>select.add(new Option(p.name+" the "+p.species,p.id)));select.disabled=false;if(pets.some(p=>p.id===previous))select.value=previous;}
 const pet=selectedPet();
 const canCare=Boolean(pet)&&saved.lastLocation==="your home";
 ["feed-pet","water-pet","play-pet"].forEach(id=>$(id).disabled=!canCare);
 const list=$("pet-list");list.replaceChildren();
 if(!pets.length){const li=document.createElement("li");li.textContent="No companions adopted yet.";list.append(li);}
 pets.forEach(p=>{const li=document.createElement("li");li.textContent=p.name+" the "+p.species+". Food: "+p.food+" percent. Water: "+p.water+" percent. Happiness: "+p.happiness+" percent.";list.append(li);});
 $("pet-needs-status").textContent=pet?(canCare?"Care for "+pet.name+". Food: "+pet.food+" percent. Water: "+pet.water+" percent. Happiness: "+pet.happiness+" percent.":"Visit your home to care for "+pet.name+". Food: "+pet.food+" percent. Water: "+pet.water+" percent. Happiness: "+pet.happiness+" percent."):"Your companion's care information will appear here after adoption.";
};
$("adopt-pet").addEventListener("click",()=>{
 if(saved.lastLocation!=="Animal Welcome Center"||petStore().length>=3)return;
 const species=$("pet-choice").value;
 const defaults={dog:"Buddy",cat:"Mittens",rabbit:"Clover"};
 const entered=$("pet-name").value.trim().replace(/[<>]/g,"").slice(0,24);
 const name=entered||defaults[species]||"Friend";
 const pet={id:"pet-"+Date.now()+"-"+petStore().length,species,name,food:100,water:100,happiness:75};
 petStore().push(pet);persist();renderPets();
 $("pet-care-status").textContent=name+" has joined your family. Adoption is free. Visit home to care for your companion.";
 $("pet-adoption-status").textContent="You adopted "+name+" the "+species+". Welcome home!";
 $("pet-name").value="";
});
$("pet-select").addEventListener("change",renderPets);
const careForPet=(kind)=>{
 const pet=selectedPet();if(!pet)return;
 if(kind==="food"){pet.food=Math.min(100,pet.food+25);$("pet-care-status").textContent="You gave "+pet.name+" a meal. Food level: "+pet.food+" percent.";}
 if(kind==="water"){pet.water=Math.min(100,pet.water+30);$("pet-care-status").textContent="You gave "+pet.name+" fresh water. Water level: "+pet.water+" percent.";}
 if(kind==="play"){pet.happiness=Math.min(100,pet.happiness+25);$("pet-care-status").textContent="You played together with "+pet.name+". Happiness: "+pet.happiness+" percent.";}
 persist();renderPets();
};
$("feed-pet").addEventListener("click",()=>careForPet("food"));
$("water-pet").addEventListener("click",()=>careForPet("water"));
$("play-pet").addEventListener("click",()=>careForPet("play"));

const mallStoreCatalog = {
 fashion:"Northline Outfitters",home:"BrightNest Home",electronics:"Pixel Harbor",cafe:"Copper Kettle Café",
 books:"PageTurn Books",sports:"Trailmark Sports",beauty:"Petal & Pine",toys:"PlayForge",food:"FreshWay Market",pets:"Paws & Whiskers"
};
const mallRecord = () => saved.playerMall && typeof saved.playerMall === "object" ? saved.playerMall : null;
const renderPlayerMall = () => {
 const mall=mallRecord();
 $("player-mall-management").hidden=!mall;
 if(!mall)return;
 $("player-mall-title").textContent=mall.name+" — "+mall.city;
 $("player-mall-status").textContent="Your mall, "+mall.name+", is built in "+mall.city+". It has "+mall.stores.length+" store(s).";
 const list=$("player-mall-stores");list.replaceChildren();
 if(!mall.stores.length){const li=document.createElement("li");li.textContent="No stores added yet.";list.append(li);}
 mall.stores.forEach((store,index)=>{const li=document.createElement("li");li.textContent="Floor "+store.floor+": "+store.name+" ("+store.category+").";list.append(li);});
 $("mall-floor").value=String(mall.floor||1);
 $("mall-destination-floor").value=String(mall.floor||1);
 $("mall-floor-status").textContent="You are on floor "+(mall.floor||1)+" of "+mall.name+". Choose an elevator, escalator, or stairs to change floors.";
};
$("build-player-mall").addEventListener("click",()=>{
 const city=$("player-mall-city").value.trim();
 const name=$("player-mall-name").value.trim().replace(/[<>]/g,"").slice(0,40);
 if(!city||!name){$("player-mall-status").textContent="Choose a city and enter a name before building your mall.";return;}
 if(mallRecord()){ $("player-mall-status").textContent="This browser prototype supports one player-owned mall. Your existing mall is saved; you can rename it by rebuilding only after a future update.";return;}
 saved.playerMall={name,city,stores:[],floor:1,visited:false};
 persist();renderPlayerMall();
});
$("add-mall-store").addEventListener("click",()=>{
 const mall=mallRecord();if(!mall)return;
 const type=$("mall-store-type").value;
 if(mall.stores.some(store=>store.type===type)){ $("player-mall-status").textContent="Your mall already has "+mallStoreCatalog[type]+".";return;}
 mall.stores.push({type,name:mallStoreCatalog[type],category:$("mall-store-type").selectedOptions[0].textContent.split(" — ")[0],floor:mall.floor||1});
 persist();renderPlayerMall();
 $("player-mall-status").textContent=mallStoreCatalog[type]+" has opened on floor "+mall.floor+".";
});
const visitMall=(name,city)=>{
 saved.lastLocation=name;persist();
 $("location-status").textContent="You are visiting "+name+" in "+city+". Explore stores and use the elevator, escalator, or stairs to travel between floors.";
 playBuildingSound("door");
 updateJobUI();updateHomeUI();updateMarketUI();renderPets();
};
document.querySelectorAll("[data-mall-visit]").forEach(button=>button.addEventListener("click",()=>{
 const descriptions={
 "Queen City Commons":"Charlotte, North Carolina, United States",
 "Triangle Galleria":"Raleigh, North Carolina, United States",
 "Harborlight Centre":"Charleston, South Carolina, United States",
 "Niagara Market Hall":"Niagara Falls, Ontario, Canada",
 "Lakefront Centre":"Toronto, Ontario, Canada"
 };
 visitMall(button.dataset.mallVisit,descriptions[button.dataset.mallVisit]);
}));
$("visit-player-mall").addEventListener("click",()=>{
 const mall=mallRecord();if(!mall)return;
 mall.visited=true;visitMall(mall.name,mall.city);renderPlayerMall();
});
const buildingAudio=(kind)=>{
 if(!$("sound-toggle").checked||!$("sound-volume").valueAsNumber){
  $("mall-sound-status").textContent="Building sounds are muted or volume is zero. Turn on Sound effects and raise the volume to hear them.";
  return false;
 }
 const AudioContextClass=window.AudioContext||window.webkitAudioContext;
 if(!AudioContextClass){$("mall-sound-status").textContent="Sound playback is not supported in this browser. Written travel instructions remain available.";return false;}
 try{
  const context=new AudioContextClass();
  if(context.state==="suspended")context.resume().catch(()=>{});
  const now=context.currentTime,gain=context.createGain(),osc=context.createOscillator();
  const volume=$("sound-volume").valueAsNumber/100;
  gain.gain.setValueAtTime(0.0001,now);gain.gain.exponentialRampToValueAtTime(0.035*volume,now+0.035);gain.gain.exponentialRampToValueAtTime(0.0001,now+0.7);
  osc.connect(gain);gain.connect(context.destination);
  if(kind==="elevator"){osc.type="sine";osc.frequency.setValueAtTime(440,now);osc.frequency.setValueAtTime(660,now+0.12);osc.frequency.setValueAtTime(523,now+0.28);}
  else if(kind==="escalator"){osc.type="triangle";osc.frequency.setValueAtTime(95,now);osc.frequency.linearRampToValueAtTime(145,now+0.45);}
  else if(kind==="stairs"){osc.type="triangle";osc.frequency.setValueAtTime(170,now);osc.frequency.setValueAtTime(125,now+0.13);osc.frequency.setValueAtTime(170,now+0.27);}
  else if(kind==="door"){osc.type="sine";osc.frequency.setValueAtTime(520,now);osc.frequency.setValueAtTime(740,now+0.16);}
  osc.start(now);osc.stop(now+0.72);osc.addEventListener("ended",()=>context.close(),{once:true});
  $("mall-sound-status").textContent="Playing an original synthesized "+kind+" sound effect. This is a prototype tone, not a field recording.";
  return true;
 }catch(_){$("mall-sound-status").textContent="The sound effect could not play. Written instructions remain available.";return false;}
};
const playBuildingSound=(kind)=>{buildingAudio(kind);};
$("mall-preview-building-sound").addEventListener("click",()=>{
 if(!$("sound-toggle").checked||!$("sound-volume").valueAsNumber){
  $("mall-sound-status").textContent="Building sounds are muted or volume is zero. Turn on Sound effects and raise the volume to hear the preview.";
  return;
 }
 const AudioContextClass=window.AudioContext||window.webkitAudioContext;
 if(!AudioContextClass){$("mall-sound-status").textContent="Sound playback is not supported in this browser. Written travel instructions remain available.";return;}
 try{
  const context=new AudioContextClass();
  if(context.state==="suspended")context.resume().catch(()=>{});
  const base=context.currentTime,volume=$("sound-volume").valueAsNumber/100;
  const sequence=[
   {name:"elevator",offset:0,frequencies:[440,660,523],type:"sine"},
   {name:"escalator",offset:0.9,frequencies:[95,145],type:"triangle"},
   {name:"stairs",offset:1.8,frequencies:[170,125,170],type:"triangle"},
   {name:"entrance chime",offset:2.7,frequencies:[520,740],type:"sine"}
  ];
  for(const item of sequence){
   const osc=context.createOscillator(),gain=context.createGain(),start=base+item.offset;
   osc.type=item.type;osc.frequency.setValueAtTime(item.frequencies[0],start);
   item.frequencies.slice(1).forEach((frequency,index)=>osc.frequency.setValueAtTime(frequency,start+(index+1)*0.14));
   gain.gain.setValueAtTime(0.0001,start);gain.gain.exponentialRampToValueAtTime(0.035*volume,start+0.04);gain.gain.exponentialRampToValueAtTime(0.0001,start+0.68);
   osc.connect(gain);gain.connect(context.destination);osc.start(start);osc.stop(start+0.7);
  }
  setTimeout(()=>{
   $("mall-sound-status").textContent="Building sound preview complete: elevator, escalator, stairs, and entrance chime.";
   context.close();
  },3600);
  $("mall-sound-status").textContent="Playing the building sound preview: elevator, escalator, stairs, and entrance chime.";
 }catch(_){$("mall-sound-status").textContent="The building sound preview could not play. Written instructions remain available.";}
});
$("mall-travel-floor").addEventListener("click",()=>{
 const mall=mallRecord();if(!mall){$("mall-floor-status").textContent="Build or visit a mall first.";return;}
 const from=Number(mall.floor||1),to=Number($("mall-destination-floor").value),method=$("mall-vertical-route").value;
 if(from===to){$("mall-floor-status").textContent="You are already on floor "+to+".";return;}
 if(method!=="elevator"&&Math.abs(to-from)!==1){$("mall-floor-status").textContent=(method==="stairs"?"Stairs":"Escalator")+" travel one floor at a time. Choose floor "+(from+(to>from?1:-1))+" first.";return;}
 mall.floor=method==="elevator"?to:from+(to>from?1:-1);
 persist();$("mall-floor").value=String(mall.floor);
 const methodName=method==="elevator"?"elevator":method==="escalator"?"escalator":"stairs";
 $("mall-floor-status").textContent="You traveled from floor "+from+" to floor "+mall.floor+" using the "+methodName+". "+(method==="elevator"?"The elevator doors open.":method==="escalator"?"Step off the escalator carefully.":"You reached the next stair landing.")+" You are now on floor "+mall.floor+".";
 buildingAudio(method);
});
if(mallRecord())renderPlayerMall();

renderPets();

document.querySelectorAll("[data-location]").forEach((button) => {
  button.addEventListener("click", () => {
    const place = button.dataset.location;
    saved.lastLocation = place;
    persist();
    $("location-status").textContent = "You are visiting " + place + ". " + button.parentElement.querySelector("p").textContent + " Your last location is saved on this device.";
    playSound("footstepsConcrete");
    updateJobUI();
    updateHomeUI();
    updateMarketUI();
    renderServiceApps();
    renderPets();
    renderNPCSystem();
  });
});
$("return-home").addEventListener("click", () => {
  saved.lastLocation = "your home";
  persist();
  $("location-status").textContent = "You returned home. Your last location is saved on this device.";
  updateJobUI();
  updateHomeUI();
  updateMarketUI();
  renderServiceApps();
  renderPets();
  renderNPCSystem();
});
$("large-text").addEventListener("change", () => {
  root.classList.toggle("large-text", $("large-text").checked);
  saveSettings();
  $("settings-status").textContent = $("large-text").checked ? "Larger text enabled and saved." : "Standard text size enabled and saved.";
});
$("high-contrast").addEventListener("change", () => {
  root.classList.toggle("high-contrast", $("high-contrast").checked);
  saveSettings();
  $("settings-status").textContent = $("high-contrast").checked ? "High contrast enabled and saved." : "Standard contrast enabled and saved.";
});
$("reduce-motion").addEventListener("change", () => {
  root.dataset.reduceMotion = String($("reduce-motion").checked);
  saveSettings();
  $("settings-status").textContent = $("reduce-motion").checked ? "Reduced motion preference enabled and saved." : "Reduced motion preference disabled and saved.";
});
$("sound-volume").addEventListener("input", () => {
  $("sound-volume-value").textContent = $("sound-volume").value + " percent";
  saveSettings();
});
$("test-sound").addEventListener("click", () => {
  if (!$("sound-toggle").checked) {
    $("sound-description").textContent = "Sound effects are turned off. Turn them on to test footsteps.";
    return;
  }
  playSound("footstepsConcrete", true);
});
$("sound-toggle").addEventListener("change", () => {
  saveSettings();
  $("settings-status").textContent = $("sound-toggle").checked
    ? "Sound effects enabled and saved. Use Test footsteps sound to check playback."
    : "Game sounds are muted and this preference is saved.";
});

/* Living-world residents and single-player competition systems. */
const NPC_FIRST_NAMES = ["Avery","Jordan","Morgan","Riley","Taylor","Casey","Cameron","Quinn","Skyler","Drew","Parker","Rowan","Emerson","Harper","Logan","Sage","Alex","Jamie","Reese","Dakota","Finley","Kendall","Micah","Noah","Maya","Zoe","Eli","Amara","Theo","Nina","Mateo","Isla"];
const NPC_LAST_NAMES = ["Bennett","Carter","Hayes","Morgan","Brooks","Reed","Parker","Bailey","Rivera","Collins","Foster","Price","Ward","Cooper","Murphy","Bell","Turner","Flores","Gray","James","Patel","Kim","Wright","Diaz","Campbell","Ross","Evans","Young","King","Scott","Green","Adams"];
const NPC_ROLES = ["teacher","nurse","chef","delivery customer","shopkeeper","artist","mechanic","farmer","lifeguard","student","coach","librarian"];
const NPC_HOMES = ["Maple Cottage","Willow Apartments","Pinecrest House","Harbor View Home","Garden Lane Townhouse","Cedar Family Home","Meadowbrook Cottage","Oak Street Apartment"];
const NPCS = Array.from({length:32},(_,i)=>({
 id:"resident-"+(i+1),
 name:NPC_FIRST_NAMES[i]+" "+NPC_LAST_NAMES[(i*7+3)%NPC_LAST_NAMES.length],
 role:NPC_ROLES[i%NPC_ROLES.length],
 home:NPC_HOMES[i%NPC_HOMES.length],
 interest:["surfing","cooking","baseball","gardening","figure skating","cycling","fishing","music"][i%8],
 greeting:["Good to see you around the neighborhood!","I was just heading out. How is your day going?","Welcome! There is always something happening around here.","It's a lovely day to get outside.","I have been looking forward to the next community event."][i%5]
}));
const npcState=()=>{if(!saved.npcState||typeof saved.npcState!=="object")saved.npcState={};return saved.npcState;};
const npcSelected=()=>NPCS.find(n=>n.id===$("npc-resident-choice").value)||NPCS[0];
const renderNPCSystem=()=>{
 const select=$("npc-resident-choice");const previous=select.value;
 if(!select.options.length){NPCS.forEach(n=>{const option=document.createElement("option");option.value=n.id;option.textContent=n.name+" — "+n.role;select.append(option);});}
 if(NPCS.some(n=>n.id===previous))select.value=previous;
 const n=npcSelected(),state=npcState(),interactions=state.interactions||{};
 $("npc-resident-profile").textContent=n.name+" is a neighborhood "+n.role+". Home: "+n.home+". Interests: "+n.interest+". "+n.greeting;
 $("npc-resident-count").textContent=NPCS.length+" named residents are available in this neighborhood directory. Residents have different roles, homes and interests.";
 $("npc-interaction-history").textContent=interactions[n.id]||"You have not met "+n.name+" yet.";
 const request=state.request;
 $("npc-request-status").textContent=request?request.message:"No active resident ride or meal request. Choose a resident to start an interaction.";
 $("npc-request-pickup").hidden=!(request&&request.status==="accepted"&&saved.lastLocation===request.pickup);
 $("npc-request-complete").hidden=!(request&&request.status==="picked-up"&&saved.lastLocation===request.dropoff);
 $("npc-request-pickup").textContent=request&&request.kind==="ride"?"Pick up "+n.name:"Collect meal for "+n.name;
 $("npc-request-complete").textContent=request&&request.kind==="ride"?"Complete passenger drop-off":"Complete meal delivery";
};
$("npc-resident-choice").addEventListener("change",renderNPCSystem);
$("npc-talk").addEventListener("click",()=>{
 const n=npcSelected(),state=npcState();state.interactions=state.interactions||{};
 state.interactions[n.id]=n.name+": "+n.greeting+" I work as a "+n.role+" and enjoy "+n.interest+".";
 saved.npcState=state;persist();renderNPCSystem();
 $("npc-interaction-history").textContent=state.interactions[n.id];
});
$("npc-visit-home").addEventListener("click",()=>{
 const n=npcSelected();saved.lastLocation=n.home;persist();
 $("location-status").textContent="You arrived at "+n.name+"'s home, "+n.home+". You can greet your neighbor and explore this visit in the resident system.";
 npcState().interactions=npcState().interactions||{};
 npcState().interactions[n.id]="You visited "+n.name+" at "+n.home+".";
 persist();renderNPCSystem();
});
$("npc-start-ride").addEventListener("click",()=>{
 const n=npcSelected();npcState().request={kind:"ride",npcId:n.id,status:"accepted",pickup:"Community Plaza",dropoff:n.home,message:"Ride request: pick up "+n.name+" at Community Plaza and take them to "+n.home+"."};
 persist();renderNPCSystem();
});
$("npc-start-food").addEventListener("click",()=>{
 const n=npcSelected();npcState().request={kind:"food",npcId:n.id,status:"accepted",pickup:"Copper Kettle Café",dropoff:n.home,message:"Meal request: collect "+n.name+"'s order at Copper Kettle Café and deliver it to "+n.home+"."};
 persist();renderNPCSystem();
});
$("npc-request-pickup").addEventListener("click",()=>{
 const request=npcState().request;if(!request||request.status!=="accepted"||saved.lastLocation!==request.pickup)return;
 request.status="picked-up";request.message=(request.kind==="ride"?"Passenger picked up. Drive to ":"Meal collected. Deliver the order to ")+request.dropoff+".";
 persist();renderNPCSystem();
});
$("npc-request-complete").addEventListener("click",()=>{
 const request=npcState().request;if(!request||request.status!=="picked-up"||saved.lastLocation!==request.dropoff)return;
 const n=NPCS.find(item=>item.id===request.npcId)||NPCS[0],reward=request.kind==="ride"?30:25;
 saved.credits=(saved.credits||0)+reward;request.status="completed";
 request.message=(request.kind==="ride"?"Passenger safely dropped off for ":"Meal delivered to ")+n.name+". You earned "+reward+" game credits.";
 persist();renderNPCSystem();updateJobUI();addNotification(request.kind==="ride"?"Resident ride completed":"Resident meal delivered",request.message);
});
const COMPETITIONS=[
 {id:"surfing",name:"Surfing",unit:"heat score",events:["Beachside Open","Coastal Cup","Wave Riders Championship"]},
 {id:"baseball",name:"Baseball",unit:"runs",events:["Community Baseball Series","Regional Diamond Cup","Homestead Baseball Classic"]},
 {id:"softball",name:"Softball",unit:"runs",events:["Community Softball Series","Summer Softball Cup","Homestead Softball Classic"]},
 {id:"basketball",name:"Basketball",unit:"points",events:["Neighborhood Hoops","Regional Basketball Cup","Homestead Basketball Finals"]},
 {id:"football",name:"Football",unit:"points",events:["Community Gridiron Cup","Regional Football Series","Homestead Championship"]},
 {id:"soccer",name:"Soccer",unit:"goals",events:["Neighborhood Football Cup","Regional Soccer Series","Homestead International Cup"]},
 {id:"figure-skating",name:"Figure skating",unit:"technical and artistic score",events:["Winter Ice Showcase","Regional Figure Skating Cup","Homestead Ice Championship"]},
 {id:"swimming",name:"Swimming",unit:"race time",events:["Community Swim Meet","Regional Aquatics Cup","Homestead Swim Championships"]}
];
const competitionRecords=()=>{if(!Array.isArray(saved.competitionRecords))saved.competitionRecords=[];return saved.competitionRecords;};
const renderCompetitionSystem=()=>{
 const select=$("competition-sport");const previous=select.value;
 if(!select.options.length)COMPETITIONS.forEach(s=>{const option=document.createElement("option");option.value=s.id;option.textContent=s.name;select.append(option);});
 if(COMPETITIONS.some(s=>s.id===previous))select.value=previous;
 const sport=COMPETITIONS.find(s=>s.id===select.value)||COMPETITIONS[0];
 const records=competitionRecords(),best=records.filter(r=>r.sport===sport.id).reduce((max,r)=>Math.max(max,r.score),0);
 $("competition-event").textContent=sport.events[0]+" · Practice and official career events";
 $("competition-best").textContent=best? "Your best "+sport.name+" result: "+best.toFixed(1)+".":"No "+sport.name+" records yet. Enter an event to establish your first score.";
 $("competition-trophy-count").textContent="Trophies earned: "+records.filter(r=>r.trophy).length+" · Events completed: "+records.length;
 const list=$("competition-record-list");list.replaceChildren();
 if(!records.length){const li=document.createElement("li");li.textContent="No competition results yet.";list.append(li);}
 else records.slice().reverse().slice(0,12).forEach(r=>{const li=document.createElement("li");li.textContent=r.sportName+" — "+r.event+": "+r.score.toFixed(1)+" points. "+(r.trophy||"Participation award");list.append(li);});
};
$("competition-sport").addEventListener("change",renderCompetitionSystem);
$("competition-enter").addEventListener("click",()=>{
 const sport=COMPETITIONS.find(s=>s.id===$("competition-sport").value)||COMPETITIONS[0];
 const opponents=NPCS.filter(n=>n.id!==("resident-"+(1+Math.floor(Math.random()*NPCS.length)))).sort(()=>Math.random()-.5).slice(0,3);
 const score=Math.round((62+Math.random()*38)*10)/10;
 const trophy=score>=95?"Gold trophy":score>=85?"Silver trophy":score>=72?"Bronze trophy":"Personal-best attempt";
 const event=sport.events[Math.min(2,Math.floor(Math.random()*sport.events.length))];
 const result={sport:sport.id,sportName:sport.name,event,score,trophy:trophy.includes("trophy")?trophy:"",opponents:opponents.map(n=>n.name),createdAt:new Date().toISOString()};
 competitionRecords().push(result);if(competitionRecords().length>100)competitionRecords().splice(0,competitionRecords().length-100);
 const previous=competitionRecords().filter(r=>r.sport===sport.id&&r!==result).reduce((max,r)=>Math.max(max,r.score),0);
 const placement=score>=95?"1st place":score>=85?"2nd place":score>=72?"3rd place":"competition completed";
 $("competition-result").textContent="Result: "+event+". You scored "+score.toFixed(1)+" ("+sport.unit+"). Placement: "+placement+". "+(result.trophy?"Award: "+result.trophy+".":"Keep practicing to earn a medal.")+" Computer-controlled competitors: "+opponents.map(n=>n.name).join(", ")+".";
 $("competition-result").focus?.();
 persist();renderCompetitionSystem();addNotification(sport.name+" competition completed",$("competition-result").textContent);
});
renderNPCSystem();
renderCompetitionSystem();

})();