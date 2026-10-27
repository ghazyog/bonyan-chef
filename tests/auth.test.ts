import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { verifyInitData } from "../src/worker/auth";
const token = "123:local-test-only";
function signed(age: number) {
	const params = new URLSearchParams({
		auth_date: String(Math.floor(Date.now() / 1000) - age),
		user: JSON.stringify({ id: 123, first_name: "Test" }),
	});
	const s = [...params.entries()]
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([k, v]) => `${k}=${v}`)
		.join("\n");
	const key = createHmac("sha256", "WebAppData").update(token).digest();
	params.set("hash", createHmac("sha256", key).update(s).digest("hex"));
	return params.toString();
}
describe("Telegram signature and freshness", () => {
	it("accepts correctly signed fresh data", async () =>
		expect((await verifyInitData(signed(10), token))?.id).toBe(123));
	it("rejects tampering, expiry and future dates", async () => {
		expect(
			await verifyInitData(signed(10).replace("Test", "Forged"), token),
		).toBeNull();
		expect(await verifyInitData(signed(90000), token)).toBeNull();
		expect(await verifyInitData(signed(-300), token)).toBeNull();
	});
});
