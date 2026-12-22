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

const fetchJson = async (url: string, key: string): Promise<Record<string, unknown> | null> => {
	try {
		const response = await fetch(url, {
			headers: { "x-landing-key": key },
			signal: AbortSignal.timeout(8000),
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

export const getLandingData = async (): Promise<{ data: LandingData; complete: boolean }> => {
	const key = process.env.LANDING_API_KEY;
	if (!key) return { data: { packages: [], avatars: [] }, complete: false };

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

	return {
		data: { packages, avatars },
		complete: packages.length > 0 && avatars.length >= MIN_AVATARS,
	};
};
