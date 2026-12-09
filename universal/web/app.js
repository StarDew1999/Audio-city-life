(() => {
"use strict";
const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "audio-city-life-browser-test-v1";
const root = document.documentElement;
const setup = $("character-setup"), game = $("game");
let saved = {};
try {
  saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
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
    $("notification-summary").textContent = "Opened the part of Audio City Life that needs your attention: " + heading.textContent + ".";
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
  $("saved-profile-status").textContent = "A character is saved on this device. You can continue or create a different character.";
  $("continue-saved").hidden = false;
}
const SOUND_ASSETS = {
  footstepsConcrete: "https://static.3dvalley.com/kn/impact-sounds.footstep_concrete_000/footstep_concrete_000.mp3"
};
const playSound = (name, testMode = false) => {
  if (!$("sound-toggle").checked || !$("sound-volume").valueAsNumber) {
    if (testMode) $("sound-description").textContent = "Sound effects are muted or the volume is at zero. Turn them on and raise the volume to test playback.";
    return Promise.resolve(false);
  }
  const source = SOUND_ASSETS[name];
  if (!source) {
    if (testMode) $("sound-description").textContent = "This sound is not available yet.";
    return Promise.resolve(false);
  }
  const sound = new Audio();
  sound.preload = "auto";
  sound.volume = $("sound-volume").valueAsNumber / 100;
  if (testMode) {
    $("sound-description").textContent = "Sound test: loading the real footstep recording.";
    sound.addEventListener("ended", () => {
      $("sound-description").textContent = "Sound test complete. The footstep recording played to the end.";
    }, { once: true });
    sound.addEventListener("error", () => {
      $("sound-description").textContent = "Sound test failed. The footstep recording could not be loaded or decoded.";
    }, { once: true });
  }
  sound.src = source;
  return sound.play().then(() => {
    if (testMode) $("sound-description").textContent = "Sound test: the footstep recording is playing.";
    return true;
  }).catch(() => {
    if (testMode) $("sound-description").textContent = "Sound test failed. The footstep recording could not be played. Check the connection and try again.";
    return false;
  });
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
    style: $("character-style").value,
    home: $("starter-home").value,
    footwear: $("character-footwear").value,
    styleLabel: styleOption.textContent,
    homeLabel: homeOption.textContent,
    accessNeeds: Array.from(document.querySelectorAll('input[name="character-access"]:checked')).map((item) => item.value)
  };
  saved.profile = profile;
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
document.querySelectorAll("[data-location]").forEach((button) => {
  button.addEventListener("click", () => {
    const place = button.dataset.location;
    saved.lastLocation = place;
    persist();
    $("location-status").textContent = "You are visiting " + place + ". " + button.parentElement.querySelector("p").textContent + " Your last location is saved on this device.";
    playSound("footstepsConcrete");
    updateJobUI();
    updateHomeUI();
  });
});
$("return-home").addEventListener("click", () => {
  saved.lastLocation = "your home";
  persist();
  $("location-status").textContent = "You returned home. Your last location is saved on this device.";
  updateJobUI();
  updateHomeUI();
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
})();