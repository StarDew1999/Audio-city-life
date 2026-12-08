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
if (saved.profile) {
  $("player-name").value = saved.profile.name || "";
  $("character-style").value = saved.profile.style || "adventurer";
  $("starter-home").value = saved.profile.home || "cozy";
  (saved.profile.accessNeeds || []).forEach((need) => {
    const option = Array.from(document.querySelectorAll('input[name="character-access"]')).find((item) => item.value === need);
    if (option) option.checked = true;
  });
  $("saved-profile-status").textContent = "A character is saved on this device. You can continue or create a different character.";
  $("continue-saved").hidden = false;
}
const applySettings = () => {
  const settings = saved.settings || {};
  $("large-text").checked = Boolean(settings.largeText);
  $("high-contrast").checked = Boolean(settings.highContrast);
  $("reduce-motion").checked = settings.reduceMotion !== false;
  $("sound-toggle").checked = Boolean(settings.sound);
  root.classList.toggle("large-text", Boolean(settings.largeText));
  root.classList.toggle("high-contrast", Boolean(settings.highContrast));
  root.dataset.reduceMotion = String(settings.reduceMotion !== false);
};
const saveSettings = () => {
  saved.settings = {
    largeText: $("large-text").checked,
    highContrast: $("high-contrast").checked,
    reduceMotion: $("reduce-motion").checked,
    sound: $("sound-toggle").checked
  };
  persist();
};
applySettings();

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
        : "No job accepted yet.";
  $("wallet-status").textContent = "Wallet: " + (saved.credits || 0) + " game credits.";
};
const enterGame = (profile, announce) => {
  const accessSummary = profile.accessNeeds && profile.accessNeeds.length ? " · Access needs: " + profile.accessNeeds.join(", ") : "";
  $("player-summary").textContent = profile.name + " · " + profile.styleLabel + " · Home: " + profile.homeLabel + accessSummary;
  setup.hidden = true;
  $("welcome").hidden = true;
  game.hidden = false;
  const place = saved.lastLocation || "your home";
  $("location-status").textContent = announce
    ? "Welcome back, " + profile.name + ". Your last saved location is " + place + "."
    : "Welcome home, " + profile.name + ". You are starting at your " + profile.homeLabel.toLowerCase() + ". Choose a neighborhood location to visit.";
  updateJobUI();
  $("game").scrollIntoView({block:"start"});
  $("neighborhood-heading").focus();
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

$("accept-job").addEventListener("click", () => {
  saved.job = { id: "neighborhood-parcel", status: "accepted" };
  persist();
  updateJobUI();
  $("job-state").textContent = "Job accepted. Visit Corner Market to pick up the parcel, then Community Plaza.";
});
$("pickup-job").addEventListener("click", () => {
  if (!saved.job || saved.job.status !== "accepted" || saved.lastLocation !== "Corner Market") return;
  saved.job.status = "picked-up";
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
    updateJobUI();
  });
});
$("return-home").addEventListener("click", () => {
  saved.lastLocation = "your home";
  persist();
  $("location-status").textContent = "You returned home. Your last location is saved on this device.";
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
$("sound-toggle").addEventListener("change", () => {
  saveSettings();
  $("settings-status").textContent = $("sound-toggle").checked
    ? "Sound preference enabled and saved. Licensed game audio will be added in a later build."
    : "Game sounds are muted and this preference is saved.";
});
})();