import { test, expect } from "@playwright/test";
import type { MealCatalog } from "../../src/shared/nutrition";
import { servingFor } from "../../src/shared/nutrition";

test("eight cutout plates support searchable portions, protein order and saved meals", async ({
	page,
	request,
}) => {
	const catalog: MealCatalog = await (await request.get("/api/meals")).json();
	await page.goto("/meals");
	const tiles = page.locator(".meal-tile");
	await expect(tiles).toHaveCount(8);
	for (const m of catalog.meals) {
		const image = page.locator(
			'.tile-image img[src="/dishes/plates/' + m.visual + '.png"]',
		);
		await image.scrollIntoViewIfNeeded();
		expect(
			await image.evaluate(async (el) => {
				await (el as HTMLImageElement).decode();
				const c = document.createElement("canvas");
				c.width = 40;
				c.height = 40;
				const ctx = c.getContext("2d")!;
				ctx.drawImage(el as HTMLImageElement, 0, 0, 40, 40);
				return [
					ctx.getImageData(0, 0, 1, 1).data[3],
					ctx.getImageData(20, 20, 1, 1).data[3] > 240,
					getComputedStyle(el).filter.includes("drop-shadow"),
				];
			}),
		).toEqual([0, true, true]);
	}
	await page.getByLabel("الترتيب").selectOption("protein");
	const highest = [...catalog.meals].sort(
		(a, b) =>
			servingFor(b.items)!.amounts.protein -
			servingFor(a.items)!.amounts.protein,
	)[0];
	await expect(tiles.first().getByRole("heading")).toHaveText(highest.ar);
	await page
		.getByRole("searchbox", { name: "بحث باسم الطبق أو المكوّن" })
		.fill("koshary");
	await expect(tiles).toHaveCount(1);
	await page.getByRole("button", { name: "حفظ كشري مصري" }).click();
	await page.getByRole("link", { name: "المحفوظات", exact: true }).click();
	await page.reload();
	await expect(tiles).toHaveCount(1);
	await page.getByRole("button", { name: "حفظ كشري مصري" }).click();
	await expect(page.getByText("لم تحفظ أي طبق بعد")).toBeVisible();
});
test("meal carousel keeps the orbital navigation and opens the active plate", async ({
	page,
}) => {
	await page.goto("/meals");
	await page.getByRole("button", { name: "عارض الأطباق" }).click();
	const carousel = page.getByRole("region", { name: "وجبات المطبخ المصري" });
	await expect(carousel.locator(".dsh-orbit")).toHaveCount(8);
	await expect(carousel.locator(".dsh-arc")).toHaveCount(0);
	const before = await carousel
		.locator(".dsh-hd[aria-hidden=false] .dsh-t2")
		.textContent();
	await carousel
		.getByRole("button", { name: "الوجبة التالية", exact: true })
		.click();
	await expect(
		carousel.locator(".dsh-hd[aria-hidden=false] .dsh-t2"),
	).not.toHaveText(before!);
	await expect(
		carousel.locator(".dsh-hd[aria-hidden=false] .dsh-t2"),
	).toBeVisible();
	const next = await carousel
		.locator(".dsh-hd[aria-hidden=false] .dsh-t2")
		.innerText();
	await carousel.getByRole("tab", { name: "المكونات" }).click();
	await expect(
		carousel.locator(".dsh-body[aria-hidden=false] li").first(),
	).toBeVisible();
	await carousel.getByRole("button", { name: "تفاصيل الحصة" }).click();
	await expect(
		page.getByRole("heading", { name: next, exact: true }),
	).toBeVisible();
	await page.goto("/cook/shakshuka?date=2026-10-10");
	await expect(page).toHaveURL(/recipes\/shakshuka\?date=2026-10-10/);
	await expect(page.locator("canvas")).toHaveCount(0);
});
