import { test, expect } from "@playwright/test";
test("welcome reveals the Egyptian carousel; atlas and dashboard fit on desktop and mobile", async ({
	page,
}) => {
	test.setTimeout(75000);
	const errors: string[] = [];
	page.on("pageerror", (e) => errors.push(e.message));
	for (const [width, height] of [
		[1440, 900],
		[390, 844],
	]) {
		await page.setViewportSize({ width, height });
		await page.goto("/");
		await expect(page.locator(".bonyan-portal")).toHaveAttribute(
			"data-gp-ready",
			"true",
		);
		await expect(
			page.getByRole("link", { name: "افتح يومي الغذائي" }),
		).toBeInViewport();
		await expect(page.locator("[data-gp-field] img")).toHaveCount(0);
		await page.evaluate(() => document.fonts.ready.then(() => undefined));
		await page.screenshot({
			path: ".impeccable/review/welcome-" + width + ".png",
		});
		await page.getByRole("link", { name: "اسحب لاكتشاف الأطباق" }).click();
		await expect(page.locator(".welcome-orbit .dsh-plates")).toBeInViewport();
		await page.screenshot({
			path: ".impeccable/review/welcome-orbit-" + width + ".png",
		});
		const orbit = await page.locator(".welcome-orbit").boundingBox();
		expect(orbit!.width).toBeGreaterThanOrEqual(width - 1);
		expect(Math.abs(orbit!.height - height)).toBeLessThanOrEqual(1);
		await page.locator(".welcome-orbit header a").click();
		await expect(
			page.getByRole("heading", { name: "أطلس الطعام" }),
		).toBeVisible();
		await expect(page.locator(".world-features img")).toHaveCount(3);
		const gallery = page.getByRole("button", { name: /عرض الكل/ });
		await gallery.click();
		await expect(page.locator(".world-features img")).toHaveCount(41);
		const images = await page
			.locator(".world-features img")
			.evaluateAll((nodes) =>
				Promise.all(
					nodes.map(async (n) => {
						const img = n as HTMLImageElement;
						img.loading = "eager";
						await img.decode();
						return img.src;
					}),
				),
			);
		expect(new Set(images).size).toBe(41);
		await page.getByRole("button", { name: "عرض أقل" }).click();
		const field = page.locator(".world-toolbar .food-search");
		const searchIcon = await field.locator("svg").boundingBox();
		const searchInput = await field.getByRole("searchbox").boundingBox();
		expect(
			Math.abs(
				searchIcon!.y +
					searchIcon!.height / 2 -
					searchInput!.y -
					searchInput!.height / 2,
			),
		).toBeLessThan(2);
		await page.evaluate(() =>
			Promise.all(
				Array.from(document.images, (img) => {
					img.loading = "eager";
					return img.decode();
				}),
			),
		);
		await page.screenshot({
			path: ".impeccable/review/atlas-" + width + ".png",
		});
		await page
			.getByRole("combobox", { name: "المطبخ", exact: true })
			.selectOption("أمريكي");
		await page
			.getByRole("combobox", { name: "النمط الغذائي", exact: true })
			.selectOption("animal");
		await expect(page.locator(".world-row").first()).toContainText("ستيك");
		await page.goto("/kitchen");
		await expect(page.getByLabel("اسم الوصفة")).toBeVisible();
		await page.screenshot({
			path: ".impeccable/review/kitchen-" + width + ".png",
		});
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		).toBe(true);
	}
	expect(errors).toEqual([]);
});
test("the revealed plates rotate with the cursor on the dish and can be paused and resumed", async ({
	page,
}) => {
	test.setTimeout(40000);
	await page.goto("/");
	await page.getByRole("link", { name: "اسحب لاكتشاف الأطباق" }).click();
	const orbit = page.locator(".welcome-orbit");
	const selected = orbit.locator(".dsh-dot[aria-current]");
	await orbit.locator(".dsh-plates").hover();
	const initial = await selected.getAttribute("aria-label");
	await expect(selected).not.toHaveAttribute("aria-label", initial!, {
		timeout: 10000,
	});
	await orbit.getByRole("button", { name: "إيقاف دوران الأطباق" }).click();
	const held = await selected.getAttribute("aria-label");
	await page.clock.install();
	await page.clock.fastForward(7500);
	await expect(selected).toHaveAttribute("aria-label", held!);
	await orbit.getByRole("button", { name: "تشغيل دوران الأطباق" }).click();
	await expect(selected).not.toHaveAttribute("aria-label", held!, {
		timeout: 10000,
	});
});

