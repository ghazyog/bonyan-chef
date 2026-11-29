import { test, expect } from "@playwright/test";
import type { Meal } from "../../src/shared/nutrition";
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

test("owner publishes nutrition portions and protects concurrent edits", async ({
	request,
}) => {
	const collection = "/api/admin/meals",
		id = "nutrition-test-draft",
		url = collection + "/" + id;
	expect((await request.get(collection)).status()).toBe(401);
	expect((await request.post(collection, { data: {} })).status()).toBe(401);
	const publicMeals = async (): Promise<Meal[]> =>
		(await (await request.get("/api/meals")).json()).meals;
	await request.post("/api/auth/dev-login", { data: {} });
	const ownerMeals = async (): Promise<Meal[]> =>
		(await (await request.get(collection)).json()).meals;
	const available = await ownerMeals(),
		existing = available.find((m) => m.id === id);
	const draft = {
		...available.find((m) => m.id === "koshari")!,
		id,
		state: "draft",
		revision: existing?.revision ?? 1,
	};
	try {
		const initial = existing
			? await request.put(url, { data: draft })
			: await request.post(collection, { data: draft });
		expect(initial.status()).toBe(200);
		const saved: Meal = (await initial.json()).meal;
		expect((await request.post(collection, { data: saved })).status()).toBe(
			409,
		);
		expect(await publicMeals()).not.toContainEqual(
			expect.objectContaining({ id }),
		);
		expect(
			(
				await request.put(url, {
					data: { ...saved, state: "published", items: [] },
				})
			).status(),
		).toBe(400);
		const published = await request.put(url, {
			data: { ...saved, state: "published" },
		});
		expect(published.status()).toBe(200);
		expect(await publicMeals()).toContainEqual(
			expect.objectContaining({ id, items: saved.items }),
		);
		expect((await request.put(url, { data: saved })).status()).toBe(409);
	} finally {
		const current = (await ownerMeals()).find((m) => m.id === id);
		if (current)
			expect(
				(
					await request.put(url, { data: { ...current, state: "archived" } })
				).status(),
			).toBe(200);
	}
	expect(await publicMeals()).not.toContainEqual(
		expect.objectContaining({ id }),
	);
});
