import { describe, expect, it } from "vitest";
import meals from "../seed/nutrition-meals.json";
import {
	emptyAmounts,
	entrySchema,
	foodReference,
	goalFor,
	isDay,
	mealSchema,
	nutrientKeys,
	offsetDay,
	scaleValues,
	servingFor,
	totalsFor,
} from "../src/shared/nutrition";

describe("nutrition portions and diary", () => {
	it("covers the eight numbered top-view plates and every edible ingredient", () => {
		expect(meals).toHaveLength(8);
		expect(new Set(meals.map((m) => m.visual)).size).toBe(8);
		for (const raw of meals) {
			const m = mealSchema.parse(raw),
				portion = servingFor(m.items)!;
			expect(portion.grams).toBeGreaterThan(0);
			for (const item of m.items)
				expect(foodReference[item.food].fdcId).toBeGreaterThan(0);
			for (const k of nutrientKeys)
				expect(portion.amounts[k]).toBeGreaterThanOrEqual(0);
		}
	});
	it("weights per-100g values before rounding and scales all eight nutrients", () => {
		const parts = [
				{ food: "rice", grams: 75 },
				{ food: "oil", grams: 5 },
			],
			result = servingFor(parts)!;
		expect(result.grams).toBe(80);
		for (const k of nutrientKeys) {
			const value =
				0.75 * foodReference.rice.per100[k] +
				0.05 * foodReference.oil.per100[k];
			expect(result.amounts[k]).toBeCloseTo(value, 8);
			expect(scaleValues(result.amounts, 1.5)[k]).toBeCloseTo(value * 1.5, 8);
		}
		expect(servingFor([])).toBeNull();
		expect(servingFor([{ food: "unknown", grams: 10 }])).toBeNull();
	});
	it("preserves unknown values on labels and the original snapshot on a logged portion", () => {
		const base = { ...emptyAmounts(), kcal: 140, protein: 20, fiber: null };
		const e = entrySchema.parse({
			id: "831a96fc-ed88-489e-abb0-cf0a18aeff64",
			date: "2026-02-28",
			type: "snack",
			name: "طعام",
			baseGrams: 100,
			grams: 50,
			base,
		});
		base.protein = 90;
		const values = totalsFor([e, { ...e, grams: 100 }]);
		expect(values.protein).toBe(30);
		expect(values.kcal).toBe(210);
		expect(values.fiber).toBeNull();
		expect(values.sodium).toBe(0);
	});
	it("uses local calendar days and the most recent target effective on that day", () => {
		const a = { kcal: 2000, protein: 110, carbs: 250, fat: 60 },
			b = { ...a, protein: 120 };
		expect(isDay("2026-02-30")).toBe(false);
		expect(offsetDay("2024-03-01", -1)).toBe("2024-02-29");
		const history = { "2026-11-04": b, "2026-11-02": a };
		expect(goalFor(history, "2026-11-01")).toBeNull();
		expect(goalFor(history, "2026-11-03")).toEqual(a);
		expect(goalFor(history, "2026-11-05")).toEqual(b);
	});
});
