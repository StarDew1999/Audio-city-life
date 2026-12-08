(() => {
"use strict";
const $ = (id) => document.getElementById(id);
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
const root = document.documentElement;
const setup = $("character-setup"), game = $("game");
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
  const style = $("character-style").selectedOptions[0].textContent;
  const home = $("starter-home").selectedOptions[0].textContent;
  $("player-summary").textContent = name + " · " + style + " · Home: " + home;
  setup.hidden = true;
  game.hidden = false;
  $("location-status").textContent = "Welcome home, " + name + ". You are starting at your " + home.toLowerCase() + ". Choose a neighborhood location to visit.";
  $("game").scrollIntoView({block:"start"});
  $("neighborhood-heading").focus?.();
});
document.querySelectorAll("[data-location]").forEach((button) => {
  button.addEventListener("click", () => {
    $("location-status").textContent = "You are visiting " + button.dataset.location + ". " + button.parentElement.querySelector("p").textContent;
  });
});
$("return-home").addEventListener("click", () => {
  $("location-status").textContent = "You returned home. Your neighborhood is ready whenever you are.";
});
$("large-text").addEventListener("change", (event) => {
  root.classList.toggle("large-text", event.target.checked);
  $("settings-status").textContent = event.target.checked ? "Larger text enabled." : "Standard text size enabled.";
});
$("high-contrast").addEventListener("change", (event) => {
  root.classList.toggle("high-contrast", event.target.checked);
  $("settings-status").textContent = event.target.checked ? "High contrast enabled." : "Standard contrast enabled.";
});
$("reduce-motion").addEventListener("change", (event) => {
  root.dataset.reduceMotion = String(event.target.checked);
  $("settings-status").textContent = event.target.checked ? "Reduced motion preference enabled." : "Reduced motion preference disabled.";
});
$("sound-toggle").addEventListener("change", (event) => {
  $("settings-status").textContent = event.target.checked
    ? "Sound preference enabled. Licensed game audio will be added in a later build."
    : "Game sounds are muted.";
});
})();