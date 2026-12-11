import { test, expect } from "@playwright/test";
import axe from "axe-core";

test("driving view shows nearby vehicles and starts a speed-responsive engine loop", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Traffic Tester");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();
  await page.getByRole("button", { name: "Start interactive trip" }).click();
  await expect(page.locator("#traffic-road")).toBeVisible();
  await expect(page.locator("#traffic-description")).toContainText("Blue sedan");
  await expect(page.locator("#traffic-description")).toContainText("White delivery van");
  await page.getByLabel("Reduce motion").uncheck();
  const trafficTopBefore = await page.locator("#traffic-car-blue").evaluate((element) => element.style.top);
  await page.waitForTimeout(350);
  const trafficTopAfter = await page.locator("#traffic-car-blue").evaluate((element) => element.style.top);
  expect(trafficTopAfter).not.toBe(trafficTopBefore);
  await page.locator("#sound-toggle").check();
  await page.getByRole("button", { name: "Accelerate (+5 mph)" }).click();
  await expect(page.locator("#driving-sound-status")).toContainText("Procedural engine and road-noise loop active");
  await page.getByRole("button", { name: "Stop vehicle" }).click();
  await expect(page.locator("#driving-sound-status")).toContainText("Engine loop stopped");
});


test("players can accept a rideshare request, pick up a passenger, and complete a trip", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Ride Driver");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();
  await page.getByLabel("Choose an app on your phone").selectOption("gotogether");
  await page.getByRole("button", { name: "Accept GoTogether request" }).click();
  await expect(page.locator("#service-app-status")).toContainText("Go to Community Plaza");
  await page.getByRole("button", { name: "Visit Community Plaza" }).click();
  await page.getByRole("button", { name: "Pick up passenger or order" }).click();
  await expect(page.locator("#service-app-status")).toContainText("Passenger is in your vehicle");
  await page.getByRole("button", { name: "Visit FreshWay Market" }).click();
  await page.getByRole("button", { name: "Complete trip or delivery" }).click();
  await expect(page.locator("#service-app-status")).toContainText("You earned 30 game credits");
  await expect(page.getByText("Wallet: 30 game credits.")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Continue as Ride Driver" }).click();
  await expect(page.locator("#service-app-status")).toContainText("request completed");
  await expect(page.getByText("Wallet: 30 game credits.")).toBeVisible();
});

test("players can work a grocery delivery request through the in-game phone app", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Grocery Courier");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();
  await page.getByLabel("Choose an app on your phone").selectOption("cartharbor");
  await page.getByRole("button", { name: "Accept CartHarbor request" }).click();
  await page.getByRole("button", { name: "Visit FreshWay Market" }).click();
  await page.getByRole("button", { name: "Pick up passenger or order" }).click();
  await expect(page.locator("#service-app-status")).toContainText("Order is loaded");
  await page.getByRole("button", { name: "Return to my home" }).click();
  await page.getByRole("button", { name: "Complete trip or delivery" }).click();
  await expect(page.locator("#service-app-status")).toContainText("You earned 35 game credits");
  await expect(page.getByText("Wallet: 35 game credits.")).toBeVisible();
});



test("a returning player sees a Continue as username button", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Returning Driver");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Continue as Returning Driver" })).toBeVisible();
  await page.getByRole("button", { name: "Continue as Returning Driver" }).click();
  await expect(page.locator("#player-summary")).toContainText("Returning Driver");
});


