import { Hono } from "hono";
import { csrf } from "hono/csrf";
import { bodyLimit } from "hono/body-limit";
import { HTTPException } from "hono/http-exception";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./db/schema";
import type { AppEnv } from "./env";
import { loadSession } from "./auth";
import { imageResponse } from "./images";
import { estimateApi } from "./routes/estimate";
import { auth } from "./routes/auth";
import { catalog } from "./routes/catalog";
import { mealsApi, findMeal, adminMeals } from "./routes/meals";
import { plateUrl } from "../shared/nutrition";
import { admin } from "./routes/admin";
import { bot } from "./routes/bot";
const app = new Hono<AppEnv>();
const csp =
	"default-src 'none'; script-src 'self' https://telegram.org; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self'; frame-ancestors 'self' https://web.telegram.org https://*.telegram.org; base-uri 'none'; form-action 'self'; object-src 'none'; manifest-src 'self'";
app.use("*", async (c, next) => {
	c.set("db", drizzle(c.env.DB, { schema }));
	await next();
	c.header("X-Content-Type-Options", "nosniff");
	c.header("Referrer-Policy", "no-referrer");
	c.header(
		"Content-Security-Policy",
		c.env.DEV_LOGIN === "1" &&
			["localhost", "127.0.0.1"].includes(new URL(c.req.url).hostname)
			? csp.replace("script-src 'self'", "script-src 'self' 'unsafe-inline'")
			: csp,
	);
});
app.use("/api/*", bodyLimit({ maxSize: 4 * 1024 * 1024 }), csrf(), loadSession);
app.use("/api/auth/*", bodyLimit({ maxSize: 16384 }));
app.use("/api/recommendations", bodyLimit({ maxSize: 32768 }));
app.use("/api/auth/*", async (c, next) => {
	c.header("cache-control", "no-store");
	await next();
});
app.use("/api/admin/*", async (c, next) => {
	c.header("cache-control", "no-store");
	await next();
});
app.route("/api", auth);
app.route("/api", catalog);
app.route("/api", mealsApi);
app.route("/api", estimateApi);
admin.route("/", adminMeals);
app.route("/api/admin", admin);
app.route("/bot", bot);
app.get("/img/:key", (c) =>
	c.req.param("key").startsWith("img_")
		? imageResponse(
				c.env,
				c.req.param("key"),
				"public, max-age=31536000, immutable",
			)
		: c.notFound(),
);
app.get("/manifest.webmanifest", async (c) => {
	const settings = await c.env.DB.prepare("SELECT name,tagline FROM settings WHERE id=1").first<{name:string;tagline:string}>();
	return c.json(
		{
			id: "/",
			name: settings?.name ?? "تغذية بنيان",
			short_name: "تغذية بنيان",
			description: settings?.tagline ?? "وجباتك وأهدافك الغذائية اليومية",
			lang: "ar",
			dir: "rtl",
			start_url: "/",
			scope: "/",
			display: "standalone",
			background_color: "#FFF6E8",
			theme_color: "#234B3C",
			icons: [
				{
					src: "/brand/logos/app-icon-192.png",
					sizes: "192x192",
					type: "image/png",
					purpose: "any",
				},
				{
					src: "/brand/logos/app-icon-512.png",
					sizes: "512x512",
					type: "image/png",
					purpose: "any",
				},
				{
					src: "/brand/logos/maskable-icon-512.png",
					sizes: "512x512",
					type: "image/png",
					purpose: "maskable",
				},
			],
			shortcuts: [
				{ name: "سجل التغذية", url: "/diary" },
				{ name: "اختيار وجبة", url: "/meals" },
			],
		},
		200,
		{ "content-type": "application/manifest+json" },
	);
});
app.get("/recipes/:id", async (c) => {
	const r = await findMeal(c, c.req.param("id"));
	if (!r) return c.env.ASSETS.fetch(new URL("/", c.req.url));
	const page = await c.env.ASSETS.fetch(new URL("/", c.req.url));
	return new HTMLRewriter()
		.on("title", {
			element(el) {
				el.setInnerContent(`${r.ar} | تغذية بنيان`);
			},
		})
		.on('meta[property="og:title"]', {
			element(el) {
				el.setAttribute("content", r.ar);
			},
		})
		.on('meta[property="og:description"]', {
			element(el) {
				el.setAttribute("content", r.description);
			},
		})
		.on('meta[property="og:image"]', { element(el) { el.setAttribute("content",new URL(plateUrl(r),c.req.url).href); } })
		.transform(page);
});
app.notFound((c) => c.json({ error: "غير موجود" }, 404));
app.onError((e, c) => {
	if (e instanceof HTTPException) return e.getResponse();
	console.error("Request failed");
	return c.json({ error: "تعذّر تنفيذ الطلب. حاول مرة أخرى." }, 500);
});
export default app;
