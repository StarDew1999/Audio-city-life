import { test, expect } from "@playwright/test";

test("a player can create, save, explore, and complete the starter delivery", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Welcome to Audio City Life" })).toBeVisible();

  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Character name").fill("Test Player");
  await page.getByLabel("Blind or low vision").check();
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();

  await expect(page.getByRole("heading", { name: "Starter neighborhood" })).toBeFocused();
  await expect(page.locator("#player-summary")).toContainText("Test Player");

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
  await expect(page.getByRole("button", { name: "Continue saved character" })).toBeVisible();
  await page.getByRole("button", { name: "Continue saved character" }).click();
  await expect(page.getByText("Wallet: 25 game credits.")).toBeVisible();
  await expect(page.getByText("Delivery completed. You earned 25 game credits.")).toBeVisible();
});

test("accessibility preferences can be changed and persist after reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Character name").fill("Settings Tester");
  await page.getByLabel("Blind or low vision").check();
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();
  await page.getByLabel("Larger text").check();
  await page.getByLabel("High contrast").check();
  await page.getByLabel("Reduce motion").uncheck();
  await page.getByLabel("Sound effects").check();
  await page.locator("#sound-volume").evaluate((element) => {
    element.value = "80";
    element.dispatchEvent(new Event("input", { bubbles: true }));
  });

  await expect(page.locator("html")).toHaveClass(/large-text/);
  await expect(page.locator("html")).toHaveClass(/high-contrast/);
  await expect(page.locator("html")).toHaveAttribute("data-reduce-motion", "false");

  await page.reload();
  await page.getByRole("button", { name: "Continue saved character" }).click();
  await expect(page.locator("html")).toHaveClass(/large-text/);
  await expect(page.locator("html")).toHaveClass(/high-contrast/);
  await expect(page.locator("html")).toHaveAttribute("data-reduce-motion", "false");
  await expect(page.getByLabel("Blind or low vision")).toBeChecked();
  await expect(page.getByLabel("Sound effects")).toBeChecked();
  await expect(page.locator("#sound-volume")).toHaveValue("80");
});

test("a player can complete a market restocking shift and save the reward", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Character name").fill("Market Worker");
  await page.getByRole("button", { name: "Enter my neighborhood" }).click();

  await page.getByRole("button", { name: "Accept market restocking shift" }).click();
  await expect(page.getByText("Restocking shift accepted. Visit Corner Market and complete the shelf-restocking task.")).toBeVisible();
  await page.getByRole("button", { name: "Visit Corner Market" }).click();
  await expect(page.getByRole("button", { name: "Buy and place furnishing" })).toBeDisabled();
  await page.getByRole("button", { name: "Finish shelf-restocking shift" }).click();
  await expect(page.getByText("Wallet: 15 game credits.")).toBeVisible();
  await expect(page.getByText("Restocking shift completed. You earned 15 game credits.")).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Continue saved character" }).click();
  await expect(page.getByText("Wallet: 15 game credits.")).toBeVisible();
  await expect(page.getByText("Restocking shift completed. You earned 15 game credits.")).toBeVisible();
});

test("a player can earn credits, furnish their home, and keep the furnishing after reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Begin character setup" }).click();
  await page.getByLabel("Character name").fill("Home Builder");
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
  await expect(page.getByText(/Furniture in your home: Warm bedside lamp/)).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Continue saved character" }).click();
  await expect(page.getByText("Wallet: 5 game credits.")).toBeVisible();
  await expect(page.getByText(/Furniture in your home: Warm bedside lamp/)).toBeVisible();
  await expect(page.getByLabel("Choose a furnishing").locator('option[value="lamp"]')).toBeDisabled();
});