test("a player can create, save, explore, and complete the starter delivery", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Welcome to Global Homestead" })).toBeVisible();

  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Test Player");
  await page.getByLabel("Choose your footwear").selectOption("boots");
  await page.getByLabel("Blind or low vision").check();
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();

  await expect(page.getByRole("heading", { name: "Starter neighborhood" })).toBeFocused();
  await expect(page.locator("#player-summary")).toContainText("Test Player");
  await expect(page.locator("#player-summary")).toContainText("Footwear: Work boots");

  await page.getByRole("button", { name: "Accept delivery job" }).click();
  await page.getByRole("button", { name: "Visit Corner Market" }).click();
  await page.getByRole("button", { name: "Pick up parcel at Corner Market" }).click();
  await page.getByRole("button", { name: "Return to my home" }).click();
  await expect(page.getByRole("button", { name: "Complete delivery at Community Plaza" })).toBeHidden();
  await page.getByRole("button", { name: "Visit Community Plaza" }).click();
  await page.getByRole("button", { name: "Complete delivery at Community Plaza" }).click();

  await expect(page.getByText("Wallet: 25 game credits.")).toBeVisible();
  await expect(page.getByText("Delivery completed. You earned 25 game credits.")).toBeVisible();

  await page.reload();
  await expect(page.getByRole("button", { name: /Continue as/ })).toBeVisible();
  await page.getByRole("button", { name: /Continue as/ }).click();
  await expect(page.getByText("Wallet: 25 game credits.")).toBeVisible();
  await expect(page.getByText("Delivery completed. You earned 25 game credits.")).toBeVisible();
  await expect(page.locator("#player-summary")).toContainText("Footwear: Work boots");
  await expect(page.locator("#character-footwear")).toHaveValue("boots");
});

test("accessibility preferences can be changed and persist after reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Settings Tester");
  await page.getByLabel("Blind or low vision").check();
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();
  await page.getByLabel("Larger text").check();
  await page.getByLabel("High contrast").check();
  await page.getByLabel("Reduce motion").uncheck();
  await page.locator("#sound-toggle").check();
  await page.locator("#sound-volume").evaluate((element) => {
    element.value = "80";
    element.dispatchEvent(new Event("input", { bubbles: true }));
  });

  await expect(page.locator("html")).toHaveClass(/large-text/);
  await expect(page.locator("html")).toHaveClass(/high-contrast/);
  await expect(page.locator("html")).toHaveAttribute("data-reduce-motion", "false");

  await page.reload();
  await page.getByRole("button", { name: /Continue as/ }).click();
  await expect(page.locator("html")).toHaveClass(/large-text/);
  await expect(page.locator("html")).toHaveClass(/high-contrast/);
  await expect(page.locator("html")).toHaveAttribute("data-reduce-motion", "false");
  await expect(page.getByLabel("Blind or low vision")).toBeChecked();
  await expect(page.locator("#sound-toggle")).toBeChecked();
  await expect(page.locator("#sound-volume")).toHaveValue("80");
});

test("a player can complete a market restocking shift and save the reward", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Market Worker");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();

  await page.getByRole("button", { name: "Accept market restocking shift" }).click();
  await expect(page.getByText("Restocking shift accepted. Visit Corner Market and complete the shelf-restocking task.")).toBeVisible();
  await page.getByRole("button", { name: "Visit Corner Market" }).click();
  await expect(page.getByRole("button", { name: "Buy and place furnishing" })).toBeDisabled();
  await page.getByRole("button", { name: "Finish shelf-restocking shift" }).click();
  await expect(page.getByText("Wallet: 15 game credits.")).toBeVisible();
  await expect(page.getByText("Restocking shift completed. You earned 15 game credits.")).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: /Continue as/ }).click();
  await expect(page.getByText("Wallet: 15 game credits.")).toBeVisible();
  await expect(page.getByText("Restocking shift completed. You earned 15 game credits.")).toBeVisible();
});

test("a player can earn credits, furnish their home, and keep the furnishing after reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Home Builder");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();

  await page.getByRole("button", { name: "Accept market restocking shift" }).click();
  await page.getByRole("button", { name: "Visit Corner Market" }).click();
  await page.getByRole("button", { name: "Finish shelf-restocking shift" }).click();
  await expect(page.getByText("Wallet: 15 game credits.")).toBeVisible();

  await page.getByRole("button", { name: "Return to my home" }).click();
  await page.getByLabel("Choose a furnishing").selectOption("lamp");
  await page.getByRole("button", { name: "Buy and place furnishing" }).click();
  await expect(page.getByText(/Warm bedside lamp purchased and placed in your home/)).toBeVisible();
  await expect(page.getByText("Wallet: 5 game credits.")).toBeVisible();
  await expect(page.getByText(/Furniture in your home: Warm bedside lamp in the Bedroom/)).toBeVisible();
  await page.getByLabel("Choose furniture to move").selectOption("lamp");
  await page.getByLabel("Choose a room").selectOption("Living room");
  await page.getByRole("button", { name: "Move furnishing to this room" }).click();
  await expect(page.getByText(/Warm bedside lamp moved to the Living room/)).toBeVisible();
  await expect(page.getByText(/Furniture in your home: Warm bedside lamp in the Living room/)).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: /Continue as/ }).click();
  await expect(page.getByText("Wallet: 5 game credits.")).toBeVisible();
  await expect(page.getByText(/Furniture in your home: Warm bedside lamp in the Living room/)).toBeVisible();
  await expect(page.getByLabel("Choose a furnishing").locator('option[value="lamp"]')).toBeDisabled();
});


