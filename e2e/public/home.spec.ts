import { expect, test } from "@playwright/test";

test.describe("Home page", () => {
  test("loads and displays the primary landing content", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle("SDX26 | Client Collaboration Workspace");
    await expect(
      page.getByRole("heading", {
        name: /Client collaboration\s+reimagined for agencies/i,
      }),
    ).toBeVisible();
    await expect(page.getByText("SDX26 is now in Early Access")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Pricing" }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Get Early Access/i }).first(),
    ).toBeVisible();  
  });

  test("navigates to registration from the hero CTA", async ({ page }) => {
    await page.goto("/");

    await page
      .getByRole("link", { name: /Get Early Access/i })
      .first()
      .click();

    await expect(page).toHaveURL("/auth/register");
    await expect(
      page.getByRole("heading", { name: "Create your account" }),
    ).toBeVisible();
  });
});
