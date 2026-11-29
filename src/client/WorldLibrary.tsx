import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import {
	ArrowLeft,
	ChevronDown,
	ChevronLeft,
	ChevronRight,
	Search,
	SlidersHorizontal,
	Utensils,
} from "lucide-react";
import {
	budgets,
	diets,
	matchesFood,
	normalizeFood,
	searchTerms,
	type Food,
	type Recipe,
} from "../shared/kitchen";
import { entrySchema, scaleValues, type MealType } from "../shared/nutrition";
import { useLibrary, egyptianRecipes } from "./lib/food-library";
import { useApp } from "./state";
import {
	amountText,
	dated,
	NutrientTable,
	useDay,
} from "./components/nutrition-common";
import { MealTypeSelect } from "./MealDetail";
import { LibraryStatus } from "./KitchenPage";
import { platePhoto } from "./lib/plate-photos";
const pageSize = 16;
function RecordDetail({
	food,
	recipe,
	index,
	day,
}: {
	food: Food;
	recipe?: Recipe;
	index: Map<string, Food>;
	day: string;
}) {
	const [grams, setGrams] = useState(String(recipe?.portion ?? 100)),
		[type, setType] = useState<MealType>("lunch");
	const { saveEntry, setNotice } = useApp(),
		navigate = useNavigate();
	const weight = Number(grams),
		valid = weight > 0 && weight <= 20000;
	const name = food.ar || food.name;
	function save() {
		const entry = entrySchema.safeParse({
			id: crypto.randomUUID(),
			photoRecipeId: recipe && platePhoto(recipe.id) ? recipe.id : undefined,
			name: name.slice(0, 180),
			date: day,
			type,
			grams: weight,
			baseGrams: 100,
			base: food.values,
		});
		if (entry.success && saveEntry(entry.data)) {
			setNotice("تم تسجيل " + name);
			navigate(dated("/diary", day));
		}
	}
	return (
		<div className="world-detail">
			<div>
				<h3>{recipe ? "مكونات الطبق" : "القيمة المرجعية"}</h3>
				{recipe ? (
					<>
						<ul>
							{recipe.parts.map(([id, weight]) => (
								<li key={id}>
									<span dir="auto">
										{index.get(id)?.ar || index.get(id)?.name}
									</span>{" "}
									· {amountText(weight)} غ
								</li>
							))}
						</ul>
						<p>
							{recipe.fdc
								? "الأوزان تخص وصفة المصدر كاملة. قيم الحصة تستخدم التحليل المنشور للطبق."
								: "الأوزان تخص وصفة بنيان المرجعية."}
						</p>
						{recipe.complete ? (
							<Link
								className="text-link"
								to={dated("/kitchen/" + recipe.id, day)}
							>
								عدّل المكونات في مطبخي <ArrowLeft size={15} />
							</Link>
						) : (
							<p>بعض مكونات وصفة المصدر غير متاحة بالأوزان.</p>
						)}
					</>
				) : (
					<p>القيم لكل 100 غرام من الطعام بالحالة الموضّحة في اسمه.</p>
				)}
				<a
					href={
						food.fdc
							? "https://fdc.nal.usda.gov/food-details/" +
								food.fdc +
								"/nutrients"
							: "https://fdc.nal.usda.gov/download-datasets/"
					}
					target="_blank"
					rel="noreferrer"
				>
					المرجع الغذائي · USDA
				</a>
			</div>
			<div>
				<label>
					وزن الحصة (غ)
					<input
						type="number"
						step="any"
						min=".1"
						max="20000"
						value={grams}
						onChange={(e) => setGrams(e.target.value)}
					/>
				</label>
				{valid && (
					<NutrientTable values={scaleValues(food.values, weight / 100)} />
				)}
				<MealTypeSelect value={type} onChange={setType} />
				<button className="solid-action" disabled={!valid} onClick={save}>
					سجّل هذه الحصة
				</button>
			</div>
		</div>
	);
}
export default function WorldLibrary() {
	const { data, failed, retry } = useLibrary(),
		{ catalog } = useApp(),
		{ day } = useDay();
	const [mode, setMode] = useState<"dishes" | "foods">("dishes");
	const [params] = useSearchParams();
	const initialQuery = params.get("q") || "";
	const [gallery, setGallery] = useState(false);
	const [q, setQ] = useState(initialQuery),
		query = useDeferredValue(q),
		[cuisine, setCuisine] = useState(""),
		[diet, setDiet] = useState(""),
		[budget, setBudget] = useState("");
	const [page, setPage] = useState(0),
		[open, setOpen] = useState(""),
		[sort, setSort] = useState("");
	useEffect(() => {
		setQ(initialQuery);
		setMode("dishes");
		setPage(0);
		setOpen("");
		setDiet("");
		setBudget("");
		setCuisine("");
	}, [initialQuery]);
	const local = useMemo(() => egyptianRecipes(catalog?.meals || []), [catalog]);
	const recipes = useMemo(
		() => [...local, ...(data?.dishes || [])],
		[local, data],
	);
	const pictured = useMemo(
		() => recipes.filter((r) => platePhoto(r.id)),
		[recipes],
	);
	const cuisines = useMemo(
		() =>
			Array.from(new Set(recipes.map((r) => r.cuisine))).sort((a, b) =>
				a.localeCompare(b, "ar"),
			),
		[recipes],
	);
	const results = useMemo<Food[]>(() => {
		if (!data) return [];
		const terms = searchTerms(query);
		const rows =
			mode === "foods"
				? data.foods.filter((f) =>
						matchesFood(data.foodSearch.get(f.id) || "", terms),
					)
				: recipes.filter((d) => {
						if (
							(cuisine && d.cuisine !== cuisine) ||
							(budget && d.budget !== budget) ||
							(diet &&
								!(diet === d.diet || (diet === "meat" && d.diet === "animal")))
						)
							return false;
						const search =
							data.recipeSearch.get(d.id) ??
							normalizeFood(
								[
									d.name,
									d.ar,
									d.cuisine,
									...d.parts.map(([id]) => data.foodSearch.get(id)),
								].join(" "),
							);
						return matchesFood(search, terms);
					});
		if (sort === "protein")
			rows.sort((a, b) => b.values.protein - a.values.protein);
		if (sort === "energy") rows.sort((a, b) => a.values.kcal - b.values.kcal);
		return rows;
	}, [mode, query, recipes, data, sort, cuisine, diet, budget]);
	const pages = Math.ceil(results.length / pageSize),
		current = Math.min(page, Math.max(0, pages - 1));
	function reset() {
		setOpen("");
		setPage(0);
	}
	if (!data)
		return (
			<main className="nut-main">
				<LibraryStatus failed={failed} retry={retry} />
			</main>
		);
	return (
		<main className="nut-main world-library">
			<div className="page-title">
				<div>
					<h1>أطلس الطعام</h1>
					<p>استكشف الأطباق أو ابحث عن مكوّن وسجّل الكمية التي أكلتها.</p>
				</div>
				<Link className="solid-action" to={dated("/kitchen", day)}>
					<Utensils size={17} /> تركيب وصفة
				</Link>
			</div>
			<div className="world-summary">
				<div>
					<bdi>{recipes.length.toLocaleString("en-US")}</bdi>
					<span>طبق في الدليل</span>
				</div>
				<div>
					<bdi>{data.foods.length.toLocaleString("en-US")}</bdi>
					<span>سجل مكوّن</span>
				</div>
				<div>
					<bdi>{cuisines.filter((c) => c !== "دولي").length}</bdi>
					<span>مطبخًا مسمّى</span>
				</div>
			</div>
			{mode === "dishes" && !q && !cuisine && !diet && !budget && (
				<section className="atlas-gallery" aria-label="الأطباق المصوّرة">
					<header className="fy-section-head">
						<h2>الأطباق المصوّرة</h2>
						<button
							className="text-link"
							type="button"
							aria-expanded={gallery}
							onClick={() => setGallery(!gallery)}
						>
							{gallery ? "عرض أقل" : "عرض الكل (" + pictured.length + ")"}
						</button>
					</header>
					<div className="world-features">
						{(gallery
							? pictured
							: ["burger", "mujadara", "taco"].flatMap((id) =>
									pictured.filter((r) => r.id === "kitchen-" + id),
								)
						).map((r) => {
							const contents = (
								<>
									<img
										src={platePhoto(r.id)}
										alt=""
										loading="lazy"
										width={130}
										height={130}
									/>
									<div>
										<small>{r.cuisine}</small>
										<strong dir="auto">{r.ar || r.name}</strong>
										<span>
											{amountText((r.values.kcal * r.portion) / 100, "kcal")}{" "}
											سعرة للحصة
										</span>
									</div>
								</>
							);
							return r.complete ? (
								<Link
									key={r.id}
									to={dated(
										(r.photoMeal ? "/recipes/" : "/kitchen/") + r.id,
										day,
									)}
								>
									{contents}
								</Link>
							) : (
								<button
									type="button"
									key={r.id}
									onClick={() => {
										setQ(r.name);
										setOpen(r.id);
										setPage(0);
									}}
								>
									{contents}
								</button>
							);
						})}
					</div>
				</section>
			)}
			<div className="lab-card world-panel">
				<div className="world-toolbar">
					<div className="segment">
						{(["dishes", "foods"] as const).map((m) => (
							<button
								key={m}
								aria-pressed={mode === m}
								onClick={() => {
									setMode(m);
									reset();
								}}
							>
								{m === "dishes" ? "الأطباق" : "المكونات"}
							</button>
						))}
					</div>
					<div role="search" className="food-search">
						<Search size={18} />
						<input
							type="search"
							value={q}
							aria-label="بحث الأطلس"
							placeholder="ابحث بالعربي أو بالإنجليزي"
							onChange={(e) => {
								setQ(e.target.value);
								reset();
							}}
						/>
					</div>
				</div>
				<div className="world-filters">
					<SlidersHorizontal size={19} aria-hidden />
					{mode === "dishes" && (
						<>
							<label>
								المطبخ
								<select
									aria-label="المطبخ"
									value={cuisine}
									onChange={(e) => {
										setCuisine(e.target.value);
										reset();
									}}
								>
									<option value="">كل المطابخ</option>
									{cuisines.map((c) => (
										<option key={c}>{c}</option>
									))}
								</select>
							</label>
							<label>
								النمط الغذائي
								<select
									aria-label="النمط الغذائي"
									value={diet}
									onChange={(e) => {
										setDiet(e.target.value);
										reset();
									}}
								>
									<option value="">آكل كل شيء</option>
									{(["vegetarian", "animal", "meat"] as const).map((d) => (
										<option key={d} value={d}>
											{diets[d]}
										</option>
									))}
								</select>
							</label>
							<label>
								الميزانية
								<select
									aria-label="الميزانية"
									value={budget}
									onChange={(e) => {
										setBudget(e.target.value);
										reset();
									}}
								>
									<option value="">كل الفئات</option>
									{Object.entries(budgets).map(([k, v]) => (
										<option key={k} value={k}>
											{v}
										</option>
									))}
								</select>
							</label>
						</>
					)}
					<label>
						الترتيب
						<select
							aria-label="الترتيب"
							value={sort}
							onChange={(e) => {
								setSort(e.target.value);
								reset();
							}}
						>
							<option value="">ترتيب الدليل</option>
							<option value="protein">الأعلى بروتينًا</option>
							<option value="energy">الأقل سعرات</option>
						</select>
					</label>
				</div>
				<div className="results-heading">
					<strong>{results.length.toLocaleString("en-US")} نتيجة</strong>
					<span>القيم لكل 100 غ · البروتين بالجرام</span>
				</div>
				<div className="world-list">
					{results
						.slice(current * pageSize, (current + 1) * pageSize)
						.map((food) => {
							const recipe = "parts" in food ? (food as Recipe) : undefined;
							return (
								<article key={food.id}>
									<button
										className="world-row"
										aria-expanded={open === food.id}
										onClick={() => setOpen(open === food.id ? "" : food.id)}
									>
										<span>
											{recipe && platePhoto(recipe.id) && (
												<img
													className="world-list-photo"
													loading="lazy"
													src={platePhoto(recipe.id)}
													width={48}
													height={48}
													alt=""
												/>
											)}
											<strong dir="auto">{food.ar || food.name}</strong>
											<small>
												{recipe
													? [
															recipe.cuisine,
															budgets[recipe.budget],
															recipe.diet !== "unspecified" &&
																diets[recipe.diet],
														]
															.filter(Boolean)
															.join(" · ")
													: food.id.startsWith("ing-")
														? "USDA · FNDDS"
														: "USDA · SR Legacy"}
											</small>
										</span>
										<span>
											<bdi>{amountText(food.values.kcal, "kcal")}</bdi> سعرة
										</span>
										<span>
											<bdi>{amountText(food.values.protein)}</bdi> غ
										</span>
										<ChevronDown size={15} />
									</button>
									{open === food.id && (
										<RecordDetail
											food={food}
											recipe={recipe}
											index={data.index}
											day={day}
										/>
									)}
								</article>
							);
						})}
				</div>
				{results.length === 0 && (
					<div className="empty-block">
						<h3>لا توجد نتائج مطابقة</h3>
						<Link className="text-link" to={dated("/kitchen", day)}>
							احسب طبقك من مكوناته
						</Link>
					</div>
				)}
				{pages > 1 && (
					<div className="world-pager">
						<button
							className="icon-button"
							aria-label="الصفحة السابقة"
							disabled={current === 0}
							onClick={() => {
								setPage(current - 1);
								setOpen("");
							}}
						>
							<ChevronRight />
						</button>
						<span>
							{current + 1} / {pages}
						</span>
						<button
							className="icon-button"
							aria-label="الصفحة التالية"
							disabled={current + 1 === pages}
							onClick={() => {
								setPage(current + 1);
								setOpen("");
							}}
						>
							<ChevronLeft />
						</button>
					</div>
				)}
			</div>
			<details className="source-notes">
				<summary>مصادر البيانات والتصنيفات</summary>
				<p>
					وجبات المسح الأمريكي FNDDS 2021–2023 ومكونات SR Legacy منشورة بأسمائها
					المرجعية، مع وصفات عربية محسوبة من أوزان مكوناتها. قد يتكرر المكوّن
					باختلاف طريقة الطهي أو مصدر التحليل. تصنيف المطبخ بحسب اسم الطبق،
					والميزانية تقدير نسبي حسب المكونات. تظهر الفئة النباتية عند توافر
					تفاصيل المكونات.
				</p>
				<a
					href="https://fdc.nal.usda.gov/download-datasets/"
					target="_blank"
					rel="noreferrer"
				>
					USDA FoodData Central
				</a>
			</details>
		</main>
	);
}