test("the synthesized footstep sound test schedules audio and respects mute", async ({ page }) => {
  await page.addInitScript(() => {
    window.__footstepAudioStats = { bufferSources: 0, oscillators: 0 };
    if (!window.AudioContext) return;
    const prototype = window.AudioContext.prototype;
    const createBufferSource = prototype.createBufferSource;
    const createOscillator = prototype.createOscillator;
    prototype.createBufferSource = function (...args) {
      window.__footstepAudioStats.bufferSources += 1;
      return createBufferSource.apply(this, args);
    };
    prototype.createOscillator = function (...args) {
      window.__footstepAudioStats.oscillators += 1;
      return createOscillator.apply(this, args);
    };
  });

  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Audio Playback Tester");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();

  await page.locator("#sound-toggle").check();
  await page.getByRole("button", { name: "Test footsteps sound" }).click();
  await expect(page.locator("#sound-description")).toHaveText(
    "Sound test: four original synthesized footsteps on a hard path, shaped for sneakers."
  );
  await expect.poll(() => page.evaluate(() => window.__footstepAudioStats)).toEqual({
    bufferSources: 4,
    oscillators: 4
  });

  await page.locator("#sound-toggle").uncheck();
  await page.getByRole("button", { name: "Test footsteps sound" }).click();
  await expect(page.locator("#sound-description")).toContainText("Sound effects are turned off");
});

test("vehicle and notification sound previews schedule synthesized audio and honor their volume settings", async ({ page }) => {
  await page.addInitScript(() => {
    window.__previewOscillators = 0;
    if (!window.AudioContext) return;
    const original = window.AudioContext.prototype.createOscillator;
    window.AudioContext.prototype.createOscillator = function (...args) {
      window.__previewOscillators += 1;
      return original.apply(this, args);
    };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Sound Preview Tester");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();

  await page.locator("#sound-toggle").check();
  await page.getByRole("button", { name: "Preview vehicle sound" }).click();
  await expect(page.locator("#driving-sound-status")).toContainText("Playing a short, original synthesized vehicle tone");
  await expect.poll(() => page.evaluate(() => window.__previewOscillators)).toBeGreaterThan(0);

  await page.getByLabel("Choose notification sound").selectOption("double-tone");
  await page.getByLabel("Notification volume").fill("70");
  await page.getByRole("button", { name: "Preview selected notification sound" }).click();
  await expect(page.locator("#notification-sound-status")).toContainText("Playing the selected notification tone");
  await expect.poll(() => page.evaluate(() => window.__previewOscillators)).toBeGreaterThan(1);

  await page.getByLabel("Play notification sounds").uncheck();
  await page.getByRole("button", { name: "Preview selected notification sound" }).click();
  await expect(page.locator("#notification-sound-status")).toContainText("Notification sounds are muted");
});

test("welcome, character setup, and neighborhood expose an accessible screen-reader structure", async ({ page }) => {
  const scanVisiblePage = async (stage) => {
    await page.addScriptTag({ content: axe.source });
    const results = await page.evaluate(async () => window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"] }
    }));
    const summary = results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      description: violation.description,
      nodes: violation.nodes.map((node) => node.target.join(" "))
    }));
    expect(summary, `Accessibility violations on ${stage}: ${JSON.stringify(summary, null, 2)}`).toEqual([]);
  };

  await page.goto("/");
  await scanVisiblePage("welcome screen");

  await page.getByRole("button", { name: "Begin character setup" }).click();
  await scanVisiblePage("character setup");

  await page.getByLabel("Choose a username").fill("VoiceOver Tester");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();
  await scanVisiblePage("starter neighborhood and home controls");

  await page.getByRole("button", { name: "Visit Corner Market" }).click();
  await scanVisiblePage("market location and job controls");

  await page.getByRole("button", { name: "Return to my home" }).click();
  await scanVisiblePage("home furnishing and room placement controls");
});


