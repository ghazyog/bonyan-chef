import {
	createContext,
	useContext,
	useEffect,
	useState,
	type ReactNode,
} from "react";
import { z } from "zod";
import {
	catalogSchema,
	pantrySchema,
	preferencesSchema,
	defaultPreferences,
	type Catalog,
	type Pantry,
	type Preferences,
} from "../shared/domain";
import { api, setToken } from "./lib/api";
import { tg, inTelegram } from "./lib/telegram";
const localSchema = z.object({
	version: z.literal(1),
	pantry: pantrySchema,
	preferences: preferencesSchema,
	shopping: z.array(z.string()).max(100),
	saved: z.array(z.string()).max(100),
	likes: z.record(z.string(), z.enum(["like", "dislike"])),
});
function initial() {
	try {
		const p = localSchema.safeParse(
			JSON.parse(localStorage.getItem("bc:device") ?? "null"),
		);
		if (p.success) return p.data;
	} catch {}
	return {
		version: 1 as const,
		pantry: [] as Pantry,
		preferences: defaultPreferences,
		shopping: [] as string[],
		saved: [] as string[],
		likes: {} as Record<string, "like" | "dislike">,
	};
}
function useStore() {
	const [device, setDevice] = useState(initial),
		[catalog, setCatalog] = useState<Catalog | null>(null),
		[error, setError] = useState(""),
		[offline, setOffline] = useState(false),
		[session, setSession] = useState({ ready: !inTelegram, isAdmin: false });
	async function refresh() {
		try {
			const response = await fetch("/api/catalog", {
				credentials: "omit",
				cache: "no-cache",
			});
			if (!response.ok) throw new Error();
			const data = catalogSchema.parse(await response.json());
			setCatalog(data);
			setOffline(!navigator.onLine);
			setError("");
			try {
				localStorage.setItem("bc:catalog", JSON.stringify(data));
			} catch {
				setError("تعذّر حفظ نسخة دون اتصال.");
			}
		} catch {
			try {
				const data = catalogSchema.parse(
					JSON.parse(localStorage.getItem("bc:catalog") ?? "null"),
				);
				setCatalog(data);
				setOffline(true);
			} catch {
				setError("تعذّر تحميل الوصفات. تحقق من الاتصال ثم أعد المحاولة.");
			}
		}
	}
	useEffect(() => {
		void refresh();
		const online = () => void refresh();
		window.addEventListener("online", online);
		window.addEventListener("offline", online);
		return () => {
			window.removeEventListener("online", online);
			window.removeEventListener("offline", online);
		};
	}, []);
	useEffect(() => {
		try {
			localStorage.setItem("bc:device", JSON.stringify(device));
		} catch {
			setError("مساحة الحفظ غير متاحة. التغييرات لهذه الجلسة فقط.");
		}
	}, [device]);
	useEffect(() => {
		if (!inTelegram || !tg) return;
		api<{ token: string; user: { isAdmin: boolean } }>("/auth/telegram", {
			json: { initData: tg.initData },
		}).then(
			(r) => {
				setToken(r.token);
				setSession({ ready: true, isAdmin: r.user.isAdmin });
			},
			() => setSession({ ready: true, isAdmin: false }),
		);
	}, []);
	const pantry = device.pantry,
		preferences = device.preferences;
	const setPantry = (p: Pantry) => setDevice((d) => ({ ...d, pantry: p }));
	const setPreferences = (p: Preferences) =>
		setDevice((d) => ({ ...d, preferences: p }));
	const toggleSaved = (id: string) =>
		setDevice((d) => ({
			...d,
			saved: d.saved.includes(id)
				? d.saved.filter((x) => x !== id)
				: [...d.saved, id],
		}));
	const shopping = (id: string) =>
		setDevice((d) => ({
			...d,
			shopping: d.shopping.includes(id) ? d.shopping : [...d.shopping, id],
		}));
	const removeShopping = (id: string) =>
		setDevice((d) => ({ ...d, shopping: d.shopping.filter((x) => x !== id) }));
	const feedback = (id: string, v: "like" | "dislike") =>
		setDevice((d) => ({
			...d,
			likes: { ...d.likes, [id]: v },
			preferences: {
				...d.preferences,
				tags:
					v === "like"
						? [
								...new Set([
									...d.preferences.tags,
									...(catalog?.recipes.find((r) => r.id === id)?.tags ?? []),
								]),
							]
						: d.preferences.tags,
			},
		}));
	return {
		catalog,
		refresh,
		error,
		offline,
		session,
		pantry,
		setPantry,
		preferences,
		setPreferences,
		device,
		toggleSaved,
		shopping,
		removeShopping,
		feedback,
	};
}
const Context = createContext<ReturnType<typeof useStore> | null>(null);
export function AppProvider({ children }: { children: ReactNode }) {
	return <Context.Provider value={useStore()}>{children}</Context.Provider>;
}
export function useApp() {
	return useContext(Context)!;
}
