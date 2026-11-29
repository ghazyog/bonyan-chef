import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-700.css";
import "@fontsource/tajawal/arabic-400.css";
import "@fontsource/tajawal/arabic-500.css";
import "@fontsource/tajawal/arabic-700.css";
import "./brand.css";
import "./styles.css";
import "./nutrition.css";
import "./kitchen.css";
import { AppProvider } from "./state";
import { App } from "./App";
import { startTelegram } from "./lib/telegram";
import { registerServiceWorker } from "./lib/install";
startTelegram("#FFF6E8");
registerServiceWorker();
createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<BrowserRouter>
			<AppProvider>
				<App />
			</AppProvider>
		</BrowserRouter>
	</StrictMode>,
);