test("game-wide notification center announces events and saves chosen alert preferences", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Notification Tester");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();

  const bell = page.getByRole("button", { name: /Notifications bell\. 0 unread/ });
  await expect(bell).toBeVisible();
  await page.getByLabel("Choose notification sound").selectOption("soft-chime");
  await page.getByLabel("Notification volume").fill("75");
  await page.getByRole("button", { name: "Preview selected notification sound" }).click();
  await expect(page.locator("#notification-sound-status")).toContainText("Playing the selected notification tone");

  await page.getByRole("button", { name: "Accept market restocking shift" }).click();
  await expect(page.getByRole("button", { name: /Notifications bell\. 1 unread/ })).toBeVisible();
  await page.getByRole("button", { name: /Notifications bell\. 1 unread/ }).click();
  await expect(page.getByRole("list", { name: "Your notifications" })).toContainText("Shift accepted");
  await page.getByRole("button", { name: "Mark all as read" }).click();
  await expect(page.getByRole("button", { name: /Notifications bell\. 0 unread/ })).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: /Continue as/ }).click();
  await expect(page.getByLabel("Choose notification sound")).toHaveValue("soft-chime");
  await expect(page.getByLabel("Notification volume")).toHaveValue("75");
  await page.getByRole("button", { name: /Notifications bell\. 0 unread/ }).click();
  await expect(page.getByRole("list", { name: "Your notifications" })).toContainText("Shift accepted");
});


test("a player can shop at FreshWay Market, check out, and keep purchased products after reload",async({page})=>{
await page.goto("/");await page.getByRole("button",{name:"Begin character setup"}).click();await page.getByLabel("Choose a username").fill("FreshWay Shopper");await page.getByRole("button",{name:"Enter my neighborhood"}).click();
await page.getByRole("button",{name:"Accept market restocking shift"}).click();await page.getByRole("button",{name:"Visit Corner Market"}).click();await page.getByRole("button",{name:"Finish shelf-restocking shift"}).click();await expect(page.getByText("Wallet: 15 game credits.")).toBeVisible();
await page.getByRole("button",{name:"Visit FreshWay Market"}).click();await expect(page.locator("#market-location-status")).toContainText("You are inside FreshWay Market");
await page.getByRole("button",{name:"Add Orchard Fresh Apples to basket"}).click();await page.getByRole("button",{name:"Add Farmhouse Whole Milk to basket"}).click();await expect(page.locator("#market-cart-total")).toContainText("Basket total: 7 game credits");
await page.getByRole("button",{name:"Pay and complete purchase"}).click();await expect(page.locator("#market-purchase-status")).toContainText("Purchase complete at FreshWay Market");await expect(page.locator("#market-purchase-status")).toContainText("Total paid: 7 game credits");
await expect(page.getByText("Wallet: 8 game credits.")).toBeVisible();await expect(page.locator("#market-owned-list")).toContainText("Orchard Fresh Apples, quantity 1");await expect(page.locator("#market-owned-list")).toContainText("Farmhouse Whole Milk, quantity 1");
await page.reload();await page.getByRole("button",{name:/Continue as/}).click();await expect(page.getByText("Wallet: 8 game credits.")).toBeVisible();await expect(page.locator("#market-owned-list")).toContainText("Orchard Fresh Apples, quantity 1");await expect(page.locator("#market-owned-list")).toContainText("Farmhouse Whole Milk, quantity 1");
});


