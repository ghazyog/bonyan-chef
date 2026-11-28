"use client";

import {
	useCallback,
	useEffect,
	useId,
	useLayoutEffect,
	useRef,
	useState,
	type CSSProperties,
	type KeyboardEvent,
	type PointerEvent,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
	ArrowLeft,
	ArrowRight,
	Bookmark,
	ChefHat,
	Clock3,
	Play,
	Star,
	ThumbsDown,
	ThumbsUp,
	Utensils,
} from "lucide-react";
import "./dish-orbit-carousel.css";

gsap.registerPlugin(ScrollTrigger);

export type Dish = {
	id?: string;
	title: string;
	subtitle: string;
	image: string;
	fallbackImage?: string;
	alt?: string;
	eyebrow?: string;
	label?: string;
	rating?: number;
	chef: string;
	kitchen?: string;
	description: string;
	likes?: number;
	ingredients?: string[];
	accent: string;
	minutes?: number;
	saved?: boolean;
	feedback?: "like" | "dislike";
	imageCredit?: { name: string; url: string };
};

export type DishOrbitCarouselProps = {
	dishes: Dish[];
	height?: string;
	backdrop?: string;
	loop?: boolean;
	/** Finite scroll progression, so visitors can still reach the rest of the page. */
	scrollDriven?: boolean;
	fontSrc?: string | null;
	onPlay?: (dish: Dish, index: number) => void;
	onOrder?: (dish: Dish, index: number) => void;
	onSave?: (dish: Dish, index: number) => void;
	onFeedback?: (dish: Dish, value: "like" | "dislike") => void;
	onChange?: (index: number) => void;
	className?: string;
};

export function wrapIndex(i: number, n: number) {
	return n <= 0 ? 0 : ((Math.round(i) % n) + n) % n;
}
export function stepDirection(from: number, to: number, n: number): 1 | -1 {
	const forward = wrapIndex(to - from, n);
	return forward <= n - forward ? 1 : -1;
}
export function scrollSteps(n: number, loop: boolean) {
	return Math.max(0, loop ? n : n - 1);
}
export function segmentFor(
	i: number,
	current: number,
	n: number,
	loop: boolean,
) {
	return loop && i === 0 && current > n / 2 ? n : i;
}
export function stripStart(index: number, n: number, visible: number) {
	return Math.max(0, Math.min(index - Math.min(1, visible - 1), n - visible));
}
export function fitSize(chars: number, max: number, width: number, em: number) {
	return Math.min(max, width / (Math.max(1, chars) * em));
}
export function arcPath(
	a0: number,
	a1: number,
	cx: number,
	cy: number,
	r: number,
	w: number,
	steps = 48,
) {
	const outer: string[] = [],
		inner: string[] = [];
	for (let i = 0; i <= steps; i++) {
		const t = i / steps,
			a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
		const h = (w / 2) * Math.pow(Math.sin(Math.PI * t), 0.45);
		outer.push(
			`${(cx + Math.cos(a) * (r + h)).toFixed(1)} ${(cy + Math.sin(a) * (r + h)).toFixed(1)}`,
		);
		inner.push(
			`${(cx + Math.cos(a) * (r - h)).toFixed(1)} ${(cy + Math.sin(a) * (r - h)).toFixed(1)}`,
		);
	}
	return `M${outer.join("L")}L${inner.reverse().join("L")}Z`;
}
export const ARC_REST = [
	[50, 98],
	[46, 124],
	[60, 126],
	[40, 100],
];
export const ARC_SWEEP = [38, 146];
export function arcRest(index: number) {
	return ARC_REST[wrapIndex(index, ARC_REST.length)];
}

// Key the inner display by dish identity. Filtering/reordering cannot leave stale slide refs.
export function DishOrbitCarousel(props: DishOrbitCarouselProps) {
	if (!props.dishes.length)
		return (
			<p className="dsh-empty" role="status">
				لا توجد وجبات تطابق اختياراتك.
			</p>
		);
	return (
		<OrbitDisplay
			key={props.dishes
				.map((d) => d.id ?? `${d.title}-${d.subtitle}`)
				.join("|")}
			{...props}
		/>
	);
}

