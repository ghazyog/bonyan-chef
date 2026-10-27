import { describe, it, expect } from "vitest";
import seed from "../seed/catalog.json";
import {
	catalogSchema,
	defaultPreferences,
	recipeSchema,
} from "../src/shared/domain";
import { rank, availability, convert } from "../src/shared/recommender";
import { parsePantry } from "../src/shared/parser";
import { startCooking, cookingReducer } from "../src/shared/cooking";
const c = catalogSchema.parse({
		...seed,
		schemaVersion: 1,
		catalogVersion: "1",
		refreshedAt: new Date().toISOString(),
		settings: { name: "Bonyan Chef", tagline: "Build your next meal." },
	}),
	r = c.recipes[0],
	p = { ...defaultPreferences, maxExtras: 40 };
const full = r.ingredients.map((i) => ({
	id: i.id,
	amount: i.amount,
	unit: i.unit,
	confirmed: true,
}));
describe("pantry and ranking", () => {
	it("normalizes Arabic, deduplicates aliases and retains unknown text", () => {
		const x = parsePantry(
			"عندي طَمَاطِم وبيض, tomatoes, moon dust",
			c.ingredients,
		);
		expect(x.items.map((i) => i.id)).toEqual(["tomato", "egg"]);
		expect(x.unresolved).toEqual(["moon dust"]);
	});
	it("does not interpret quantities as certain guesses", () => {
		const x = parsePantry("2 tomatoes", c.ingredients);
		expect(x.unresolved).toEqual(["2 tomatoes"]);
	});
	it("converts only compatible units", () => {
		expect(convert(1, "kg", "g")).toBe(1000);
		expect(convert(1, "tbsp", "ml")).toBe(15);
		expect(convert(1, "piece", "g")).toBe(null);
	});
	it("unknown amounts do not make a recipe ready", () => {
		const found = rank(
			c,
			full.map(({ id }) => ({ id, confirmed: true })),
			p,
		).find((x) => x.recipe.id === r.id)!;
		expect(found.status).toBe("check");
	});
	it("serving scaling reveals shortages", () => {
		expect(
			availability(r, full, { ...p, servings: 4 })
				.filter((i) => !i.optional)
				.every((i) => i.status === "short"),
		).toBe(true);
	});
	it("unit mismatch remains unknown", () => {
		expect(
			availability(
				r,
				full.map((i) =>
					i.id === "tomato" ? { ...i, unit: "piece" as const } : i,
				),
				p,
			).find((i) => i.id === "tomato")?.status,
		).toBe("unknown");
	});
	it("exclusions filter required inputs and substituted ingredients, while optional inputs can be omitted", () => {
		expect(
			rank(c, full, { ...p, excluded: ["parsley"] }).some(
				(x) => x.recipe.id === r.id,
			),
		).toBe(true);
		expect(
			rank(c, full, {
				...p,
				excluded: ["canned-tomato"],
				substitutions: { "shakshuka-tomato": "canned-tomato" },
			}).some((x) => x.recipe.id === r.id),
		).toBe(false);
	});
	it("equipment, time and missing limits are hard constraints", () => {
		expect(rank(c, full, { ...p, equipment: [] })).toEqual([]);
		expect(rank(c, [], { ...p, maxExtras: 0 })).toEqual([]);
		expect(rank(c, full, { ...p, maxMinutes: 1 })).toEqual([]);
	});
	it("substitution uses specified quantity conversion", () => {
		const a = availability(
			r,
			[
				...full.filter((i) => i.id !== "tomato"),
				{ id: "canned-tomato", amount: 400, unit: "g", confirmed: true },
			],
			{ ...p, substitutions: { "shakshuka-tomato": "canned-tomato" } },
		);
		expect(a.find((i) => i.originalId === "tomato")?.status).toBe("available");
	});
	it("is deterministic and optional toppings never inflate score", () => {
		expect(rank(c, full, p)).toEqual(rank(c, full, p));
		expect(rank(c, full, p).find((x) => x.recipe.id === r.id)?.score).toBe(
			rank(
				c,
				full.filter((i) => i.id !== "parsley"),
				p,
			).find((x) => x.recipe.id === r.id)?.score,
		);
	});
	it("rejects invalid visual keys and missing step inputs", () => {
		expect(recipeSchema.safeParse({ ...r, visual: "javascript" }).success).toBe(
			false,
		);
		expect(
			recipeSchema.safeParse({ ...r, steps: r.steps.slice(1) }).success,
		).toBe(false);
	});
});
describe("cooking transactions", () => {
	it("rejects wrong and duplicate drops", () => {
		let s = startCooking(r, "preview", "a");
		s = cookingReducer(s, { type: "ADD", id: "egg" });
		expect(s.added).toEqual([]);
		s = cookingReducer(s, { type: "ADD", id: "oil" });
		s = cookingReducer(s, { type: "ADD", id: "oil" });
		expect(s.added).toEqual(["oil"]);
	});
	it("blocks missing required inputs and ignores stale animation callbacks", () => {
		let s = startCooking(r, "preview", "a");
		expect(cookingReducer(s, { type: "ADVANCE" }).phase).toBe("preparing");
		s = cookingReducer(s, { type: "ADD", id: "oil" });
		s = cookingReducer(s, { type: "ADVANCE" });
		expect(s.phase).toBe("animating");
		expect(
			cookingReducer(s, {
				type: "DONE",
				sessionId: "b",
				transaction: s.transaction,
			}),
		).toEqual(s);
		s = cookingReducer(s, { type: "RESTART", sessionId: "b" });
		expect(
			cookingReducer(s, { type: "DONE", sessionId: "a", transaction: 1 }),
		).toEqual(s);
	});
	it("completes without optional topping and does not mutate pantry or recipe", () => {
		let s = startCooking(r, "preview", "a");
		for (const step of r.steps) {
			for (const id of step.inputs.filter(
				(id) => !r.ingredients.find((i) => i.id === id)?.optional,
			))
				s = cookingReducer(s, { type: "ADD", id });
			s = cookingReducer(s, { type: "ADVANCE" });
			s = cookingReducer(s, {
				type: "DONE",
				sessionId: s.sessionId,
				transaction: s.transaction,
			});
		}
		expect(s.phase).toBe("result");
		expect(s.optional).toEqual([]);
		expect(s.recipe).toEqual(r);
	});
});