test("real-world travel directory saves a destination accessibly", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Travel Directory Tester");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();

  await expect(page.getByRole("heading", { name: "Real-world travel directory" })).toBeVisible();
  await page.getByLabel("Choose a city to explore").selectOption("Raleigh, North Carolina, United States");
  await page.getByRole("button", { name: "Save selected destination" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Your destination is saved: Raleigh" })).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: /Continue as/ }).click();
  await expect(page.getByLabel("Choose a city to explore")).toHaveValue("Raleigh, North Carolina, United States");
  await expect(page.locator("#travel-directory-status")).toContainText("interactive driving simulator");
});


test("cross-border road trip preview includes Canada highways and persists saved trip", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Canada Road Trip Tester");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();
  await page.getByLabel("Choose a city to explore").selectOption("Toronto, Ontario, Canada");
  await page.getByRole("button", { name: "Save selected destination" }).click();
  await expect(page.locator("#travel-directory-status")).toContainText("Toronto, Ontario, Canada");
  await expect(page.locator("#road-trip-heading")).toContainText("Cross-border road trip preview");
  await expect(page.locator("#travel-directory")).toContainText("Interstate 77 North");
  await expect(page.locator("#travel-directory")).toContainText("Peace Bridge");
  await expect(page.locator("#travel-directory")).toContainText("I-90 Exit 53");
  await page.getByRole("button", { name: "Save Charlotte to Toronto road trip" }).click();
  await expect(page.locator("#road-trip-status")).toContainText("Saved road trip");
  await page.reload();
  await page.getByRole("button", { name: /Continue as/ }).click();
  await expect(page.locator("#travel-destination")).toHaveValue("Toronto, Ontario, Canada");
  await expect(page.locator("#road-trip-status")).toContainText("Saved road trip");
});


test("interactive driving supports highway steps, exits, side streets, missed turns, and persistence", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Road Trip Player");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();
  await page.getByLabel("Choose your vehicle").selectOption("suv");
  await expect(page.locator("#vehicle-description")).toContainText("SUV");
  await page.getByRole("button", { name: "Start interactive trip" }).click();
  await expect(page.locator("#driving-progress")).toContainText("Vehicle: SUV");
  await expect(page.locator("#driving-instruction")).toContainText("Interstate 77 North");
  await page.getByRole("button", { name: "Accelerate (+5 mph)" }).click();
  await page.getByRole("button", { name: "Accelerate (+5 mph)" }).click();
  await page.getByRole("button", { name: "Accelerate (+5 mph)" }).click();
  await expect(page.locator("#driving-speed")).toContainText("Speed: 15 mph");
  await page.getByRole("button", { name: "Steer left" }).click();
  await expect(page.locator("#driving-speed")).toContainText("Lane: left");
  await page.getByRole("button", { name: "Brake (−5 mph)" }).click();
  await expect(page.locator("#driving-speed")).toContainText("Speed: 10 mph");
  await page.getByRole("button", { name: "Stop vehicle" }).click();
  await expect(page.locator("#driving-speed")).toContainText("Speed: 0 mph");
  await page.getByRole("button", { name: "Center lane" }).click();
  await page.getByRole("button", { name: "Continue along route" }).click();
  await expect(page.locator("#driving-progress")).toContainText("I-79 North");
  await page.getByRole("button", { name: "Take a side street" }).click();
  await expect(page.locator("#driving-instruction")).toContainText("local side street");
  await page.getByRole("button", { name: "Continue along route" }).click();
  await expect(page.locator("#driving-instruction")).toContainText("Interstate 79 North");
  await page.getByRole("button", { name: "Miss this turn / exit" }).click();
  await expect(page.locator("#driving-instruction")).toContainText("missed the turn");
  await page.getByRole("button", { name: "Continue along route" }).click();
  await expect(page.locator("#driving-instruction")).toContainText("Interstate 79 North");
  await page.reload();
  await page.getByRole("button", { name: /Continue as/ }).click();
  await expect(page.locator("#driving-progress")).toContainText("I-79 North");
  await expect(page.locator("#vehicle-description")).toContainText("SUV");
  await page.getByRole("button", { name: "Continue along route" }).click();
  await expect(page.locator("#driving-progress")).toContainText("I-90 East");
  await page.getByRole("button", { name: "Continue along route" }).click();
  await expect(page.getByRole("button", { name: "Take the indicated exit" })).toBeEnabled();
  await page.getByRole("button", { name: "Take the indicated exit" }).click();
  await expect(page.locator("#driving-instruction")).toContainText("Exit taken: I-90 Exit 53");
  await expect(page.locator("#driving-progress")).toContainText("I-190 Exit 9");
  await page.getByRole("button", { name: "Take the indicated exit" }).click();
  await expect(page.locator("#driving-instruction")).toContainText("Exit taken: I-190 Exit 9");
  await page.getByLabel("Choose how your character travels").selectOption("walking");
  await expect(page.locator("#travel-mode-description")).toContainText("sidewalks");
  await page.getByRole("button", { name: "Start neighborhood walk" }).click();
  await expect(page.locator("#walking-instruction")).toContainText("sidewalk");
  await page.getByRole("button", { name: "Walk to the next place" }).click();
  await expect(page.locator("#walking-instruction")).toContainText("pedestrian crossing");
  await expect(page.getByRole("heading", { name: "Real-world airport directory" })).toBeVisible();
});


