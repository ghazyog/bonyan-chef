import { Hono, type Context } from "hono";
import type { AppEnv } from "../env";
import { mealSchema, type Meal } from "../../shared/nutrition";

export async function getMeals(c: Context<AppEnv>, includeDrafts = false) {
	const result = await c.env.DB.prepare(
		"SELECT data FROM nutrition_meals " +
			(includeDrafts ? "" : "WHERE state='published' ") +
			"ORDER BY rowid",
	).all<{ data: string }>();
	return result.results.map((row) => mealSchema.parse(JSON.parse(row.data)));
}
export async function findMeal(c: Context<AppEnv>, id: string) {
	const row = await c.env.DB.prepare(
		"SELECT data FROM nutrition_meals WHERE id=? AND state='published'",
	)
		.bind(id)
		.first<{ data: string }>();
	return row ? mealSchema.parse(JSON.parse(row.data)) : null;
}
export const mealsApi = new Hono<AppEnv>();
mealsApi.get("/meals", async (c) => {
	const [meals, settings] = await Promise.all([
		getMeals(c),
		c.env.DB.prepare("SELECT name,tagline FROM settings WHERE id=1").first(),
	]);
	c.header("cache-control", "no-cache");
	return c.json({ meals, settings });
});
export const adminMeals = new Hono<AppEnv>();
adminMeals.get("/meals", async (c) =>
	c.json({ meals: await getMeals(c, true) }),
);
async function saveMeal(c: Context<AppEnv>, createOnly = false) {
	const parsed = mealSchema.safeParse(await c.req.json().catch(() => null));
	if (!parsed.success || (!createOnly && parsed.data.id !== c.req.param("id")))
		return c.json({ error: "راجع معرّف الطبق وبياناته وأوزان المكونات." }, 400);
	const meal = parsed.data;
	if (meal.state === "published" && !meal.items.length)
		return c.json({ error: "أضف مكونات الحصة وأوزانها قبل النشر." }, 400);
	const old = await c.env.DB.prepare(
		"SELECT revision FROM nutrition_meals WHERE id=?",
	)
		.bind(meal.id)
		.first<{ revision: number }>();
	if (createOnly && old)
		return c.json({ error: "معرّف الطبق مستخدم. اختر معرّفًا آخر." }, 409);
	if ((old && old.revision !== meal.revision) || (!old && meal.revision !== 1))
		return c.json({ error: "تغيّر الطبق. أعد فتحه قبل الحفظ." }, 409);
	const updated: Meal = { ...meal, revision: (old?.revision ?? 0) + 1 };
	const result = old
		? await c.env.DB.prepare(
				"UPDATE nutrition_meals SET data=?,state=?,revision=? WHERE id=? AND revision=?",
			)
				.bind(
					JSON.stringify(updated),
					updated.state,
					updated.revision,
					updated.id,
					old.revision,
				)
				.run()
		: await c.env.DB.prepare(
				"INSERT OR IGNORE INTO nutrition_meals (id,data,state,revision) VALUES (?,?,?,?)",
			)
				.bind(
					updated.id,
					JSON.stringify(updated),
					updated.state,
					updated.revision,
				)
				.run();
	return result.meta.changes === 1
		? c.json({ meal: updated })
		: c.json({ error: "تعارض في الحفظ. أعد فتح الطبق." }, 409);
}
adminMeals.post("/meals", (c) => saveMeal(c, true));
adminMeals.put("/meals/:id", (c) => saveMeal(c));
