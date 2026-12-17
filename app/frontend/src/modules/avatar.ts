// Deterministic initials-avatar fallback: two initials and a palette colour
// derived from the seed (nickname > name > email). No storage, no network.
const PALETTE = ["#0f766e", "#1d4ed8", "#6d28d9", "#be185d", "#c2410c", "#a16207", "#15803d", "#0e7490"];

export function avatarInitials(seed: string): string {
	const words = seed.trim().split(/[\s._@-]+/).filter(Boolean);
	if (words.length === 0) {
		return "?";
	}
	const letters = words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2);
	return letters.toUpperCase();
}

export function avatarColor(seed: string): string {
	let hash = 0;
	for (let i = 0; i < seed.length; i++) {
		hash = (hash * 31 + seed.charCodeAt(i)) | 0;
	}
	return PALETTE[Math.abs(hash) % PALETTE.length];
}