test("walking route completes and real airport directory names the supported airports", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Walking Explorer");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();
  await page.getByRole("button", { name: "Start neighborhood walk" }).click();
  await page.getByRole("button", { name: "Walk to the next place" }).click();
  await page.getByRole("button", { name: "Walk to the next place" }).click();
  await page.getByRole("button", { name: "Walk to the next place" }).click();
  await expect(page.locator("#walking-instruction")).toContainText("Walk complete");
  await expect(page.locator("#airport-directory")).toContainText("Charlotte Douglas International Airport (CLT)");
  await expect(page.locator("#airport-directory")).toContainText("Raleigh-Durham International Airport (RDU)");
  await expect(page.locator("#airport-directory")).toContainText("Buffalo Niagara International Airport (BUF)");
  await expect(page.locator("#airport-directory")).toContainText("Toronto Pearson International Airport (YYZ)");
});


test("airport journey simulator saves check-in, security, boarding, and arrival progress", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Airport Traveler");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();
  await page.getByLabel("Departing airport").selectOption("CLT");
  await page.getByLabel("Arrival airport").selectOption("YYZ");
  await page.getByRole("button", { name: "Start airport journey" }).click();
  await expect(page.locator("#airport-status")).toContainText("Charlotte Douglas International Airport");
  await page.getByRole("button", { name: "Continue airport journey" }).click();
  await expect(page.locator("#airport-status")).toContainText("Check-in complete");
  await page.getByRole("button", { name: "Continue airport journey" }).click();
  await expect(page.locator("#airport-status")).toContainText("security screening");
  await page.reload();
  await page.getByRole("button", { name: /Continue as/ }).click();
  await expect(page.locator("#airport-status")).toContainText("security screening area");
  await page.getByRole("button", { name: "Continue airport journey" }).click();
  await page.getByRole("button", { name: "Continue airport journey" }).click();
  await page.getByRole("button", { name: "Continue airport journey" }).click();
  await page.getByRole("button", { name: "Continue airport journey" }).click();
  await expect(page.locator("#airport-status")).toContainText("You have arrived");
  await expect(page.getByRole("button", { name: "Continue airport journey" })).toBeDisabled();
});


test("vehicle sound preview respects the player's sound-off setting", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Sound Preview Tester");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();
  await page.getByRole("button", { name: "Preview vehicle sound" }).click();
  await expect(page.locator("#driving-sound-status")).toContainText("muted or volume is zero");
  await page.locator("#sound-toggle").check();
  await page.getByRole("button", { name: "Preview vehicle sound" }).click();
  await expect(page.locator("#driving-sound-status")).not.toHaveText("Vehicle sound preview is optional and never replaces written navigation.");
});

