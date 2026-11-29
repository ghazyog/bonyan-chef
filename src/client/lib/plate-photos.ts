// Each record maps to the photograph of that specific preparation.
const world = new Set([
	"burger",
	"mujadara",
	"taco",
	"steak",
	"gazpacho",
	"dal",
	"greek",
	"tabbouleh",
	"couscous",
	"paella",
	"salmon",
	"pasta",
	"chicken",
	"tortilla",
	"kabsa",
	"jollof",
	"adas",
	"tunis",
	"ful-sudani",
	"arroz",
	"menemen",
	"iraq",
	"mafe",
	"patatas",
	"ratatouille",
	"maqluba",
	"fattoush",
	"chaufarice",
	"fdc-2708612",
	"fdc-2708960",
	"fdc-2708295",
	"fdc-2708333",
	"fdc-2708036",
]);
const egyptian = new Set([
	"koshari",
	"ful",
	"lentil-soup",
	"molokhia",
	"potato-tray",
	"taameya",
	"vermicelli-rice",
	"shakshuka",
]);
export function platePhoto(id: string) {
	if (egyptian.has(id)) return "/dishes/plates/" + id + ".png";
	const key = id.replace(/^kitchen-/, "");
	return world.has(key) ? "/dishes/world/" + key + ".webp" : undefined;
}
