import { useEffect, useState } from "react";
import {
	ArrowLeft,
	ChevronLeft,
	ChevronRight,
	CalendarDays,
	Utensils,
} from "lucide-react";
import { Link, useSearchParams } from "react-router";
import {
	dateKey,
	isDay,
	macroKeys,
	nutrientLabels,
	offsetDay,
	plateUrl,
	unitOf,
	type Meal,
	type Nutrient,
	type Values,
} from "../../shared/nutrition";
import { useApp } from "../state";

const integer = new Intl.NumberFormat("ar-EG-u-nu-latn", {
	maximumFractionDigits: 0,
});
const decimal = new Intl.NumberFormat("ar-EG-u-nu-latn", {
	maximumFractionDigits: 1,
});
export const amountText = (value: number | null, key: Nutrient = "protein") =>
	value === null
		? "—"
		: (key === "kcal" || key === "sodium" ? integer : decimal).format(value);
export const dayText = (
	day: string,
	options: Intl.DateTimeFormatOptions = {
		weekday: "long",
		day: "numeric",
		month: "long",
	},
) =>
	new Intl.DateTimeFormat("ar-EG-u-ca-gregory", options).format(
		new Date(day + "T12:00:00"),
	);
export const dated = (url: string, day: string) =>
	day === dateKey() ? url : url + "?date=" + day;
export function useDay() {
	const [params, setParams] = useSearchParams();
	const [today, setToday] = useState(() => dateKey());
	useEffect(() => {
		const timer = setInterval(() => setToday(dateKey()), 30000);
		return () => clearInterval(timer);
	}, []);
	const raw = params.get("date") ?? "";
	const day = isDay(raw) && raw <= today ? raw : today;
	return {
		day,
		today,
		setDay: (value: string) => {
			if (!isDay(value) || value > today) return;
			const next = new URLSearchParams(params);
			if (value === today) next.delete("date");
			else next.set("date", value);
			setParams(next);
		},
	};
}
export function DayControl({ day, today, setDay }: ReturnType<typeof useDay>) {
	return (
		<div className="day-control">
			<button
				type="button"
				className="icon-button"
				aria-label="اليوم السابق"
				onClick={() => setDay(offsetDay(day, -1))}
			>
				<ChevronRight />
			</button>
			<label className="date-trigger">
				<CalendarDays size={17} />
				<span>
					{day === today ? "اليوم، " : ""}
					{dayText(day, { day: "numeric", month: "long" })}
				</span>
				<input
					aria-label="اختيار تاريخ السجل"
					type="date"
					value={day}
					max={today}
					onChange={(e) => setDay(e.target.value)}
				/>
			</label>
			<button
				type="button"
				className="icon-button"
				aria-label="اليوم التالي"
				disabled={day >= today}
				onClick={() => setDay(offsetDay(day, 1))}
			>
				<ChevronLeft />
			</button>
		</div>
	);
}
export function Plate({
	meal,
	decorative = false,
	eager = false,
}: {
	meal: Pick<Meal, "ar" | "visual" | "imageKey">;
	decorative?: boolean;
	eager?: boolean;
}) {
	const src = plateUrl(meal);
	const [failed, setFailed] = useState("");
	if (failed === src)
		return (
			<span
				className="plate-unavailable"
				role={decorative ? undefined : "img"}
				aria-label={decorative ? undefined : "صورة الطبق غير متاحة"}
			>
				<Utensils aria-hidden="true" />
			</span>
		);
	return (
		<img
			className={"nut-plate" + (meal.imageKey ? " uploaded" : "")}
			src={src}
			alt={decorative ? "" : meal.ar + " من أعلى"}
			width="320"
			height="320"
			loading={eager ? "eager" : "lazy"}
			decoding="async"
			draggable={false}
			onError={() => setFailed(src)}
		/>
	);
}
export function Macros({ values }: { values: Values }) {
	return (
		<dl className="macro-line">
			{macroKeys.map((key) => (
				<div key={key}>
					<dt>
						<i className={"dot-" + key} />
						{nutrientLabels[key]}
					</dt>
					<dd>
						<bdi>{amountText(values[key], key)}</bdi> غ
					</dd>
				</div>
			))}
		</dl>
	);
}
export function NutrientTable({
	values,
	secondary = false,
}: {
	values: Values;
	secondary?: boolean;
}) {
	return (
		<dl className="nut-table">
			{(
				[
					"kcal",
					"protein",
					"carbs",
					"fat",
					"fiber",
					"sugar",
					"saturatedFat",
					"sodium",
				] as const
			)
				.filter(
					(key) =>
						!secondary || !["kcal", "protein", "carbs", "fat"].includes(key),
				)
				.map((key) => (
					<div key={key}>
						<dt>{nutrientLabels[key]}</dt>
						<dd>
							{values[key] === null ? (
								"غير متاح"
							) : (
								<>
									<bdi>{amountText(values[key], key)}</bdi> {unitOf(key)}
								</>
							)}
						</dd>
					</div>
				))}
		</dl>
	);
}
export function CatalogStatus() {
	const { loading, catalogError, refresh } = useApp();
	return (
		<div className="empty-block" role="status">
			{loading ? "جارٍ تحميل الوجبات…" : catalogError || "لا توجد وجبات منشورة."}
			{catalogError && (
				<button className="text-link" onClick={() => void refresh()}>
					إعادة المحاولة
				</button>
			)}
		</div>
	);
}
export function BackLink({
	to,
	children,
}: {
	to: string;
	children: React.ReactNode;
}) {
	return (
		<Link className="back-link" to={to}>
			<ArrowLeft size={16} />
			{children}
		</Link>
	);
}
