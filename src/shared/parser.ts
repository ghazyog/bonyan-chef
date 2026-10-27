import type { Ingredient, Pantry } from "./domain";
export const normalize = (s: string) =>
	s
		.toLowerCase()
		.normalize("NFKC")
		.replace(/[\u064B-\u065F\u0670\u0640]/g, "")
		.replace(/[أإآ]/g, "ا")
		.replace(/ى/g, "ي")
		.replace(/ة/g, "ه")
		.replace(/\s+/g, " ")
		.trim();
export function parsePantry(text: string, ingredients: Ingredient[]) {
	const found: Pantry = [],
		unresolved: string[] = [];
	const aliases = ingredients
		.flatMap((i) =>
			[i.name, i.ar, ...i.aliases].map((a) => ({
				alias: normalize(a),
				id: i.id,
			})),
		)
		.sort((a, b) => b.alias.length - a.alias.length);
	let input = normalize(text)
		.replace(/^(i have|عندي|لدي)\s+/, "")
		.replace(/\band\b/g, ",")
		.replace(/\s+و(?=\S)/g, ",")
		.replace(/[،;\n]/g, ",");
	for (const chunk of input
		.split(",")
		.map((x) => x.trim())
		.filter(Boolean)) {
		let part = chunk;
		while (part) {
			const match = aliases.find(
				(a) => part === a.alias || part.startsWith(a.alias + " "),
			);
			if (!match) {
				unresolved.push(part);
				break;
			}
			if (!found.some((x) => x.id === match.id))
				found.push({ id: match.id, confirmed: true });
			part = part.slice(match.alias.length).trim();
		}
	}
	return { items: found, unresolved };
}
