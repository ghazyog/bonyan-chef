import { lazy, Suspense, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
	Bookmark,
	GalleryHorizontal,
	LayoutGrid,
	Plus,
	Search,
} from "lucide-react";
import type { Dish } from "./ui/dish-orbit-carousel";
import { useApp } from "../state";
import {
	foodReference,
	plateUrl,
	servingFor,
	type Meal,
} from "../../shared/nutrition";
import {
	amountText,
	CatalogStatus,
	dated,
	Macros,
	Plate,
	useDay,
} from "./nutrition-common";

const Orbit = lazy(() => import("./ui/dish-orbit-carousel"));
const accents = ["#edbd8b", "#c6d6a6", "#efc6b4", "#e9cd7f"];
function normalize(value: string) {
	return value
		.toLowerCase()
		.normalize("NFKC")
		.replace(/[\u064b-\u065f\u0670]/g, "")
		.replace(/[أإآ]/g, "ا")
		.replace(/ى/g, "ي")
		.replace(/ة/g, "ه")
		.trim();
}
export function OrbitMeals({ meals, day, fullscreen = false }: { meals: Meal[]; day: string; fullscreen?: boolean }) {
	const { diary, toggleSaved } = useApp(),
		navigate = useNavigate();
	const dishes = useMemo<Dish[]>(
		() =>
			meals.map((m, i) => {
				const nutrition = servingFor(m.items);
				return {
					id: m.id,
					title: m.name,
					subtitle: m.ar,
					image: plateUrl(m),
					alt: m.ar + " من أعلى",
					label: m.ar,
					chef: nutrition
						? amountText(nutrition.amounts.kcal, "kcal") + " سعرة"
						: "القيم قيد المراجعة",
					description: m.description,
					nutrition: nutrition ?? undefined,
					kitchen: nutrition ? "في الحصة المرجعية" : "",
					saved: diary.saved.includes(m.id),
					ingredients: m.items.map((p) => foodReference[p.food].ar),
					accent: accents[i % accents.length],
				};
			}),
		[meals, diary.saved],
	);
	return (
		<Suspense fallback={<p role="status">جارٍ تحميل عرض الأطباق…</p>}>
			<Orbit
				dishes={dishes}
				height={fullscreen ? "calc(100svh - var(--orbit-header))" : "560px"}
				autoRotate={fullscreen}
				onOrder={(dish) => navigate(dated("/recipes/" + dish.id, day))}
				onSave={(dish) => {
					if (dish.id) toggleSaved(dish.id);
				}}
			/>
		</Suspense>
	);
}
export default function EgyptianMeals({
	savedOnly = false,
}: {
	savedOnly?: boolean;
}) {
	const { catalog, diary, toggleSaved } = useApp(),
		{ day } = useDay();
	const [query, setQuery] = useState(""),
		[sort, setSort] = useState("menu"),
		[display, setDisplay] = useState("grid");
	const records = useMemo(() => {
		const q = normalize(query);
		const meals = (catalog?.meals ?? [])
			.filter(
				(m) =>
					(!savedOnly || diary.saved.includes(m.id)) &&
					normalize(
						[
							m.ar,
							m.name,
							...m.items.map((i) => foodReference[i.food].ar),
						].join(" "),
					).includes(q),
			)
			.map((meal) => ({ meal, portion: servingFor(meal.items) }));
		if (sort === "protein")
			meals.sort(
				(a, b) =>
					(b.portion?.amounts.protein ?? -1) -
					(a.portion?.amounts.protein ?? -1),
			);
		if (sort === "energy")
			meals.sort(
				(a, b) =>
					(a.portion?.amounts.kcal ?? Infinity) -
					(b.portion?.amounts.kcal ?? Infinity),
			);
		return meals;
	}, [catalog, diary.saved, query, sort, savedOnly]);
	return (
		<main className="nut-main library">
			<div className="page-title">
				<div>
					<h1>{savedOnly ? "وجباتي المحفوظة" : "دليل الوجبات المصرية"}</h1>
					<p>
						{savedOnly
							? "أطباقك المفضّلة لسهولة تسجيلها."
							: "قارن القيم التقديرية لكل حصة، ثم اختر الكمية التي أكلتها."}
					</p>
				</div>
				<Link className="text-link" to={dated("/quick-entry", day)}>
					<Plus size={17} />
					إدخال طعام يدويًا
				</Link>
			</div>
			{!savedOnly && <div className="egyptian-atlas-link"><Link className="solid-action" to={dated("/atlas",day)}>استكشف كل المطابخ والمكونات</Link><Link className="text-link" to={dated("/kitchen",day)}>احسب وصفة بالمكونات</Link></div>}
			{!catalog ? (
				<CatalogStatus />
			) : (
				<>
					<div className="catalog-tools">
						<label className="find-meal">
							<Search size={18} />
							<input
								type="search"
								value={query}
								onChange={(e) => setQuery(e.target.value)}
								aria-label="بحث باسم الطبق أو المكوّن"
								placeholder="اسم الطبق أو المكوّن"
							/>
						</label>
						<label className="sort-label">
							الترتيب
							<select value={sort} onChange={(e) => setSort(e.target.value)}>
								<option value="menu">ترتيب الدليل</option>
								<option value="protein">الأعلى بروتينًا للحصة</option>
								<option value="energy">الأقل سعرات للحصة</option>
							</select>
						</label>
						<div
							className="segment layout-switch"
							aria-label="طريقة عرض الوجبات"
						>
							<button
								aria-pressed={display === "grid"}
								onClick={() => setDisplay("grid")}
							>
								<LayoutGrid size={17} />
								قائمة
							</button>
							<button
								aria-pressed={display === "orbit"}
								onClick={() => setDisplay("orbit")}
							>
								<GalleryHorizontal size={17} />
								عارض الأطباق
							</button>
						</div>
					</div>
					{!records.length ? (
						<div className="empty-block">
							<h2>
								{query
									? "لا توجد وجبات تطابق بحثك"
									: savedOnly
										? "لم تحفظ أي طبق بعد"
										: "لا توجد أطباق منشورة"}
							</h2>
							{query ? (
								<button className="text-link" onClick={() => setQuery("")}>
									مسح البحث
								</button>
							) : savedOnly ? (
								<Link className="text-link" to={dated("/meals", day)}>
									تصفّح الدليل
								</Link>
							) : (
								<Link className="text-link" to={dated("/quick-entry", day)}>
									إدخال طعام يدويًا
								</Link>
							)}
						</div>
					) : display === "orbit" ? (
						<OrbitMeals meals={records.map((r) => r.meal)} day={day} />
					) : (
						<div className="plate-grid">
							{records.map(({ meal, portion }, i) => (
								<article className="meal-tile" key={meal.id}>
									<button
										className="icon-button bookmark-tile"
										aria-label={"حفظ " + meal.ar}
										aria-pressed={diary.saved.includes(meal.id)}
										onClick={() => toggleSaved(meal.id)}
									>
										<Bookmark
											size={19}
											fill={
												diary.saved.includes(meal.id) ? "currentColor" : "none"
											}
										/>
									</button>
									<Link
										className="tile-link"
										to={dated("/recipes/" + meal.id, day)}
									>
										<div className="tile-image">
											<Plate meal={meal} decorative eager={i < 8} />
										</div>
										<div className="tile-info">
											<h2>{meal.ar}</h2>
											{portion ? (
												<>
													<p className="tile-energy">
														<bdi>
															{amountText(portion.amounts.kcal, "kcal")}
														</bdi>{" "}
														سعرة{" "}
														<span>· حصة {amountText(portion.grams)} غ</span>
													</p>
													<Macros values={portion.amounts} />
												</>
											) : (
												<p>القيم قيد المراجعة</p>
											)}
										</div>
									</Link>
								</article>
							))}
						</div>
					)}
				</>
			)}
		</main>
	);
}
