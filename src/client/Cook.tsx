import {
	lazy,
	Suspense,
	useCallback,
	useEffect,
	useReducer,
	useRef,
	useState,
} from "react";
import { Link, useLocation } from "react-router";
import { recipeSchema, type Recipe } from "../shared/domain";
import { cookingReducer, startCooking } from "../shared/cooking";
import { IngredientArt, Icon } from "./App";
import { useApp } from "./state";
import { haptic } from "./lib/telegram";
import type { SceneHandle } from "./scene/KitchenScene";
const Scene = lazy(() => import("./scene/KitchenScene"));
export default function Cook() {
	const location = useLocation(),
		parsed = recipeSchema.safeParse(location.state?.recipe);
	if (!parsed.success)
		return (
			<main>
				<h1>اختر الوصفة وراجع المكونات أولًا.</h1>
				<Link className="bc-button" to="/recommendations">
					اكتشف وجبتي
				</Link>
			</main>
		);
	return (
		<Cooking
			key={location.key}
			recipe={parsed.data}
			mode={location.state?.mode === "ready" ? "ready" : "preview"}
		/>
	);
}
function Cooking({
	recipe,
	mode,
}: {
	recipe: Recipe;
	mode: "ready" | "preview";
}) {
	const [s, dispatch] = useReducer(cookingReducer, undefined, () =>
		startCooking(recipe, mode, crypto.randomUUID()),
	);
	const { catalog, toggleSaved, device, feedback } = useApp();
	const [sound, setSound] = useState(false),
		[notice, setNotice] = useState(""),
		[exportUrl, setExportUrl] = useState(""),
		[ghost, setGhost] = useState<{ x: number; y: number; id: string } | null>(
			null,
		);
	const target = useRef<HTMLDivElement>(null),
		drag = useRef<{ id: string; x: number; y: number; active: boolean } | null>(
			null,
		),
		scene = useRef<SceneHandle | null>(null);
	const onReady = useCallback((h: SceneHandle) => {
			scene.current = h;
		}, []),
		step = s.recipe.steps[s.step],
		final = s.phase === "result";
	useEffect(() => {
		if (s.phase !== "animating") return;
		const sessionId = s.sessionId,
			transaction = s.transaction;
		const timer = setTimeout(
			() => dispatch({ type: "DONE", sessionId, transaction }),
			window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 100 : 850,
		);
		return () => clearTimeout(timer);
	}, [s.phase, s.sessionId, s.transaction]);
	useEffect(
		() => () => {
			if (exportUrl) URL.revokeObjectURL(exportUrl);
		},
		[exportUrl],
	);
	function add(id: string) {
		dispatch({ type: "ADD", id });
		haptic("tap");
		if (sound) {
			const ac = new AudioContext(),
				o = ac.createOscillator(),
				g = ac.createGain();
			o.connect(g);
			g.connect(ac.destination);
			g.gain.setValueAtTime(0.035, ac.currentTime);
			o.frequency.value = 440;
			o.start();
			o.stop(ac.currentTime + 0.07);
			o.onended = () => void ac.close();
		}
	}
	async function download() {
		try {
			if (!scene.current)
				throw new Error("العرض ثلاثي الأبعاد غير متاح للتصدير.");
			const blob = await scene.current.capture();
			const url = URL.createObjectURL(blob);
			setExportUrl(url);
			const a = document.createElement("a");
			a.href = url;
			a.download = `bonyan-chef-${recipe.id}.png`;
			a.click();
			setNotice("الصورة جاهزة. إذا لم يبدأ التنزيل، افتح المعاينة أدناه.");
		} catch (e) {
			setNotice((e as Error).message);
		}
	}
	async function share() {
		if (!exportUrl) return;
		try {
			const blob = await (await fetch(exportUrl)).blob(),
				files = [new File([blob], `${recipe.id}.png`, { type: "image/png" })];
			if (navigator.canShare?.({ files })) await navigator.share({ files });
			else setNotice("المشاركة غير متاحة هنا. افتح الصورة واحفظها من المتصفح.");
		} catch {
			setNotice("لم تكتمل المشاركة. يمكنك تنزيل الصورة.");
		}
	}
	const drawIds = s.added.map((id) => (id === "canned-tomato" ? "tomato" : id));
	return (
		<main className="cooking-page">
			<div className="page-heading">
				<div>
					<h1>{final ? "صُنعت باختياراتك." : recipe.ar}</h1>
					<p>
						{final
							? `${recipe.ar} · معاينة توضيحية للطبق`
							: `${mode === "preview" ? "معاينة بمكونات ناقصة · " : ""}الخطوة ${s.step + 1} من ${recipe.steps.length} · الحركات محاكاة قصيرة`}
					</p>
				</div>
				<div className="toolbar">
					<button aria-pressed={sound} onClick={() => setSound(!sound)}>
						<Icon name="sound" />
						{sound ? "إيقاف الصوت" : "تشغيل الصوت"}
					</button>
					<button
						onClick={() => {
							dispatch({ type: "RESTART", sessionId: crypto.randomUUID() });
							setExportUrl("");
							setNotice("");
						}}
					>
						ابدأ من جديد
					</button>
				</div>
			</div>
			<div className="cooking-layout">
				<section className="scene-column">
					<div
						className={`scene-wrap ${final ? "final" : ""}`}
						ref={target}
						data-testid="cooking-target"
					>
						<Suspense fallback={<p>جارٍ تجهيز المشهد…</p>}>
							<Scene
								recipe={recipe}
								added={drawIds}
								final={final}
								animating={s.phase === "animating"}
								onReady={onReady}
							/>
						</Suspense>
						{!final && (
							<div className="target-label">
								<Icon name="bowl" />
								اسحب المكوّن إلى المقلاة
							</div>
						)}
					</div>
					{final ? (
						<div className="scene-tools">
							<span>اسحب لتدوير الطبق · قرّب لرؤية التفاصيل</span>
							<button onClick={() => scene.current?.reset()}>
								<Icon name="rotate" />
								إعادة الكاميرا
							</button>
						</div>
					) : (
						<progress
							aria-label="تقدم الطبخ"
							value={s.step}
							max={recipe.steps.length}
						/>
					)}
					{!final && (
						<div className="cooking-tray" aria-label="صينية المكونات">
							{recipe.ingredients.map((i) => {
								const ing = catalog!.ingredients.find((x) => x.id === i.id);
								if (!ing) return null;
								return (
									<div
										className={`tray-item ${s.added.includes(i.id) ? "added" : ""}`}
										key={i.id}
									>
										<div
											className="drag-handle"
											onPointerDown={(e) => {
												if (s.phase !== "preparing") return;
												drag.current = {
													id: i.id,
													x: e.clientX,
													y: e.clientY,
													active: false,
												};
												e.currentTarget.setPointerCapture(e.pointerId);
											}}
											onPointerMove={(e) => {
												const d = drag.current;
												if (!d) return;
												if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8)
													d.active = true;
												if (d.active)
													setGhost({ x: e.clientX, y: e.clientY, id: d.id });
											}}
											onPointerUp={(e) => {
												const d = drag.current,
													bounds = target.current?.getBoundingClientRect();
												if (
													d?.active &&
													bounds &&
													e.clientX >= bounds.left &&
													e.clientX <= bounds.right &&
													e.clientY >= bounds.top &&
													e.clientY <= bounds.bottom
												)
													add(d.id);
												drag.current = null;
												setGhost(null);
												e.currentTarget.releasePointerCapture(e.pointerId);
											}}
											onPointerCancel={() => {
												drag.current = null;
												setGhost(null);
											}}
										>
											<IngredientArt visual={ing.visual} />
											<strong>{ing.ar}</strong>
										</div>
										<button
											disabled={
												s.added.includes(i.id) || s.phase !== "preparing"
											}
											onClick={() => add(i.id)}
											aria-label={`أضف ${ing.ar}`}
										>
											{s.added.includes(i.id) ? "أُضيف" : "أضف"}
										</button>
									</div>
								);
							})}
						</div>
					)}
				</section>
				<aside className="step-panel">
					{final ? (
						<>
							<h2>{recipe.ar}</h2>
							<p>
								{mode === "preview"
									? "هذه معاينة. لم تتغيّر مكوناتك الفعلية."
									: "اكتملت محاكاة الطبق. اتبع التعليمات الفعلية عند الطهي."}
							</p>
							<p>
								الإضافات المختارة:{" "}
								{s.optional
									.map(
										(id) => catalog!.ingredients.find((i) => i.id === id)?.ar,
									)
									.join("، ") || "بلا إضافات اختيارية"}
							</p>
							<button className="bc-button" onClick={() => void download()}>
								تنزيل صورة الطبق
							</button>
							<button
								aria-pressed={device.saved.includes(recipe.id)}
								onClick={() => toggleSaved(recipe.id)}
							>
								{device.saved.includes(recipe.id)
									? "إزالة من المحفوظات"
									: "احفظ الوصفة"}
							</button>
							<div className="chips">
								<button
									aria-pressed={device.likes[recipe.id] === "like"}
									onClick={() => feedback(recipe.id, "like")}
								>
									أعجبتني
								</button>
								<button
									aria-pressed={device.likes[recipe.id] === "dislike"}
									onClick={() => feedback(recipe.id, "dislike")}
								>
									ليست لي
								</button>
							</div>
							<Link to="/">حضّر وجبة أخرى</Link>
							{exportUrl && (
								<>
									<a href={exportUrl} target="_blank" rel="noreferrer">
										فتح صورة الطبق
									</a>
									<button onClick={() => void share()}>مشاركة الصورة</button>
								</>
							)}
							<details>
								<summary>تعليمات الطهي الفعلية</summary>
								<ol>
									{recipe.steps.map((x, i) => (
										<li key={i}>{x.instruction}</li>
									))}
								</ol>
							</details>
						</>
					) : (
						<>
							<span className="step-count">
								{s.step + 1} / {recipe.steps.length}
							</span>
							<h2>
								{step.action === "plate"
									? "اللمسة الأخيرة"
									: step.action === "cook"
										? "وقت الطهي"
										: "أضف نكهة جديدة"}
							</h2>
							<p className="step-instruction">{step.instruction}</p>
							<ul>
								{step.inputs.map((id) => (
									<li key={id}>
										{catalog!.ingredients.find((i) => i.id === id)?.ar}{" "}
										{recipe.ingredients.find((i) => i.id === id)?.optional
											? "(اختياري)"
											: ""}{" "}
										{s.added.includes(id) ? "— تمت الإضافة" : ""}
									</li>
								))}
							</ul>
							<button
								className="bc-button"
								disabled={s.phase === "animating"}
								onClick={() => dispatch({ type: "ADVANCE" })}
							>
								{s.phase === "animating"
									? "جارٍ التحضير…"
									: step.action === "plate"
										? "قدّم الطبق"
										: step.action === "cook"
											? "حاكِ الطهي"
											: "الخطوة التالية"}
							</button>
							<small>
								وقت الوصفة الفعلي: {recipe.totalMinutes} دقيقة. المحاكاة لا تدل
								على نضج الطعام.
							</small>
						</>
					)}
					<p role="status">{s.message || notice}</p>
				</aside>
			</div>
			{ghost && (
				<div className="drag-ghost" style={{ left: ghost.x, top: ghost.y }}>
					<IngredientArt
						visual={catalog!.ingredients.find((i) => i.id === ghost.id)!.visual}
					/>
				</div>
			)}
		</main>
	);
}
