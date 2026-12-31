import "dotenv/config";
import { mkdirSync } from "node:fs";
import { randomBytes } from "node:crypto";
import test, { expect } from "@playwright/test";
import prisma from "@/lib/db";

const CLIENT_ID = "073bcd4b-6368-4e6a-8b65-81c3ecf89aea";
const PROJECT_ID = "cmwi6dbls000007jkqflgh1o7";
const AGENCY_ID = "cmwi66gvu000008iad1fxvvuo";
const CLIENT_EMAIL = "kalipadadas61667@gmail.com";

test("authenticate client", async ({ page }) => {
  test.setTimeout(60_000);

  try {
    const token = randomBytes(32).toString("hex");

    await prisma.magicLink.create({
      data: {
        token,
        clientId: CLIENT_ID,
        projectId: PROJECT_ID,
        agencyId: AGENCY_ID,
        clientEmail: CLIENT_EMAIL,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      },
    });

    await page.goto(`/portal/${token}`);

    await expect(page).toHaveURL(/\/portal\/dashboard/, { timeout: 20_000 });

    const cookies = await page.context().cookies();
    expect(cookies).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: "client_session",
          httpOnly: true,
        }),
      ]),
    );

    mkdirSync("e2e/auth", { recursive: true });
    await page.context().storageState({
      path: "e2e/auth/client.json",
    });
  } finally {
    await prisma.$disconnect();
  }
});
