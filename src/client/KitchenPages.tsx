import { lazy, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useApp } from "./state";
import {
	IngredientArt,
	Icon,
	unitLabels,
	equipmentLabels,
	statusLabels,
} from "./App";
import { normalize, parsePantry } from "../shared/parser";
import {
	rank,
	availability,
	cosine,
	type Recommendation,
} from "../shared/recommender";
import { api } from "./lib/api";
import type { Recipe } from "../shared/domain";
const EgyptianMealsCarousel = lazy(() => import("./components/egyptian-meals").then(module => ({ default: module.EgyptianMealsCarousel })));
export function PantryPage() {
	const {
		catalog,
		pantry,
		setPantry,
		preferences,
		setPreferences,
		device,
		removeShopping,
	} = useApp();
	const [entry, setEntry] = useState(""),
		[search, setSearch] = useState(""),
		[unknown, setUnknown] = useState<string[]>([]),
		navigate = useNavigate();
	if (!catalog) return null;
	const selected = new Set(pantry.map((i) => i.id));
	function toggle(id: string) {
		setPantry(
			selected.has(id)
				? pantry.filter((i) => i.id !== id)
				: [...pantry, { id, confirmed: true }],
		);
	}
	function parse() {
		const r = parsePantry(entry, catalog!.ingredients);
		setPantry([...pantry, ...r.items.filter((i) => !selected.has(i.id))]);
		setUnknown(r.unresolved);
		setEntry("");
	}
	return (
		<main>
			<section className="pantry-intro">
				<div>
					<h1>
						وجبتك القادمة،
						<br />
						<span>تبدأ بما عندك.</span>
					</h1>
					<p>
						قليل من المكونات، وكثير من الاحتمالات.
						<br />
						أخبرنا بما في مطبخك، ولنحضّر أكلة مصرية معًا.
					</p>
					<Link to="/meals" className="meals-browse-link">تصفّح الوجبات المصرية ←</Link>
					<div className="entry">
						<label className="sr-only" htmlFor="pantry-entry">
							اكتب مكوناتك
						</label>
						<input
							id="pantry-entry"
							value={entry}
							onChange={(e) => setEntry(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === "Enter") parse();
							}}
							placeholder="عندي طماطم وبيض وبصل وزيت"
						/>
						<button className="bc-button" onClick={parse}>
							أضف المكونات
							<Icon name="plus" />
						</button>
					</div>
					<small>
						اكتب أسماء المكونات بالعربية أو الإنجليزية، واضبط الكميات أدناه.
					</small>
					{unknown.length > 0 && (
						<div className="unresolved" role="status">
							لم نتعرف على: {unknown.join("، ")}. ابحث عنها في القائمة أو عدّل
							الاسم.
							<button onClick={() => setEntry(unknown.join("، "))}>
								تعديل النص
							</button>
						</div>
					)}
				</div>
				<div className="still-life" aria-hidden="true">
					<div className="tile-strip" />
					<img
						className="hero-tomato"
						src="/brand/ingredients/tomato.svg"
						alt=""
					/>
					<img className="hero-egg" src="/brand/ingredients/egg.svg" alt="" />
					<img
						className="hero-onion"
						src="/brand/ingredients/onion.svg"
						alt=""
					/>
					<img
						className="hero-herbs"
						src="/brand/ingredients/herbs.svg"
						alt=""
					/>
					<p>كل مكوّن، بداية حكاية.</p>
				</div>
			</section>
			<div className="pantry-layout">
				<section className="ingredients-browser">
					<div className="section-heading">
						<h2>ماذا في مطبخك؟</h2>
						<span>{selected.size} مكونات مختارة</span>
					</div>
					<label className="search-field">
						<Icon name="search" />
						<input
							aria-label="ابحث عن مكوّن"
							value={search}
							onChange={(e) => setSearch(e.target.value)}
							placeholder="ابحث عن مكوّن…"
						/>
					</label>
					<div className="ingredient-grid">
						{catalog.ingredients
							.filter((i) =>
								normalize([i.ar, i.name, ...i.aliases].join(" ")).includes(
									normalize(search),
								),
							)
							.map((i) => (
								<button
									className="ingredient-choice"
									key={i.id}
									aria-pressed={selected.has(i.id)}
									onClick={() => toggle(i.id)}
								>
									<IngredientArt visual={i.visual} />
									<strong>{i.ar}</strong>
									<small lang="en">{i.name}</small>
									<span className="choice-mark">
										<Icon name={selected.has(i.id) ? "check" : "plus"} />
									</span>
								</button>
							))}
					</div>
				</section>
				<aside className="pantry-panel">
					<h2>سلة مكوناتك</h2>
					<p>الملح والزيت والماء يحتاجون تأكيدك أيضًا.</p>
					{!pantry.length && (
						<p className="empty-inline">ابدأ باختيار مكوّن من القائمة.</p>
					)}
					{pantry.map((item) => {
						const i = catalog.ingredients.find((x) => x.id === item.id);
						if (!i) return null;
						return (
							<div className="pantry-line" key={i.id}>
								<div>
									<strong>{i.ar}</strong>
									<button
										aria-label={`إزالة ${i.ar}`}
										onClick={() => toggle(i.id)}
									>
										<Icon name="close" />
									</button>
								</div>
								<div>
									<input
										aria-label={`كمية ${i.ar}`}
										type="number"
										min="0.01"
										max="100000"
										step="any"
										placeholder="الكمية؟"
										value={item.amount ?? ""}
										onChange={(e) =>
											setPantry(
												pantry.map((x) =>
													x.id === i.id
														? {
																...x,
																amount:
																	Number(e.target.value) > 0
																		? Number(e.target.value)
																		: undefined,
																unit: x.unit ?? i.units[0],
															}
														: x,
												),
											)
										}
									/>
									<select
										aria-label={`وحدة ${i.ar}`}
										value={item.unit ?? i.units[0]}
										onChange={(e) =>
											setPantry(
												pantry.map((x) =>
													x.id === i.id
														? { ...x, unit: e.target.value as typeof x.unit }
														: x,
												),
											)
										}
									>
										{i.units.map((u) => (
											<option key={u} value={u}>
												{unitLabels[u]}
											</option>
										))}
									</select>
								</div>
							</div>
						);
					})}
					<div className="preferences">
						<label>
							عدد الأشخاص
							<input
								type="number"
								min="1"
								max="12"
								value={preferences.servings}
								onChange={(e) =>
									setPreferences({
										...preferences,
										servings: Math.min(12, Math.max(1, +e.target.value)),
									})
								}
							/>
						</label>
						<label>
							الوقت المتاح
							<select
								value={preferences.maxMinutes ?? ""}
								onChange={(e) =>
									setPreferences({
										...preferences,
										maxMinutes: e.target.value ? +e.target.value : null,
									})
								}
							>
								<option value="">بلا حد</option>
								{[20, 30, 45, 60, 90, 600].map((t) => (
									<option key={t} value={t}>
										{t} دقيقة
									</option>
								))}
							</select>
						</label>
						<label>
							أقصى إضافات
							<input
								type="number"
								min="0"
								max="40"
								value={preferences.maxExtras}
								onChange={(e) =>
									setPreferences({
										...preferences,
										maxExtras: Math.min(40, Math.max(0, +e.target.value)),
									})
								}
							/>
						</label>
					</div>
					<details>
						<summary>الأدوات والمكونات المستبعدة</summary>
						<p>الأدوات المتاحة</p>
						<div className="chips">
							{Object.entries(equipmentLabels).map(([id, label]) => (
								<button
									key={id}
									className="bc-chip"
									aria-pressed={preferences.equipment.includes(id)}
									onClick={() =>
										setPreferences({
											...preferences,
											equipment: preferences.equipment.includes(id)
												? preferences.equipment.filter((x) => x !== id)
												: [...preferences.equipment, id],
										})
									}
								>
									{label}
								</button>
							))}
						</div>
						<label>
							استبعد مكونات
							<select
								multiple
								aria-label="المكونات المستبعدة"
								value={preferences.excluded}
								onChange={(e) =>
									setPreferences({
										...preferences,
										excluded: Array.from(e.target.selectedOptions).map(
											(o) => o.value,
										),
									})
								}
							>
								{catalog.ingredients.map((i) => (
									<option key={i.id} value={i.id}>
										{i.ar}
									</option>
								))}
							</select>
						</label>
						<small>
							يمكن اختيار عدة مكونات. الاستبعاد يشمل الإضافات الاختيارية أيضًا.
						</small>
					</details>
					<button
						className="bc-button find-meal"
						onClick={() => navigate("/recommendations")}
					>
						اكتشف وجبتي
						<Icon name="arrow-right" />
					</button>
					<small>عند ترك الكمية فارغة، سنطلب منك مراجعتها قبل الطهي.</small>
				</aside>
			</div>
			{device.shopping.length > 0 && (
				<section className="shopping-list">
					<h2>قائمة التسوق</h2>
					<p>وجود المكوّن هنا لا يعني توفره في مطبخك.</p>
					{device.shopping.map((id) => (
						<div key={id}>
							{catalog.ingredients.find((i) => i.id === id)?.ar ?? id}
							<button onClick={() => removeShopping(id)}>حذف من القائمة</button>
						</div>
					))}
				</section>
			)}
		</main>
	);
}
function RecipeCard({ result }: { result: Recommendation }) {
	const { toggleSaved, device } = useApp(),
		r = result.recipe;
	return (
		<article className="recipe-card">
			<div className={`recipe-art art-${r.visual}`}>
				<img
					className="dish-cover"
                    onError={e=>{const fallback=`/dishes/${r.visual}.png`;if(!e.currentTarget.src.endsWith(fallback))e.currentTarget.src=fallback;}}
					src={`/dishes/plates/${r.visual}.png`}
					alt={`معاينة توضيحية: ${r.ar}`}
					loading="lazy"
				/>
				<button
					aria-label={`حفظ ${r.ar}`}
					aria-pressed={device.saved.includes(r.id)}
					onClick={() => toggleSaved(r.id)}
				>
					<Icon name="bookmark" />
				</button>
			</div>
			<div className="recipe-info">
				<div className="section-heading">
					<h2>{r.ar}</h2>
					<span className={`bc-status bc-status--${result.status}`}>
						{statusLabels[result.status]}
					</span>
				</div>
				<p lang="en">{r.name}</p>
				<p>{r.description}</p>
				<div className="recipe-meta">
					<span>
						<Icon name="clock" />
						{r.totalMinutes} دقيقة
					</span>
					<span>{Math.round(result.score)} / 100 تطابق</span>
				</div>
				<p>
					لديك{" "}
					{
						result.items.filter((i) => !i.optional && i.status !== "missing")
							.length
					}{" "}
					من {r.ingredients.filter((i) => !i.optional).length} أنواع المكونات
					المطلوبة.
					{result.missing.length
						? ` تحتاج إضافة أو استكمال ${result.missing.length} مكونات.`
						: " راجع الكميات قبل البدء."}
				</p>
				<Link className="bc-button" to={`/recipes/${r.id}`}>
					راجع الوصفة
					<Icon name="arrow-right" />
				</Link>
			</div>
		</article>
	);
}
export function Recommendations() {
	const { catalog, pantry, preferences, setPreferences, offline } = useApp();
	const [results, setResults] = useState<Recommendation[]>([]),
		[busy, setBusy] = useState(true),
		[error, setError] = useState(""),
		[similar, setSimilar] = useState("");
	useEffect(() => {
		let live = true;
		setBusy(true);
		setError("");
		if (offline) {
			setResults(rank(catalog!, pantry, preferences).slice(0, 5));
			setBusy(false);
		} else
			api<{ results: Recommendation[] }>("/recommendations", {
				json: { pantry, preferences },
			})
				.then(
					(r) => {
						if (live) setResults(r.results);
					},
					(e) => {
						if (live) setError(e.message);
					},
				)
				.finally(() => {
					if (live) setBusy(false);
				});
		return () => {
			live = false;
		};
	}, [catalog, pantry, preferences, offline]);
	const ordered = similar
		? [...results].sort((a, b) => {
				const r = catalog!.recipes.find((x) => x.id === similar)!;
				return (
					cosine(
						[...b.recipe.tags, ...b.recipe.ingredients.map((i) => i.id)],
						[...r.tags, ...r.ingredients.map((i) => i.id)],
					) -
					cosine(
						[...a.recipe.tags, ...a.recipe.ingredients.map((i) => i.id)],
						[...r.tags, ...r.ingredients.map((i) => i.id)],
					)
				);
			})
		: results;
	return (
		<main>
			<div className="page-heading">
				<div>
					<h1>من مطبخك، إلى سفرتك.</h1>
					<p>اقتراحات مبنية على مكوناتك ووقتك. درجة التطابق ليست احتمالًا.</p>
				</div>
				<Link to="/">تعديل المكونات</Link>
			</div>
			<div className="filter-bar">
				<button
					className="bc-chip"
					onClick={() =>
						setPreferences({
							...preferences,
							maxExtras: Math.max(0, preferences.maxExtras - 1),
						})
					}
				>
					إضافات أقل ({preferences.maxExtras})
				</button>
				<button
					className="bc-chip"
					onClick={() =>
						setPreferences({
							...preferences,
							maxMinutes: Math.max(10, (preferences.maxMinutes ?? 60) - 10),
						})
					}
				>
					أسرع ({preferences.maxMinutes ?? "بلا حد"})
				</button>
				<button
					className="bc-chip"
					aria-pressed={preferences.excluded.includes("meat")}
					onClick={() =>
						setPreferences({
							...preferences,
							excluded: preferences.excluded.includes("meat")
								? preferences.excluded.filter((x) => x !== "meat")
								: [...preferences.excluded, "meat"],
						})
					}
				>
					بدون لحوم
				</button>
				<button
					className="bc-chip"
					aria-pressed={preferences.excluded.includes("egg")}
					onClick={() =>
						setPreferences({
							...preferences,
							excluded: preferences.excluded.includes("egg")
								? preferences.excluded.filter((x) => x !== "egg")
								: [...preferences.excluded, "egg"],
						})
					}
				>
					بدون بيض
				</button>
				<button
					onClick={() => {
						setPreferences({
							...preferences,
							maxMinutes: null,
							maxExtras: 3,
							excluded: [],
						});
						setSimilar("");
					}}
				>
					إعادة ضبط الفلاتر
				</button>
				{results.length > 1 && (
					<select
						aria-label="وصفات مشابهة"
						value={similar}
						onChange={(e) => setSimilar(e.target.value)}
					>
						<option value="">رتّب حسب التطابق</option>
						{results.map((r) => (
							<option key={r.recipe.id} value={r.recipe.id}>
								مشابهة لـ {r.recipe.ar}
							</option>
						))}
					</select>
				)}
			</div>
			{error && <p role="alert">{error}</p>}
			{busy ? (
				<p role="status">نبحث عن وجبتك…</p>
			) : !ordered.length ? (
				<div className="empty-state">
					<h2>لا توجد وصفة تناسب هذه الاختيارات.</h2>
					<p>
						أضف مكونات أو عدّل الوقت والإضافات المسموحة. لن نتجاهل استبعاداتك.
					</p>
					<Link className="bc-button" to="/">
						العودة إلى مطبخي
					</Link>
				</div>
			) : (
				<EgyptianMealsCarousel recipes={ordered.map(r => r.recipe)} results={ordered} />
			)}
		</main>
	);
}
export function Review() {
	const { id } = useParams(),
		app = useApp(),
		{ catalog, pantry, setPantry, preferences, setPreferences } = app;
	const navigate = useNavigate(),
		r = catalog!.recipes.find((x) => x.id === id);
	if (!r)
		return (
			<main>
				<h1>الوصفة غير متاحة</h1>
				<Link to="/">العودة</Link>
			</main>
		);
	const items = availability(r, pantry, preferences).filter(
			(i) =>
				!i.optional ||
				(!preferences.excluded.includes(i.id) &&
					!catalog!.ingredients
						.find((x) => x.id === i.id)
						?.tags.some((t) => preferences.excluded.includes(t))),
		),
		eligible = rank(catalog!, pantry, preferences).some(
			(x) => x.recipe.id === id,
		),
		ready = items
			.filter((i) => !i.optional)
			.every((i) => i.status === "available");
	function start(mode: "ready" | "preview") {
		const substituted: Recipe = {
			...r!,
			ingredients: r!.ingredients
				.filter((i) => items.some((x) => x.originalId === i.id))
				.map((i) => {
					const a = items.find((x) => x.originalId === i.id)!;
					return {
						...i,
						id: a.id,
						amount: a.amount,
						unit: a.unit as typeof i.unit,
						substitutes: [],
					};
				}),
			steps: r!.steps.map((s) => ({
				...s,
				inputs: s.inputs
					.filter((id) => items.some((i) => i.originalId === id))
					.map((id) => items.find((i) => i.originalId === id)!.id),
			})),
			servings: preferences.servings,
		};
		navigate(`/cook/${r!.id}`, { state: { recipe: substituted, mode } });
	}
	return (
		<main className="review-page">
			<Link to="/recommendations">العودة إلى الاقتراحات</Link>
			<div className="page-heading">
				<div>
					<h1>{r.ar}</h1>
					<p lang="en">{r.name}</p>
					<p>{r.description}</p>
				</div>
				<div className="review-time">
					<strong>{r.totalMinutes}</strong>
					<span>دقيقة فعلية · {preferences.servings} أشخاص</span>
					<small>
						تحضير {r.prepMinutes} + طهي {r.cookMinutes}
					</small>
				</div>
			</div>
			<div className="review-layout">
				<section>
					<h2>نتأكد من المكونات أولًا</h2>
					<p>
						اضبط الكمية الفعلية في مطبخك. زر التأكيد أدناه يعني أنك تملك الكمية
						المذكورة.
					</p>
					{[false, true].map((optional) => (
						<div key={String(optional)}>
							<h3>
								{optional
									? "إضافات اختيارية (تُحذف المستبعدة)"
									: "المكونات المطلوبة"}
							</h3>
							{items
								.filter((i) => i.optional === optional)
								.map((i) => (
									<div className="review-line" key={i.originalId}>
										<IngredientArt
											visual={
												catalog!.ingredients.find((x) => x.id === i.id)!.visual
											}
										/>
										<div>
											<strong>
												{catalog!.ingredients.find((x) => x.id === i.id)!.ar}
											</strong>
											<span>
												{+i.amount.toFixed(2)} {unitLabels[i.unit]} ·{" "}
												{statusLabels[i.status]}
											</span>
											{r.ingredients.find((x) => x.id === i.originalId)!
												.substitutes.length > 0 && (
												<label>
													البديل
													<select
														aria-label={`بديل ${i.originalId}`}
														value={
															preferences.substitutions[
																`${r.id}-${i.originalId}`
															] ?? ""
														}
														onChange={(e) => {
															const substitutions = {
																...preferences.substitutions,
															};
															if (e.target.value)
																substitutions[`${r.id}-${i.originalId}`] =
																	e.target.value;
															else
																delete substitutions[`${r.id}-${i.originalId}`];
															setPreferences({ ...preferences, substitutions });
														}}
													>
														<option value="">المكوّن الأصلي</option>
														{r.ingredients
															.find((x) => x.id === i.originalId)!
															.substitutes.map((s) => (
																<option key={s.id} value={s.id}>
																	{
																		catalog!.ingredients.find(
																			(x) => x.id === s.id,
																		)!.ar
																	}
																</option>
															))}
													</select>
												</label>
											)}
										</div>
										<div className="review-actions">
											{i.status !== "available" && (
												<button
													onClick={() =>
														setPantry([
															...pantry.filter((x) => x.id !== i.id),
															{
																id: i.id,
																amount: i.amount,
																unit: i.unit as any,
																confirmed: true,
															},
														])
													}
												>
													لديّ الكمية المطلوبة
												</button>
											)}
											{(i.status === "missing" || i.status === "short") && (
												<button
													onClick={() => app.shopping(i.id)}
													disabled={app.device.shopping.includes(i.id)}
												>
													{app.device.shopping.includes(i.id)
														? "في قائمة التسوق"
														: "أضف للتسوق"}
												</button>
											)}
										</div>
									</div>
								))}
						</div>
					))}
				</section>
				<aside className="instructions">
					<h2>من التحضير للتقديم</h2>
					<ol>
						{r.steps.map((s, i) => (
							<li key={i}>{s.instruction}</li>
						))}
					</ol>
					<p>
						الأدوات: {r.equipment.map((e) => equipmentLabels[e]).join("، ")}
					</p>
					<button
						className="bc-button"
						disabled={!ready || !eligible}
						onClick={() => start("ready")}
					>
						ابدأ الطبخ
					</button>
					{!eligible && (
						<p>
							هذه الوصفة لا تطابق فلاترك الحالية. راجع الاستبعادات والوقت
							والأدوات.
						</p>
					)}
					{!ready && eligible && (
						<button className="preview-button" onClick={() => start("preview")}>
							معاينة بمكونات ناقصة
						</button>
					)}
					<small>
						المعاينة لا تغيّر مكوناتك الحقيقية. الحركات محاكاة قصيرة، وليست وقت
						الطهي.
					</small>
					<details>
						<summary>مصادر النسخة المختارة</summary>
						{r.sources.map((s) => (
							<a key={s} href={s} target="_blank" rel="noreferrer">
								مرجع الوصفة
							</a>
						))}
						<p>التعليمات بصياغة أصلية؛ المقادير تمثل نسخة هذا التطبيق.</p>
					</details>
				</aside>
			</div>
		</main>
	);
}
export function Saved() {
	const { catalog, device, pantry, preferences } = useApp();
	const results = rank(catalog!, pantry, {
		...preferences,
		maxExtras: 40,
		maxMinutes: null,
		equipment: ["stove", "pan", "pot", "oven", "blender"],
	}).filter((r) => device.saved.includes(r.recipe.id));
	return (
		<main>
			<h1>وصفاتك المحفوظة</h1>
			<p>محفوظة على هذا الجهاز. تبقى استبعادات المكونات مطبقة.</p>
			<div className="recipe-grid">
				{results.map((r) => (
					<RecipeCard key={r.recipe.id} result={r} />
				))}
			</div>
			{!results.length && (
				<p>
					لا توجد وصفات محفوظة ومتاحة بهذه الاستبعادات.{" "}
					<Link to="/recommendations">اكتشف وصفة</Link>
				</p>
			)}
		</main>
	);
}
