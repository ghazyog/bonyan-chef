import { useState } from "react";
import { equipmentLabels, unitLabels } from "../App";
import {
	units,
	visuals,
	type Recipe,
	type Ingredient,
} from "../../shared/domain";
const visualNames: Record<string, string> = {
	shakshuka: "مقلاة الشكشوكة",
	ful: "طبق الفول",
	koshari: "طبقات الكشري",
	taameya: "أقراص الطعمية",
	"lentil-soup": "شوربة العدس",
	molokhia: "الملوخية والأرز",
	"potato-tray": "صينية البطاطس",
	"vermicelli-rice": "أرز بالشعرية",
};
function ListInput({
	value,
	onChange,
	multiline = false,
}: {
	value: string[];
	onChange: (s: string) => void;
	multiline?: boolean;
}) {
	const [draft, setDraft] = useState(value.join(multiline ? "\n" : ", "));
	return multiline ? (
		<textarea
			rows={4}
			value={draft}
			onChange={(e) => setDraft(e.target.value)}
			onBlur={() => onChange(draft)}
		/>
	) : (
		<input
			dir="ltr"
			value={draft}
			onChange={(e) => setDraft(e.target.value)}
			onBlur={() => onChange(draft)}
		/>
	);
}
export function CatalogEditor({
	value,
	kind,
	onChange,
	ingredients,
}: {
	value: string;
	kind: "recipes" | "ingredients";
	onChange: (v: string) => void;
	ingredients: Ingredient[];
}) {
	const data = JSON.parse(value);
	const patch = (key: string, v: unknown) =>
		onChange(JSON.stringify({ ...data, [key]: v }, null, 2));
	const list = (key: string, v: string) =>
		patch(
			key,
			v
				.split(/[،,\n]/)
				.map((s) => s.trim())
				.filter(Boolean),
		);
	return (
		<div className="catalog-fields">
			<div className="field-grid">
				<label>
					المعرّف الثابت
					<input
						dir="ltr"
						value={data.id}
						onChange={(e) => patch("id", e.target.value)}
					/>
				</label>
				<label>
					الاسم العربي
					<input
						value={data.ar}
						onChange={(e) => patch("ar", e.target.value)}
					/>
				</label>
				<label>
					الاسم الإنجليزي
					<input
						dir="ltr"
						value={data.name}
						onChange={(e) => patch("name", e.target.value)}
					/>
				</label>
				<label>
					الوسوم (تفصل بفواصل)
					<ListInput
						key={`${data.id}-tags`}
						value={data.tags}
						onChange={(v) => list("tags", v)}
					/>
				</label>
			</div>
			{kind === "ingredients" ? (
				<>
					<label>
						الأسماء البديلة، اسم في كل سطر
						<ListInput
							key={`${data.id}-aliases`}
							multiline
							value={data.aliases}
							onChange={(v) => list("aliases", v)}
						/>
					</label>
					<label>
						حالة المكوّن
						<input
							value={data.form}
							onChange={(e) => patch("form", e.target.value)}
						/>
					</label>
					<label>
						الوحدات المسموحة
						<select
							multiple
							value={data.units}
							onChange={(e) =>
								patch(
									"units",
									Array.from(e.target.selectedOptions).map((o) => o.value),
								)
							}
						>
							{units.map((u) => (
								<option key={u} value={u}>
									{unitLabels[u]}
								</option>
							))}
						</select>
					</label>
					<label>
						رسم المكوّن
						<select
							value={data.visual}
							onChange={(e) => patch("visual", e.target.value)}
						>
							{[
								"tomato",
								"egg",
								"onion",
								"oil",
								"beans",
								"rice",
								"potato",
								"herbs",
								"spice",
								"water",
							].map((v) => (
								<option key={v}>{v}</option>
							))}
						</select>
					</label>
				</>
			) : (
				<>
					<label>
						وصف النسخة
						<textarea
							value={data.description}
							onChange={(e) => patch("description", e.target.value)}
						/>
					</label>
					<div className="field-grid">
						{[
							["servings", "عدد الأشخاص"],
							["prepMinutes", "دقائق التحضير (تشمل النقع)"],
							["cookMinutes", "دقائق الطهي"],
						].map(([key, label]) => (
							<label key={key}>
								{label}
								<input
									type="number"
									min={key === "prepMinutes" ? 0 : 1}
									value={data[key]}
									onChange={(e) => {
										const n = +e.target.value;
										onChange(
											JSON.stringify(
												{
													...data,
													[key]: n,
													totalMinutes:
														key === "servings"
															? data.totalMinutes
															: n +
																(key === "prepMinutes"
																	? data.cookMinutes
																	: data.prepMinutes),
												},
												null,
												2,
											),
										);
									}}
								/>
							</label>
						))}
						<label>
							مشهد الطبق
							<select
								value={data.visual}
								onChange={(e) => patch("visual", e.target.value)}
							>
								{visuals.map((v) => (
									<option key={v} value={v}>
										{visualNames[v]}
									</option>
								))}
							</select>
						</label>
					</div>
					<fieldset>
						<legend>الأدوات المطلوبة</legend>
						<div className="chips">
							{Object.entries(equipmentLabels).map(([id, label]) => (
								<label className="checkbox-label" key={id}>
									<input
										type="checkbox"
										checked={data.equipment.includes(id)}
										onChange={(e) =>
											patch(
												"equipment",
												e.target.checked
													? [...data.equipment, id]
													: data.equipment.filter((x: string) => x !== id),
											)
										}
									/>
									{label}
								</label>
							))}
						</div>
					</fieldset>
					<h3>المقادير والبدائل</h3>
					{data.ingredients.map(
						(item: Recipe["ingredients"][number], index: number) => {
							const update = (v: Partial<typeof item>) =>
								patch(
									"ingredients",
									data.ingredients.map((x: typeof item, n: number) =>
										n === index ? { ...x, ...v } : x,
									),
								);
							return (
								<div className="ingredient-editor" key={index}>
									<div className="field-grid">
										<label>
											المكوّن
											<select
												value={item.id}
												onChange={(e) =>
													update({
														id: e.target.value,
														unit: ingredients.find(
															(i) => i.id === e.target.value,
														)!.units[0],
													})
												}
											>
												{ingredients.map((i) => (
													<option key={i.id} value={i.id}>
														{i.ar}
													</option>
												))}
											</select>
										</label>
										<label>
											الكمية
											<input
												type="number"
												step="any"
												min="0.01"
												value={item.amount}
												onChange={(e) => update({ amount: +e.target.value })}
											/>
										</label>
										<label>
											الوحدة
											<select
												value={item.unit}
												onChange={(e) =>
													update({ unit: e.target.value as typeof item.unit })
												}
											>
												{units.map((u) => (
													<option key={u} value={u}>
														{unitLabels[u]}
													</option>
												))}
											</select>
										</label>
										<label>
											التجهيز
											<input
												value={item.preparation}
												onChange={(e) =>
													update({ preparation: e.target.value })
												}
											/>
										</label>
									</div>
									<label className="checkbox-label">
										<input
											type="checkbox"
											checked={item.optional}
											onChange={(e) => update({ optional: e.target.checked })}
										/>
										إضافة اختيارية
									</label>
									<div className="substitutions">
										{item.substitutes.map((sub, si) => (
											<div className="field-grid" key={si}>
												<label>
													بديل معتمد
													<select
														value={sub.id}
														onChange={(e) =>
															update({
																substitutes: item.substitutes.map((s, n) =>
																	n === si ? { ...s, id: e.target.value } : s,
																),
															})
														}
													>
														{ingredients.map((i) => (
															<option key={i.id} value={i.id}>
																{i.ar}
															</option>
														))}
													</select>
												</label>
												<label>
													معامل الكمية
													<input
														type="number"
														min="0.01"
														step="any"
														value={sub.ratio}
														onChange={(e) =>
															update({
																substitutes: item.substitutes.map((s, n) =>
																	n === si
																		? { ...s, ratio: +e.target.value }
																		: s,
																),
															})
														}
													/>
												</label>
												<label>
													وحدة البديل
													<select
														value={sub.unit}
														onChange={(e) =>
															update({
																substitutes: item.substitutes.map((s, n) =>
																	n === si
																		? {
																				...s,
																				unit: e.target.value as typeof s.unit,
																			}
																		: s,
																),
															})
														}
													>
														{units.map((u) => (
															<option key={u} value={u}>
																{unitLabels[u]}
															</option>
														))}
													</select>
												</label>
												<button
													onClick={() =>
														update({
															substitutes: item.substitutes.filter(
																(_, n) => n !== si,
															),
														})
													}
												>
													إزالة البديل
												</button>
											</div>
										))}
									</div>
									<button
										onClick={() =>
											update({
												substitutes: [
													...item.substitutes,
													{
														id: ingredients[0].id,
														ratio: 1,
														unit: ingredients[0].units[0],
													},
												],
											})
										}
									>
										إضافة بديل معتمد
									</button>
									<button
										onClick={() =>
											patch(
												"ingredients",
												data.ingredients.filter(
													(_: unknown, n: number) => n !== index,
												),
											)
										}
									>
										إزالة المكوّن
									</button>
								</div>
							);
						},
					)}
					<button
						onClick={() =>
							patch("ingredients", [
								...data.ingredients,
								{
									id: ingredients[0].id,
									amount: 1,
									unit: ingredients[0].units[0],
									optional: false,
									weight: 1,
									preparation: "مجهز للطهي",
									substitutes: [],
								},
							])
						}
					>
						إضافة مكوّن للوصفة
					</button>
					<h3>خطوات الطهي بالترتيب</h3>
					{data.steps.map((step: Recipe["steps"][number], index: number) => {
						const update = (v: Partial<typeof step>) =>
							patch(
								"steps",
								data.steps.map((x: typeof step, n: number) =>
									n === index ? { ...x, ...v } : x,
								),
							);
						return (
							<div className="step-editor" key={index}>
								<label>
									الخطوة {index + 1}
									<textarea
										value={step.instruction}
										onChange={(e) => update({ instruction: e.target.value })}
									/>
								</label>
								<div className="field-grid">
									<label>
										مكونات الخطوة
										<select
											multiple
											value={step.inputs}
											onChange={(e) =>
												update({
													inputs: Array.from(e.target.selectedOptions).map(
														(o) => o.value,
													),
												})
											}
										>
											{data.ingredients.map(
												(i: Recipe["ingredients"][number]) => (
													<option key={i.id} value={i.id}>
														{ingredients.find((x) => x.id === i.id)?.ar}
													</option>
												),
											)}
										</select>
									</label>
									<label>
										الإجراء
										<select
											value={step.action}
											onChange={(e) =>
												update({ action: e.target.value as typeof step.action })
											}
										>
											<option value="add">إضافة مكونات</option>
											<option value="cook">طهي</option>
											<option value="plate">تقديم (آخر خطوة)</option>
										</select>
									</label>
									<label>
										الحركة
										<select
											value={step.animation}
											onChange={(e) =>
												update({
													animation: e.target.value as typeof step.animation,
												})
											}
										>
											{["pour", "bounce", "stir", "simmer", "plate"].map(
												(v) => (
													<option key={v}>{v}</option>
												),
											)}
										</select>
									</label>
								</div>
								<button
									disabled={index === 0}
									onClick={() => {
										const steps = [...data.steps];
										[steps[index - 1], steps[index]] = [
											steps[index],
											steps[index - 1],
										];
										patch("steps", steps);
									}}
								>
									نقل للأعلى
								</button>
								<button
									onClick={() =>
										patch(
											"steps",
											data.steps.filter((_: unknown, n: number) => n !== index),
										)
									}
								>
									حذف الخطوة
								</button>
							</div>
						);
					})}
					<button
						onClick={() =>
							patch("steps", [
								...data.steps,
								{
									instruction: "تعليمات الطهي",
									inputs: [],
									action: "cook",
									animation: "simmer",
								},
							])
						}
					>
						إضافة خطوة
					</button>
					<label>
						مصادر الوصفة (رابط في كل سطر)
						<ListInput
							key={`${data.id}-sources`}
							multiline
							value={data.sources}
							onChange={(v) => patch("sources", v.split("\n").filter(Boolean))}
						/>
					</label>
				</>
			)}
		</div>
	);
}