test("ingredient weights and cooked yield log the chosen serving in the diary", async ({
	page,
}) => {
	await page.goto("/kitchen");
	await page.getByLabel("اسم الوصفة").fill("أرز بزيت الزيتون");
	await page.getByLabel("البحث عن مكوّن").fill("رز");
	await page
		.locator(".food-hits button")
		.filter({ hasText: "أرز أبيض مطهو" })
		.click();
	await page.getByLabel("البحث عن مكوّن").fill("زيت");
	await page
		.locator(".food-hits button")
		.filter({ hasText: "زيت الزيتون" })
		.first()
		.click();
	await page.getByLabel("وزن زيت الزيتون", { exact: true }).fill("10");
	await page.getByLabel("وزن الوصفة النهائي بعد الطهي (غ)").fill("200");
	await page.getByLabel("وزن حصّتي (غ)").fill("100");
	await page.getByRole("button", { name: "سجّل حصتي في يومي" }).click();
	await expect(page.locator(".nut-energy strong")).toHaveText("109");
	await page.reload();
	await expect(page.locator(".log-row")).toContainText("أرز بزيت الزيتون");
});
test("photo estimate requires explicit upload and ingredient review", async ({
	page,
}) => {
	let requests = 0;
	await page.route("**/api/nutrition/estimate", async (route) => {
		requests++;
		expect(route.request().postDataJSON().image).toMatch(
			/^data:image\/(webp|jpeg);base64,/,
		);
		await route.fulfill({
			json: {
				name: "طبق أرز",
				note: "راجع الزيت المخفي",
				items: [{ label: "أرز", query: "rice cooked", grams: 160 }],
			},
		});
	});
	await page.goto("/kitchen?scan=1");
	await page
		.getByLabel("اختيار صورة")
		.setInputFiles("public/dishes/plates/vermicelli-rice.png");
	await expect(
		page.getByAltText("معاينة صورة الطبق قبل الإرسال"),
	).toBeVisible();
	expect(requests).toBe(0);
	await page.getByRole("button", { name: "إرسال الصورة إلى OpenAI" }).click();
	await expect(page.getByText("راجع الزيت المخفي")).toBeVisible();
	const add = page.getByRole("button", {
		name: "إضافة المكونات المُراجَعة للحاسبة",
	});
	await expect(add).toBeDisabled();
	await page.getByLabel("اختر المكوّن المطابق").selectOption("rice");
	await add.click();
	await expect(page.locator(".mix-row")).toContainText("أرز أبيض مطهو");
	await expect(page.locator(".kitchen-total")).toContainText("208");
});

test("a cloud outage leaves manual recipe entry available", async ({
	page,
}) => {
	await page.route("**/api/nutrition/estimate", (route) =>
		route.fulfill({
			status: 503,
			json: { error: "تحليل الصور غير متاح حاليًا" },
		}),
	);
	await page.goto("/kitchen?scan=1");
	await page.getByRole("button", { name: "من اسم الطبق" }).click();
	await page.getByLabel("اسم الطبق المطلوب").fill("أرز بالخضار");
	await page
		.getByRole("button", { name: "إرسال اسم الطبق إلى OpenAI" })
		.click();
	await expect(page.getByRole("alert")).toBeVisible();
	await page.getByLabel("البحث عن مكوّن").fill("طماطم");
	await expect(page.locator(".food-hits button").first()).toBeVisible();
});
