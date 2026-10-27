import { it, expect } from "vitest";
import { writeFileSync } from "node:fs";
import seed from "../seed/catalog.json";
import raw from "./evaluation-scenarios.json";
import { catalogSchema, requestSchema } from "../src/shared/domain";
import { rank } from "../src/shared/recommender";
it("records a reproducible evaluation without claiming human validation", () => {
	const c = catalogSchema.parse({
		...seed,
		schemaVersion: 1,
		catalogVersion: "seed-1",
		refreshedAt: "2026-10-27",
		settings: { name: "Bonyan Chef", tagline: "Build your next meal." },
	});
	const rows: string[] = [];
	const totals = {
		rank: { p: 0, n: 0, violations: 0, returned: 0, seen: new Set<string>() },
		baseline: {
			p: 0,
			n: 0,
			violations: 0,
			returned: 0,
			seen: new Set<string>(),
		},
	};
	let correctMissing = 0,
		missingChecks = 0;
	for (const scenario of raw) {
		const { pantry, preferences: p } = requestSchema.parse(scenario),
			pred = rank(c, pantry, p).slice(0, 3);
		const baseline = [...c.recipes]
			.sort((a, b) => {
				const coverage = (r: typeof a) =>
					r.ingredients.filter(
						(i) => !i.optional && pantry.some((x) => x.id === i.id),
					).length / r.ingredients.filter((i) => !i.optional).length;
				return coverage(b) - coverage(a) || a.id.localeCompare(b.id);
			})
			.slice(0, 3);
		const precision = (ids: string[]) =>
			ids.length === 3
				? ids.filter((id) => scenario.acceptable.includes(id)).length / 3
				: null;
		for (const [key, recipes] of [
			["rank", pred.map((x) => x.recipe)],
			["baseline", baseline],
		] as const) {
			const t = totals[key],
				pr = precision(recipes.map((r) => r.id));
			if (pr !== null) {
				t.p += pr;
				t.n++;
			}
			for (const r of recipes) {
				t.returned++;
				t.seen.add(r.id);
				const needed = r.ingredients.filter((i) => !i.optional);
				const extras = needed.filter(
					(i) => !pantry.some((x) => x.id === i.id),
				).length;
				const invalid =
					(p.maxMinutes !== null && r.totalMinutes > p.maxMinutes) ||
					r.equipment.some((e) => !p.equipment.includes(e)) ||
					extras > p.maxExtras ||
					needed.some((i) => p.excluded.includes(i.id));
				if (invalid) t.violations++;
			}
		}
		for (const result of pred) {
			const expected = result.recipe.ingredients
				.filter((i) => {
					if (i.optional) return false;
					const item = pantry.find((x) => x.id === i.id);
					if (!item) return true;
					if (item.amount === undefined || !item.unit) return false;
					const scale: Record<string, number> = {
						g: 1,
						kg: 1000,
						ml: 1,
						l: 1000,
						tsp: 5,
						tbsp: 15,
						piece: 1,
					};
					const kind = (u: string) =>
						["g", "kg"].includes(u)
							? "mass"
							: u === "piece"
								? "count"
								: "volume";
					return (
						kind(item.unit) === kind(i.unit) &&
						item.amount * scale[item.unit] + 1e-8 <
							((i.amount * p.servings) / result.recipe.servings) * scale[i.unit]
					);
				})
				.map((i) => i.id)
				.sort();
			correctMissing +=
				JSON.stringify(result.missing.map((i) => i.id).sort()) ===
				JSON.stringify(expected)
					? 1
					: 0;
			missingChecks++;
		}
		rows.push(
			`| ${scenario.id} | ${scenario.acceptable.join(", ") || "(none)"} | ${pred.map((r) => r.recipe.id).join(", ") || "(none)"} | ${precision(pred.map((r) => r.recipe.id))?.toFixed(3) ?? "N/A"} | ${precision(baseline.map((r) => r.id))?.toFixed(3) ?? "N/A"} |`,
		);
	}
	expect(totals.rank.violations).toBe(0);
	expect(correctMissing).toBe(missingChecks);
	const metrics = (key: "rank" | "baseline") => {
		const t = totals[key];
		return `| ${key} | ${t.n ? (t.p / t.n).toFixed(3) : "N/A"} (${t.n} scenarios) | ${t.violations}/${t.returned} | ${t.seen.size}/${c.recipes.length} |`;
	};
	writeFileSync(
		"docs/evaluation.md",
		`# Reproducible provisional evaluation\n\nRun: npm test. Scenario source: tests/evaluation-scenarios.json. Twenty fixed synthetic scenarios were authored after implementing the specified weights; weights were not tuned against these scenarios.\n\n**Human review is pending for every acceptable-label set.** These are engineering checks and provisional labels, not a completed human-reviewed academic evaluation or evidence of real-user satisfaction. Missing-item references here check missing types and known shortages in these particular fixtures; unit/quantity/substitution behavior has separate domain tests.\n\nScore: 100 × (0.60 coverage + 0.15 preference cosine + 0.15 time fit + 0.10 addition fit). Unknown amounts contribute type coverage but never readiness. Baseline: unweighted required-ingredient overlap, deterministic recipe-ID tie break, without constraint filtering.\n\nStrict Precision@3 is reported only when three results are returned. Empty/short lists are N/A. This selection effect and the small curated eight-dish pool limit comparisons. Coverage is unique dishes appearing in a top-three list. Violation rate uses returned results as denominator.\n\n| Ranker | Mean provisional P@3 | Constraint violations | Catalog coverage |\n|---|---|---|---|\n${metrics("rank")}\n${metrics("baseline")}\n\nMissing-type accuracy: ${correctMissing}/${missingChecks} returned ranked results.\n\n| Scenario | Provisional acceptable labels | Ranked top results | Ranked P@3 | Overlap P@3 |\n|---|---|---|---|---|\n${rows.join("\n")}\n\nBefore academic use: have a human review the acceptable labels independently, record reviewer/date/changes in the JSON, rerun, and report both reviewed results and limitations. No user analytics or satisfaction scores are collected or fabricated.\n`,
	);
});
