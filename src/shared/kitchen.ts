import { emptyAmounts, nutrientKeys, type Values } from "./nutrition";

export type Food = {
	id: string;
	name: string;
	ar?: string;
	fdc?: number;
	values: Values;
};
export type Portion = [foodId: string, grams: number];
export type Recipe = Food & {
	parts: Portion[];
	portion: number;
	category: string;
	cuisine: string;
	diet: "animal" | "meat" | "vegetarian" | "unspecified";
	budget: "budget" | "standard" | "premium";
	complete: boolean;
	photoMeal?: string;
};
export const budgets = {
	budget: "اقتصادي",
	standard: "متوسط",
	premium: "مرتفع",
};
export const diets = {
	animal: "لحوم فقط",
	meat: "يحتوي على لحوم أو سمك",
	vegetarian: "نباتي",
	unspecified: "غير مصنّف",
};
export function recipeNutrition(rows: Portion[], foods: Map<string, Food>) {
	const values: Values = emptyAmounts();
	let grams = 0;
	for (const [id, weight] of rows) {
		const ingredient = foods.get(id);
		if (!ingredient || !Number.isFinite(weight) || weight <= 0) return null;
		grams += weight;
		for (const k of nutrientKeys) {
			const value = ingredient.values[k],
				previous = values[k];
			Object.assign(values, {
				[k]:
					value === null || previous === null
						? null
						: previous + (value * weight) / 100,
			});
		}
	}
	return grams ? { grams, values } : null;
}
export function normalizeFood(value: string) {
	return value
		.toLowerCase()
		.normalize("NFKC")
		.replace(/[\u064b-\u065f\u0670ـ]/g, "")
		.replace(/[أإآ]/g, "ا")
		.replace(/ى/g, "ي")
		.replace(/ة/g, "ه")
		.trim();
}
const aliases: Record<string, string[]> = {
	رز: ["rice"],
	ارز: ["rice"],
	طماطم: ["tomato"],
	بندوره: ["tomato"],
	مكرونه: ["pasta", "macaroni"],
	معكرونه: ["pasta", "macaroni"],
	بطاطس: ["potato"],
	بطاطا: ["potato"],
	زيت: ["oil"],
	زيتون: ["olive"],
	عدس: ["lentil"],
	بصل: ["onion"],
	دجاج: ["chicken"],
	فراخ: ["chicken"],
	لحم: ["beef", "lamb", "meat"],
	لحمه: ["beef", "lamb"],
	لحوم: ["beef", "lamb", "meat"],
	بقري: ["beef"],
	فول: ["fava", "broadbean"],
	تمر: ["dates"],
	حمص: ["chickpea"],
	فاصوليا: ["beans"],
	بيض: ["egg"],
	سمك: ["fish", "salmon", "tuna", "cod"],
	تونه: ["tuna"],
	جبن: ["cheese"],
	جبنه: ["cheese"],
	زبادي: ["yogurt"],
	لبن: ["milk"],
	حليب: ["milk"],
	خبز: ["bread", "rolls", "pita"],
	عيش: ["bread", "pita"],
	ثوم: ["garlic"],
	خيار: ["cucumber"],
	فلفل: ["pepper"],
	سلمون: ["salmon"],
	جمبري: ["shrimp"],
	بروكلي: ["broccoli"],
	تفاح: ["apple"],
	موز: ["banana"],
	شوفان: ["oats", "oatmeal"],
	برجر: ["burger"],
	بيتزا: ["pizza"],
	شوربه: ["soup"],
	سلطه: ["salad"],
	ستيك: ["steak"],
	مطبوخ: ["cooked"],
	مطهو: ["cooked"],
	ني: ["raw"],
	نيئ: ["raw"],
	مشوي: ["grilled", "roasted", "broiled"],
	مسلوق: ["boiled", "cooked"],
	زبده: ["butter"],
	سمن: ["ghee", "butter oil"],
	سكر: ["sugar"],
	ملح: ["salt"],
};
export function searchTerms(query: string) {
	return normalizeFood(query)
		.split(/\s+/)
		.filter(Boolean)
		.map((word) => {
			const stem = word.replace(/^ال/, "");
			return [word, stem, ...(aliases[stem] || [])].filter(Boolean);
		});
}
export function matchesFood(text: string, terms: string[][]) {
	return terms.every((group) => group.some((word) => text.includes(word)));
}
