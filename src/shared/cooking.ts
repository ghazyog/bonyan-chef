import type { Recipe } from "./domain";
export type Cooking = {
	recipe: Recipe;
	sessionId: string;
	mode: "ready" | "preview";
	step: number;
	phase: "preparing" | "animating" | "result";
	added: string[];
	optional: string[];
	transaction: number;
	message: string;
};
export type CookingEvent =
	| { type: "ADD"; id: string }
	| { type: "ADVANCE" }
	| { type: "DONE"; transaction: number; sessionId: string }
	| { type: "RESTART"; sessionId: string };
export function startCooking(
	recipe: Recipe,
	mode: Cooking["mode"],
	sessionId: string,
): Cooking {
	return {
		recipe: structuredClone(recipe),
		sessionId,
		mode,
		step: 0,
		phase: "preparing",
		added: [],
		optional: [],
		transaction: 0,
		message: "",
	};
}
export function cookingReducer(s: Cooking, e: CookingEvent): Cooking {
	if (e.type === "RESTART") return startCooking(s.recipe, s.mode, e.sessionId);
	if (e.type === "DONE") {
		if (
			s.phase !== "animating" ||
			e.transaction !== s.transaction ||
			e.sessionId !== s.sessionId
		)
			return s;
		return {
			...s,
			phase: s.step === s.recipe.steps.length - 1 ? "result" : "preparing",
			step: Math.min(s.step + 1, s.recipe.steps.length - 1),
			message: "",
		};
	}
	if (s.phase !== "preparing") return s;
	const step = s.recipe.steps[s.step];
	if (e.type === "ADD") {
		if (!step.inputs.includes(e.id) || s.added.includes(e.id))
			return { ...s, message: "هذا المكوّن ليس مطلوبًا الآن، أو أُضيف بالفعل." };
		const added = [...s.added, e.id],
			optional = s.recipe.ingredients.find((i) => i.id === e.id)?.optional
				? [...s.optional, e.id]
				: s.optional;
		return { ...s, added, optional, message: "" };
	}
	if (
		step.inputs.some(
			(id) =>
				!s.recipe.ingredients.find((i) => i.id === id)?.optional &&
				!s.added.includes(id),
		)
	)
		return { ...s, message: "أضف المكونات المطلوبة لهذه الخطوة أولًا." };
	return {
		...s,
		phase: "animating",
		transaction: s.transaction + 1,
		message: "",
	};
}