test("spoken navigation is optional, reads the current instruction, and can be stopped", async ({ page }) => {
  await page.addInitScript(() => {
    window.__spokenNavigation = { spoken: [], cancelCount: 0 };
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: {
        speak(utterance) {
          window.__spokenNavigation.spoken.push(utterance.text);
          if (utterance.onstart) utterance.onstart();
        },
        cancel() { window.__spokenNavigation.cancelCount += 1; }
      }
    });
    window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Spoken Navigation Tester");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();
  await expect(page.getByRole("button", { name: "Speak current navigation instruction" })).toBeDisabled();
  await page.getByRole("button", { name: "Start interactive trip" }).click();
  await expect(page.getByRole("button", { name: "Speak current navigation instruction" })).toBeEnabled();
  const writtenInstruction = await page.locator("#driving-instruction").textContent();
  await page.getByRole("button", { name: "Speak current navigation instruction" }).click();
  await expect(page.locator("#navigation-speech-status")).toContainText("Speaking the current navigation instruction");
  const spoken = await page.evaluate(() => window.__spokenNavigation.spoken);
  expect(spoken).toHaveLength(1);
  expect(spoken[0]).toContain("Interstate 77 North");
  await page.getByRole("button", { name: "Stop spoken instruction" }).click();
  await expect(page.locator("#navigation-speech-status")).toContainText("Spoken navigation stopped");
  await expect(page.locator("#driving-instruction")).toHaveText(writtenInstruction);
  const cancelCount = await page.evaluate(() => window.__spokenNavigation.cancelCount);
  expect(cancelCount).toBeGreaterThanOrEqual(2);
});


test("players can adopt a companion and care for the pet with progress saved on this device", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Pet Care Tester");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();

  await page.getByLabel("Choose a companion").selectOption("rabbit");
  await page.getByLabel("Give your companion a name (optional)").fill("Clover");
  await expect(page.getByRole("button", { name: "Adopt companion at Animal Welcome Center" })).toBeDisabled();
  await page.getByRole("button", { name: "Visit Animal Welcome Center" }).click();
  await page.getByRole("button", { name: "Adopt companion at Animal Welcome Center" }).click();
  await expect(page.locator("#pet-adoption-status")).toContainText("You adopted Clover the rabbit");
  await expect(page.locator("#pet-needs-status")).toContainText("Food: 100 percent");
  await expect(page.getByRole("button", { name: "Give food" })).toBeDisabled();
  await page.getByRole("button", { name: "Return to my home" }).click();
  await page.getByRole("button", { name: "Give food" }).click();
  await expect(page.locator("#pet-care-status")).toContainText("Food level: 100 percent");
  await page.getByRole("button", { name: "Give fresh water" }).click();
  await expect(page.locator("#pet-care-status")).toContainText("Water level: 100 percent");
  await page.getByRole("button", { name: "Play together" }).click();
  await expect(page.locator("#pet-care-status")).toContainText("Happiness: 100 percent");
  await expect(page.locator("#pet-list")).toContainText("Clover the rabbit");
  await page.reload();
  await page.getByRole("button", { name: /Continue as/ }).click();
  await expect(page.locator("#pet-list")).toContainText("Clover the rabbit");
  await expect(page.locator("#pet-list")).toContainText("Happiness: 100 percent");
});


test("migrates an existing Audio City Life save into Global Homestead storage", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("audio-city-life-browser-test-v1", JSON.stringify({
      profile: {
        name: "Legacy Player",
        style: "adventurer",
        home: "cozy",
        footwear: "sneakers",
        accessNeeds: []
      },
      lastLocation: "your home"
    }));
  });
  await page.goto("/");
  await expect(page.getByRole("button", { name: /Continue as/ })).toBeVisible();
  await expect(page.locator("#saved-profile-status")).toContainText("Your profile is saved on this device");
  const migrated = await page.evaluate(() => localStorage.getItem("globe-and-homestead-browser-test-v1"));
  expect(migrated).toContain("Legacy Player");
});


