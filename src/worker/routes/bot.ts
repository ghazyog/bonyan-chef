import { Hono } from "hono";
import type { AppEnv } from "../env";
import { isAdminId } from "../auth";
import { botApi, sendMessage } from "../telegram";
export const bot = new Hono<AppEnv>();
bot.post("/webhook", async (c) => {
	if (
		!c.env.WEBHOOK_SECRET ||
		c.req.header("X-Telegram-Bot-Api-Secret-Token") !== c.env.WEBHOOK_SECRET
	)
		return c.text("forbidden", 403);
	const update = await c.req.json<{
		update_id?: number;
		message?: {
			chat: { id: number; type: string };
			from?: { id: number };
			text?: string;
		};
		callback_query?: { id: string };
	}>();
	if (update.update_id !== undefined) {
		const key = `update:${update.update_id}`;
		if (await c.env.KV.get(key)) return c.json({ ok: true });
		await c.env.KV.put(key, "1", { expirationTtl: 86400 });
	}
	try {
		const m = update.message,
			origin = new URL(c.req.url).origin;
		if (m?.chat.type === "private" && m.from) {
			const owner = isAdminId(c.env, m.from.id);
			if (m.text === "/admin" && owner) {
				const code = crypto.randomUUID().replaceAll("-", "");
				await c.env.KV.put(`login:${code}`, String(m.from.id), {
					expirationTtl: 600,
				});
				await sendMessage(
					c.env,
					m.chat.id,
					"رابط الإدارة صالح لعشر دقائق ولمرة واحدة.",
					[
						[
							{
								text: "لوحة التحكم",
								url: `${origin}/admin/login#code=${code}`,
							},
						],
					],
				);
			} else if (m.text?.split(" ")[0] === "/start") {
				if (owner)
					await botApi(c.env, "setChatMenuButton", {
						chat_id: m.chat.id,
						menu_button: {
							type: "web_app",
							text: "لوحة التحكم",
							web_app: { url: `${origin}/admin` },
						},
					});
				await sendMessage(
					c.env,
					m.chat.id,
					"أهلًا بك في تغذية بنيان. سجّل وجباتك وتابع السعرات والماكروز اليومية.",
					[
						[{ text: "افتح سجل التغذية", web_app: { url: origin } }],
						...(owner
							? [[{ text: "لوحة التحكم", web_app: { url: `${origin}/admin` } }]]
							: []),
					],
				);
			}
		} else if (update.callback_query)
			await botApi(c.env, "answerCallbackQuery", {
				callback_query_id: update.callback_query.id,
				text: "افتح سجل التغذية للمتابعة",
			});
	} catch {
		console.error("Bot update failed");
	}
	return c.json({ ok: true });
});
