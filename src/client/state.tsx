import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useState,
	type ReactNode,
} from "react";
import { api, setToken } from "./lib/api";
import { inTelegram, tg } from "./lib/telegram";
import {
	daySchema,
	entrySchema,
	mealCatalogSchema,
	targetSchema,
	type Entry,
	type MealCatalog,
	type Targets,
} from "../shared/nutrition";

const prefix = "bonyan:nutrition:v1:";
const catalogKey = "bc:nutrition-catalog";
type Diary = {
	entries: Entry[];
	goals: Record<string, Targets>;
	saved: string[];
};
function readDiary(): Diary {
	const diary: Diary = { entries: [], goals: {}, saved: [] };
	try {
		// Keep existing bookmarks on the same device. Per-dish overrides support removal.
		const saved = new Set<string>();
		try {
			const legacy = JSON.parse(
				localStorage.getItem("bc:device") ?? "{}",
			)?.saved;
			if (Array.isArray(legacy))
				for (const id of legacy) if (typeof id === "string") saved.add(id);
		} catch {
			/* A damaged legacy bookmark file is independent of nutrition records. */
		}
		for (let i = 0; i < localStorage.length; i++) {
			const key = localStorage.key(i);
			if (!key?.startsWith(prefix)) continue;
			const [kind, id] = key.slice(prefix.length).split(":");
			try {
				const value = JSON.parse(localStorage.getItem(key) ?? "null");
				if (kind === "entry") {
					const record = entrySchema.safeParse(value);
					if (record.success && record.data.id === id)
						diary.entries.push(record.data);
				} else if (kind === "goal" && daySchema.safeParse(id).success) {
					const goal = targetSchema.safeParse(value);
					if (goal.success) diary.goals[id] = goal.data;
				} else if (kind === "saved") {
					if (value === true) saved.add(id);
					if (value === false) saved.delete(id);
				}
			} catch {
				/* A damaged record must not hide the rest of the diary. */
			}
		}
		diary.saved = [...saved];
	} catch {
		/* Device storage may be unavailable. Writes report the error. */
	}
	return diary;
}
function cachedCatalog() {
	try {
		return mealCatalogSchema.parse(
			JSON.parse(localStorage.getItem(catalogKey) ?? "null"),
		);
	} catch {
		return null;
	}
}
function useStore() {
	const [diary, setDiary] = useState(readDiary);
	const [catalog, setCatalog] = useState<MealCatalog | null>(cachedCatalog);
	const [loading, setLoading] = useState(true),
		[catalogError, setCatalogError] = useState("");
	const [storageError, setStorageError] = useState(""),
		[notice, setNotice] = useState("");
	const [offline, setOffline] = useState(!navigator.onLine);
	const [session, setSession] = useState({
		ready: !inTelegram,
		isAdmin: false,
	});
	const refresh = useCallback(async () => {
		try {
			const response = await fetch("/api/meals", {
				credentials: "omit",
				cache: "no-cache",
			});
			if (!response.ok) throw new Error();
			const data = mealCatalogSchema.parse(await response.json());
			setCatalog(data);
			setCatalogError("");
			setOffline(!navigator.onLine);
			try {
				localStorage.setItem(catalogKey, JSON.stringify(data));
			} catch {
				/* The active catalog is usable in memory. */
			}
		} catch {
			const cached = cachedCatalog();
			if (cached) {
				setCatalog(cached);
				setOffline(true);
			} else
				setCatalogError("تعذّر تحميل الوجبات. تحقق من الاتصال وأعد المحاولة.");
		} finally {
			setLoading(false);
		}
	}, []);
	useEffect(() => {
		void refresh();
		const disconnected = () => setOffline(true);
		const sync = (e: StorageEvent) => {
			if (!e.key || e.key.startsWith(prefix) || e.key === "bc:device")
				setDiary(readDiary());
		};
		window.addEventListener("storage", sync);
		window.addEventListener("online", refresh);
		window.addEventListener("offline", disconnected);
		return () => {
			window.removeEventListener("storage", sync);
			window.removeEventListener("online", refresh);
			window.removeEventListener("offline", disconnected);
		};
	}, [refresh]);
	useEffect(() => {
		if (!inTelegram || !tg) return;
		void api<{ token: string; user: { isAdmin: boolean } }>("/auth/telegram", {
			json: { initData: tg.initData },
		}).then(
			(r) => {
				setToken(r.token);
				setSession({ ready: true, isAdmin: r.user.isAdmin });
			},
			() => setSession({ ready: true, isAdmin: false }),
		);
	}, []);
	function persist(key: string, value: unknown) {
		try {
			if (value === undefined) localStorage.removeItem(prefix + key);
			else localStorage.setItem(prefix + key, JSON.stringify(value));
			setDiary(readDiary());
			setStorageError("");
			return true;
		} catch {
			setStorageError(
				"تعذّر الحفظ على الجهاز. اسمح بالتخزين أو وفّر مساحة ثم أعد المحاولة.",
			);
			return false;
		}
	}
	const saveEntry = (entry: Entry) =>
		persist("entry:" + entry.id, entrySchema.parse(entry));
	const removeEntry = (id: string) => persist("entry:" + id, undefined);
	const saveGoals = (date: string, goals: Targets) =>
		persist("goal:" + daySchema.parse(date), targetSchema.parse(goals));
	const toggleSaved = (id: string) =>
		persist("saved:" + id, !diary.saved.includes(id));
	return {
		diary,
		catalog,
		loading,
		catalogError,
		storageError,
		notice,
		setNotice,
		offline,
		session,
		refresh,
		saveEntry,
		removeEntry,
		saveGoals,
		toggleSaved,
	};
}
const Context = createContext<ReturnType<typeof useStore> | null>(null);
export function AppProvider({ children }: { children: ReactNode }) {
	return <Context.Provider value={useStore()}>{children}</Context.Provider>;
}
export function useApp() {
	return useContext(Context)!;
}
