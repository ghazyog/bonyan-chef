import { useEffect, useState } from "react";
import { api } from "../lib/api";
export function AdminLogin({ onSignedIn }: { onSignedIn: () => void }) {
	const [dev, setDev] = useState(false),
		[error, setError] = useState("");
	useEffect(() => {
		void api<{ available: boolean }>("/auth/dev-login").then((r) =>
			setDev(r.available),
		);
		const code = new URLSearchParams(location.hash.slice(1)).get("code");
		if (code) {
			history.replaceState(null, "", "/admin");
			void api("/auth/admin-link", { json: { code } }).then(onSignedIn, (e) =>
				setError(e.message),
			);
		}
	}, []);
	return (
		<main className="login-page">
			<h1>لوحة إدارة تغذية بنيان</h1>
			<p>
				افتح البوت وأرسل <bdi>/admin</bdi> للحصول على رابط دخول خاص بك.
			</p>
			{dev && (
				<button
					className="bc-button"
					onClick={() =>
						void api("/auth/dev-login", { json: {} }).then(onSignedIn, (e) =>
							setError(e.message),
						)
					}
				>
					دخول تجريبي (على جهازك فقط)
				</button>
			)}
			<p role="alert">{error}</p>
		</main>
	);
}
