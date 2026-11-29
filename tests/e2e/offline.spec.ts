import { test, expect } from "@playwright/test";
test("the prepared production pack logs a plate and restores its diary offline", async ({
	page,
	context,
}) => {
	test.skip(!process.env.TEST_OFFLINE, "Production service worker only");
	test.setTimeout(120000);
	await page.goto("/");
	await page.evaluate(() => navigator.serviceWorker.ready);
	await page.getByRole("button", { name: "جهّز الوجبات دون اتصال" }).click();
	await expect(page.locator(".offline-controls [role=status]")).toContainText(
		"تم تجهيز",
		{ timeout: 90000 },
	);
	const cached = await page.evaluate(async () => {
		const all = await caches.keys();
		const paths = [] as string[];
		for (const k of all) {
			const c = await caches.open(k);
			for (const r of await c.keys()) paths.push(new URL(r.url).pathname);
		}
		return paths;
	});
	expect(cached).toContain("/api/meals");
	expect(cached).toContain("/food-data/foods.json");
	expect(cached).toContain("/food-data/dishes.json");
	expect(cached.filter((p) => p.startsWith("/dishes/plates/"))).toHaveLength(8);
	expect(cached.some((p) => /^\/api\/(admin|auth)/.test(p))).toBe(false);
	await context.setOffline(true);
	await page.goto("/recipes/potato-tray");
	await expect(page.locator(".detail-image img")).toBeVisible();
	await page.getByRole("button", { name: "سجّل الوجبة" }).click();
	await page.reload();
	await expect(page.locator(".log-row")).toContainText("330 غ");
	await page.goto("/atlas");
	await expect(page.locator(".world-features img")).toHaveCount(3);
	await page.getByRole("link", { name: /مجدّرة/ }).click();
	await expect(page.locator(".kitchen-total")).toBeVisible();
	await expect(page.locator(".mix-row").first()).toBeVisible();
});
