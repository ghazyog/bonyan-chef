import { useMemo } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, Utensils } from "lucide-react";
import DishOrbitCarousel, {
	type Dish,
} from "@/components/ui/dish-orbit-carousel";
import { useApp } from "@/state";
import type { Recipe } from "../../shared/domain";
import type { Recommendation } from "../../shared/recommender";

const accents = ["#edbd8b", "#c6d6a6", "#efc6b4", "#e9cd7f"];

export function EgyptianMealsCarousel({
	recipes,
	results,
	scrollDriven = false,
}: {
	recipes: Recipe[];
	results?: Recommendation[];
	scrollDriven?: boolean;
}) {
	const { catalog, device, toggleSaved, feedback } = useApp();
	const navigate = useNavigate();
	const dishes = useMemo<Dish[]>(
		() =>
			recipes.map((recipe, i) => {
				const match = results?.find((r) => r.recipe.id === recipe.id);
				return {
					id: recipe.id,
					title: recipe.name,
					subtitle: recipe.ar,
					label: recipe.ar,
					image: `/dishes/plates/${recipe.visual}.png`,
					fallbackImage: `/dishes/${recipe.visual}.png`,
					alt: `صورة توضيحية: ${recipe.ar}`,
					eyebrow: match
						? `تطابق مع مطبخك: ${Math.round(match.score)} من 100`
						: "من المطبخ المصري",
					chef: "بنيان شيف",
					kitchen: "من اختيار المكونات إلى التقديم",
					description: recipe.description,
					minutes: recipe.totalMinutes,
					ingredients: recipe.ingredients.map(
						(item) =>
							catalog?.ingredients.find((ing) => ing.id === item.id)?.ar ??
							item.id,
					),
					accent: accents[i % accents.length],
					saved: device.saved.includes(recipe.id),
					feedback: device.likes[recipe.id],
				};
			}),
		[recipes, results, catalog, device.saved, device.likes],
	);
	return (
		<DishOrbitCarousel
			dishes={dishes}
			scrollDriven={scrollDriven}
			onOrder={(dish) => navigate(`/recipes/${dish.id}`)}
			onSave={(dish) => toggleSaved(dish.id!)}
			onFeedback={(dish, value) => feedback(dish.id!, value)}
		/>
	);
}

export default function EgyptianMeals() {
	const { catalog } = useApp();
	const recipes = useMemo(
		() =>
			[...(catalog?.recipes ?? [])]
				.filter((r) => r.state === "published")
				.sort((a, b) =>
					a.visual === "koshari"
						? -1
						: b.visual === "koshari"
							? 1
							: a.visual === "shakshuka"
								? -1
								: b.visual === "shakshuka"
									? 1
									: 0,
				),
		[catalog],
	);
	return (
		<main className="meals-page">
			<div className="meals-heading">
				<div>
					<h1>على السفرة المصرية</h1>
					<p>أكلات نعرفها ونحبها. اكتشف طبقك، ثم حضّره بطريقتك.</p>
				</div>
				<Link to="/">
					اختر مكونات مطبخك
					<ArrowLeft size={18} />
				</Link>
			</div>
			<div className="meals-collection">
				<Utensils size={18} />
				المطبخ المصري <span>· {recipes.length} وصفات</span>
			</div>
			<EgyptianMealsCarousel recipes={recipes} scrollDriven />
		</main>
	);
}
