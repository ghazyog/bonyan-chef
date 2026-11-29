"""Build local lookup assets from the USDA FNDDS 2021–2023 and SR Legacy releases.
Pass the survey JSON zip, Ingredient Nutrient Values workbook, and SR Legacy CSV zip
in that order. Run from the app root with Python 3 and openpyxl.
"""
import csv
import io
import json
import re
import sys
import zipfile
from collections import Counter
from pathlib import Path

import openpyxl

survey_path, ingredient_path, legacy_path = sys.argv[1:]
codes = dict(zip([208, 203, 205, 204, 291, 269, 606, 307],
                 ["kcal", "protein", "carbs", "fat", "fiber", "sugar", "saturatedFat", "sodium"]))
sr_codes = dict(zip([1008, 1003, 1005, 1004, 1079, 2000, 1258, 1093], codes.values()))


def profile(values):
    if not all(k in values for k in ("kcal", "protein", "carbs", "fat")):
        return None
    return {k: values.get(k) for k in codes.values()}


def food(ident, name):
    return dict(id=ident, name=name, values={})


foods = {}
for key, item in json.loads(Path("src/shared/food-reference.json").read_text(encoding="utf-8")).items():
    foods[key] = dict(id=key, name=item["source"], ar=item["ar"], values=item["per100"], fdc=item["fdcId"])

book = openpyxl.load_workbook(ingredient_path, read_only=True, data_only=True)
for code, name, nutrient, _, value, *_ in book.active.iter_rows(min_row=3, values_only=True):
    if nutrient in codes and isinstance(value, (float, int)) and value >= 0:
        ident = f"ing-{code}"
        foods.setdefault(ident, food(ident, name))["values"][codes[nutrient]] = value
book.close()
with zipfile.ZipFile(legacy_path) as archive:
    def rows(table):
        filename = next(n for n in archive.namelist() if n.endswith("/" + table + ".csv"))
        return csv.DictReader(io.TextIOWrapper(archive.open(filename), encoding="utf-8-sig"))
    existing = {f.get("fdc") for f in foods.values()}
    for r in rows("food"):
        code = int(r["fdc_id"])
        if code not in existing:
            ident = f"sr-{code}"
            foods[ident] = {**food(ident, r["description"]), "fdc": code}
    for r in rows("food_nutrient"):
        nutrient = sr_codes.get(int(r["nutrient_id"]))
        item = foods.get("sr-" + r["fdc_id"])
        if nutrient and item and r["amount"] and float(r["amount"]) >= 0:
            item["values"][nutrient] = float(r["amount"])
foods = {key: {**f, "values": profile(f["values"])} for key, f in foods.items() if profile(f["values"])}

# A culinary style is assigned only when the dish name identifies one.
styles = {
    "أمريكي": r"burger|hot dog|chili con carne|gumbo|jambalaya|buffalo|pulled pork|barbecue|macaroni and cheese|clam chowder|sloppy joe|cobb salad|philly|meatloaf|meat loaf|corndog",
    "مكسيكي": r"taco|burrito|enchilada|quesadilla|tamale|fajita|mexican|tostada|chilaquiles",
    "إيطالي": r"pizza|lasagna|ravioli|manicotti|parmigiana|carbonara|italian|risotto|tortellini",
    "صيني": r"chow mein|lo mein|egg foo|chinese|kung pao|general tso|wonton|egg roll|fried rice",
    "ياباني": r"sushi|tempura|japanese|teriyaki|yakisoba|miso",
    "هندي": r"biryani|tikka|masala|tandoori|indian|samosa",
    "تايلاندي": r"thai|pad thai",
    "فيتنامي": r"vietnamese|\bpho\b|banh mi",
    "كوري": r"korean|kimchi|bulgogi|bibimbap",
    "فرنسي": r"quiche|ratatouille|bouillabaisse|french onion|croque",
    "يوناني": r"greek|gyro|spanakopita|souvlaki",
    "شامي": r"tabbouleh|tabouli|fattoush|shawarma|kibbe",
    "إسباني": r"paella|spanish tortilla|gazpacho",
    "كاريبي": r"caribbean|jamaican|puerto rican|cuban|jerk chicken",
}
meat = r"\b(beef|chicken|turkey|pork|lamb|ham|fish|salmon|shrimp|tuna|crab|lobster|clam|oyster|duck|veal|bacon|sausage|anchov\w*|sardine|shellfish|poultry|pepperoni|salami|frankfurter|gelatin|lard|meat)\b"
plant = r"^(?:vegetables?|fruits?|beans?|rice|wheat|bread flour|flour|oil|onions?|garlic|peppers?|spices|tomato\w*|potato\w*|carrots?|spinach|broccoli|lettuce|peas|lentils|chickpeas|corn|squash|mushrooms?|cabbage|cucumber|milk|cream|butter|eggs?|yogurt|salt|sugar|water|beverages, water|lemon|lime|pasta, dry|pasta, cooked|celery|parsley|cilantro|vinegar|avocados?|oats|nuts|seeds)\b"
mixed = r"mixed dishes|sandwich|soup|omelet|stir-fry|burger|burrito|taco|pizza|fried rice|dumpling|salad|pancake|macaroni and cheese|sushi|meatloaf|frankfurter sandwiches"
with zipfile.ZipFile(survey_path) as archive:
    records = next(iter(json.load(archive.open(next(n for n in archive.namelist() if n.endswith(".json")))).values()))
