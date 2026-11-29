import { z } from "zod";
export const estimateSchema = z.object({
	name: z.string().max(180),
	note: z.string().max(500),
	items: z
		.array(
			z.object({
				label: z.string().min(1).max(100),
				query: z.string().min(1).max(100),
				grams: z.number().positive().max(5000),
			}),
		)
		.max(20),
});
export type MealEstimate = z.infer<typeof estimateSchema>;
