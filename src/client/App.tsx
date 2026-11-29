import { Fragment, lazy, Suspense, useEffect, useState } from "react";
import {
	Link,
	Navigate,
	NavLink,
	Route,
	Routes,
	useLocation,
	useParams,
} from "react-router";
import { Bookmark, BookOpen, CalendarDays, Target, ChefHat, Globe, House } from "lucide-react";
import { useApp } from "./state";
import { bindBackButton } from "./lib/telegram";
import { useInstall } from "./lib/install";
const DiaryPage = lazy(() => import("./DiaryPage"));
const NutritionWorkspace = lazy(() => import("./NutritionWorkspace"));
import { dated, useDay } from "./components/nutrition-common";
const Welcome = lazy(() => import("./Welcome"));
const Atlas = lazy(() => import("./WorldLibrary"));
const Kitchen = lazy(() => import("./KitchenPage"));
const Meals = lazy(() => import("./components/egyptian-meals"));
const Detail = lazy(() => import("./MealDetail"));
const Goals = lazy(() =>
	import("./DiaryForms").then((m) => ({ default: m.GoalsPage })),
);
const EntryForm = lazy(() =>
	import("./DiaryForms").then((m) => ({ default: m.EntryPage })),
);
const Admin = lazy(() => import("./admin/AdminApp"));
function OfflineControls() {
	const [message, setMessage] = useState(""),
		[busy, setBusy] = useState(false),
		[update, setUpdate] = useState<ServiceWorker | null>(null);
	const { mode, install } = useInstall();
	useEffect(() => {
		if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
		const events = new AbortController();
		void navigator.serviceWorker.ready
			.then((reg) => {
				if (events.signal.aborted) return;
				const check = () => {
					if (reg.active && navigator.serviceWorker.controller)
						setUpdate(reg.waiting);
				};
				const watch = () =>
					reg.installing?.addEventListener("statechange", check, {
						signal: events.signal,
					});
				check();
				watch();
				reg.addEventListener("updatefound", watch, { signal: events.signal });
			})
			.catch(() => {});
		return () => events.abort();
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
				`تم تجهيز الوجبات دون اتصال · ${((result.bytes ?? 0) / 1024 / 1024).toFixed(1)} MB`,
			);
		} catch (e) {
			setMessage((e as Error).message);
		} finally {
			setBusy(false);
		}
	}
	return (
		<div className="offline-controls">
			{import.meta.env.PROD && (
				<button onClick={prepare} disabled={busy}>
					{busy ? "جارٍ تجهيز الحزمة…" : "جهّز الوجبات دون اتصال"}
				</button>
			)}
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

function PreviousRoute() {
	const { id } = useParams(),
		{ day } = useDay();
	return <Navigate replace to={dated(id ? "/recipes/" + id : "/meals", day)} />;
}
export function App() {
	const { offline, storageError, catalog } = useApp(),
		location = useLocation(),
		{ day } = useDay();
	useEffect(
		() => bindBackButton(location.pathname !== "/", () => history.back()),
		[location.pathname],
	);
	useEffect(() => {
		window.scrollTo(0, 0);
	}, [location.pathname]);
	const title = catalog?.settings.name || "تغذية بنيان";
	useEffect(() => {
		document.title = title;
	}, [title]);
	const welcome = location.pathname === "/" && !new URLSearchParams(location.search).has("date");
	const inWorkspace = !welcome && !location.pathname.startsWith("/admin");
	const Frame = inWorkspace ? NutritionWorkspace : Fragment;
	return (
		<div className={"bc-app nut-app " + (welcome ? "welcome-shell" : inWorkspace ? "workspace-shell" : "dashboard-shell")} dir="rtl">
			<a className="skip-nav" href="#content-start">
				تخطَّ إلى المحتوى
			</a>
			{!inWorkspace && <header className="nut-header">
				<div className="header-inner">
					<Link className="nut-brand" to="/" aria-label={title}>
						<img
							src="/brand/logos/mark-color.svg"
							alt=""
							width="43"
							height="43"
						/>
						<span>
							<b>بنيان</b>
							<small lang="en">Nutrition</small>
						</span>
					</Link>
					<nav aria-label="القائمة الرئيسية">
						{[
							{ to: "/", name: "الرئيسية", icon: House },
							{ to: "/diary", name: "يومي", icon: CalendarDays },
							{ to: "/atlas", name: "أطلس الطعام", icon: Globe },
							{ to: "/kitchen", name: "مطبخي", icon: ChefHat },
							{ to: "/meals", name: "الوجبات", icon: BookOpen },
							{ to: "/saved", name: "المحفوظات", icon: Bookmark },
							{ to: "/goals", name: "أهدافي", icon: Target },
						].map(({ to, name, icon: Icon }) => (
							<NavLink key={to} end to={to === "/" ? "/" : dated(to, day)}>
								<Icon size={17} />
								{name}
							</NavLink>
						))}
					</nav>
				</div>
			</header>}
			<Suspense fallback={<p role="status">جارٍ تحميل بنيان…</p>}><Frame>
			{offline && (
				<p className="banner" role="status">
					تتصفّح دون اتصال. يمكنك تسجيل وجباتك على هذا الجهاز.
				</p>
			)}
			{storageError && (
				<div className="banner" role="alert">
					{storageError}
				</div>
			)}
			<div id="content-start" tabIndex={-1}>
				<Suspense
					fallback={
						<main className="nut-main" role="status">
							جارٍ التحميل…
						</main>
					}
				>
					<Routes>
						<Route path="/" element={welcome ? <Welcome/> : <DiaryPage/>} />
						<Route path="/diary" element={<DiaryPage/>}/>
						<Route path="/atlas" element={<Atlas/>}/>
						<Route path="/kitchen/:id?" element={<Kitchen/>}/>
						<Route path="/meals" element={<Meals key="all" />} />
						<Route path="/saved" element={<Meals savedOnly key="saved" />} />
						<Route path="/recipes/:id" element={<Detail />} />
						<Route path="/goals" element={<Goals />} />
						<Route path="/entries/:id" element={<EntryForm />} />
						<Route path="/quick-entry" element={<EntryForm />} />
						<Route path="/admin/*" element={<Admin />} />
						<Route path="/recommendations" element={<PreviousRoute />} />
						<Route path="/cook/:id" element={<PreviousRoute />} />
						<Route
							path="*"
							element={
								<main className="nut-main">
									<h1>الصفحة غير موجودة</h1>
									<Link className="text-link" to="/diary">
										العودة إلى يومي
									</Link>
								</main>
							}
						/>
					</Routes>
				</Suspense>
			</div>
			<footer className="nut-footer">
				<div>
					<strong>{title}</strong>
					<p>سجلّك وأهدافك محفوظة في متصفحك على هذا الجهاز.</p>
				</div>
				<OfflineControls />
				<Link to="/admin">إدارة الدليل</Link>
			</footer>
			</Frame></Suspense>
		</div>
	);
}
