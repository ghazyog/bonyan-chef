import { Link } from "react-router";
import { ArrowLeft, BookOpen, CalendarDays, ChefHat } from "lucide-react";
import "./welcome-stage.css";
import GlyphPortal from "./components/ui/glyph-portal";
import { OrbitMeals } from "./components/egyptian-meals";
import { CatalogStatus, dated, useDay } from "./components/nutrition-common";
import { useApp } from "./state";

export default function Welcome() {
	const { catalog } = useApp(),
		{ day } = useDay();
	return (
		<main className="bonyan-welcome">
			<GlyphPortal
				word="BONYAN"
				focusChar="B"
				interactive={false}
				scrollLength={1.15}
				className="bonyan-portal"
				style={{
					"--gp-paper": "#fcf6e9",
					"--gp-ink": "#244c3d",
					"--gp-field": "#244c3d",
					"--gp-foreground": "#fcf6e9",
				}}
				enterLabel="اسحب لاكتشاف الأطباق"
				revealInPlace
				background={<span />}
				front={
					<div className="portal-front">
						<div className="portal-intro">
							<h1>تغذية بنيان</h1>
						</div>
						<div className="portal-start">
							<p>من مكوّنات طبقك إلى حصيلة يومك.</p>
							<Link className="portal-cta" to={dated("/diary", day)}>
								افتح يومي الغذائي <ArrowLeft size={17} />
							</Link>
						</div>
					</div>
				}
			>
				<div className="welcome-orbit" dir="rtl">
					<header>
						<h2>من المطبخ المصري</h2>
						<Link to={dated("/atlas", day)}>
							كل المطابخ <ArrowLeft size={16} />
						</Link>
					</header>
					{catalog?.meals.length ? (
						<OrbitMeals meals={catalog.meals} day={day} fullscreen />
					) : (
						<CatalogStatus />
					)}
				</div>
			</GlyphPortal>
			<nav className="welcome-links" aria-label="أدوات التغذية">
				{[
					{ to: "/atlas", name: "أطلس الطعام", Icon: BookOpen },
					{ to: "/kitchen", name: "مطبخي", Icon: ChefHat },
					{ to: "/diary", name: "يومي الغذائي", Icon: CalendarDays },
				].map(({ to, name, Icon }) => (
					<Link key={to} to={dated(to, day)}>
						<Icon size={23} />
						{name}
						<ArrowLeft size={17} />
					</Link>
				))}
			</nav>
		</main>
	);
}
