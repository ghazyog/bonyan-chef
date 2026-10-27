import { test, expect } from "@playwright/test";
test("hero recipe: pantry, missing item, shopping, cooking, export, owner login", async ({
	page,
	request,
}) => {
	test.setTimeout(90000);
	const errors: string[] = [];
	page.on("pageerror", (e) => errors.push(e.message));
	await page.goto("/");
	await expect(
		page.getByRole("heading", { name: "ماذا في مطبخك؟" }),
	).toBeVisible();
	await page
		.getByLabel("اكتب مكوناتك", { exact: true })
		.fill("عندي طماطم وبيض وبصل وزيت");
	await page.getByRole("button", { name: "أضف المكونات", exact: true }).click();
	await expect(page.getByLabel("كمية طماطم")).toBeVisible();
	const c = await (await request.get("/api/catalog")).json();
	expect(c.recipes).toHaveLength(8);
	await page.goto("/recipes/shakshuka");
	await page.getByRole("button", { name: "أضف للتسوق" }).first().click();
	await expect(
		page.getByRole("button", { name: "في قائمة التسوق" }),
	).toBeVisible();
	const confirms = page.getByRole("button", { name: "لديّ الكمية المطلوبة" });
	while (await confirms.count()) await confirms.first().click();
	await page.getByRole("button", { name: "ابدأ الطبخ", exact: true }).click();
	await expect(page.locator("canvas")).toBeVisible();
	await page.getByRole("button", { name: "أضف بيض", exact: true }).click();
	await expect(
		page.getByRole("status").filter({ hasText: "هذا المكوّن" }),
	).toBeVisible();
	for (const step of c.recipes.find((r: any) => r.id === "shakshuka").steps) {
		for (const id of step.inputs) {
			const ing = c.ingredients.find((i: any) => i.id === id);
			await page
				.getByRole("button", { name: `أضف ${ing.ar}`, exact: true })
				.click();
		}
		await page
			.getByRole("button", {
				name:
					step.action === "plate"
						? "قدّم الطبق"
						: step.action === "cook"
							? "حاكِ الطهي"
							: "الخطوة التالية",
				exact: true,
			})
			.click();
		await expect(
			page.getByRole("button", { name: "جارٍ التحضير…" }),
		).toHaveCount(0);
	}
	await expect(
		page.getByRole("heading", { name: "صُنعت باختياراتك." }),
	).toBeVisible();
	const download = page.waitForEvent("download");
	await page.getByRole("button", { name: "تنزيل صورة الطبق" }).click();
	const file = await download;
	await file.saveAs(".impeccable/review/shakshuka.png");
	await page.screenshot({
		path: ".impeccable/review/result.png",
		fullPage: true,
	});
	await page.goto("/admin");
	await page
		.getByRole("button", { name: "دخول تجريبي (على جهازك فقط)", exact: true })
		.click();
	await expect(
		page.getByRole("heading", { name: "وصفات المطبخ" }),
	).toBeVisible();
	await page.goto("/");
	await expect(
		page.getByRole("heading", { name: "ماذا في مطبخك؟" }),
	).toBeVisible();
	await page.screenshot({
		path: ".impeccable/review/desktop.png",
		fullPage: true,
	});
	await page.setViewportSize({ width: 360, height: 800 });
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.screenshot({
		path: ".impeccable/review/mobile.png",
		fullPage: true,
	});
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= window.innerWidth,
		),
	).toBe(true);
	expect(errors).toEqual([]);
});
