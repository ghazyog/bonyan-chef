import { useState, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import {
	ArrowUpLeft,
	BookOpen,
	Bookmark,
	Camera,
	ChefHat,
	Globe,
	House,
	LayoutDashboard,
	Menu,
	Search,
	Target,
	X,
} from "lucide-react";
import { FernlyWorkspace } from "./components/ui/fernly-project-dashboard";
import { dated, DayControl, useDay } from "./components/nutrition-common";
import "./workspace.css";

const links = [
	{ to: "/diary", label: "يومي الغذائي", icon: LayoutDashboard },
	{ to: "/atlas", label: "أطلس الطعام", icon: Globe },
	{ to: "/kitchen", label: "مطبخي", icon: ChefHat },
	{ to: "/meals", label: "الوجبات المصرية", icon: BookOpen },
	{ to: "/saved", label: "المحفوظات", icon: Bookmark },
	{ to: "/goals", label: "أهدافي", icon: Target },
	{ to: "/", label: "الرئيسية", icon: House },
];
export default function NutritionWorkspace({
	children,
}: {
	children: ReactNode;
}) {
	const select = useDay();
	const [expanded, setExpanded] = useState(false);
	const [search, setSearch] = useState("");
	const navigate = useNavigate();
	const location = useLocation();
	const nav = (items: typeof links, mobile = false) =>
		items.map(({ to, label, icon: Icon }) => (
			<NavLink
				key={to}
				end={to === "/"}
				className={({ isActive }) =>
					(location.pathname === "/" ? to === "/diary" : isActive)
						? "fy-nav-link current"
						: "fy-nav-link"
				}
				onClick={() => setExpanded(false)}
				to={to === "/" ? "/" : dated(to, select.day)}
			>
				<Icon size={mobile ? 19 : 22} strokeWidth={1.65} />
				<span>{label}</span>
			</NavLink>
		));
	const brand = (
		<Link to="/" className="fy-brand">
			<img src="/brand/logos/mark-color.svg" alt="" width="40" height="40" />
			<span>
				بنيان <small lang="en">Nutrition</small>
			</span>
		</Link>
	);
	return (
		<FernlyWorkspace
			rail={
				<aside className="fy-rail">
					{brand}
					<nav aria-label="القائمة الرئيسية">{nav(links)}</nav>
					<Link
						className="fy-swirl fy-rail-camera"
						to={"/kitchen?scan=1&date=" + select.day}
					>
						<Camera size={22} />
						<strong>احسب طبقك من صورة</strong>
						<span>
							افتح الكاميرا <ArrowUpLeft size={16} />
						</span>
					</Link>
				</aside>
			}
			toolbar={
				<>
					<Link className="fy-small-brand" to="/" aria-label="بنيان">
						<img
							src="/brand/logos/mark-color.svg"
							width="34"
							height="34"
							alt=""
						/>
					</Link>
					<form
						role="search"
						className="fy-food-search"
						onSubmit={(e) => {
							e.preventDefault();
							if (search.trim()) {
								navigate(
									dated("/atlas", select.day) +
										"&q=" +
										encodeURIComponent(search.trim()),
								);
								setSearch("");
							}
						}}
					>
						<button aria-label="ابحث في أطلس الطعام">
							<Search size={18} />
						</button>
						<input
							value={search}
							type="search"
							onChange={(e) => setSearch(e.target.value)}
							aria-label="ابحث عن وجبة أو مكوّن"
							placeholder="ابحث عن وجبة أو مكوّن"
						/>
					</form>
					<div className="fy-top-actions">
						<DayControl {...select} />
						<Link
							className="fy-camera"
							aria-label="تصوير وجبة"
							to={"/kitchen?scan=1&date=" + select.day}
						>
							<Camera size={20} />
						</Link>
					</div>
				</>
			}
			mobile={
				<div className="fy-phone">
					{expanded && (
						<nav aria-label="كل الأقسام" className="fy-mobile-menu">
							{nav(links.slice(3))}
						</nav>
					)}
					<nav aria-label="التنقل السريع" className="fy-dock">
						{nav(links.slice(0, 3), true)}
						<button
							type="button"
							className="fy-nav-link"
							aria-expanded={expanded}
							onClick={() => setExpanded(!expanded)}
						>
							{expanded ? <X size={19} /> : <Menu size={19} />}
							<span>المزيد</span>
						</button>
					</nav>
				</div>
			}
		>
			{children}
		</FernlyWorkspace>
	);
}
