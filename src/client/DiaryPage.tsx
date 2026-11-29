import { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
	ArrowLeft,
	Camera,
	ArrowUpLeft,
	Target,
	ClipboardList,
	Pencil,
	Plus,
	SlidersHorizontal,
	Utensils,
} from "lucide-react";
import {
	goalFor,
	macroKeys,
	mealTypes,
	nutrientLabels,
	offsetDay,
	scaleValues,
	servingFor,
	totalsFor,
} from "../shared/nutrition";
import { platePhoto } from "./lib/plate-photos";
import { useApp } from "./state";
import {
	amountText,
	dated,
	dayText,
	NutrientTable,
	Plate,
	useDay,
} from "./components/nutrition-common";

import {
	Card,
	CardTitle,
	Gauge,
	StatCard,
	ViewHead,
} from "./components/ui/fernly-project-dashboard";

export default function DiaryPage() {
	const { diary, catalog, notice, setNotice } = useApp(),
		select = useDay();
	const { day, today } = select;
	const navigate = useNavigate();
	const entries = diary.entries.filter((e) => e.date === day),
		totals = totalsFor(entries),
		goals = goalFor(diary.goals, day);
	const featured =
		catalog?.meals.find((m) => m.id === "potato-tray" && m.items.length) ??
		catalog?.meals.find((m) => m.items.length);
	const serving = featured && servingFor(featured.items);
	const difference = goals ? goals.kcal - totals.kcal : 0;
	const days = Array.from({ length: 7 }, (_, i) => offsetDay(day, i - 6));
	const week = days.map((date) => {
		const records = diary.entries.filter((e) => e.date === date);
		return { date, count: records.length, total: totalsFor(records) };
	});
	const [weekMetric, setWeekMetric] = useState<"kcal" | "protein">("kcal");
	const max = Math.max(1, ...week.map((d) => d.total[weekMetric]));
	const progress = goals?.kcal ? Math.min(totals.kcal, goals.kcal) : 0;
	const goalLabel = goals ? "تعديل أهدافي" : "ضبط أهدافي";
	return (
		<main className="fy-diary">
			<ViewHead
				title="يومي الغذائي"
				id="diary-heading"
				sub={dayText(day, {
					weekday: "long",
					day: "numeric",
					month: "long",
					year: "numeric",
				})}
			>
				<Link className="fy-action fy-primary" to={dated("/meals", day)}>
					<Plus size={18} />
					تسجيل وجبة
				</Link>
				<Link className="fy-action fy-ghost" to={dated("/goals", day)}>
					<SlidersHorizontal size={17} />
					{goalLabel}
				</Link>
			</ViewHead>
			{notice && (
				<div className="inline-notice" role="status">
					<span>{notice}</span>
					<button type="button" onClick={() => setNotice("")}>
						إغلاق الرسالة
					</button>
				</div>
			)}
			<div className="fy-grid">
				{(["kcal", ...macroKeys] as const).map((key, i) => {
					const unit = key === "kcal" ? "سعرة" : "غ";
					const note = goals
						? "الهدف " + amountText(goals[key], key) + " " + unit
						: unit + " مسجّلة اليوم";
					return (
						<StatCard
							key={key}
							area={"s" + (i + 1)}
							hero={!i}
							title={nutrientLabels[key]}
							value={totals[key]}
							exactValue={amountText(totals[key], key)}
							note={note}
							actionLabel={"تفاصيل " + nutrientLabels[key]}
							onOpen={() => {
								const panel =
									document.querySelector<HTMLDetailsElement>("#daily-values");
								if (panel) {
									panel.open = true;
									panel.scrollIntoView({ block: "center" });
								}
							}}
						/>
					);
				})}
				<Card area="an" className="fy-history">
					<CardTitle>آخر ٧ أيام</CardTitle>
					<div className="segment small">
						{(["kcal", "protein"] as const).map((key) => (
							<button
								key={key}
								aria-pressed={weekMetric === key}
								onClick={() => setWeekMetric(key)}
							>
								{nutrientLabels[key]}
							</button>
						))}
					</div>
					<div className="week-chart fy-week">
						{week.map((d) => (
							<button
								key={d.date}
								onClick={() => select.setDay(d.date)}
								aria-current={d.date === day ? "date" : undefined}
								aria-label={
									dayText(d.date) +
									"، " +
									(d.count
										? amountText(d.total[weekMetric], weekMetric) +
											(weekMetric === "kcal" ? " سعرة" : " غ بروتين")
										: "بدون وجبات مسجلة")
								}
							>
								<bdi>
									{d.count ? amountText(d.total[weekMetric], weekMetric) : "—"}
								</bdi>
								<span className="bar-space">
									<i
										className={d.count ? "" : "fy-hatch"}
										style={{ height: (d.total[weekMetric] / max) * 100 + "%" }}
									/>
								</span>
								<small>{dayText(d.date, { weekday: "short" })}</small>
							</button>
						))}
					</div>
					<p className="week-note">
						{week.filter((d) => d.count).length} من 7 أيام فيها وجبات مسجّلة
					</p>
				</Card>
				<Card area="re" className="fy-pick">
					<CardTitle>من مطبخ بنيان</CardTitle>
					{featured && serving ? (
						<>
							<Plate meal={featured} decorative eager />
							<strong>{featured.ar}</strong>
							<small>
								{amountText(serving.amounts.protein)} غ بروتين في الحصة
							</small>
							<Link
								className="fy-action fy-primary"
								to={dated("/recipes/" + featured.id, day)}
							>
								عرض الحصة <ArrowLeft size={15} />
							</Link>
						</>
					) : (
						<Link to={dated("/meals", day)}>اختيار طبق</Link>
					)}
				</Card>
				<div className="fy-side">
					<Card area="pr" className="fy-grow">
						<div className="fy-section-head">
							<CardTitle>وجبات مصرية</CardTitle>
							<Link aria-label="كل الوجبات المصرية" to={dated("/meals", day)}>
								<ArrowUpLeft size={19} />
							</Link>
						</div>
						<ul className="fy-meal-list">
							{catalog?.meals.slice(0, 4).map((item) => {
								const serving = servingFor(item.items);
								return (
									<li key={item.id}>
										<Link to={dated("/recipes/" + item.id, day)}>
											<Plate meal={item} decorative />
											<span>
												<b>{item.ar}</b>
												<small>
													{serving
														? amountText(serving.amounts.kcal, "kcal") +
															" سعرة للحصة"
														: "عرض الطبق"}
												</small>
											</span>
										</Link>
									</li>
								);
							})}
						</ul>
					</Card>
					<Card area="tr" className="fy-swirl fy-scan">
						<Camera size={25} />
						<CardTitle>سجّل طبقك بالصورة</CardTitle>
						<p>صوّر الوجبة، ثم راجع المكوّنات وأوزانها.</p>
						<Link className="fy-action" to={"/kitchen?scan=1&date=" + day}>
							افتح الكاميرا <ArrowLeft size={16} />
						</Link>
					</Card>
				</div>
				<Card area="tm" className="fy-journal">
					<div className="fy-section-head">
						<CardTitle id="journal-title">سجل الوجبات</CardTitle>
						<span>{entries.length} وجبات</span>
					</div>
					{entries.length === 0 ? (
						<div className="empty-log">
							<ClipboardList size={29} />
							<div>
								<h3>
									{day === today
										? "سجّل أول وجبة اليوم"
										: "السجل فارغ لهذا اليوم"}
								</h3>
								<p>
									اختر طبقًا من الدليل، أو أدخل القيم المكتوبة على عبوة طعامك.
								</p>
							</div>
						</div>
					) : (
						(Object.keys(mealTypes) as (keyof typeof mealTypes)[]).map(
							(type) => {
								const group = entries.filter((e) => e.type === type);
								if (!group.length) return null;
								return (
									<div className="log-group" key={type}>
										<h3>{mealTypes[type]}</h3>
										{group.map((entry) => {
											const v = scaleValues(
												entry.base,
												entry.grams / entry.baseGrams,
											);
											return (
												<div className="log-row" key={entry.id}>
													<div className="log-thumb">
														{entry.visual ? (
															<Plate
																meal={{
																	ar: entry.name,
																	visual: entry.visual,
																	imageKey: entry.imageKey,
																}}
																decorative
															/>
														) : entry.photoRecipeId &&
															platePhoto(entry.photoRecipeId) ? (
															<img
																src={platePhoto(entry.photoRecipeId)}
																width={38}
																height={38}
																alt=""
															/>
														) : (
															<Utensils size={22} />
														)}
													</div>
													<div className="log-info">
														<strong>{entry.name}</strong>
														<span>
															{amountText(entry.grams)} غ ·{" "}
															{amountText(v.protein)} غ بروتين
														</span>
													</div>
													<b>
														{amountText(v.kcal, "kcal")} <small>سعرة</small>
													</b>
													<Link
														className="icon-button"
														aria-label={"تعديل " + entry.name}
														to={dated("/entries/" + entry.id, day)}
													>
														<Pencil size={17} />
													</Link>
												</div>
											);
										})}
									</div>
								);
							},
						)
					)}
					<div className="journal-links">
						<Link className="text-link" to={dated("/quick-entry", day)}>
							<Plus size={16} />
							إدخال طعام يدويًا
						</Link>
					</div>
				</Card>
				<Card area="pg" className="fy-progress">
					<CardTitle>هدف السعرات</CardTitle>
					<Gauge
						caption={goals ? "من هدف اليوم" : "حدّد هدفك اليومي"}
						stats={{
							total: goals?.kcal || 1,
							ended: progress,
							running: 0,
							pending: (goals?.kcal || 1) - progress,
						}}
					/>
					<p>
						{goals
							? (difference >= 0 ? "المتبقي " : "فوق الهدف بـ ") +
								amountText(Math.abs(difference), "kcal") +
								" سعرة"
							: "أضف هدف السعرات والماكروز لمتابعة تقدّمك."}
					</p>
					<button
						type="button"
						className="fy-inline-link"
						onClick={() => navigate(dated("/goals", day))}
					>
						<Target size={14} /> أهداف السعرات والماكروز
					</button>
				</Card>
			</div>
			<details id="daily-values" className="fy-nutrients">
				<summary>كل قيم اليوم الغذائية</summary>
				<NutrientTable values={totals} />
			</details>
		</main>
	);
}
