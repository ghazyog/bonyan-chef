import { useState } from "react";
import { Camera, ScanLine, Upload } from "lucide-react";
import { estimateSchema, type MealEstimate } from "../shared/meal-estimate";
import {
	matchesFood,
	normalizeFood,
	searchTerms,
	type Food,
	type Portion,
} from "../shared/kitchen";
import { api } from "./lib/api";
import { shrinkImage } from "./lib/image";

type Choice = MealEstimate["items"][number] & {
	id: string;
	selected: string;
	omit: boolean;
};
function suggestions(
	query: string,
	foods: Food[],
	search: Map<string, string>,
) {
	const terms = searchTerms(query);
	if (!terms.length) return [];
	const ranked = foods
		.map((food) => {
			const words = search.get(food.id) || "";
			const count = terms.filter((group) => matchesFood(words, [group])).length;
			const prefix = normalizeFood(food.name).startsWith(terms[0][0]) ? 1 : 0;
			return { food, count, prefix };
		})
		.filter((hit) => hit.count > 0);
	ranked.sort((a, b) => b.count - a.count || b.prefix - a.prefix);
	return ranked.slice(0, 8).map((r) => r.food);
}
export default function EstimatePanel({
	foods,
	search,
	onAdd,
}: {
	foods: Food[];
	search: Map<string, string>;
	onAdd: (name: string, items: Portion[]) => void;
}) {
	const [mode, setMode] = useState<"image" | "name">("image");
	const [image, setImage] = useState(""),
		[dish, setDish] = useState("");
	const [busy, setBusy] = useState(false),
		[error, setError] = useState("");
	const [estimate, setEstimate] = useState<MealEstimate | null>(null),
		[choices, setChoices] = useState<Choice[]>([]);
	async function prepare(file?: File) {
		if (!file) return;
		setBusy(true);
		setError("");
		setImage("");
		setEstimate(null);
		try {
			const resized = await shrinkImage(file, 960);
			const url = await new Promise<string>((resolve, reject) => {
				const reader = new FileReader();
				reader.onload = () => resolve(String(reader.result));
				reader.onerror = () => reject();
				reader.readAsDataURL(resized);
			});
			if (url.length > 1400000) throw Error();
			setImage(url);
		} catch {
			setError("تعذّرت قراءة الصورة. جرّب صورة JPEG أو PNG أصغر.");
		} finally {
			setBusy(false);
		}
	}
	async function analyze() {
		setBusy(true);
		setError("");
		setEstimate(null);
		try {
			const result = estimateSchema.parse(
				await api("/nutrition/estimate", {
					json: mode === "image" ? { image } : { dish },
				}),
			);
			setEstimate(result);
			setChoices(
				result.items.map((item) => ({
					...item,
					id: crypto.randomUUID(),
					selected: "",
					omit: false,
				})),
			);
		} catch (err) {
			setError(err instanceof Error ? err.message : "تعذّر تحليل الطبق.");
		} finally {
			setBusy(false);
		}
	}
	function update(id: string, patch: Partial<Choice>) {
		setChoices((rows) =>
			rows.map((row) => (row.id === id ? { ...row, ...patch } : row)),
		);
	}
	const included = choices.filter((c) => !c.omit);
	return (
		<section className="lab-card estimate-panel">
			<h2>
				<ScanLine size={23} /> تقدير مكونات طبق
			</h2>
			<div className="segment">
				{(["image", "name"] as const).map((v) => (
					<button
						key={v}
						disabled={busy}
						aria-pressed={mode === v}
						onClick={() => {
							setMode(v);
							setError("");
							setEstimate(null);
						}}
					>
						{v === "image" ? "من صورة" : "من اسم الطبق"}
					</button>
				))}
			</div>
			{mode === "image" ? (
				<>
					<div className="photo-inputs">
						<label>
							<Upload size={17} /> اختيار صورة
							<input
								disabled={busy}
								type="file"
								accept="image/*"
								onChange={(e) => {
									void prepare(e.target.files?.[0]);
									e.target.value = "";
								}}
							/>
						</label>
						<label>
							<Camera size={17} /> تصوير الطبق
							<input
								disabled={busy}
								type="file"
								accept="image/*"
								capture="environment"
								onChange={(e) => {
									void prepare(e.target.files?.[0]);
									e.target.value = "";
								}}
							/>
						</label>
					</div>
					{image && (
						<img
							className="estimate-preview"
							src={image}
							alt="معاينة صورة الطبق قبل الإرسال"
						/>
					)}
				</>
			) : (
				<label>
					اسم الطبق المطلوب
					<input
						value={dish}
						maxLength={180}
						disabled={busy}
						placeholder="مثلاً كبسة دجاج"
						onChange={(e) => {
							setDish(e.target.value);
							setEstimate(null);
						}}
					/>
				</label>
			)}
			<p>
				بعد الإرسال، يقترح OpenAI مكونات ووزنًا تقريبيًا. راجع حجم الحصة والزيت
				المضاف قبل التسجيل.
			</p>
			<button
				type="button"
				className="solid-action"
				disabled={busy || (mode === "image" ? !image : dish.trim().length < 2)}
				onClick={() => void analyze()}
			>
				{busy
					? "جارٍ التجهيز…"
					: mode === "image"
						? "إرسال الصورة إلى OpenAI"
						: "إرسال اسم الطبق إلى OpenAI"}
			</button>
			{error && <p role="alert">{error}</p>}
			{estimate && (
				<div className="estimate-review">
					<h3>{estimate.name || "نتيجة التقدير"}</h3>
					<p>{estimate.note}</p>
					{choices.map((c) => (
						<div className="ingredient-choice" key={c.id}>
							<label>
								<input
									type="checkbox"
									checked={!c.omit}
									onChange={(e) => update(c.id, { omit: !e.target.checked })}
								/>
								{c.label}
							</label>
							{!c.omit && (
								<>
									<label>
										بحث في المرجع
										<input
											value={c.query}
											onChange={(e) =>
												update(c.id, { query: e.target.value, selected: "" })
											}
										/>
									</label>
									<label>
										اختر المكوّن المطابق
										<select
											value={c.selected}
											onChange={(e) =>
												update(c.id, { selected: e.target.value })
											}
										>
											<option value="">اختر من النتائج</option>
											{suggestions(c.query, foods, search).map((f) => (
												<option key={f.id} value={f.id}>
													{f.ar || f.name}
												</option>
											))}
										</select>
									</label>
									<label>
										الوزن التقديري (غ)
										<input
											type="number"
											min=".1"
											max="5000"
											step="any"
											value={c.grams || ""}
											onChange={(e) =>
												update(c.id, { grams: Number(e.target.value) })
											}
										/>
									</label>
								</>
							)}
						</div>
					))}
					{choices.length > 0 && (
						<button
							className="solid-action"
							disabled={
								!included.length ||
								included.some(
									(c) => !c.selected || !(c.grams > 0 && c.grams <= 5000),
								)
							}
							onClick={() => {
								onAdd(
									estimate.name,
									included.map((c) => [c.selected, c.grams]),
								);
								setEstimate(null);
								setImage("");
							}}
						>
							إضافة المكونات المُراجَعة للحاسبة
						</button>
					)}
				</div>
			)}
		</section>
	);
}
