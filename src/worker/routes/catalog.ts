import { Hono, type Context } from "hono";
import type { AppEnv } from "../env";
import { catalogSchema, requestSchema } from "../../shared/domain";
import { rank } from "../../shared/recommender";
export async function getCatalog(c: Context<AppEnv>, all = false) {
	const [ingredients, recipes, meta, settings] = await Promise.all([
		c.env.DB.prepare("SELECT data FROM ingredients_catalog ORDER BY id").all<{
			data: string;
		}>(),
		c.env.DB.prepare(
			`SELECT data FROM recipes_catalog ${all ? "" : "WHERE state='published'"} ORDER BY id`,
		).all<{ data: string }>(),
		c.env.DB.prepare("SELECT version FROM catalog_meta WHERE id=1").first<{
			version: number;
		}>(),
		c.env.DB.prepare("SELECT name,tagline FROM settings WHERE id=1").first<{
			name: string;
			tagline: string;
		}>(),
	]);
	return catalogSchema.parse({
		schemaVersion: 1,
		catalogVersion: String(meta?.version ?? 0),
		refreshedAt: new Date().toISOString(),
		settings,
		ingredients: ingredients.results.map((r) => JSON.parse(r.data)),
		recipes: recipes.results.map((r) => JSON.parse(r.data)),
	});
}
export const catalog = new Hono<AppEnv>();
catalog.get("/health", (c) => c.json({ ok: true }));
catalog.get("/catalog", async (c) => {
	c.header("cache-control", "no-cache");
	return c.json(await getCatalog(c));
});
catalog.get("/recipes/:id", async (c) => {
	const data = await getCatalog(c),
		recipe = data.recipes.find((r) => r.id === c.req.param("id"));
	return recipe
		? c.json({ recipe, catalogVersion: data.catalogVersion })
		: c.json({ error: "الوصفة غير موجودة" }, 404);
});
catalog.post("/recommendations", async (c) => {
	const parsed = requestSchema.safeParse(await c.req.json().catch(() => null));
	if (!parsed.success)
		return c.json({ error: "راجع بيانات المكونات والاختيارات" }, 400);
	const data = await getCatalog(c);
	if (
		parsed.data.pantry.some((i) => !data.ingredients.some((x) => x.id === i.id))
	)
		return c.json({ error: "مكوّن غير معروف" }, 400);
	return c.json({
		catalogVersion: data.catalogVersion,
		results: rank(data, parsed.data.pantry, parsed.data.preferences).slice(
			0,
			5,
		),
	});
});