dishes = []
for d in records:
    title = d["description"]
    name = title.lower()
    group = d["wweiaFoodCategory"]["wweiaFoodCategoryDescription"]
    if name.startswith(("topping from", "sauce from")) or not re.search(mixed, group.lower()):
        continue
    v = profile({codes[int(n["nutrient"]["number"])]: n["amount"] for n in d["foodNutrients"]
                 if str(n["nutrient"]["number"]).isdigit() and int(n["nutrient"]["number"]) in codes})
    parts = Counter()
    complete = True
    for part in d["inputFoods"]:
        ident = "ing-" + str(part["ingredientCode"])
        weight = part.get("ingredientWeight", 0)
        if weight <= 0 or ident not in foods:
            complete = False
        else:
            parts[ident] += weight
    if not v or not parts:
        continue
    names = [foods[key]["name"].lower() for key in parts]
    contains = any(re.search(meat, item) and not re.search(r"meatless|substitute|vegetarian|imitation|meat alternative", item) for item in names)
    diet = "meat" if contains else "unspecified"
    if complete and not contains and all(re.search(plant, s) for s in names):
        diet = "vegetarian"
    cuisine = next((c for c, p in styles.items() if re.search(p, name)), "دولي")
    budget = "premium" if re.search(r"shrimp|salmon|lobster|crab|steak|veal|lamb", name) else "budget" if re.search(r"bean|lentil|potato|rice|egg|macaroni", name) and not contains else "standard"
    portions = sorted(d["foodPortions"], key=lambda p:p.get("sequenceNumber", 999))
    portion = next((round(p["gramWeight"], 1) for p in portions if 15 <= p["gramWeight"] <= 750 and not re.search(r"not specified|quantity|ounce|1 oz",p["portionDescription"],re.I)), 100)
    dishes.append(dict(id="fdc-" + str(d["fdcId"]), name=title, fdc=d["fdcId"], category=group,
                       cuisine=cuisine, diet=diet, budget=budget, portion=portion, values=v,
                       parts=[[k,round(g,3)] for k,g in parts.items()], complete=complete))
curated = []
for row in json.loads(Path("seed/world-recipes.json").read_text(encoding="utf-8")):
    parts = row.pop("parts")
    grams = sum(parts.values())
    values = {}
    for k in codes.values():
        values[k] = (round(sum(foods[key]["values"][k] * g for key, g in parts.items()) / grams, 5)
                     if all(foods[key]["values"][k] is not None for key in parts) else None)
    curated.append({**row, "id": "kitchen-" + row["id"], "category": "وصفة بنيان", "complete": True,
                    "portion": round(grams, 1), "values": values, "parts": list(parts.items())})
dishes = curated + dishes
out = Path("public/food-data")
out.mkdir(parents=True, exist_ok=True)
for filename, items in [("foods",list(foods.values())), ("dishes",dishes)]:
    (out / (filename + ".json")).write_text(json.dumps(items, ensure_ascii=False, separators=(",",":")), encoding="utf-8")
print("Ingredients:",len(foods),"Dish profiles:",len(dishes))
print("Diet breakdown:",Counter(d["diet"] for d in dishes))
