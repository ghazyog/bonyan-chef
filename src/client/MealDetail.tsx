import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Bookmark, Plus, Scale } from "lucide-react";
import {
	foodReference,
	mealTypes,
	scaleValues,
	servingFor,
	sourceUrl,
	type Meal,
	type MealType,
	type Values,
} from "../shared/nutrition";
import { useApp } from "./state";
import {
	amountText,
	BackLink,
	CatalogStatus,
	dated,
	dayText,
	Macros,
	NutrientTable,
	Plate,
	useDay,
} from "./components/nutrition-common";

export function MealTypeSelect({
	value,
	onChange,
}: {
	value: MealType;
	onChange: (v: MealType) => void;
}) {
	return (
		<label>
			نوع الوجبة
			<select
				value={value}
				onChange={(e) => onChange(e.target.value as MealType)}
			>
				{Object.entries(mealTypes).map(([id, label]) => (
					<option value={id} key={id}>
						{label}
					</option>
				))}
			</select>
		</label>
	);
}
function PortionEstimate({
	values,
	grams,
	compact = false,
}: {
	values: Values | null;
	grams: number;
	compact?: boolean;
}) {
	const Heading = compact ? "h3" : "h2";
	return (
		<div
			className={compact ? "portion-estimate compact" : "portion-estimate full"}
			aria-live="polite"
		>
			<Heading>القيم التقديرية لحصّتك</Heading>
			{values ? (
				<>
					<p className="facts-energy">
						<strong>{amountText(values.kcal, "kcal")}</strong> سعرة{" "}
						<span>في {amountText(grams)} غ</span>
					</p>
					<Macros values={values} />
				</>
			) : (
				<p>أدخل وزنًا أكبر من صفر وحتى 20,000 غ لعرض القيم.</p>
			)}
		</div>
	);
}
function Detail({ meal, day }: { meal: Meal; day: string }) {
	const { saveEntry, diary, toggleSaved, setNotice } = useApp(),
		navigate = useNavigate();
	const serving = servingFor(meal.items);
	const [mode, setMode] = useState<"grams" | "servings">("servings"),
		[qty, setQty] = useState("1"),
		[type, setType] = useState<MealType>("lunch");
	const grams = Number(qty) * (mode === "grams" ? 1 : (serving?.grams ?? 0));
	const valid =
		!!serving && Number.isFinite(grams) && grams > 0 && grams <= 20000;
	const actual = valid
		? scaleValues(serving.amounts, grams / serving.grams)
		: null;
	function switchMode(next: "grams" | "servings") {
		if (!serving || mode === next) return;
		setMode(next);
		setQty(
			String(
				Number((next === "grams" ? grams : grams / serving.grams).toFixed(4)),
			),
		);
	}
	function record(e: FormEvent) {
		e.preventDefault();
		if (!serving || !valid) return;
		if (
			saveEntry({
				id: crypto.randomUUID(),
				date: day,
				type,
				name: meal.ar,
				mealId: meal.id,
				visual: meal.visual,
				imageKey: meal.imageKey,
				grams,
				baseGrams: serving.grams,
				base: serving.amounts,
			})
		) {
			setNotice("تم تسجيل " + meal.ar + " في " + mealTypes[type] + ".");
			navigate(dated("/diary", day));
		}
	}
	return (
		<main className="nut-main meal-detail">
			<BackLink to={dated("/meals", day)}>دليل الوجبات</BackLink>
			<div className="detail-spread">
				<div className="detail-info">
					<h1>{meal.ar}</h1>
					<p>{meal.description}</p>
					{serving && (
						<span className="serving">
							<Scale size={17} />
							الحصة المرجعية {amountText(serving.grams)} غ
						</span>
					)}
					<button
						className="text-link"
						aria-pressed={diary.saved.includes(meal.id)}
						onClick={() => toggleSaved(meal.id)}
					>
						<Bookmark
							size={16}
							fill={diary.saved.includes(meal.id) ? "currentColor" : "none"}
						/>
						{diary.saved.includes(meal.id) ? "محفوظ في مفضّلتي" : "حفظ الطبق"}
					</button>
				</div>
				<div className="detail-image">
					<Plate meal={meal} eager />
				</div>
			</div>
			{serving && <Link className="text-link recipe-edit-link" to={dated("/kitchen/"+meal.id,day)}>عدّل مكونات هذه الوصفة</Link>}
			{serving ? (
				<div className="detail-columns">
					<form className="portion-panel" onSubmit={record}>
						<h2>حصّتي</h2>
						<div className="segment">
							{(["servings", "grams"] as const).map((m) => (
								<button
									key={m}
									type="button"
									aria-pressed={mode === m}
									onClick={() => switchMode(m)}
								>
									{m === "grams" ? "بالجرام" : "بعدد الحصص"}
								</button>
							))}
						</div>
						<label>
							{mode === "grams" ? "وزن الطعام المأكول (غ)" : "عدد الحصص"}
							<input
								dir="ltr"
								required
								type="number"
								step="any"
								min="0.001"
								max={mode === "grams" ? 20000 : 20000 / serving.grams}
								value={qty}
								onChange={(e) => setQty(e.target.value)}
							/>
						</label>
						<div className="portion-choices">
							<button
								type="button"
								aria-pressed={Math.abs(grams - 100) < 0.00001}
								onClick={() => {
									setMode("grams");
									setQty("100");
								}}
							>
								100 غ
							</button>
							{[0.5, 1, 1.5, 2].map((n) => (
								<button
									type="button"
									key={n}
									aria-pressed={Math.abs(grams / serving.grams - n) < 0.00001}
									onClick={() =>
										setQty(String(n * (mode === "grams" ? serving.grams : 1)))
									}
								>
									{n === 1 ? "حصة" : n + " ×"}
								</button>
							))}
						</div>
						<PortionEstimate compact values={actual} grams={grams} />
						<MealTypeSelect value={type} onChange={setType} />
						<div className="action-strip">
							<button type="submit" className="solid-action" disabled={!valid}>
								<Plus size={18} />
								سجّل الوجبة
							</button>
							<span>{dayText(day, { day: "numeric", month: "long" })}</span>
						</div>
					</form>
					<section className="nutrition-facts">
						<PortionEstimate values={actual} grams={grams} />
						{actual && (
							<>
								<h2 className="other-nutrients-heading">
									تفاصيل غذائية إضافية
								</h2>
								<NutrientTable values={actual} secondary />
							</>
						)}
					</section>
				</div>
			) : (
				<p className="empty-block">
					قيم الحصة بانتظار المراجعة. يمكنك إدخال قيم من ملصق غذائي في{" "}
					<Link to={dated("/quick-entry", day)}>السجل اليدوي</Link>.
				</p>
			)}
			{serving && (
				<details className="method-panel">
					<summary>مكونات الحصة ومصدر التقدير</summary>
					<p>
						{meal.note} الأوزان التالية لحصة مرجعية واحدة. قد تختلف القيم
						الفعلية باختلاف الوصفة والكمية.
					</p>
					<ul className="ingredient-lines">
						{meal.items.map((p) => {
							const f = foodReference[p.food];
							return (
								<li key={p.food}>
									<a
										href={
											"https://fdc.nal.usda.gov/food-details/" +
											f.fdcId +
											"/nutrients"
										}
										target="_blank"
										rel="noreferrer"
									>
										{f.ar}
									</a>
									<bdi>{amountText(p.grams)} غ</bdi>
								</li>
							);
						})}
					</ul>
					<p>
						تُجمع قيم المكونات بحسب وزنها، ثم تُضرب في نسبة الوزن المأكول إلى وزن
						الحصة.{" "}
						<a href={sourceUrl} target="_blank" rel="noreferrer" lang="en">
							USDA FoodData Central · SR Legacy
						</a>
					</p>
				</details>
			)}
		</main>
	);
}
export default function MealDetail() {
	const { id } = useParams(),
		{ catalog } = useApp(),
		{ day } = useDay();
	if (!catalog)
		return (
			<main className="nut-main">
				<CatalogStatus />
			</main>
		);
	const meal = catalog.meals.find((m) => m.id === id);
	return meal ? (
		<Detail key={meal.id} meal={meal} day={day} />
	) : (
		<main className="nut-main">
			<h1>الطبق غير متاح</h1>
			<BackLink to={dated("/meals", day)}>عرض كل الوجبات</BackLink>
		</main>
	);
}