function OrbitDisplay({
	dishes,
	height = "660px",
	backdrop,
	loop = true,
	scrollDriven = false,
	fontSrc = null,
	onPlay,
	onOrder,
	onSave,
	onFeedback,
	onChange,
	className = "",
}: DishOrbitCarouselProps) {
	const [index, setIndex] = useState(0);
	const [visibleThumbs, setVisibleThumbs] = useState(4);
	const [wideLayout, setWideLayout] = useState(false);
	const [tab, setTab] = useState<"overview" | "ingredients">("overview");
	const root = useRef<HTMLDivElement>(null),
		track = useRef<HTMLDivElement>(null);
	const orbits = useRef<(HTMLDivElement | null)[]>([]),
		heads = useRef<(HTMLDivElement | null)[]>([]),
		bodies = useRef<(HTMLDivElement | null)[]>([]);
	const path = useRef<SVGPathElement>(null),
		timeline = useRef<gsap.core.Timeline | null>(null),
		trigger = useRef<ScrollTrigger | null>(null);
	const shown = useRef(0),
		current = useRef(0),
		direction = useRef<1 | -1>(1);
	const arc = useRef({ a0: 50, a1: 98 });
	const swipe = useRef<{ x: number; y: number } | null>(null);
	const change = useRef(onChange);
	const n = dishes.length,
		dish = dishes[index],
		detailsId = useId();
	const [reduced, setReduced] = useState(
		() => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
	);
	useEffect(() => {
		change.current = onChange;
	}, [onChange]);
	useEffect(() => {
		const query = window.matchMedia("(prefers-reduced-motion: reduce)");
		const update = () => setReduced(query.matches);
		query.addEventListener("change", update);
		return () => query.removeEventListener("change", update);
	}, []);
	const select = useCallback((next: number, dir: 1 | -1) => {
		if (next === current.current) return;
		direction.current = dir;
		current.current = next;
		setIndex(next);
		change.current?.(next);
	}, []);

	useLayoutEffect(() => {
		const el = root.current;
		if (!el) return;
		const fit = () => {
			setWideLayout(el.clientWidth >= 760);
			el.style.setProperty(
				"--dsh-s",
				String(Math.min(el.clientWidth / 1040, el.clientHeight / 580, 1.35)),
			);
			const width =
				el.querySelector<HTMLElement>(".dsh-window")?.clientWidth ?? 448;
			setVisibleThumbs(Math.max(1, Math.floor(width / 112)));
		};
		fit();
		const observer = new ResizeObserver(fit);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	useLayoutEffect(() => {
		timeline.current?.progress(1).kill();
		const from = shown.current,
			to = index,
			rest = arcRest(to);
		const draw = () =>
			path.current?.setAttribute(
				"d",
				arcPath(arc.current.a0, arc.current.a1, 340, -420, 690, 150),
			);
		const parts = (i: number) =>
			[orbits.current[i], heads.current[i], bodies.current[i]].filter(Boolean);
		if (from === to || reduced) {
			dishes.forEach((_, i) =>
				gsap.set(parts(i), { autoAlpha: i === to ? 1 : 0, rotation: 0, y: 0 }),
			);
			gsap.set(heads.current[to]?.querySelectorAll(".dsh-title-line") ?? [], {
				clipPath: "inset(0%)",
			});
			arc.current = { a0: rest[0], a1: rest[1] };
			draw();
			gsap.set(path.current, { fill: dishes[to].accent });
		} else {
			const d = direction.current;
			const tl = gsap.timeline();
			timeline.current = tl;
			tl.to(
				orbits.current[from],
				{ rotation: 50 * d, autoAlpha: 0, duration: 0.62, ease: "power2.in" },
				0,
			)
				.fromTo(
					orbits.current[to],
					{ autoAlpha: 1, rotation: -50 * d },
					{ rotation: 0, duration: 0.95, ease: "power3.out" },
					0.3,
				)
				.to(
					heads.current[from]?.querySelectorAll(".dsh-title-line") ?? [],
					{ clipPath: "inset(0 100% 0 0)", duration: 0.35, stagger: 0.06 },
					0,
				)
				.set(heads.current[from], { autoAlpha: 0 }, 0.42)
				.set(heads.current[to], { autoAlpha: 1 }, 0.42)
				.fromTo(
					heads.current[to]?.querySelector(".dsh-t1") ?? [],
					{ clipPath: "inset(0 0 0 100%)" },
					{ clipPath: "inset(0%)", duration: 0.7, ease: "power3.out" },
					0.45,
				)
				.fromTo(
					heads.current[to]?.querySelector(".dsh-t2") ?? [],
					{ clipPath: "inset(0 100% 0 0)" },
					{ clipPath: "inset(0%)", duration: 0.7, ease: "power3.out" },
					0.52,
				)
				.to(bodies.current[from], { autoAlpha: 0, y: -8, duration: 0.25 }, 0)
				.fromTo(
					bodies.current[to],
					{ autoAlpha: 0, y: 12 },
					{ autoAlpha: 1, y: 0, duration: 0.5 },
					0.4,
				)
				.to(
					arc.current,
					{ a0: ARC_SWEEP[0], a1: ARC_SWEEP[1], duration: 0.6, onUpdate: draw },
					0,
				)
				.to(
					arc.current,
					{
						a0: rest[0],
						a1: rest[1],
						duration: 0.85,
						ease: "power3.out",
						onUpdate: draw,
					},
					0.6,
				)
				.to(path.current, { fill: dishes[to].accent, duration: 1.1 }, 0.1);
		}
		shown.current = to;
	}, [index, dishes, reduced]);
	useEffect(
		() => () => {
			timeline.current?.kill();
		},
		[],
	);

	const steps = scrollSteps(n, false);
	useEffect(() => {
		if (!scrollDriven || reduced || !wideLayout || !track.current || steps < 1) return;
		// Pin only roomy desktop displays; touch screens retain ordinary document scrolling.
		const media = gsap.matchMedia();
		media.add("(min-width: 760px) and (min-height: 650px)", () => {
			const st = ScrollTrigger.create({
				trigger: track.current,
				start: "top top",
				end: "+=" + steps * 440,
				pin: true,
				onUpdate: (self) => {
					const next = Math.round(self.progress * steps);
					select(next, next >= current.current ? 1 : -1);
				},
			});
			trigger.current = st;
			return () => {
				st.kill();
				trigger.current = null;
			};
		});
		return () => media.revert();
	}, [scrollDriven, reduced, wideLayout, steps, select]);

	function go(to: number, dir?: 1 | -1) {
		const next = loop ? wrapIndex(to, n) : Math.max(0, Math.min(to, n - 1));
		const d = dir ?? stepDirection(current.current, next, n);
		select(next, d);
		const st = trigger.current;
		if (st?.isActive && steps)
			st.scroll(st.start + ((st.end - st.start) * next) / steps);
	}
	function onKeyDown(event: KeyboardEvent) {
		if (
			event.target instanceof HTMLInputElement ||
			event.target instanceof HTMLSelectElement
		)
			return;
		if (event.key === "ArrowLeft") {
			event.preventDefault();
			go(current.current + 1, 1);
		}
		if (event.key === "ArrowRight") {
			event.preventDefault();
			go(current.current - 1, -1);
		}
		if (event.key === "Home") {
			event.preventDefault();
			go(0);
		}
		if (event.key === "End") {
			event.preventDefault();
			go(n - 1);
		}
	}
	function onPointerUp(event: PointerEvent) {
		const start = swipe.current;
		swipe.current = null;
		if (!start) return;
		const dx = event.clientX - start.x;
		if (
			Math.abs(dx) > 40 &&
			Math.abs(dx) > Math.abs(event.clientY - start.y) * 1.4
		)
			go(current.current + (dx > 0 ? 1 : -1), dx > 0 ? 1 : -1);
	}
	function fallback(event: React.SyntheticEvent<HTMLImageElement>, d: Dish) {
		if (
			d.fallbackImage &&
			event.currentTarget.getAttribute("src") !== d.fallbackImage
		)
			event.currentTarget.src = d.fallbackImage;
	}
	return (
		<div ref={track} className={`dsh-trk ${className}`}>
			{fontSrc && (
				<style>{`@font-face{font-family:dsh-face;src:url(${JSON.stringify(fontSrc)}) format('woff2');font-display:swap;font-weight:100 900}`}</style>
			)}
			<div
				ref={root}
				className="dsh-root"
				style={
					{
						"--dsh-height": height,
						...(fontSrc ? { fontFamily: "dsh-face, sans-serif" } : {}),
					} as CSSProperties
				}
				role="region"
				aria-roledescription="عارض وجبات"
				aria-label="وجبات المطبخ المصري"
				tabIndex={0}
				onKeyDown={onKeyDown}
			>
				{backdrop && <img className="dsh-backdrop" src={backdrop} alt="" />}
				<div className="dsh-canvas">
					<svg className="dsh-arc" viewBox="0 0 1040 580" aria-hidden="true">
						<path
							ref={path}
							d={arcPath(50, 98, 340, -420, 690, 150)}
							fill={dish.accent}
						/>
					</svg>
					<div className="dsh-pager" aria-label="اختر وجبة">
						{dishes.map((d, i) => (
							<button
								type="button"
								key={d.id ?? i}
								className="dsh-btn dsh-dot"
								aria-current={i === index ? "true" : undefined}
								aria-label={d.label ?? `${d.title} ${d.subtitle}`}
								onClick={() => go(i)}
							>
								<i />
							</button>
						))}
					</div>
					<div
						className="dsh-plates"
						onPointerDown={(e) => {
							swipe.current = { x: e.clientX, y: e.clientY };
							e.currentTarget.setPointerCapture(e.pointerId);
						}}
						onPointerUp={onPointerUp}
						onPointerCancel={() => {
							swipe.current = null;
						}}
					>
						{dishes.map((d, i) => (
							<div
								key={d.id ?? i}
								ref={(el) => {
									orbits.current[i] = el;
								}}
								className={`dsh-orbit ${i === 0 ? "dsh-initial" : ""}`}
								aria-hidden={i !== index}
							>
								<img
									src={d.image}
									alt={d.alt ?? `${d.title} ${d.subtitle}`}
									onError={(e) => fallback(e, d)}
									width={320}
									height={320}
									draggable={false}
								/>
							</div>
						))}
					</div>
					<div className="dsh-head">
						{dishes.map((d, i) => (
							<div
								key={d.id ?? i}
								ref={(el) => {
									heads.current[i] = el;
								}}
								className={`dsh-hd ${i === 0 ? "dsh-initial" : ""}`}
								aria-hidden={i !== index}
							>
								<p className="dsh-eye">{d.eyebrow ?? "من المطبخ المصري"}</p>
								<h2
									style={
										{
											"--dsh-title-size": `${fitSize(d.title.length, 32, 310, 0.6)}px`,
											"--dsh-subtitle-size": `${fitSize(d.subtitle.length, 54, 310, 0.6)}px`,
										} as CSSProperties
									}
								>
									<span className="dsh-title-line dsh-t1" lang="en">
										{d.title}
									</span>
									<span className="dsh-title-line dsh-t2">{d.subtitle}</span>
								</h2>
								{d.minutes != null && (
									<p className="dsh-time">
										<Clock3 size={16} />
										{d.minutes} دقيقة من التحضير للتقديم
									</p>
								)}
							</div>
						))}
					</div>
					<div className="dsh-acts">
						{onOrder && (
							<button
								type="button"
								className="dsh-btn dsh-primary"
								onClick={() => onOrder(dish, index)}
							>
								<Utensils size={17} />
								راجع الوصفة
								<ArrowLeft size={16} />
							</button>
						)}
						{onPlay && (
							<button
								type="button"
								className="dsh-btn"
								onClick={() => onPlay(dish, index)}
							>
								<Play size={16} />
								معاينة الطبخ
							</button>
						)}
						{onSave && (
							<button
								type="button"
								className="dsh-btn dsh-save"
								aria-label={`حفظ ${dish.subtitle}`}
								aria-pressed={!!dish.saved}
								onClick={() => onSave(dish, index)}
							>
								<Bookmark
									size={20}
									fill={dish.saved ? "currentColor" : "none"}
								/>
							</button>
						)}
					</div>
					<div className="dsh-card">
						<div className="dsh-tabs" role="tablist" aria-label="تفاصيل الوجبة">
							{(["overview", "ingredients"] as const).map((t) => (
								<button
									type="button"
									key={t}
									id={`${detailsId}-${t}`}
									role="tab"
									aria-selected={tab === t}
									aria-controls={`${detailsId}-panel`}
									className="dsh-btn"
									tabIndex={tab === t ? 0 : -1}
									onClick={() => setTab(t)}
									onKeyDown={(e) => {
										if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
											e.stopPropagation();
											e.preventDefault();
											const next =
												tab === "overview" ? "ingredients" : "overview";
											setTab(next);
											document.getElementById(`${detailsId}-${next}`)?.focus();
										}
									}}
								>
									{t === "overview" ? "عن الطبق" : "المكونات"}
								</button>
							))}
						</div>
						<div
							id={`${detailsId}-panel`}
							className="dsh-bodies"
							role="tabpanel"
							aria-labelledby={`${detailsId}-${tab}`}
						>
							{dishes.map((d, i) => (
								<div
									key={d.id ?? i}
									ref={(el) => {
										bodies.current[i] = el;
									}}
									className={`dsh-body ${i === 0 ? "dsh-initial" : ""}`}
									aria-hidden={i !== index}
									inert={i !== index}
								>
									<div className="dsh-badge" style={{ background: d.accent }}>
										{d.rating != null ? (
											<>
												<Star size={18} />
												{d.rating.toFixed(1)}
											</>
										) : (
											<ChefHat size={27} />
										)}
									</div>
									<p className="dsh-chef">{d.chef}</p>
									<p className="dsh-kitchen">{d.kitchen}</p>
									{tab === "overview" ? (
										<p className="dsh-desc">{d.description}</p>
									) : (
										<ul className="dsh-ing">
											{d.ingredients?.map((x) => (
												<li key={x}>{x}</li>
											))}
										</ul>
									)}
									{onFeedback && (
										<div className="dsh-react">
											<button
												type="button"
												className="dsh-btn"
												aria-pressed={d.feedback === "like"}
												onClick={() => onFeedback(d, "like")}
											>
												<ThumbsUp size={16} />
												تناسب ذوقي
											</button>
											<button
												type="button"
												className="dsh-btn"
												aria-label="لا تناسب ذوقي"
												aria-pressed={d.feedback === "dislike"}
												onClick={() => onFeedback(d, "dislike")}
											>
												<ThumbsDown size={16} />
											</button>
										</div>
									)}
								</div>
							))}
						</div>
					</div>
					<div className="dsh-strip" dir="rtl">
						<button
							type="button"
							className="dsh-btn dsh-arrow"
							aria-label="الوجبة السابقة"
							disabled={n < 2 || (!loop && index === 0)}
							onClick={() => go(current.current - 1, -1)}
						>
							<ArrowRight size={20} />
						</button>
						<div className="dsh-window">
							<div
								className="dsh-thumbnails"
								style={{
									transform: `translateX(${stripStart(index, n, visibleThumbs) * 112}px)`,
								}}
							>
								{dishes.map((d, i) => (
									<button
										type="button"
										className="dsh-btn dsh-thumb"
										key={d.id ?? i}
										aria-current={i === index ? "true" : undefined}
										aria-label={`عرض ${d.subtitle}`}
										onClick={() => go(i)}
									>
										<img
											src={d.image}
											onError={(e) => fallback(e, d)}
											alt=""
											width={62}
											height={62}
											draggable={false}
										/>
										<span>{d.label ?? d.subtitle}</span>
									</button>
								))}
							</div>
						</div>
						<button
							type="button"
							className="dsh-btn dsh-arrow"
							aria-label="الوجبة التالية"
							disabled={n < 2 || (!loop && index === n - 1)}
							onClick={() => go(current.current + 1, 1)}
						>
							<ArrowLeft size={20} />
						</button>
					</div>
					<div className="dsh-caption">
						<span>
							<bdi dir="ltr">{index + 1} / {n}</bdi>
						</span>
						<span>
							{dish.imageCredit ? (
								<>
									صورة توضيحية ·{" "}
									<a
										href={dish.imageCredit.url}
										target="_blank"
										rel="noreferrer"
									>
										{dish.imageCredit.name} / Unsplash
									</a>
								</>
							) : (
								"معاينة توضيحية للطبق"
							)}
						</span>
						<span>اسحب لاكتشاف وجبة أخرى</span>
					</div>
				</div>
				<p className="sr-only" aria-live="polite" aria-atomic="true">
					الوجبة {index + 1} من {n}: {dish.subtitle}
				</p>
			</div>
		</div>
	);
}

export default DishOrbitCarousel;
