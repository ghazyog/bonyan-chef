import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Check, Target, Trash2 } from "lucide-react";
import {
	dateKey,
	goalFor,
	isDay,
	mealTypes,
	nutrientKeys,
	nutrientLabels,
	scaleValues,
	targetKeys,
	targetSchema,
	unitOf,
	type Entry,
	type MealType,
	type Values,
} from "../shared/nutrition";
import { useApp } from "./state";
import {
	amountText,
	BackLink,
	dated,
	dayText,
	Macros,
	Plate,
	useDay,
} from "./components/nutrition-common";
import { MealTypeSelect } from "./MealDetail";

export function GoalsPage() {
	const { day } = useDay(),
		{ diary, saveGoals, setNotice } = useApp();
	const navigate = useNavigate(),
		current = goalFor(diary.goals, day);
	const [error, setError] = useState("");
	function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const data = new FormData(e.currentTarget);
		const parsed = targetSchema.safeParse(
			Object.fromEntries(targetKeys.map((k) => [k, Number(data.get(k))])),
		);
		if (!parsed.success) {
			setError(
				"راجع أرقام الأهداف. أدخل السعرات بالوحدة الغذائية وباقي الأهداف بالجرام.",
			);
			return;
		}
		if (saveGoals(day, parsed.data)) {
			setNotice(
				"تم حفظ أهدافك من " +
					dayText(day, { day: "numeric", month: "long" }) +
					".",
			);
			navigate(dated("/diary", day));
		}
	}
	return (
		<main className="nut-main form-page">
			<BackLink to={dated("/diary", day)}>سجل التغذية</BackLink>
			<div className="form-title">
				<Target size={28} />
				<h1>أهدافي اليومية</h1>
			</div>
			<p>
				أدخل أهدافك الشخصية أو الأرقام التي حدّدتها مع مختص التغذية. يبدأ العمل
				بها من {dayText(day)}.
			</p>
			<form onSubmit={submit} key={day} className="entry-form">
				<div className="fields-two">
					{targetKeys.map((k) => (
						<label key={k}>
							{nutrientLabels[k]} ({unitOf(k)})
							<input
								dir="ltr"
								name={k}
								required
								type="number"
								step={k === "kcal" ? 1 : 0.1}
								min={k === "kcal" || k === "protein" ? 1 : 0}
								max={{ kcal: 20000, protein: 2000, carbs: 3000, fat: 1500 }[k]}
								defaultValue={current?.[k] ?? ""}
							/>
						</label>
					))}
				</div>
				{error && <p role="alert">{error}</p>}
				<button className="solid-action">
					<Check size={18} />
					حفظ الأهداف
				</button>
			</form>
		</main>
	);
}
function Editor({ entry, day }: { entry?: Entry; day: string }) {
	const { saveEntry, removeEntry, setNotice } = useApp(),
		navigate = useNavigate();
	const [grams, setGrams] = useState(String(entry?.grams ?? 100)),
		[ref, setRef] = useState(String(entry?.baseGrams ?? 100));
	const [date, setDate] = useState(entry?.date ?? day),
		[type, setType] = useState<MealType>(entry?.type ?? "snack"),
		[name, setName] = useState(entry?.name ?? "");
	const [confirm, setConfirm] = useState(false),
		[error, setError] = useState("");
	const [raw, setRaw] = useState<Record<string, string>>(() =>
		Object.fromEntries(
			nutrientKeys.map((k) => [k, entry?.base[k]?.toString() ?? ""]),
		),
	);
	const manual = !entry?.mealId;
	const base = manual
		? (Object.fromEntries(
				nutrientKeys.map((k) => [k, raw[k]?.trim() ? Number(raw[k]) : null]),
			) as Values)
		: entry!.base;
	const metricReady = targetKeys.every(
		(k) => typeof base[k] === "number" && Number.isFinite(base[k]),
	);
	const factor = Number(grams) / Number(ref);
	const summary =
		metricReady && Number.isFinite(factor) && factor > 0
			? scaleValues(base, factor)
			: null;
	function submit(e: FormEvent) {
		e.preventDefault();
		if (
			!metricReady ||
			!name.trim() ||
			!summary ||
			!isDay(date) ||
			date > dateKey()
		) {
			setError("راجع اسم الطعام والكمية والتاريخ والقيم الغذائية.");
			return;
		}
		const updated = {
			...entry,
			id: entry?.id ?? crypto.randomUUID(),
			date,
			type,
			name: name.trim(),
			grams: Number(grams),
			baseGrams: Number(ref),
			base,
		};
		if (saveEntry(updated)) {
			setNotice(
				entry
					? "تم تعديل الوجبة."
					: "تم تسجيل " + name.trim() + " في " + mealTypes[type] + ".",
			);
			navigate(dated("/diary", date));
		}
	}
	return (
		<main className="nut-main form-page">
			<BackLink to={dated("/diary", day)}>سجل التغذية</BackLink>
			<h1>{entry ? "تعديل الوجبة" : "إدخال طعام يدويًا"}</h1>
			<p>
				{manual
					? "انقل القيم من الملصق الغذائي، ثم أدخل الوزن الذي أكلته."
					: "عدّل الوزن أو انقل الوجبة إلى يوم آخر. تُحسب الكمية من قيم الطبق وقت تسجيله."}
			</p>
			<form className="entry-form" onSubmit={submit}>
				{manual ? (
					<>
						<label>
							اسم الطعام
							<input
								required
								maxLength={180}
								value={name}
								onChange={(e) => setName(e.target.value)}
							/>
						</label>
						<label>
							الوزن المرجعي على الملصق (غ)
							<input
								dir="ltr"
								required
								type="number"
								min="0.01"
								max="20000"
								step="any"
								value={ref}
								onChange={(e) => setRef(e.target.value)}
							/>
						</label>
						<fieldset>
							<legend>القيم للوزن المرجعي</legend>
							<div className="fields-two">
								{targetKeys.map((k) => (
									<label key={k}>
										{nutrientLabels[k]} ({unitOf(k)})
										<input
											dir="ltr"
											required
											type="number"
											min="0"
											max="500000"
											step="any"
											value={raw[k]}
											onChange={(e) => setRaw({ ...raw, [k]: e.target.value })}
										/>
									</label>
								))}
							</div>
						</fieldset>
						<details>
							<summary>تفاصيل الملصق الإضافية</summary>
							<div className="fields-two">
								{(["fiber", "sugar", "saturatedFat", "sodium"] as const).map(
									(k) => (
										<label key={k}>
											{nutrientLabels[k]} ({unitOf(k)})
											<input
												dir="ltr"
												type="number"
												min="0"
												max="500000"
												step="any"
												placeholder="غير متاح"
												value={raw[k]}
												onChange={(e) =>
													setRaw({ ...raw, [k]: e.target.value })
												}
											/>
										</label>
									),
								)}
							</div>
						</details>
					</>
				) : (
					<div className="entry-identity">
						{entry?.visual && (
							<Plate
								meal={{
									ar: name,
									visual: entry.visual,
									imageKey: entry.imageKey,
								}}
								decorative
							/>
						)}
						<h2>{name}</h2>
					</div>
				)}
				<div className="fields-two">
					<label>
						الوزن المأكول (غ)
						<input
							dir="ltr"
							required
							type="number"
							min="0.01"
							max="20000"
							step="any"
							value={grams}
							onChange={(e) => setGrams(e.target.value)}
						/>
					</label>
					<MealTypeSelect value={type} onChange={setType} />
					<label>
						تاريخ الوجبة
						<input
							required
							type="date"
							max={dateKey()}
							value={date}
							onChange={(e) => setDate(e.target.value)}
						/>
					</label>
				</div>
				{summary && (
					<div className="preview-totals" aria-live="polite">
						<h3>حصّتك · {amountText(summary.kcal, "kcal")} سعرة</h3>
						<Macros values={summary} />
					</div>
				)}
				{error && <p role="alert">{error}</p>}
				<div className="action-strip">
					<button className="solid-action" type="submit">
						<Check size={17} />
						{entry ? "حفظ التعديل" : "سجّل الطعام"}
					</button>
					{entry && !confirm && (
						<button
							type="button"
							className="danger"
							onClick={() => setConfirm(true)}
						>
							<Trash2 size={16} />
							حذف الوجبة
						</button>
					)}
				</div>
				{entry && confirm && (
					<div className="delete-confirm">
						<p>هل تحذف هذه الوجبة من سجل {dayText(entry.date)}؟</p>
						<button
							type="button"
							className="danger"
							onClick={() => {
								if (removeEntry(entry.id)) {
									setNotice("حُذفت الوجبة من السجل.");
									navigate(dated("/diary", entry.date));
								}
							}}
						>
							تأكيد الحذف
						</button>
						<button type="button" onClick={() => setConfirm(false)}>
							إلغاء
						</button>
					</div>
				)}
			</form>
		</main>
	);
}
export function EntryPage() {
	const { id } = useParams(),
		{ diary } = useApp(),
		{ day } = useDay();
	const entry = diary.entries.find((e) => e.id === id);
	if (id && !entry)
		return (
			<main className="nut-main">
				<h1>الوجبة غير موجودة في سجل هذا الجهاز</h1>
				<Link to={dated("/diary", day)}>العودة إلى السجل</Link>
			</main>
		);
	return <Editor key={id ?? day} entry={entry} day={day} />;
}
