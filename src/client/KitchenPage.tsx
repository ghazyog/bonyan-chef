import { useMemo, useState } from "react";
import { platePhoto } from "./lib/plate-photos";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { Plus, Search, Trash2, Scale } from "lucide-react";
import { entrySchema, scaleValues, type MealType } from "../shared/nutrition";
import {
	recipeNutrition,
	matchesFood,
	searchTerms,
	type Portion,
	type Food,
	type Recipe,
} from "../shared/kitchen";
import { useLibrary, egyptianRecipes } from "./lib/food-library";
import { useApp } from "./state";
import {
	amountText,
	dated,
	NutrientTable,
	useDay,
} from "./components/nutrition-common";
import { MealTypeSelect } from "./MealDetail";
import EstimatePanel from "./EstimatePanel";

export function LibraryStatus({
	failed,
	retry,
}: {
	failed: boolean;
	retry: () => void;
}) {
	return (
		<div className="empty-block" role="status">
			{failed ? (
				<>
					<p>تعذّر تحميل مرجع الأغذية.</p>
					<button className="text-link" onClick={retry}>
						إعادة المحاولة
					</button>
				</>
			) : (
				"جارٍ تحميل مرجع الأغذية…"
			)}
		</div>
	);
}
export default function KitchenPage() {
	const { data, failed, retry } = useLibrary(),
		{ catalog, loading } = useApp(),
		{ id } = useParams(),
		[params] = useSearchParams();
	if (!data || (loading && id && !data.dishes.some((d) => d.id === id)))
		return (
			<main className="nut-main">
				<LibraryStatus failed={failed} retry={retry} />
			</main>
		);
	const recipe =
		id &&
		(data.dishes.find((d) => d.id === id) ||
			egyptianRecipes(catalog?.meals || []).find((d) => d.id === id));
	if (id && (!recipe || !recipe.complete))
		return (
			<main className="nut-main">
				<h1>تفصيل هذه الوصفة غير متاح</h1>
				<Link to="/kitchen">ابدأ وصفة من المكونات</Link>
			</main>
		);
	return (
		<Builder
			key={id || (params.get("scan") ? "scan" : "new")}
			data={data}
			recipe={recipe || undefined}
			scan={params.has("scan")}
		/>
	);
}
type Library = NonNullable<ReturnType<typeof useLibrary>["data"]>;
function Builder({
	data,
	recipe,
	scan,
}: {
	data: Library;
	recipe?: Recipe;
	scan: boolean;
}) {
	const { day } = useDay(),
		navigate = useNavigate(),
		{ saveEntry, setNotice } = useApp();
	const [name, setName] = useState(
		(recipe?.ar || recipe?.name || "").slice(0, 180),
	);
	const [rows, setRows] = useState<Portion[]>(recipe?.parts || []);
	const [query, setQuery] = useState(""),
		[yieldText, setYield] = useState(""),
		[portionText, setPortion] = useState("");
	const [showScan, setShowScan] = useState(scan),
		[error, setError] = useState(""),
		[type, setType] = useState<MealType>("lunch");
	const matches = useMemo(() => {
		const terms = searchTerms(query);
		return data.foods
			.filter((f) => matchesFood(data.foodSearch.get(f.id) || "", terms))
			.slice(0, 12);
	}, [query, data]);
	const total = recipeNutrition(rows, data.index);
	const yieldGrams = yieldText === "" ? total?.grams || 0 : Number(yieldText);
	const eaten =
		portionText === ""
			? Math.min(yieldGrams, recipe?.portion ?? yieldGrams)
			: Number(portionText);
	const valid =
		total &&
		yieldGrams > 0 &&
		yieldGrams <= 300000 &&
		eaten > 0 &&
		eaten <= yieldGrams &&
		eaten <= 20000;
	const serving = valid ? scaleValues(total.values, eaten / yieldGrams) : null;
	function add(parts: Portion[]) {
		setRows((current) => {
			const combined = new Map(current);
			for (const [id, grams] of parts)
				combined.set(id, (combined.get(id) || 0) + grams);
			return Array.from(combined);
		});
		setError("");
	}
	function save() {
		if (!total || !valid) return;
		const result = entrySchema.safeParse({
			id: crypto.randomUUID(),
			photoRecipeId: recipe && platePhoto(recipe.id) ? recipe.id : undefined,
			date: day,
			name: name.trim(),
			type,
			grams: eaten,
			baseGrams: 100,
			base: scaleValues(total.values, 100 / yieldGrams),
		});
		if (!result.success) {
			setError("راجع اسم الطبق والحصة والكميات، ثم أعد التسجيل.");
			return;
		}
		if (saveEntry(result.data)) {
			setNotice("تم تسجيل حصتك من " + name);
			navigate(dated("/diary", day));
		}
	}
	const foodName = (f: Food) => f.ar || f.name;
	return (
		<main className="nut-main food-lab">
			<div className="page-title">
				{recipe && platePhoto(recipe.id) && (
					<img
						className="kitchen-recipe-photo"
						src={platePhoto(recipe.id)}
						alt={recipe.ar || recipe.name}
						width={102}
						height={102}
					/>
				)}
				<div>
					<h1>مطبخي</h1>
					<p>زِن المكونات واحسب حصّتك من الوصفة.</p>
				</div>
				<button
					className="soft-action"
					aria-expanded={showScan}
					onClick={() => setShowScan(!showScan)}
				>
					تقدير طبق من صورة أو اسم
				</button>
			</div>
			{showScan && (
				<EstimatePanel
					foods={data.foods}
					search={data.foodSearch}
					onAdd={(label, items) => {
						add(items);
						if (!name.trim()) setName(label);
						setShowScan(false);
					}}
				/>
			)}
			<div className="kitchen-columns">
				<div className="lab-card">
					<h2>مكونات الوصفة</h2>
					<label>
						اسم الوصفة
						<input
							maxLength={180}
							value={name}
							placeholder="مثلاً صينية البطاطس"
							onChange={(e) => setName(e.target.value)}
						/>
					</label>
					<label>
						ابحث عن مكوّن
						<div className="food-search">
							<Search size={18} />
							<input
								type="search"
								aria-label="البحث عن مكوّن"
								placeholder="أرز، طماطم، زيت…"
								value={query}
								onChange={(e) => setQuery(e.target.value)}
							/>
						</div>
					</label>
					<div className="food-hits">
						{matches.slice(0, query ? 12 : 5).map((f) => (
							<button key={f.id} onClick={() => add([[f.id, 100]])}>
								<Plus size={15} />
								<span dir="auto">{foodName(f)}</span>
								<small>{amountText(f.values.kcal, "kcal")} سعرة / 100 غ</small>
							</button>
						))}
					</div>
					{!matches.length && (
						<p>لا توجد مكونات مطابقة. جرّب الاسم بالإنجليزية أو كلمة أقصر.</p>
					)}
					<h3>المكونات المضافة ({rows.length})</h3>
					{rows.length === 0 ? (
						<p>اختر أول مكوّن، ثم أدخل وزنه بالجرام.</p>
					) : (
						rows.map(([id, weight]) => {
							const f = data.index.get(id)!;
							return (
								<div className="mix-row" key={id}>
									<span dir="auto">{foodName(f)}</span>
									<label>
										غ
										<input
											aria-label={"وزن " + foodName(f)}
											type="number"
											min=".1"
											step="any"
											value={weight || ""}
											onChange={(e) =>
												setRows((current) =>
													current.map((p) =>
														p[0] === id ? [id, Number(e.target.value)] : p,
													),
												)
											}
										/>
									</label>
									<small>
										{amountText((weight * f.values.kcal) / 100, "kcal")} سعرة
									</small>
									<button
										className="icon-button"
										aria-label={"حذف " + foodName(f)}
										onClick={() =>
											setRows((current) => current.filter((p) => p[0] !== id))
										}
									>
										<Trash2 size={16} />
									</button>
								</div>
							);
						})
					)}
				</div>
				<section className="lab-card kitchen-total">
					<h2>
						<Scale size={23} /> حصة من الوصفة
					</h2>
					<p>
						إجمالي الوصفة{" "}
						<strong>{amountText(total?.values.kcal ?? 0, "kcal")} سعرة</strong>
					</p>
					<label>
						وزن الوصفة النهائي بعد الطهي (غ)
						<input
							type="number"
							step="any"
							min=".1"
							value={yieldText}
							placeholder={String(Number((total?.grams || 0).toFixed(2)))}
							onChange={(e) => setYield(e.target.value)}
						/>
					</label>
					<p>
						الافتراضي مجموع أوزان المكونات. أدخل الوزن النهائي لو تغيّر الماء
						أثناء الطهي.
					</p>
					<label>
						وزن حصّتي (غ)
						<input
							type="number"
							min=".1"
							step="any"
							value={portionText}
							placeholder={String(Number(eaten.toFixed(2)))}
							onChange={(e) => setPortion(e.target.value)}
						/>
					</label>
					{serving ? (
						<NutrientTable values={serving} />
					) : (
						rows.length > 0 && (
							<p role="status">أدخل أوزانًا موجبة وحصة في حدود وزن الوصفة.</p>
						)
					)}
					<MealTypeSelect value={type} onChange={setType} />
					{error && <p role="alert">{error}</p>}
					<button
						className="solid-action"
						disabled={!valid || !name.trim()}
						onClick={save}
					>
						سجّل حصتي في يومي
					</button>
				</section>
			</div>
		</main>
	);
}
