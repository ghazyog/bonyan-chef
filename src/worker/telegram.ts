import type { Env } from "./env";
type Button =
	| { text: string; web_app: { url: string } }
	| { text: string; url: string };
export async function botApi(
	env: Env,
	method: string,
	body: Record<string, unknown>,
) {
	if (!env.BOT_TOKEN) return null;
	try {
		const response = await fetch(
			`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`,
			{
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(body),
			},
		);
		const result = (await response.json()) as { ok: boolean };
		if (!result.ok) throw new Error("Bot API refused request");
		return result;
	} catch {
		throw new Error("Telegram request failed");
	}
}
export function sendMessage(
	env: Env,
	chatId: string | number,
	text: string,
	buttons: Button[][] = [],
) {
	return botApi(env, "sendMessage", {
		chat_id: chatId,
		text,
		link_preview_options: { is_disabled: true },
		reply_markup: { inline_keyboard: buttons },
	});
}
