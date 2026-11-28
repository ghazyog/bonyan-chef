import { lazy, Suspense, useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router";
import { useApp } from "./state";
import { bindBackButton } from "./lib/telegram";
import { useInstall } from "./lib/install";
import { PantryPage, Recommendations, Review, Saved } from "./KitchenPages";
const Cook = lazy(() => import("./Cook"));
const EgyptianMeals = lazy(() => import("./components/egyptian-meals"));
const Admin = lazy(() => import("./admin/AdminApp"));
const iconMarkup=import.meta.glob('./icons/*.svg',{query:'?raw',import:'default',eager:true}) as Record<string,string>;
export function Icon({name}:{name:string}){return <span className="icon" aria-hidden="true" dangerouslySetInnerHTML={{__html:iconMarkup[`./icons/${name}.svg`]??''}}/>;}
export function IngredientArt({ visual }: { visual: string }) {
	return (
		<img
			className="ingredient-art"
			src={`/brand/ingredients/${visual === "spice" ? "rice" : visual === "water" ? "oil" : visual}.svg`}
			alt=""
		/>
	);
}
export const unitLabels: Record<string, string> = {
	g: "غ",
	kg: "كغ",
	ml: "مل",
	l: "لتر",
	tsp: "ملعقة صغيرة",
	tbsp: "ملعقة كبيرة",
	piece: "حبة",
};
export const equipmentLabels: Record<string, string> = {
	stove: "موقد",
	pan: "مقلاة",
	pot: "قدر",
	oven: "فرن",
	blender: "خلاط",
};
export const statusLabels: Record<string, string> = {
	ready: "جاهزة بالمكونات",
	check: "راجع الكميات",
	missing: "تحتاج إضافات",
	available: "متوفر",
	unknown: "كمية غير معروفة",
	short: "الكمية لا تكفي",
};
function OfflineControls() {
	const [message, setMessage] = useState(""),
		[busy, setBusy] = useState(false),
		[update, setUpdate] = useState<ServiceWorker | null>(null);
	const { mode, install } = useInstall();
	useEffect(() => {
		if (!("serviceWorker" in navigator)) return;
		void navigator.serviceWorker.getRegistration().then((reg) => {
			if (reg?.waiting) setUpdate(reg.waiting);
			if (reg)
				reg.addEventListener("updatefound", () => {
					reg.installing?.addEventListener("statechange", () => {
						if (reg.waiting) setUpdate(reg.waiting);
					});
				});
		});
	}, []);
	async function prepare() {
		setBusy(true);
		try {
			if (!("serviceWorker" in navigator))
				throw new Error("المتصفح لا يدعم الحفظ دون اتصال.");
			const reg = await navigator.serviceWorker.getRegistration();
			if (!reg?.active)
				throw new Error("الحفظ دون اتصال متاح في النسخة المبنية من التطبيق.");
			const channel = new MessageChannel();
			const result = await new Promise<{
				ok: boolean;
				bytes?: number;
				error?: string;
			}>((resolve, reject) => {
				const timeout = setTimeout(
					() => reject(new Error("انتهت المهلة. أعد المحاولة.")),
					90000,
				);
				channel.port1.onmessage = (e) => {
					clearTimeout(timeout);
					resolve(e.data);
				};
				reg.active!.postMessage({ type: "PREPARE_OFFLINE" }, [channel.port2]);
			});
			if (!result.ok) throw new Error(result.error);
			setMessage(
				`تم تجهيز الطبخ دون اتصال · ${((result.bytes ?? 0) / 1024 / 1024).toFixed(1)} MB`,
			);
		} catch (e) {
			setMessage((e as Error).message);
		} finally {
			setBusy(false);
		}
	}
	return (
		<div className="offline-controls">
			<button onClick={prepare} disabled={busy}>
				{busy ? "جارٍ تجهيز الحزمة…" : "جهّز الطبخ دون اتصال"}
			</button>
			{mode && (
				<button
					onClick={() => {
						if (mode === "ios")
							setMessage("من قائمة المشاركة اختر إضافة إلى الشاشة الرئيسية.");
						else void install();
					}}
				>
					ثبّت التطبيق
				</button>
			)}
			{update && (
				<button
					onClick={() => {
						update.postMessage({ type: "ACTIVATE" });
						navigator.serviceWorker.addEventListener(
							"controllerchange",
							() => location.reload(),
							{ once: true },
						);
					}}
				>
					تحديث التطبيق الآن
				</button>
			)}
			<span role="status">{message}</span>
		</div>
	);
}
export function App() {
	const { catalog, error, refresh, offline } = useApp(),
		location = useLocation();
	const cooking = location.pathname.startsWith("/cook/");
	useEffect(
		() => bindBackButton(location.pathname !== "/", () => history.back()),
		[location.pathname],
	);
	useEffect(() => {
		window.scrollTo(0, 0);
	}, [location.pathname]);
	return (
		<div className="bc-app">
			<header className="site-header">
				<Link to="/" aria-label="بنيان شيف — مطبخي">
					<img
						className="logo"
						src="/brand/logos/logo-color.svg"
						alt="Bonyan Chef"
					/>
				</Link>
				<nav aria-label="القائمة الرئيسية">
					<NavLink to="/" end>
						مطبخي
					</NavLink>
					<NavLink to="/recommendations">وصفاتي المقترحة</NavLink>
					<NavLink to="/meals">الوجبات المصرية</NavLink>
					<NavLink to="/saved">
						<Icon name="bookmark" />
						المحفوظات
					</NavLink>
				</nav>
				<Link className="admin-link" to="/admin">
					لوحة الإدارة
				</Link>
			</header>
			{offline && (
				<p className="banner">
					نسخة محفوظة دون اتصال · آخر تحديث{" "}
					{catalog ? new Date(catalog.refreshedAt).toLocaleString("ar-EG") : ""}
				</p>
			)}
			{error && (
				<div className="banner" role="alert">
					{error}
					<button onClick={() => void refresh()}>أعد المحاولة</button>
				</div>
			)}
			{!catalog ? (
				<main className="loading" aria-live="polite">
					{error ? "الوصفات غير متاحة حاليًا" : "جارٍ تجهيز مطبخك…"}
				</main>
			) : (
				<Suspense
					fallback={<main className="loading">جارٍ تجهيز أدوات المطبخ…</main>}
				>
					<Routes>
						<Route path="/" element={<PantryPage />} />
						<Route path="/recommendations" element={<Recommendations />} />
						<Route path="/meals" element={<EgyptianMeals />} />
						<Route path="/recipes/:id" element={<Review />} />
						<Route path="/cook/:id" element={<Cook />} />
						<Route path="/saved" element={<Saved />} />
						<Route path="/admin/*" element={<Admin />} />
						<Route
							path="*"
							element={
								<main>
									<h1>الصفحة غير موجودة</h1>
									<Link to="/">العودة للمطبخ</Link>
								</main>
							}
						/>
					</Routes>
				</Suspense>
			)}
			<footer>
				<img src="/brand/logos/mark-color.svg" alt="" />
				<span>بنيان شيف · ابنِ وجبتك القادمة.</span>
				{!cooking && <OfflineControls />}
				<small>المشهد محاكاة توضيحية. اتبع تعليمات الطهي الفعلية.</small>
			</footer>
		</div>
	);
}
