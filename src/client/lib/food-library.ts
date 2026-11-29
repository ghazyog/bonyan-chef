import { useEffect, useState } from "react";
import { normalizeFood, type Food, type Recipe } from "../../shared/kitchen";
import { servingFor, scaleValues, type Meal } from "../../shared/nutrition";

type Library = Awaited<ReturnType<typeof fetchLibrary>>;
let pending: Promise<Library> | undefined;
async function readData<T>(path: string): Promise<T[]> {
	const r = await fetch("/food-data/" + path + ".json");
	if (!r.ok) throw Error("food library");
	const rows = await r.json();
	if (!Array.isArray(rows) || rows.length === 0) throw Error("food library");
	return rows;
}
async function fetchLibrary() {
	const [foods, dishes] = await Promise.all([
		readData<Food>("foods"),
		readData<Recipe>("dishes"),
	]);
	const index = new Map(foods.map((f) => [f.id, f]));
	const foodSearch = new Map(
		foods.map((f) => [f.id, normalizeFood([f.ar, f.name].join(" "))]),
	);
	const recipeSearch = new Map(
		dishes.map((d) => [
			d.id,
			normalizeFood(
				[
					d.name,
					d.ar,
					d.cuisine,
					...d.parts.map(([id]) => foodSearch.get(id)),
				].join(" "),
			),
		]),
	);
	return { foods, dishes, index, foodSearch, recipeSearch };
}
export function useLibrary() {
	const [data, setData] = useState<Library | null>(null);
	const [failed, setFailed] = useState(false);
	const [attempt, setAttempt] = useState(0);
	useEffect(() => {
		let live = true;
		pending ??= fetchLibrary().catch((error) => {
			pending = undefined;
			throw error;
		});
		pending.then(
			(value) => {
				if (live) setData(value);
			},
			() => {
				if (live) setFailed(true);
			},
		);
		return () => {
			live = false;
		};
	}, [attempt]);
	return {
		data,
		failed,
		retry: () => {
			setFailed(false);
			setAttempt((v) => v + 1);
		},
	};
}
export function egyptianRecipes(meals: Meal[]): Recipe[] {
	return meals.flatMap((m) => {
		const portion = servingFor(m.items);
		if (!portion) return [];
		const hasMeat = m.items.some((p) =>
			["breast", "thigh", "broth"].includes(p.food),
		);
		return [
			{
				id: m.id,
				name: m.name,
				ar: m.ar,
				values: scaleValues(portion.amounts, 100 / portion.grams),
				parts: m.items.map((p) => [p.food, p.grams] as [string, number]),
				complete: true,
				portion: portion.grams,
				cuisine: "مصري",
				diet: hasMeat ? "meat" : "vegetarian",
				budget: hasMeat ? "standard" : "budget",
				category: "وصفة بنيان",
				photoMeal: m.id,
			},
		];
	});
}
