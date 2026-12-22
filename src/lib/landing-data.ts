// Server-only: runs in getStaticProps, so LANDING_API_KEY never reaches the browser.

export interface LandingPackage {
	id: string;
	name: string;
	price: number;
	currency: string;
	base_tokens: number;
	bonus_tokens: number;
}

export interface LandingData {
	packages: LandingPackage[];
	avatars: string[];
}

const MAIN_API_URL = (
	process.env.NEXT_PUBLIC_API_URL ||
	"https://classore-be-june-224829194037.europe-west1.run.app/classore/v1"
).replace(/\/+$/, "");

const CBT_API_URL = (
	process.env.NEXT_PUBLIC_CBT_API_URL ||
	"https://classore-cbt-backend-224829194037.us-central1.run.app"
).replace(/\/+$/, "");

// A few photos look like a community; one or two look like a mistake.
export const MIN_AVATARS = 3;
const MAX_AVATARS = 5;

// A backend that has scaled to zero can take 45s to answer. The refresh runs in the
// background, so waiting is free for visitors; a production build allows 60s per page.
const REQUEST_TIMEOUT_MS = 50_000;

const fetchJson = async (url: string, key: string): Promise<Record<string, unknown> | null> => {
	try {
		const response = await fetch(url, {
			headers: { "x-landing-key": key },
			signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
		});
		if (!response.ok) return null;
		return (await response.json()) as Record<string, unknown>;
	} catch {
		return null;
	}
};

const isPackage = (value: unknown): value is LandingPackage => {
	const p = value as LandingPackage;
	return (
		!!p &&
		typeof p.id === "string" &&
		typeof p.name === "string" &&
		typeof p.price === "number" &&
		typeof p.base_tokens === "number"
	);
};

const isHttps = (value: unknown): value is string =>
	typeof value === "string" && value.startsWith("https://");

export interface LandingResult {
	data: LandingData;
	/** Everything the page shows is present. */
	complete: boolean;
	/** A request failed and left part of the page empty. */
	failed: boolean;
}

export const getLandingData = async (): Promise<LandingResult> => {
	const key = process.env.LANDING_API_KEY;
	if (!key) return { data: { packages: [], avatars: [] }, complete: false, failed: false };

	const [packagesRes, mainAvatarsRes, cbtAvatarsRes] = await Promise.all([
		fetchJson(`${MAIN_API_URL}/public/landing/packages`, key),
		fetchJson(`${MAIN_API_URL}/public/landing/avatars`, key),
		fetchJson(`${CBT_API_URL}/api/v1/public/avatars/`, key),
	]);

	const packages = Array.isArray(packagesRes?.packages)
		? (packagesRes.packages as unknown[]).filter(isPackage)
		: [];

	// Alternate between the two apps so neither one dominates the row.
	const lists = [mainAvatarsRes?.avatars, cbtAvatarsRes?.avatars].map((list) =>
		Array.isArray(list) ? (list as unknown[]).filter(isHttps) : [],
	);
	const avatars: string[] = [];
	for (let i = 0; avatars.length < MAX_AVATARS && i < Math.max(...lists.map((l) => l.length)); i++) {
		for (const list of lists) {
			if (list[i] && !avatars.includes(list[i]) && avatars.length < MAX_AVATARS) avatars.push(list[i]);
		}
	}

	const enoughAvatars = avatars.length >= MIN_AVATARS;
	return {
		data: { packages, avatars },
		complete: packages.length > 0 && enoughAvatars,
		failed: !packagesRes || (!enoughAvatars && (!mainAvatarsRes || !cbtAvatarsRes)),
	};
};
