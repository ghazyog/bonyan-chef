import { test, expect } from "@playwright/test";
import { defaultPreferences } from "../../src/shared/domain";
test("prepared production pack survives offline reload and never caches private endpoints", async ({
	page,
	context,
	request,
}) => {
	test.skip(
		!process.env.TEST_OFFLINE,
		"Requires the built Worker on port 5175.",
	);
	test.setTimeout(120000);
	const c = await (await request.get("/api/catalog")).json(),
		r = c.recipes.find((x: any) => x.id === "shakshuka");
	await page.goto("/");
	await expect(
		page.getByRole("heading", { name: "ماذا في مطبخك؟" }),
	).toBeVisible();
	await page.evaluate(() => navigator.serviceWorker.ready);
	await page.evaluate(
		({ r, p }) =>
			localStorage.setItem(
				"bc:device",
				JSON.stringify({
					version: 1,
					pantry: r.ingredients.map((i: any) => ({
						id: i.id,
						amount: i.amount,
						unit: i.unit,
						confirmed: true,
					})),
					preferences: p,
					shopping: [],
					saved: [],
					likes: {},
				}),
			),
		{ r, p: defaultPreferences },
	);
	await page
		.getByRole("button", { name: "جهّز الطبخ دون اتصال", exact: true })
		.click();
	await expect(
		page.getByRole("status").filter({ hasText: "تم تجهيز الطبخ دون اتصال" }),
	).toBeVisible({ timeout: 60000 });
	await page.evaluate(async () => {
		await fetch("/api/auth/dev-login", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: "{}",
		});
		await fetch("/api/admin/catalog");
		await fetch("/api/catalog", {
			headers: { Authorization: "Bearer intentionally-invalid-test" },
		});
	});
	const cached = await page.evaluate(async () => {
		const names = await caches.keys(),
			urls = [];
		for (const name of names)
			for (const r of await (await caches.open(name)).keys())
				urls.push(new URL(r.url).pathname);
		return urls;
	});
	expect(
		cached.some(
			(u) =>
				u.startsWith("/api/admin") ||
				u.startsWith("/api/auth") ||
				u.startsWith("/bot"),
		),
	).toBe(false);
	expect(cached.some((u) => u.includes("KitchenScene"))).toBe(true);
	await context.setOffline(true);
	await page.reload();
	await expect(
		page.getByText("نسخة محفوظة دون اتصال", { exact: false }),
	).toBeVisible();
	await page
		.getByRole("link", { name: "وصفاتي المقترحة", exact: true })
		.click();
	await page
		.locator(".recipe-card")
		.filter({ has: page.getByRole("heading", { name: "شكشوكة", exact: true }) })
		.getByRole("link", { name: "راجع الوصفة" })
		.click();
	await page.getByRole("button", { name: "ابدأ الطبخ", exact: true }).click();
	await expect(page.locator("canvas")).toBeVisible();
	for (const step of r.steps) {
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
	await (await download).saveAs(".impeccable/review/offline-dish.png");
});
