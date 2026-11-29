import { z } from "zod";
import reference from "./food-reference.json" with { type: "json" };
import { visuals } from "./domain";

export const macroKeys = ["protein", "carbs", "fat"] as const;
export const targetKeys = ["kcal", ...macroKeys] as const;
export const nutrientKeys = [
	...targetKeys,
	"fiber",
	"sugar",
	"saturatedFat",
	"sodium",
] as const;
export type Nutrient = (typeof nutrientKeys)[number];
export type Amounts = Record<Nutrient, number>;
export const nutrientLabels: Record<Nutrient, string> = {
	kcal: "السعرات",
	protein: "بروتين",
	carbs: "كربوهيدرات",
	fat: "دهون",
	fiber: "ألياف",
	sugar: "سكريات كلية",
	saturatedFat: "دهون مشبعة",
	sodium: "صوديوم",
};
export const unitOf = (key: Nutrient) =>
	key === "kcal" ? "سعرة" : key === "sodium" ? "ملغ" : "غ";
export const sourceUrl = "https://fdc.nal.usda.gov/download-datasets/";
export const foodReference: Record<
	string,
	{ ar: string; fdcId: number; source: string; per100: Amounts }
> = reference;
const componentSchema = z.object({
	food: z
		.string()
		.refine(
			(id) => Object.hasOwn(reference, id),
			"اختر مكوّنًا من المرجع الغذائي",
		),
	grams: z.number().positive().max(5000),
});
export const mealSchema = z
	.object({
		id: z.string().regex(/^[a-z][a-z0-9-]{0,59}$/),
		name: z.string().trim().min(1).max(180),
		ar: z.string().trim().min(1).max(180),
		description: z.string().trim().min(1).max(2000),
		visual: z.enum(visuals),
		imageKey: z
			.string()
			.regex(/^img_[a-f0-9-]{36}$/)
			.optional(),
		note: z.string().max(1200),
		items: z.array(componentSchema).max(60),
		state: z.enum(["draft", "published", "archived"]),
		revision: z.number().int().positive(),
	})
	.refine(
		(m) => new Set(m.items.map((i) => i.food)).size === m.items.length,
		"اجمع وزن المكوّن المتكرر في سطر واحد",
	);
export type Meal = z.infer<typeof mealSchema>;
export const mealCatalogSchema = z.object({
	meals: z.array(mealSchema),
	settings: z.object({ name: z.string(), tagline: z.string() }),
});
export type MealCatalog = z.infer<typeof mealCatalogSchema>;
export const plateUrl = (m: Pick<Meal, "visual" | "imageKey">) =>
	m.imageKey ? "/img/" + m.imageKey : "/dishes/plates/" + m.visual + ".png";
export function emptyAmounts(): Amounts {
	return {
		kcal: 0,
		protein: 0,
		carbs: 0,
		fat: 0,
		fiber: 0,
		sugar: 0,
		saturatedFat: 0,
		sodium: 0,
	};
}
export function servingFor(items: Meal["items"]) {
	const amounts = emptyAmounts();
	let grams = 0;
	for (const part of items) {
		const food = foodReference[part.food];
		if (!food || !Number.isFinite(part.grams) || part.grams <= 0) return null;
		grams += part.grams;
		for (const key of nutrientKeys)
			amounts[key] += (food.per100[key] * part.grams) / 100;
	}
	return grams > 0 ? { grams, amounts } : null;
}
export const mealTypes = {
	breakfast: "فطور",
	lunch: "غداء",
	dinner: "عشاء",
	snack: "وجبة خفيفة",
} as const;
export const mealTypeSchema = z.enum(["breakfast", "lunch", "dinner", "snack"]);
export type MealType = keyof typeof mealTypes;
export const dateKey = (d = new Date()) =>
	[
		d.getFullYear(),
		String(d.getMonth() + 1).padStart(2, "0"),
		String(d.getDate()).padStart(2, "0"),
	].join("-");
export function isDay(value: string): boolean {
	return (
		/^\d{4}-\d{2}-\d{2}$/.test(value) &&
		dateKey(new Date(value + "T12:00:00")) === value
	);
}
export function offsetDay(day: string, by: number) {
	const d = new Date(day + "T12:00:00");
	d.setDate(d.getDate() + by);
	return dateKey(d);
}
const amount = z.number().nonnegative().max(500000);
const targets = { kcal: amount, protein: amount, carbs: amount, fat: amount };
export const targetSchema = z.object({
	kcal: z.number().positive().max(20000),
	protein: z.number().positive().max(2000),
	carbs: z.number().nonnegative().max(3000),
	fat: z.number().nonnegative().max(1500),
});
export type Targets = z.infer<typeof targetSchema>;
export const daySchema = z.string().refine(isDay);
export const entrySchema = z.object({
	id: z.string().uuid(),
	date: daySchema,
	type: mealTypeSchema,
	name: z.string().trim().min(1).max(180),
	mealId: z.string().optional(),
	photoRecipeId: z.string().max(80).optional(),
	visual: z.enum(visuals).optional(),
	imageKey: z
		.string()
		.regex(/^img_[a-f0-9-]{36}$/)
		.optional(),
	grams: z.number().positive().max(20000),
	baseGrams: z.number().positive().max(300000),
	base: z.object({
		...targets,
		fiber: amount.nullable(),
		sugar: amount.nullable(),
		saturatedFat: amount.nullable(),
		sodium: amount.nullable(),
	}),
});
export type Entry = z.infer<typeof entrySchema>;
export type Values = Entry["base"];
export function scaleValues(base: Values, factor: number): Values {
	const result = { ...base };
	for (const key of nutrientKeys) {
		const n = base[key];
		Object.assign(result, { [key]: n === null ? null : n * factor });
	}
	return result;
}
export function totalsFor(entries: Entry[]): Values {
	const result: Values = emptyAmounts();
	for (const entry of entries) {
		const portion = scaleValues(entry.base, entry.grams / entry.baseGrams);
		for (const key of nutrientKeys) {
			const n = portion[key],
				sum = result[key];
			Object.assign(result, {
				[key]: n === null || sum === null ? null : sum + n,
			});
		}
	}
	return result;
}
export function goalFor(goals: Record<string, Targets>, day: string) {
	const effective = Object.keys(goals)
		.filter((d) => d <= day)
		.sort()
		.at(-1);
	return effective ? goals[effective] : null;
}
