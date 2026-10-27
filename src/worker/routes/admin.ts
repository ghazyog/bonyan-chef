import { Hono } from "hono";
import type { AppEnv } from "../env";
import { requireAdmin } from "../auth";
import { getCatalog } from "./catalog";
import {
	catalogSchema,
	recipeSchema,
	ingredientSchema,
	settingsSchema,
} from "../../shared/domain";
import { saveImage } from "../images";
export const admin = new Hono<AppEnv>();
admin.use("*", requireAdmin);
admin.get("/me", (c) => c.json({ ok: true }));
admin.get("/catalog", async (c) => {
	c.header("cache-control", "no-store");
	return c.json(await getCatalog(c, true));
});
admin.put("/recipes/:id", async (c) => {
	const data = await getCatalog(c, true),
		parsed = recipeSchema.safeParse(await c.req.json().catch(() => null));
	if (!parsed.success || parsed.data.id !== c.req.param("id"))
		return c.json({ error: "بيانات الوصفة أو ترتيب الخطوات غير صالح" }, 400);
	const old = data.recipes.find((r) => r.id === parsed.data.id);
	if (old && old.revision !== parsed.data.revision)
		return c.json({ error: "تغيّرت الوصفة. حدّث الصفحة قبل الحفظ." }, 409);
	const recipe = { ...parsed.data, revision: (old?.revision ?? 0) + 1 };
	if (
		!catalogSchema.safeParse({
			...data,
			recipes: [...data.recipes.filter((r) => r.id !== recipe.id), recipe],
		}).success
	)
		return c.json({ error: "راجع المكونات والوحدات والبدائل" }, 400);
	const result = await c.env.DB.batch([
		old
			? c.env.DB.prepare(
					"UPDATE recipes_catalog SET data=?,state=?,revision=? WHERE id=? AND revision=?",
				).bind(
					JSON.stringify(recipe),
					recipe.state,
					recipe.revision,
					recipe.id,
					old.revision,
				)
			: c.env.DB.prepare(
					"INSERT OR IGNORE INTO recipes_catalog (id,data,state,revision) VALUES (?,?,?,?)",
				).bind(
					recipe.id,
					JSON.stringify(recipe),
					recipe.state,
					recipe.revision,
				),
		c.env.DB.prepare("UPDATE catalog_meta SET version=version+1 WHERE id=1"),
	]);
	if (result[0].meta.changes !== 1)
		return c.json({ error: "تعارض في الحفظ. حدّث الصفحة." }, 409);
	return c.json({ recipe });
});
admin.put("/ingredients/:id", async (c) => {
	const parsed = ingredientSchema.safeParse(
		await c.req.json().catch(() => null),
	);
	if (!parsed.success || parsed.data.id !== c.req.param("id"))
		return c.json({ error: "مكوّن غير صالح" }, 400);
	const data = await getCatalog(c, true),
		ingredient = parsed.data;
	if (
		!catalogSchema.safeParse({
			...data,
			ingredients: [
				...data.ingredients.filter((i) => i.id !== ingredient.id),
				ingredient,
			],
		}).success
	)
		return c.json({ error: "التغيير يخالف وحدات وصفة محفوظة" }, 400);
	await c.env.DB.batch([
		c.env.DB.prepare(
			"INSERT INTO ingredients_catalog (id,data) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data",
		).bind(ingredient.id, JSON.stringify(ingredient)),
		c.env.DB.prepare("UPDATE catalog_meta SET version=version+1 WHERE id=1"),
	]);
	return c.json({ ingredient });
});
admin.put("/settings", async (c) => {
	const p = settingsSchema.safeParse(await c.req.json().catch(() => null));
	if (!p.success) return c.json({ error: "اسم أو وصف غير صالح" }, 400);
	await c.env.DB.batch([
		c.env.DB.prepare("UPDATE settings SET name=?,tagline=? WHERE id=1").bind(
			p.data.name,
			p.data.tagline,
		),
		c.env.DB.prepare("UPDATE catalog_meta SET version=version+1 WHERE id=1"),
	]);
	return c.json({ ok: true });
});
admin.post("/images", async (c) => {
	const form = await c.req.formData(),
		file = form.get("file");
	if (!(file instanceof File)) return c.json({ error: "اختر صورة" }, 400);
	const result = await saveImage(c.env, file, "img");
	return c.json(result, "error" in result ? 400 : 200);
});
