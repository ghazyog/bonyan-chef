import { Hono } from "hono";
import { customers } from "../db/schema";
import type { AppEnv } from "../env";
import {
	createSession,
	isAdminId,
	setAdminCookie,
	clearAdminCookie,
	verifyInitData,
} from "../auth";
export const auth = new Hono<AppEnv>();
/** Inside Telegram: trade the signed initData for a session, creating the customer on first visit. */
auth.post("/auth/telegram", async (c) => {
	const { initData } = await c.req.json<{ initData?: string }>();
	if (!c.env.BOT_TOKEN)
		return c.json({ error: "البوت غير مضبوط بعد (BOT_TOKEN)" }, 500);
	const user =
		typeof initData === "string" && initData.length < 16000
			? await verifyInitData(initData, c.env.BOT_TOKEN)
			: null;
	if (!user) return c.json({ error: "تعذّر التحقق من حساب تيليجرام" }, 401);

	const db = c.get("db");
	const telegramId = String(user.id);
	const [customer] = await db
		.insert(customers)
		.values({
			telegramId,
			firstName: user.first_name,
			username: user.username ?? null,
		})
		.onConflictDoUpdate({
			target: customers.telegramId,
			set: { firstName: user.first_name, username: user.username ?? null },
		})
		.returning();

	const isAdmin = isAdminId(c.env, telegramId);
	const token = await createSession(c.env, {
		role: isAdmin ? "admin" : "customer",
		tg: telegramId,
		cid: customer.id,
	});
	return c.json({
		token,
		user: { name: user.first_name, isAdmin },
		customer: { phone: customer.phone, address: customer.address },
	});
});

/** Website admin login: the one-time code the bot sends after /admin. */
auth.post("/auth/admin-link", async (c) => {
	const { code } = await c.req.json<{ code?: string }>();
	const key = `login:${code ?? ""}`;
	const telegramId =
		code && /^[A-Za-z0-9_-]{20,}$/.test(code) ? await c.env.KV.get(key) : null;
	if (!telegramId || !isAdminId(c.env, telegramId)) {
		return c.json(
			{ error: "الرابط منتهي أو مستخدم. اكتب /admin للبوت لرابط جديد." },
			401,
		);
	}
	await c.env.KV.delete(key);
	await setAdminCookie(c, { role: "admin", tg: telegramId });
	return c.json({ ok: true });
});

/** One-click admin login, only on localhost and only when .dev.vars sets DEV_LOGIN=1. */
auth.post("/auth/dev-login", async (c) => {
	const host = new URL(c.req.url).hostname;
	if (c.env.DEV_LOGIN !== "1" || !["localhost", "127.0.0.1"].includes(host))
		return c.json({ error: "غير متاح" }, 404);
	await setAdminCookie(c, { role: "admin" });
	return c.json({ ok: true });
});

auth.get("/auth/dev-login", (c) => {
	const host = new URL(c.req.url).hostname;
	return c.json({
		available:
			c.env.DEV_LOGIN === "1" && ["localhost", "127.0.0.1"].includes(host),
	});
});

auth.post("/auth/logout", (c) => {
	clearAdminCookie(c);
	return c.json({ ok: true });
});
