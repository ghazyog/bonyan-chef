import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { visuals } from "../../shared/domain";
import {
	foodReference,
	mealSchema,
	servingFor,
	type Meal,
} from "../../shared/nutrition";
import { amountText, Macros, Plate } from "../components/nutrition-common";
import { api } from "../lib/api";
import { inTelegram } from "../lib/telegram";
import { useApp } from "../state";
import { AdminLogin } from "./AdminLogin";

const plateNames: Record<Meal["visual"], string> = {
	shakshuka: "شكشوكة",
	ful: "فول مدمس",
	koshari: "كشري",
	taameya: "طعمية",
	"lentil-soup": "شوربة عدس",
	molokhia: "ملوخية وأرز",
	"potato-tray": "صينية دجاج وبطاطس",
	"vermicelli-rice": "أرز بالشعرية",
};
const labels = { draft: "مسودة", published: "منشور", archived: "مؤرشف" };
const blank = (): Meal => ({
	id: "",
	ar: "",
	name: "",
	description: "",
	note: "",
	visual: "koshari",
	items: [],
	state: "draft",
	revision: 1,
});
async function checkPhoto(file: File) {
	if (
		!["image/png", "image/webp"].includes(file.type) ||
		file.size > 3 * 1024 * 1024
	)
		throw Error("اختر PNG أو WebP بخلفية شفافة، بحد أقصى 3 ميجا.");
	const bitmap = await createImageBitmap(file);
	try {
		const canvas = document.createElement("canvas");
		canvas.width = 48;
		canvas.height = 48;
		const ctx = canvas.getContext("2d");
		if (!ctx) throw Error("تعذّر قراءة الصورة.");
		ctx.drawImage(bitmap, 0, 0, 48, 48);
		const pixels = ctx.getImageData(0, 0, 48, 48).data;
		let clear = 0,
			solid = 0;
		for (let i = 3; i < pixels.length; i += 4) {
			if (pixels[i] < 16) clear++;
			if (pixels[i] > 200) solid++;
		}
		if (!clear || !solid)
			throw Error("اختر صورة يظهر فيها الطبق مقصوصًا على خلفية شفافة.");
	} finally {
		bitmap.close();
	}
}
function MealEditor({
	original,
	isNew,
	onSaved,
	onClose,
}: {
	original: Meal;
	isNew: boolean;
	onSaved: () => Promise<void>;
	onClose: () => void;
}) {
	const [meal, setMeal] = useState(original),
		[error, setError] = useState(""),
		[busy, setBusy] = useState(false);
	const [photoChosen, setPhotoChosen] = useState(!isNew);
	const portion = servingFor(meal.items);
	const change = <K extends keyof Meal>(key: K, value: Meal[K]) =>
		setMeal((m) => ({ ...m, [key]: value }));
	async function upload(file: File) {
		setBusy(true);
		setError("");
		try {
			await checkPhoto(file);
			const form = new FormData();
			form.set("file", file);
			const { key } = await api<{ key: string }>("/admin/images", { form });
			change("imageKey", key);
			setPhotoChosen(true);
		} catch (e) {
			setError((e as Error).message);
		} finally {
			setBusy(false);
		}
	}
	async function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const parsed = mealSchema.safeParse(meal);
		if (!parsed.success) {
			setError(
				"راجع المعرّف والحقول المطلوبة وأوزان المكونات. اجمع المكوّن المتكرر في سطر واحد.",
			);
			return;
		}
		if (!photoChosen) {
			setError("اختر صورة مطابقة للطبق أو ارفع صورتك من أعلى.");
			return;
		}
		if (meal.state === "published" && !portion) {
			setError("أضف مكونات الحصة قبل النشر.");
			return;
		}
		setBusy(true);
		setError("");
		try {
			await api(isNew ? "/admin/meals" : "/admin/meals/" + meal.id, {
				method: isNew ? "POST" : "PUT",
				json: meal,
			});
			await onSaved();
		} catch (e) {
			setError((e as Error).message);
		} finally {
			setBusy(false);
		}
	}
	const free = Object.keys(foodReference).filter(
		(id) => !meal.items.some((p) => p.food === id),
	);
	return (
		<form className="entry-form admin-editor" onSubmit={submit}>
			<h2>{isNew ? "طبق جديد" : original.ar}</h2>
			<fieldset disabled={busy}>
				<div className="fields-two">
					<label>
						الاسم بالعربية
						<input
							required
							maxLength={180}
							value={meal.ar}
							onChange={(e) => change("ar", e.target.value)}
						/>
					</label>
					<label>
						الاسم بالإنجليزية
						<input
							required
							dir="ltr"
							maxLength={180}
							value={meal.name}
							onChange={(e) => change("name", e.target.value)}
						/>
					</label>
					<label>
						المعرّف في الرابط
						<input
							required
							disabled={!isNew}
							pattern={"[a-z][a-z0-9\\-]{0,59}"}
							dir="ltr"
							value={meal.id}
							onChange={(e) => change("id", e.target.value)}
						/>
					</label>
					<label>
						حالة الدليل
						<select
							value={meal.state}
							onChange={(e) => change("state", e.target.value as Meal["state"])}
						>
							{Object.entries(labels).map(([k, l]) => (
								<option key={k} value={k}>
									{l}
								</option>
							))}
						</select>
					</label>
				</div>
				<label>
					وصف الطبق
					<textarea
						required
						maxLength={2000}
						value={meal.description}
						onChange={(e) => change("description", e.target.value)}
					/>
				</label>
				<label>
					ملاحظات تقدير الحصة
					<textarea
						maxLength={1200}
						value={meal.note}
						onChange={(e) => change("note", e.target.value)}
					/>
				</label>
				<h3>صورة الطبق من أعلى</h3>
				<div className="admin-photo">
					{photoChosen ? <Plate meal={meal} /> : <span />}
					<div>
						<label>
							صورة من الدليل
							<select
								value={
									!photoChosen ? "" : meal.imageKey ? "custom" : meal.visual
								}
								onChange={(e) => {
									setPhotoChosen(true);
									setMeal({
										...meal,
										visual: e.target.value as Meal["visual"],
										imageKey: undefined,
									});
								}}
							>
								<option disabled value="">
									اختر طبقًا مطابقًا
								</option>
								{meal.imageKey && (
									<option value="custom">الصورة المرفوعة</option>
								)}
								{visuals.map((v) => (
									<option key={v} value={v}>
										{plateNames[v]}
									</option>
								))}
							</select>
						</label>
						<label>
							رفع طبق مقصوص بخلفية شفافة
							<input
								type="file"
								accept="image/png,image/webp"
								onChange={(e) => {
									const file = e.target.files?.[0];
									if (file) void upload(file);
									e.target.value = "";
								}}
							/>
						</label>
					</div>
				</div>
				<h3>مكونات حصة مرجعية واحدة</h3>
				<p>
					أدخل الوزن المأكول بالجرام، بما فيه الزيت والملح المستخدمان في الحصة.
				</p>
				{meal.items.map((p, i) => (
					<div className="ingredient-edit" key={i}>
						<label>
							المكوّن
							<select
								value={p.food}
								onChange={(e) =>
									change(
										"items",
										meal.items.map((v, j) =>
											j === i ? { ...v, food: e.target.value } : v,
										),
									)
								}
							>
								{[p.food, ...free].map((k) => (
									<option key={k} value={k}>
										{foodReference[k].ar}
									</option>
								))}
							</select>
						</label>
						<label>
							الوزن (غ)
							<input
								dir="ltr"
								required
								type="number"
								step="any"
								min="0.001"
								max="5000"
								value={p.grams || ""}
								onChange={(e) =>
									change(
										"items",
										meal.items.map((v, j) =>
											j === i ? { ...v, grams: Number(e.target.value) } : v,
										),
									)
								}
							/>
						</label>
						<button
							type="button"
							className="icon-button"
							aria-label={"حذف " + foodReference[p.food].ar}
							onClick={() =>
								change(
									"items",
									meal.items.filter((_, j) => j !== i),
								)
							}
						>
							<Trash2 size={16} />
						</button>
					</div>
				))}
				{free.length > 0 && (
					<button
						type="button"
						className="text-link"
						onClick={() =>
							change("items", [...meal.items, { food: free[0], grams: 0 }])
						}
					>
						<Plus size={16} />
						إضافة مكوّن
					</button>
				)}
				{portion && (
					<div className="preview-totals">
						<h3>
							{amountText(portion.grams)} غ ·{" "}
							{amountText(portion.amounts.kcal, "kcal")} سعرة
						</h3>
						<Macros values={portion.amounts} />
					</div>
				)}
			</fieldset>
			{error && <p role="alert">{error}</p>}
			<div className="action-strip">
				<button disabled={busy} className="solid-action">
					حفظ الطبق
				</button>
				<button type="button" onClick={onClose} disabled={busy}>
					رجوع للقائمة
				</button>
			</div>
		</form>
	);
}
export default function AdminApp() {
	const { session, catalog, refresh } = useApp(),
		[access, setAccess] = useState<boolean | null>(null),
		[meals, setMeals] = useState<Meal[]>([]),
		[editor, setEditor] = useState<Meal | null>(null),
		[message, setMessage] = useState("");
	const load = useCallback(async () => {
		const r = await api<{ meals: Meal[] }>("/admin/meals");
		setMeals(r.meals);
	}, []);
	useEffect(() => {
		if (inTelegram && !session.ready) return;
		void api("/admin/me").then(
			() => setAccess(true),
			() => setAccess(false),
		);
	}, [session.ready]);
	useEffect(() => {
		if (access) void load().catch((e) => setMessage(e.message));
	}, [access, load]);
	if (access === null)
		return <main className="nut-main">جارٍ التحقق من الدخول…</main>;
	if (!access) return <AdminLogin onSignedIn={() => setAccess(true)} />;
	return (
		<main className="nut-main admin-nut">
			<div className="page-title">
				<h1>إدارة دليل التغذية</h1>
				<button
					className="text-link"
					onClick={() =>
						void api("/auth/logout", { json: {} }).then(
							() => setAccess(false),
							(e) => setMessage(e.message),
						)
					}
				>
					تسجيل الخروج
				</button>
			</div>
			{message && (
				<p className="inline-notice" role="status">
					{message}
				</p>
			)}
			{editor ? (
				<MealEditor
					key={editor.id}
					original={editor}
					isNew={!editor.id}
					onClose={() => setEditor(null)}
					onSaved={async () => {
						await load();
						await refresh();
						setEditor(null);
						setMessage("تم حفظ الطبق.");
					}}
				/>
			) : (
				<>
					<button
						className="solid-action"
						onClick={() => {
							setEditor(blank());
							setMessage("");
						}}
					>
						<Plus size={16} />
						إضافة طبق
					</button>
					<div className="admin-meals">
						{meals.map((m) => (
							<button
								key={m.id}
								onClick={() => {
									setEditor(m);
									setMessage("");
								}}
							>
								<Plate meal={m} decorative />
								<strong>{m.ar}</strong>
								<span>{labels[m.state]}</span>
							</button>
						))}
					</div>
					{catalog && (
						<details className="method-panel">
							<summary>هوية الدليل</summary>
							<form
								className="entry-form"
								onSubmit={async (e) => {
									e.preventDefault();
									const f = new FormData(e.currentTarget);
									try {
										await api("/admin/settings", {
											method: "PUT",
											json: { name: f.get("name"), tagline: f.get("tagline") },
										});
										await refresh();
										setMessage("تم حفظ الهوية.");
									} catch (err) {
										setMessage((err as Error).message);
									}
								}}
							>
								<label>
									اسم الدليل
									<input
										required
										name="name"
										maxLength={80}
										defaultValue={catalog.settings.name}
									/>
								</label>
								<label>
									وصف قصير
									<input
										name="tagline"
										maxLength={160}
										defaultValue={catalog.settings.tagline}
									/>
								</label>
								<button className="solid-action">حفظ الهوية</button>
							</form>
						</details>
					)}
				</>
			)}
		</main>
	);
}
