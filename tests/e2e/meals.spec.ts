import { test, expect } from "@playwright/test";

test("Egyptian carousel: navigation, ingredients, persistence, recipe review, scroll exit", async ({
	page,
}) => {
	const errors: string[] = [];
	page.on("pageerror", (e) => errors.push(e.message));
	await page.setViewportSize({ width: 1440, height: 1000 });
	await page.goto("/meals");
	const carousel = page.getByRole("region", { name: "وجبات المطبخ المصري" });
	await expect(carousel).toBeVisible();
	await expect(carousel.locator(".dsh-orbit")).toHaveCount(8);
	await page
		.locator(".dsh-orbit img")
		.evaluateAll((images) =>
			Promise.all(images.map((img) => (img as HTMLImageElement).decode())),
		);
	await page.evaluate(() => document.fonts.ready);
	await page.screenshot({ path: ".impeccable/review/meals-desktop.png" });
	await carousel
		.getByRole("button", { name: "الوجبة التالية", exact: true })
		.click();
	await expect(carousel.locator(".dsh-hd[aria-hidden=false]")).toContainText(
		"شكشوكة",
	);
	await carousel.focus();
	await page.keyboard.press("ArrowRight");
	await expect(carousel.locator(".dsh-hd[aria-hidden=false]")).toContainText(
		"كشري",
	);
	await carousel.getByRole("tab", { name: "المكونات", exact: true }).click();
	await expect(
		carousel.locator(".dsh-body[aria-hidden=false] .dsh-ing"),
	).toContainText("أرز");
	const save = carousel.getByRole("button", { name: /^حفظ/ });
	await save.click();
	await expect(save).toHaveAttribute("aria-pressed", "true");
	await page.reload();
	await expect(carousel.getByRole("button", { name: /^حفظ/ })).toHaveAttribute(
		"aria-pressed",
		"true",
	);
	await carousel
		.getByRole("button", { name: "تناسب ذوقي", exact: true })
		.click();
	await expect(
		carousel.getByRole("button", { name: "تناسب ذوقي", exact: true }),
	).toHaveAttribute("aria-pressed", "true");
	await carousel
		.getByRole("button", { name: "راجع الوصفة", exact: true })
		.click();
	await expect(page).toHaveURL(/\/recipes\/koshari$/);
	await expect(
		page.getByRole("heading", { name: "نتأكد من المكونات أولًا" }),
	).toBeVisible();
	await page.goto("/meals");
	await carousel.focus();
	await page.keyboard.press("End");
	await expect(
		carousel.locator(".dsh-hd[aria-hidden=false]"),
	).not.toContainText("كشري");
	await page.evaluate(() =>
		window.scrollTo(0, document.documentElement.scrollHeight),
	);
	await expect(page.locator("footer")).toBeInViewport();
	expect(errors).toEqual([]);
});

test("mobile carousel fits, supports swiping and reduced motion", async ({
	page,
}) => {
	await page.setViewportSize({ width: 360, height: 800 });
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.goto("/meals");
	const carousel = page.getByRole("region", { name: "وجبات المطبخ المصري" });
	await expect(carousel).toBeVisible();
	await carousel
		.locator(".dsh-orbit img")
		.evaluateAll((images) =>
			Promise.all(images.map((img) => (img as HTMLImageElement).decode())),
		);
	await page.evaluate(() => document.fonts.ready);
	await page.screenshot({
		path: ".impeccable/review/meals-mobile.png",
		fullPage: true,
	});
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	).toBe(true);
	const plate = carousel.locator(".dsh-plates");
	const box = (await plate.boundingBox())!;
	await page.mouse.move(box.x + 30, box.y + 80);
	await page.mouse.down();
	await page.mouse.move(box.x + 130, box.y + 80);
	await page.mouse.up();
	await expect(carousel.locator(".dsh-hd[aria-hidden=false]")).toContainText(
		"شكشوكة",
	);
	await carousel
		.getByRole("button", { name: "الوجبة السابقة", exact: true })
		.click();
	await expect(carousel.locator(".dsh-hd[aria-hidden=false]")).toContainText(
		"كشري",
	);
	await carousel
		.getByRole("button", { name: "الوجبة السابقة", exact: true })
		.click();
	await expect(carousel.locator(".dsh-thumb[aria-current]")).toBeInViewport();
	for (const width of [390, 768, 820, 1024]) {
		await page.setViewportSize({ width, height: 900 });
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		).toBe(true);
		const bounds = await carousel.boundingBox();
		expect(bounds!.height).toBeGreaterThan(500);
	}
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await page.setViewportSize({ width: 800, height: 900 });
	await expect.poll(() => carousel.evaluate(el => el.clientWidth)).toBeLessThan(760);
	await expect(page.locator(".pin-spacer")).toHaveCount(0);
	await carousel.focus();
	await page.keyboard.press("Home");
	await expect(carousel.locator("bdi[dir=ltr]")).toContainText("1 / 8");
});
