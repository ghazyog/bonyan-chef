import { test, expect } from "@playwright/test";
test("RTL diary, plates and input fit desktop and phone; owner can preview edible weights", async ({
	page,
}) => {
	test.setTimeout(75000);
	const errors: string[] = [];
	page.on("pageerror", (e) => errors.push(e.message));
	for (const [width, height, tag] of [
		[1440, 930, "desktop"],
		[390, 844, "mobile"],
		[360, 740, "narrow"],
	] as const) {
		await page.setViewportSize({ width, height });
		for (const [url, key] of [
			["/diary", "diary"],
			["/meals", "library"],
			["/recipes/potato-tray", "portion"],
			["/quick-entry", "manual"],
		]) {
			await page.goto(url);
			await expect(page.locator("main h1")).toBeVisible();
			await page.evaluate(() => document.fonts.ready);
			expect(
				await page.evaluate(
					() => document.documentElement.scrollWidth <= innerWidth,
				),
			).toBe(true);
			if (key === "diary")
				await expect(page.locator(".fy-pick img")).toBeVisible();
			if (key === "library") {
				const images = page.locator(".tile-image img");
				await expect(images).toHaveCount(8);
				for (const img of await images.all()) {
					await img.scrollIntoViewIfNeeded();
					await img.evaluate((el) => (el as HTMLImageElement).decode());
				}
				await page.evaluate(() =>
					window.scrollTo({ top: 0, behavior: "instant" }),
				);
				if (width < 400) {
					const label = await page
						.locator(".tile-info .macro-line dt")
						.first()
						.boundingBox();
					const column = await page
						.locator(".tile-info .macro-line dt")
						.nth(1)
						.boundingBox();
					expect(column!.y).toBeGreaterThan(label!.y + 10);
				}
			}
			if (key === "diary" || key === "portion")
				await page
					.locator("main .nut-plate")
					.first()
					.evaluate((el) => (el as HTMLImageElement).decode());
			if (key === "portion" && width <= 700) {
				const estimate = page.locator(".portion-estimate.compact"),
					save = page.getByRole("button", { name: "سجّل الوجبة" });
				await expect(estimate).toContainText("القيم التقديرية لحصّتك");
				await expect(estimate.locator(".macro-line dd")).toHaveCount(3);
				const previewBox = await estimate.boundingBox(),
					saveBox = await save.boundingBox();
				expect(previewBox!.y + previewBox!.height).toBeLessThan(saveBox!.y);
			}
			if (tag !== "narrow" && key !== "manual")
				await page.screenshot({
					path: ".impeccable/review/nutrition-" + key + "-" + tag + ".png",
					fullPage: true,
				});
		}
	}
	await page.goto("/admin");
	await page.getByRole("button", { name: /دخول تجريبي/ }).click();
	await expect(
		page.getByRole("heading", { name: "إدارة دليل التغذية" }),
	).toBeVisible();
	await page
		.locator(".admin-meals button")
		.filter({ hasText: "صينية" })
		.first()
		.click();
	await expect(
		page.getByRole("heading", { name: "مكونات حصة مرجعية واحدة" }),
	).toBeVisible();
	await expect(page.locator(".preview-totals")).toContainText("330");
	expect(errors).toEqual([]);
});
