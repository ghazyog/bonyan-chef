import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { rank } from "../../src/shared/recommender";
import { defaultPreferences } from "../../src/shared/domain";
test("public API parity, privacy, admin publication and validation", async ({
	request,
}) => {
	const c = await (await request.get("/api/catalog")).json();
	const p = { ...defaultPreferences, maxExtras: 40 };
	const pantry = c.recipes[0].ingredients.map((i: any) => ({
		id: i.id,
		amount: i.amount,
		unit: i.unit,
		confirmed: true,
	}));
	const res = await request.post("/api/recommendations", {
		data: { pantry, preferences: p },
	});
	expect(res.status()).toBe(200);
	expect((await res.json()).results).toEqual(rank(c, pantry, p).slice(0, 5));
	expect((await request.get("/api/admin/catalog")).status()).toBe(401);
	expect((await request.post("/bot/webhook", { data: {} })).status()).toBe(403);
	expect((await request.get("/api/unknown")).status()).toBe(404);
	expect((await request.get("/api/recipes/unknown")).status()).toBe(404);
	expect(
		(
			await request.post("/api/recommendations", {
				data: { pantry: [], preferences: {} },
			})
		).status(),
	).toBe(400);
	await request.post("/api/auth/dev-login", { data: {} });
	const admin = await (await request.get("/api/admin/catalog")).json();
	const testRecipe = {
		...admin.recipes.find((r: any) => r.id === "shakshuka"),
		id: "review-draft",
		revision:
			admin.recipes.find((r: any) => r.id === "review-draft")?.revision ?? 1,
		state: "draft",
	};
	const saved = await request.put("/api/admin/recipes/review-draft", {
		data: testRecipe,
	});
	expect(saved.status()).toBe(200);
	expect((await request.get("/api/recipes/review-draft")).status()).toBe(404);
	let recipe = (await saved.json()).recipe;
	const published = await request.put("/api/admin/recipes/review-draft", {
		data: { ...recipe, state: "published" },
	});
	expect(published.status()).toBe(200);
	recipe = (await published.json()).recipe;
	expect((await request.get("/api/recipes/review-draft")).status()).toBe(200);
	expect(
		(
			await request.put("/api/admin/recipes/review-draft", {
				data: { ...recipe, visual: "unknown" },
			})
		).status(),
	).toBe(400);
	await request.put("/api/admin/recipes/review-draft", {
		data: { ...recipe, state: "archived" },
	});
	expect((await request.get("/api/recipes/review-draft")).status()).toBe(404);
});
test("every supported dish completes with keyboard controls and exports its actual scene", async ({
	page,
	request,
}) => {
	test.setTimeout(180000);
	await mkdir(".impeccable/review/dishes", { recursive: true });
	const c = await (await request.get("/api/catalog")).json();
	for (const r of c.recipes) {
		await page.goto("/");
		await expect(
			page.getByRole("heading", { name: "ماذا في مطبخك؟" }),
		).toBeVisible();
		await page.evaluate(
			({ r, p }) => {
				localStorage.setItem(
					"bc:device",
					JSON.stringify({
						version: 1,
						pantry: r.ingredients
							.filter((i: any) => !i.optional)
							.map((i: any) => ({
								id: i.id,
								amount: i.amount,
								unit: i.unit,
								confirmed: true,
							})),
						preferences: { ...p, servings: r.servings },
						shopping: [],
						saved: [],
						likes: {},
					}),
				);
			},
			{ r, p: defaultPreferences },
		);
		await page.goto(`/recipes/${r.id}`);
		await page.getByRole("button", { name: "ابدأ الطبخ", exact: true }).click();
		await expect(page.locator("canvas")).toBeVisible();
		for (const step of r.steps) {
			for (const id of step.inputs.filter(
				(id: string) => !r.ingredients.find((i: any) => i.id === id).optional,
			)) {
				const name = c.ingredients.find((i: any) => i.id === id).ar;
				await page
					.getByRole("button", { name: `أضف ${name}`, exact: true })
					.focus();
				await page.keyboard.press("Enter");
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
		await (await download).saveAs(`.impeccable/review/dishes/${r.visual}.png`);
	}
});
test("touch-width pointer drag, outside drop and reduced motion", async ({
	page,
	request,
}) => {
	await page.setViewportSize({ width: 360, height: 800 });
	await page.emulateMedia({ reducedMotion: "reduce" });
	const c = await (await request.get("/api/catalog")).json(),
		r = c.recipes.find((r: any) => r.id === "shakshuka");
	await page.goto("/");
	await expect(
		page.getByRole("heading", { name: "ماذا في مطبخك؟" }),
	).toBeVisible();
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
	await page.goto("/recipes/shakshuka");
	await page.getByRole("button", { name: "ابدأ الطبخ", exact: true }).click();
	await expect(page.locator("canvas")).toBeVisible();
	const handle = page
		.locator(".tray-item")
		.filter({ has: page.getByText("زيت", { exact: true }) })
		.locator(".drag-handle");
	await handle.scrollIntoViewIfNeeded();
	const from = await handle.boundingBox();
	await page.mouse.move(from!.x + 30, from!.y + 20);
	await page.mouse.down();
	await page.mouse.move(5, 5, { steps: 6 });
	await page.mouse.up();
	await expect(
		page.getByRole("button", { name: "أضف زيت", exact: true }),
	).toBeEnabled();
	await page.getByTestId("cooking-target").scrollIntoViewIfNeeded();
	await handle.scrollIntoViewIfNeeded();
	const a = await handle.boundingBox(),
		b = await page.getByTestId("cooking-target").boundingBox();
	await page.mouse.move(a!.x + 30, a!.y + 20);
	await page.mouse.down();
	await page.mouse.move(b!.x + b!.width / 2, b!.y + b!.height / 2, {
		steps: 8,
	});
	await page.mouse.up();
	await expect(
		page.getByRole("button", { name: "أضف زيت", exact: true }),
	).toBeDisabled();
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	).toBe(true);
});
