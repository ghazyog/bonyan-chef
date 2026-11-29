import { test, expect } from "@playwright/test";
test("targets, scaled portions, edit and remove a meal across local reloads", async ({
	page,
}) => {
	await page.goto("/diary");
	await page.getByRole("link", { name: "ضبط أهدافي" }).click();
	for (const [key, value] of Object.entries({
		kcal: 2100,
		protein: 120,
		carbs: 240,
		fat: 65,
	}))
		await page.locator('input[name="' + key + '"]').fill(String(value));
	await page.getByRole("button", { name: "حفظ الأهداف" }).click();
	await expect(page.locator(".nut-energy")).toContainText(/2\D?100/);
	await page.getByRole("link", { name: "تسجيل وجبة", exact: true }).click();
	await page
		.locator(".meal-tile")
		.filter({ hasText: "كشري مصري" })
		.getByRole("link")
		.click();
	await page.getByRole("button", { name: "100 غ", exact: true }).click();
	await expect(page.getByLabel("وزن الطعام المأكول (غ)")).toHaveValue("100");
	const energy = await page.locator(".facts-energy:visible strong").innerText();
	await page.getByLabel("نوع الوجبة").selectOption("dinner");
	await page.getByRole("button", { name: "سجّل الوجبة" }).click();
	await expect(page.locator(".log-group h3")).toHaveText("عشاء");
	await expect(page.locator(".nut-energy strong")).toHaveText(energy);
	await page.reload();
	await expect(page.locator(".log-row")).toContainText("100 غ");
	await page.getByRole("link", { name: "تعديل كشري مصري" }).click();
	await page.getByLabel("الوزن المأكول (غ)").fill("200");
	await page.getByRole("button", { name: "حفظ التعديل" }).click();
	await expect(page.locator(".log-row")).toContainText("200 غ");
	await page.getByRole("button", { name: "اليوم السابق" }).click();
	await expect(page.locator(".log-row")).toHaveCount(0);
	await page.getByRole("button", { name: "اليوم التالي" }).click();
	await page.getByRole("link", { name: "تعديل كشري مصري" }).click();
	await page.getByRole("button", { name: "حذف الوجبة", exact: true }).click();
	await page.getByRole("button", { name: "تأكيد الحذف" }).click();
	await expect(page.locator(".nut-energy strong")).toHaveText("0");
	await expect(page.locator(".log-row")).toHaveCount(0);
});
test("manual label keeps unknown extras and scales the recorded weight on the chosen day", async ({
	page,
}) => {
	await page.goto("/?date=2026-09-01");
	await page.getByRole("link", { name: "إدخال طعام يدويًا" }).click();
	await page.getByLabel("اسم الطعام").fill("زبادي");
	await page.getByLabel("الوزن المأكول (غ)").fill("150");
	for (const [name, value] of [
		["السعرات (سعرة)", "90"],
		["بروتين (غ)", "8"],
		["كربوهيدرات (غ)", "10"],
		["دهون (غ)", "2"],
	])
		await page.getByLabel(name, { exact: true }).fill(value);
	await page.getByRole("button", { name: "سجّل الطعام" }).click();
	await expect(page).toHaveURL(/date=2026-09-01/);
	await expect(page.locator(".nut-energy strong")).toHaveText("135");
	await expect(page.locator(".log-row")).toContainText("12 غ بروتين");
	await page.getByText("كل قيم اليوم الغذائية").click();
	await expect(page.locator(".nut-table")).toContainText("غير متاح");
	await page.getByRole("button", { name: "بروتين", exact: true }).click();
	await expect(page.locator(".week-chart [aria-current]")).toHaveAttribute(
		"aria-label",
		/12 غ بروتين/,
	);
});
