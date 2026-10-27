import { z } from "zod";
import { visualIngredients, essentialVisual } from "./visual-registry";

export const units = ["g", "kg", "ml", "l", "tsp", "tbsp", "piece"] as const;
const id = z.string().regex(/^[a-z][a-z0-9-]{0,59}$/);
const text = z.string().trim().min(1).max(2000);
export const visuals = [
	"shakshuka",
	"ful",
	"koshari",
	"taameya",
	"lentil-soup",
	"molokhia",
	"potato-tray",
	"vermicelli-rice",
] as const;
export const ingredientSchema = z.object({
	id,
	name: text,
	ar: text,
	aliases: z.array(text).max(40),
	tags: z.array(text).max(12),
	units: z.array(z.enum(units)).min(1),
	visual: z.enum([
		"tomato",
		"egg",
		"onion",
		"oil",
		"beans",
		"rice",
		"potato",
		"herbs",
		"spice",
		"water",
	]),
	form: text,
});
export const requirementSchema = z.object({
	id,
	amount: z.number().positive().max(20000),
	unit: z.enum(units),
	optional: z.boolean().default(false),
	weight: z.number().positive().max(5).default(1),
	preparation: text,
	substitutes: z
		.array(
			z.object({
				id,
				ratio: z.number().positive().max(100),
				unit: z.enum(units),
			}),
		)
		.max(5)
		.default([]),
});
export const recipeSchema = z
	.object({
		id,
		name: text,
		ar: text,
		description: text,
		servings: z.number().int().min(1).max(12),
		prepMinutes: z.number().int().min(0).max(1440),
		cookMinutes: z.number().int().min(1).max(1440),
		totalMinutes: z.number().int().min(1).max(2880),
		equipment: z.array(text).min(1).max(10),
		tags: z.array(text).max(15),
		ingredients: z.array(requirementSchema).min(1).max(40),
		steps: z
			.array(
				z.object({
					instruction: text,
					inputs: z.array(id).max(20),
					action: z.enum(["add", "cook", "plate"]),
					animation: z.enum(["pour", "bounce", "stir", "simmer", "plate"]),
				}),
			)
			.min(2)
			.max(40),
		visual: z.enum(visuals),
		sources: z
			.array(
				z
					.string()
					.url()
					.regex(/^https?:\/\//),
			)
			.min(1)
			.max(10),
		revision: z.number().int().positive(),
		state: z.enum(["draft", "published", "archived"]),
		cover: z
			.string()
			.regex(/^(img_[a-f0-9-]{36}|\/brand\/ingredients\/[a-z-]+\.svg)$/)
			.nullable()
			.default(null),
	})
	.superRefine((r, ctx) => {
		const ids = r.ingredients.map((i) => i.id);
		if (
			r.state === "published" &&
			(r.ingredients.some(
				(i) =>
					!visualIngredients[r.visual].includes(i.id) ||
					i.substitutes.some(
						(s) => !visualIngredients[r.visual].includes(s.id),
					),
			) ||
				essentialVisual[r.visual].some(
					(id) => !r.ingredients.some((i) => i.id === id && !i.optional),
				))
		)
			ctx.addIssue({
				code: "custom",
				message: "Recipe does not match the supported visual preset",
			});
		if (new Set(ids).size !== ids.length)
			ctx.addIssue({ code: "custom", message: "Duplicate ingredient" });
		if (r.totalMinutes !== r.prepMinutes + r.cookMinutes)
			ctx.addIssue({
				code: "custom",
				message: "Total time must include all preparation",
			});
		if (r.steps.at(-1)?.action !== "plate")
			ctx.addIssue({
				code: "custom",
				message: "Last step must plate the dish",
			});
		const used = r.steps.flatMap((s) => s.inputs);
		if (
			new Set(used).size !== used.length ||
			used.some((i) => !ids.includes(i)) ||
			ids.some((i) => !used.includes(i))
		)
			ctx.addIssue({
				code: "custom",
				message: "Every ingredient must appear in exactly one step",
			});
		if (r.steps.some((s) => s.action === "add" && !s.inputs.length))
			ctx.addIssue({ code: "custom", message: "Addition needs an input" });
	});
export const pantrySchema = z
	.array(
		z.object({
			id,
			amount: z.number().positive().max(100000).optional(),
			unit: z.enum(units).optional(),
			confirmed: z.boolean(),
		}),
	)
	.max(100)
	.superRefine((items, ctx) => {
		if (new Set(items.map((i) => i.id)).size !== items.length)
			ctx.addIssue({ code: "custom", message: "Duplicate pantry items" });
	});
export const preferencesSchema = z.object({
	servings: z.number().int().min(1).max(12),
	maxMinutes: z.number().int().min(1).max(2880).nullable(),
	maxExtras: z.number().int().min(0).max(40),
	excluded: z.array(id).max(60),
	equipment: z.array(text).max(10),
	tags: z.array(text).max(15),
	substitutions: z.record(id, id).default({}),
});
export const requestSchema = z.object({
	pantry: pantrySchema,
	preferences: preferencesSchema,
});
export const settingsSchema = z.object({
	name: z.string().trim().min(1).max(80),
	tagline: z.string().max(200),
});
export const catalogSchema = z
	.object({
		schemaVersion: z.literal(1),
		catalogVersion: text,
		refreshedAt: z.string(),
		settings: settingsSchema,
		ingredients: z.array(ingredientSchema).max(200),
		recipes: z.array(recipeSchema).max(100),
	})
	.superRefine((c, ctx) => {
		if (
			new Set(c.ingredients.map((i) => i.id)).size !== c.ingredients.length ||
			new Set(c.recipes.map((r) => r.id)).size !== c.recipes.length
		)
			ctx.addIssue({ code: "custom", message: "Duplicate catalog ID" });
		for (const r of c.recipes)
			for (const item of r.ingredients) {
				if (
					!c.ingredients.some(
						(i) => i.id === item.id && i.units.includes(item.unit),
					)
				)
					ctx.addIssue({
						code: "custom",
						message: `Unknown ingredient/unit ${item.id}`,
					});
				for (const sub of item.substitutes)
					if (
						!c.ingredients.some(
							(i) => i.id === sub.id && i.units.includes(sub.unit),
						)
					)
						ctx.addIssue({
							code: "custom",
							message: "Unknown substitute/unit",
						});
			}
	});
export type Ingredient = z.infer<typeof ingredientSchema>;
export type Recipe = z.infer<typeof recipeSchema>;
export type Pantry = z.infer<typeof pantrySchema>;
export type Preferences = z.infer<typeof preferencesSchema>;
export type Catalog = z.infer<typeof catalogSchema>;
export const defaultPreferences: Preferences = {
	servings: 2,
	maxMinutes: null,
	maxExtras: 3,
	excluded: [],
	equipment: ["stove", "pan", "pot", "oven", "blender"],
	tags: [],
	substitutions: {},
};