test("players can build a mall, add stores, and travel between floors by elevator, escalator, or stairs", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Mall Builder");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();

  await page.getByLabel("Choose your mall's city").selectOption({ label: "Charlotte, North Carolina, United States" });
  await page.getByLabel("Name your mall").fill("Pinecrest Place");
  await page.getByRole("button", { name: "Build my mall" }).click();
  await expect(page.locator("#player-mall-title")).toContainText("Pinecrest Place");
  await page.getByLabel("Choose a store to add").selectOption("electronics");
  await page.getByRole("button", { name: "Add this store to my mall" }).click();
  await expect(page.locator("#player-mall-stores")).toContainText("Pixel Harbor");

  await page.getByLabel("Choose a floor to travel to").selectOption("3");
  await page.getByLabel("Choose how to travel between floors").selectOption("stairs");
  await page.getByRole("button", { name: "Travel to selected floor" }).click();
  await expect(page.locator("#mall-floor-status")).toContainText("Stairs travel one floor at a time");
  await page.getByLabel("Choose a floor to travel to").selectOption("2");
  await page.getByRole("button", { name: "Travel to selected floor" }).click();
  await expect(page.locator("#mall-floor-status")).toContainText("using the stairs");
  await page.getByLabel("Choose a floor to travel to").selectOption("3");
  await page.getByLabel("Choose how to travel between floors").selectOption("escalator");
  await page.getByRole("button", { name: "Travel to selected floor" }).click();
  await expect(page.locator("#mall-floor-status")).toContainText("using the escalator");
  await page.getByLabel("Choose a floor to travel to").selectOption("1");
  await page.getByLabel("Choose how to travel between floors").selectOption("elevator");
  await page.getByRole("button", { name: "Travel to selected floor" }).click();
  await expect(page.locator("#mall-floor-status")).toContainText("using the elevator");

  await page.reload();
  await page.getByRole("button", { name: /Continue as/ }).click();
  await expect(page.locator("#player-mall-title")).toContainText("Pinecrest Place");
  await expect(page.locator("#player-mall-stores")).toContainText("Pixel Harbor");
  await expect(page.locator("#mall-floor")).toHaveValue("1");
});


test("expanded vehicle garage offers delivery, freight, motorcycle, and bus profiles", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Vehicle Garage Player");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();
  const vehicle = page.getByLabel("Choose your vehicle");
  for (const [value, label] of [
    ["van", "Delivery van"],
    ["boxtruck", "Box truck"],
    ["semitruck", "Semi-truck"],
    ["motorcycle", "Motorcycle"],
    ["bus", "City bus"]
  ]) {
    await vehicle.selectOption(value);
    await expect(page.locator("#vehicle-description")).toContainText(label);
  }
  await page.reload();
  await page.getByRole("button", { name: /Continue as/ }).click();
  await expect(page.getByLabel("Choose your vehicle")).toHaveValue("bus");
});


test("resident directory supports conversations, home visits, and NPC passenger and meal jobs", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Resident Tester");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();
  await expect(page.locator("#npc-resident-count")).toContainText("32 named residents");
  await page.getByLabel("Choose a resident").selectOption("resident-4");
  await page.getByRole("button", { name: "Talk with this resident" }).click();
  await expect(page.locator("#npc-interaction-history")).toContainText("I work as a");
  await page.getByRole("button", { name: "Visit this resident's home" }).click();
  await expect(page.locator("#location-status")).toContainText("arrived at");
  await page.getByRole("button", { name: "Accept passenger ride request" }).click();
  await page.getByRole("button", { name: "Visit Community Plaza" }).click();
  await page.getByRole("button", { name: /Pick up/ }).click();
  await expect(page.locator("#npc-request-status")).toContainText("Passenger picked up");
  await page.getByRole("button", { name: "Visit this resident's home" }).click();
  await page.getByRole("button", { name: "Complete passenger trip" }).click();
  await expect(page.locator("#npc-request-status")).toContainText("Passenger safely dropped off");
  await expect(page.locator("#wallet-status")).toContainText("30 game credits");
});

test("single-player sports competitions save results and trophy progress", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Choose a username").fill("Competition Tester");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();
  await page.getByLabel("Choose a sport").selectOption("surfing");
  await page.getByRole("button", { name: "Enter competition" }).click();
  await expect(page.locator("#competition-result")).toContainText("Beachside Open");
  await expect(page.locator("#competition-result")).toContainText("Computer-controlled competitors");
  await expect(page.locator("#competition-record-list")).toContainText("Surfing");
  await expect(page.locator("#competition-trophy-count")).toContainText("Events completed: 1");
  await page.reload();
  await page.getByRole("button", { name: /Continue as/ }).click();
  await expect(page.locator("#competition-record-list")).toContainText("Surfing");
  await expect(page.locator("#competition-trophy-count")).toContainText("Events completed: 1");
});

