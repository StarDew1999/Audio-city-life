(() => {
"use strict";
const root=document.documentElement;
const status=document.getElementById("mode-status");
const settingsStatus=document.getElementById("settings-status");
document.getElementById("start-solo").addEventListener("click",()=>{status.textContent="Solo preview selected. Your personal world foundation is being prepared.";});
document.getElementById("start-social").addEventListener("click",()=>{status.textContent="Social preview selected. Multiplayer is planned, but online play is not active in this foundation build.";});
document.getElementById("large-text").addEventListener("change",event=>{root.classList.toggle("large-text",event.target.checked);settingsStatus.textContent=event.target.checked?"Larger text enabled.":"Standard text size enabled.";});
document.getElementById("high-contrast").addEventListener("change",event=>{root.classList.toggle("high-contrast",event.target.checked);settingsStatus.textContent=event.target.checked?"High contrast enabled.":"Standard contrast enabled.";});
document.getElementById("reduce-motion").addEventListener("change",event=>{root.dataset.reduceMotion=String(event.target.checked);settingsStatus.textContent=event.target.checked?"Reduced motion preference enabled.":"Reduced motion preference disabled.";});
document.getElementById("sound-toggle").addEventListener("change",event=>{settingsStatus.textContent=event.target.checked?"Sound preference enabled. Audio playback will be added with licensed sound assets.":"Game sounds are muted.";});
})();