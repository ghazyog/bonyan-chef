import type { Catalog, Pantry, Preferences, Recipe } from "./domain";
export type Availability = {
	id: string;
	originalId: string;
	amount: number;
	unit: string;
	optional: boolean;
	status: "available" | "missing" | "short" | "unknown";
	coverage: number;
};
export const WEIGHTS = {
	coverage: 0.6,
	preference: 0.15,
	time: 0.15,
	additions: 0.1,
};
const measures: Record<string, [string, number]> = {
	g: ["mass", 1],
	kg: ["mass", 1000],
	ml: ["volume", 1],
	l: ["volume", 1000],
	tsp: ["volume", 5],
	tbsp: ["volume", 15],
	piece: ["count", 1],
};
export function convert(
	amount: number,
	from: string,
	to: string,
): number | null {
	const a = measures[from],
		b = measures[to];
	return a && b && a[0] === b[0] ? (amount * a[1]) / b[1] : null;
}
export function availability(
	recipe: Recipe,
	pantry: Pantry,
	p: Preferences,
): Availability[] {
	return recipe.ingredients.map((i) => {
		const sub = i.substitutes.find(
			(s) => s.id === p.substitutions[`${recipe.id}-${i.id}`],
		);
		const itemId = sub?.id ?? i.id,
			amount = ((i.amount * p.servings) / recipe.servings) * (sub?.ratio ?? 1),
			unit = sub?.unit ?? i.unit;
		const item = pantry.find((x) => x.id === itemId && x.confirmed);
		const count =
			item?.amount !== undefined && item.unit
				? convert(item.amount, item.unit, unit)
				: null;
		const status = !item
			? "missing"
			: count === null
				? "unknown"
				: count + 1e-8 < amount
					? "short"
					: "available";
		return {
			id: itemId,
			originalId: i.id,
			amount,
			unit,
			optional: i.optional,
			status,
			coverage: !item ? 0 : count === null ? 1 : Math.min(count / amount, 1),
		};
	});
}
export function cosine(a: string[], b: string[]) {
	const aa = new Set(a),
		bb = new Set(b);
	return aa.size && bb.size
		? [...aa].filter((x) => bb.has(x)).length / Math.sqrt(aa.size * bb.size)
		: 0;
}
export function rank(c: Catalog, pantry: Pantry, p: Preferences) {
	return c.recipes
		.filter((r) => r.state === "published")
		.flatMap((recipe) => {
			const items = availability(recipe, pantry, p),
				required = items.filter((i) => !i.optional),
				missing = required.filter(
					(i) => i.status === "missing" || i.status === "short",
				),
				unknown = required.filter((i) => i.status === "unknown");
			const blocked = items
				.filter((i) => !i.optional)
				.some((i) => {
					const ing = c.ingredients.find((x) => x.id === i.id);
					return (
						p.excluded.includes(i.id) ||
						ing?.tags.some((t) => p.excluded.includes(t))
					);
				});
			if (
				blocked ||
				(p.maxMinutes !== null && recipe.totalMinutes > p.maxMinutes) ||
				recipe.equipment.some((e) => !p.equipment.includes(e)) ||
				missing.length > p.maxExtras
			)
				return [];
			const coverage =
				required.reduce(
					(s, i) =>
						s +
						i.coverage *
							recipe.ingredients.find((x) => x.id === i.originalId)!.weight,
					0,
				) /
				recipe.ingredients
					.filter((i) => !i.optional)
					.reduce((s, i) => s + i.weight, 0);
			const preference = p.tags.length ? cosine(recipe.tags, p.tags) : 0.5,
				time = p.maxMinutes
					? 1 - Math.min(recipe.totalMinutes / p.maxMinutes, 1)
					: 0.5,
				additions = 1 / (1 + missing.length);
			const score =
				100 *
				(WEIGHTS.coverage * coverage +
					WEIGHTS.preference * preference +
					WEIGHTS.time * time +
					WEIGHTS.additions * additions);
			return [
				{
					recipe,
					items,
					missing,
					unknown,
					score: Math.round(score * 10) / 10,
					breakdown: { coverage, preference, time, additions },
					status: missing.length
						? "missing"
						: unknown.length
							? "check"
							: "ready",
					catalogVersion: c.catalogVersion,
				},
			];
		})
		.sort(
			(a, b) =>
				b.score - a.score ||
				a.missing.length - b.missing.length ||
				a.recipe.totalMinutes - b.recipe.totalMinutes ||
				a.recipe.id.localeCompare(b.recipe.id),
		);
}
export type Recommendation = ReturnType<typeof rank>[number];
