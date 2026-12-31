import { mkdirSync } from "node:fs";
import test, { expect } from "@playwright/test";

test("authenticate agency owner", async ({ page }) => {
  test.setTimeout(60_000);

  await page.goto("/auth/login");

  await page.getByPlaceholder("youremail@gmail.com").fill("testingsayan01@gmail.com");
  await page.getByPlaceholder("Password").fill("12345678");

  await page.getByRole("button", { name: /login/i }).click();

  await expect(page).toHaveURL(/\/dashboard/, { timeout: 20_000 });

  mkdirSync("e2e/auth", { recursive: true });
  await page.context().storageState({
    path: "e2e/auth/agency-owner.json",
  });
});
