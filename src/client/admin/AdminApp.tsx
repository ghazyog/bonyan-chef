import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router";
import { useApp } from "../state";
import { api } from "../lib/api";
import { inTelegram } from "../lib/telegram";
import {
	catalogSchema,
	recipeSchema,
	ingredientSchema,
	type Catalog,
	type Recipe,
} from "../../shared/domain";
import { CatalogEditor } from "./CatalogEditor";
import { AdminLogin } from "./AdminLogin";
const Scene = lazy(() => import("../scene/KitchenScene"));
export default function AdminApp() {
	const { session, refresh } = useApp();
	const [access, setAccess] = useState(false),
		[checking, setChecking] = useState(true),
		[data, setData] = useState<Catalog | null>(null),
		[tab, setTab] = useState("recipes"),
		[editor, setEditor] = useState(""),
		[kind, setKind] = useState<"recipes" | "ingredients">("recipes"),
		[message, setMessage] = useState(""),
		[preview, setPreview] = useState<Recipe | null>(null);
	async function load() {
		const c = catalogSchema.parse(await api("/admin/catalog"));
		setData(c);
	}
	useEffect(() => {
		if (inTelegram && !session.ready) return;
		void api("/admin/me")
			.then(
				() => {
					setAccess(true);
					return load();
				},
				() => setAccess(false),
			)
			.finally(() => setChecking(false));
	}, [session.ready]);
	async function save(state?: "draft" | "published" | "archived") {
		try {
			if (!navigator.onLine) throw new Error("تحتاج الإدارة اتصالًا بالإنترنت.");
			const raw = JSON.parse(editor);
			if (state) raw.state = state;
			const parsed =
				kind === "recipes"
					? recipeSchema.parse(raw)
					: ingredientSchema.parse(raw);
			await api(`/admin/${kind}/${parsed.id}`, { method: "PUT", json: parsed });
			setEditor("");
			setPreview(null);
			await load();
			await refresh();
			setMessage("تم الحفظ.");
		} catch (e) {
			setMessage((e as Error).message);
		}
	}
	if (checking) return <main>جارٍ التحقق من الدخول…</main>;
	if (!access)
		return (
			<AdminLogin
				onSignedIn={() => {
					setAccess(true);
					void load();
				}}
			/>
		);
	return (
		<main className="admin-shell">
			<aside>
				<h2>إدارة المطبخ</h2>
				{[
					["recipes", "الوصفات"],
					["ingredients", "المكونات والبدائل"],
					["settings", "الهوية"],
				].map(([id, label]) => (
					<button
						key={id}
						aria-current={tab === id ? "page" : undefined}
						onClick={() => {
							setTab(id);
							setEditor("");
							setPreview(null);
						}}
					>
						{label}
					</button>
				))}
				<button
					onClick={() =>
						void api("/auth/logout", { json: {} }).then(() => setAccess(false))
					}
				>
					تسجيل الخروج
				</button>
				<Link to="/">العودة إلى التطبيق</Link>
			</aside>
			<section>
				<h1>
					{tab === "recipes"
						? "وصفات المطبخ"
						: tab === "ingredients"
							? "المكونات وأسماؤها"
							: "هوية التطبيق"}
				</h1>
				{!data ? (
					<p>جارٍ التحميل…</p>
				) : (
					<>
						<p>
							{data.recipes.length} وصفات ·{" "}
							{data.recipes.filter((r) => r.state === "published").length}{" "}
							منشورة · {data.ingredients.length} مكونات
						</p>
						{tab === "settings" ? (
							<form
								onSubmit={(e) => {
									e.preventDefault();
									const f = new FormData(e.currentTarget);
									void api("/admin/settings", {
										method: "PUT",
										json: { name: f.get("name"), tagline: f.get("tagline") },
									}).then(
										() => {
											setMessage("تم الحفظ");
											void refresh();
										},
										(e) => setMessage(e.message),
									);
								}}
							>
								<label>
									الاسم
									<input
										name="name"
										defaultValue={data.settings.name}
										required
										maxLength={80}
									/>
								</label>
								<label>
									الشعار النصي
									<input name="tagline" defaultValue={data.settings.tagline} />
								</label>
								<button className="bc-button">حفظ الهوية</button>
							</form>
						) : (
							<>
								<button
									className="bc-button"
									onClick={() => {
										const k = tab as typeof kind;
										setKind(k);
										const source =
											k === "recipes"
												? {
														...data.recipes[0],
														id: "new-recipe",
														ar: "وصفة جديدة",
														state: "draft",
														revision: 1,
													}
												: {
														...data.ingredients[0],
														id: "new-ingredient",
														ar: "مكوّن جديد",
														aliases: [],
													};
										setEditor(JSON.stringify(source, null, 2));
									}}
								>
									إضافة {tab === "recipes" ? "وصفة" : "مكوّن"}
								</button>
								<div className="admin-list">
									{(tab === "recipes" ? data.recipes : data.ingredients).map(
										(item) => (
											<div key={item.id}>
												<strong>{item.ar}</strong>
												<span>{"state" in item ? item.state : item.name}</span>
												<button
													onClick={() => {
														setKind(tab as typeof kind);
														setEditor(JSON.stringify(item, null, 2));
														setPreview(null);
													}}
												>
													تعديل {item.ar}
												</button>
											</div>
										),
									)}
								</div>
								{editor && (
									<section className="editor">
										<h2>تحرير {kind === "recipes" ? "الوصفة" : "المكوّن"}</h2>
										<p>
											عدّل الأسماء والكميات والخطوات والبدائل. معرّف العرض ثلاثي
											الأبعاد يجب أن يكون من القوالب المدعومة.
										</p>
										<CatalogEditor
											value={editor}
											kind={kind}
											onChange={setEditor}
											ingredients={data.ingredients}
										/>
										{kind === "recipes" && (
											<label>
												صورة الغلاف
												<input
													type="file"
													accept="image/png,image/jpeg,image/webp"
													onChange={async (e) => {
														try {
															const f = e.target.files?.[0];
															if (!f) return;
															const form = new FormData();
															form.set("file", f);
															const result = await api<{ key: string }>(
																"/admin/images",
																{ form },
															);
															setEditor(
																JSON.stringify(
																	{ ...JSON.parse(editor), cover: result.key },
																	null,
																	2,
																),
															);
														} catch (e) {
															setMessage((e as Error).message);
														}
													}}
												/>
											</label>
										)}
										<div className="toolbar">
											<button
												className="bc-button"
												onClick={() =>
													void save(kind === "recipes" ? "draft" : undefined)
												}
											>
												حفظ {kind === "recipes" ? "مسودة" : ""}
											</button>
											{kind === "recipes" && (
												<>
													<button
														onClick={() => {
															try {
																setPreview(
																	recipeSchema.parse(JSON.parse(editor)),
																);
															} catch {
																setMessage("راجع بيانات الوصفة قبل المعاينة.");
															}
														}}
													>
														معاينة الطبق
													</button>
													<button onClick={() => void save("published")}>
														نشر في التطبيق
													</button>
													<button onClick={() => void save("archived")}>
														أرشفة
													</button>
												</>
											)}
										</div>
										{preview && (
											<div className="scene-wrap">
												<Suspense fallback={<p>جارٍ التحميل…</p>}>
													<Scene
														recipe={preview}
														added={preview.ingredients
															.filter((i) => !i.optional)
															.map((i) => i.id)}
														final
														animating={false}
													/>
												</Suspense>
											</div>
										)}
									</section>
								)}
							</>
						)}
					</>
				)}
				<p role="status">{message}</p>
			</section>
		</main>
	);
}
