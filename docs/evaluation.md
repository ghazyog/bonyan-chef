# Reproducible provisional evaluation

Run: npm test. Scenario source: tests/evaluation-scenarios.json. Twenty fixed synthetic scenarios were authored after implementing the specified weights; weights were not tuned against these scenarios.

**Human review is pending for every acceptable-label set.** These are engineering checks and provisional labels, not a completed human-reviewed academic evaluation or evidence of real-user satisfaction. Missing-item references here check missing types and known shortages in these particular fixtures; unit/quantity/substitution behavior has separate domain tests.

Score: 100 × (0.60 coverage + 0.15 preference cosine + 0.15 time fit + 0.10 addition fit). Unknown amounts contribute type coverage but never readiness. Baseline: unweighted required-ingredient overlap, deterministic recipe-ID tie break, without constraint filtering.

Strict Precision@3 is reported only when three results are returned. Empty/short lists are N/A. This selection effect and the small curated eight-dish pool limit comparisons. Coverage is unique dishes appearing in a top-three list. Violation rate uses returned results as denominator.

| Ranker | Mean provisional P@3 | Constraint violations | Catalog coverage |
|---|---|---|---|
| rank | 0.333 (6 scenarios) | 0/32 | 8/8 |
| baseline | 0.267 (20 scenarios) | 27/60 | 8/8 |

Missing-type accuracy: 32/32 returned ranked results.

| Scenario | Provisional acceptable labels | Ranked top results | Ranked P@3 | Overlap P@3 |
|---|---|---|---|---|
| complete-shakshuka | shakshuka | shakshuka | N/A | 0.333 |
| complete-ful | ful | ful | N/A | 0.333 |
| complete-koshari | koshari | koshari, vermicelli-rice, molokhia | 0.333 | 0.333 |
| complete-taameya | taameya | taameya, ful, shakshuka | 0.333 | 0.333 |
| complete-lentil-soup | lentil-soup | lentil-soup, ful, vermicelli-rice | 0.333 | 0.333 |
| complete-molokhia | molokhia | molokhia, vermicelli-rice, ful | 0.333 | 0.333 |
| complete-potato-tray | potato-tray | potato-tray, shakshuka, vermicelli-rice | 0.333 | 0.333 |
| complete-vermicelli-rice | vermicelli-rice | vermicelli-rice | N/A | 0.333 |
| missing-shakshuka | shakshuka | shakshuka | N/A | 0.333 |
| missing-ful | ful | ful, vermicelli-rice | N/A | 0.333 |
| missing-koshari | koshari | koshari, vermicelli-rice | N/A | 0.333 |
| missing-taameya | taameya | taameya, ful, vermicelli-rice | 0.333 | 0.333 |
| missing-lentil-soup | lentil-soup | lentil-soup | N/A | 0.333 |
| missing-molokhia | molokhia | molokhia, vermicelli-rice | N/A | 0.333 |
| missing-potato-tray | potato-tray | potato-tray, shakshuka | N/A | 0.333 |
| missing-vermicelli-rice | vermicelli-rice | vermicelli-rice | N/A | 0.333 |
| empty-pantry | (none) | (none) | N/A | 0.000 |
| no-equipment | (none) | (none) | N/A | 0.000 |
| one-minute | (none) | (none) | N/A | 0.000 |
| exclude-all | (none) | (none) | N/A | 0.000 |

Before academic use: have a human review the acceptable labels independently, record reviewer/date/changes in the JSON, rerun, and report both reviewed results and limitations. No user analytics or satisfaction scores are collected or fabricated.
