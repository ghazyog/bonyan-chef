import { readFileSync } from "node:fs";
import { test, expect } from "vitest";
import { foodReference, scaleValues } from "../src/shared/nutrition";
import {
	recipeNutrition,
	matchesFood,
	searchTerms,
	type Food,
	type Recipe,
} from "../src/shared/kitchen";

const foods: Food[] = JSON.parse(
	readFileSync("public/food-data/foods.json", "utf8"),
);
const dishes: Recipe[] = JSON.parse(
	readFileSync("public/food-data/dishes.json", "utf8"),
);
const index = new Map(foods.map((f) => [f.id, f]));
test("USDA records resolve by source ID; every curated recipe reproduces its published serving", () => {
	expect(index.size).toBe(foods.length);
	expect(dishes.length).toBeGreaterThan(1000);
	expect(
		dishes.every((d) => d.parts.every(([id, g]) => index.has(id) && g > 0)),
	).toBe(true);
	for (const d of dishes.filter((d) => d.id.startsWith("kitchen-"))) {
		const total = recipeNutrition(d.parts, index)!;
		expect(total.values.kcal).toBeCloseTo(
			(d.values.kcal * total.grams) / 100,
			2,
		);
	}
});
test("adding oil changes recipe energy; evaporation changes concentration only", () => {
	const plain = recipeNutrition(
		[
			["rice", 100],
			["fresh-tomato", 50],
			["potato", 100],
		],
		index,
	)!;
	const oiled = recipeNutrition(
		[
			["rice", 100],
			["fresh-tomato", 50],
			["potato", 100],
			["oil", 10],
		],
		index,
	)!;
	expect(oiled.values.kcal - plain.values.kcal).toBeCloseTo(
		foodReference.oil.per100.kcal / 10,
		5,
	);
	expect(scaleValues(oiled.values, 100 / 200).kcal * 2).toBe(oiled.values.kcal);
	expect(recipeNutrition([["missing", 100]], index)).toBeNull();
	expect(recipeNutrition([["rice", -10]], index)).toBeNull();
	expect(matchesFood("rice, cooked", searchTerms("الرز مطبوخ"))).toBe(true);
});
