import { describe, expect, it } from "vitest";
import { avatarColor, avatarInitials } from "./avatar";

describe("avatar fallback", () => {
	it("builds two initials from words and emails", () => {
		expect(avatarInitials("Mario Rossi")).toBe("MR");
		expect(avatarInitials("mario.rossi@example.com")).toBe("MR");
	});

	it("falls back to two letters for a single word, ? for nothing", () => {
		expect(avatarInitials("admin")).toBe("AD");
		expect(avatarInitials("")).toBe("?");
	});

	it("picks a stable palette colour per seed", () => {
		expect(avatarColor("mario")).toBe(avatarColor("mario"));
		expect(avatarColor("mario")).toMatch(/^#[0-9a-f]{6}$/);
		expect(avatarColor("x")).not.toBe(avatarColor("y"));
	});
});
