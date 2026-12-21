/** @type {import('next').NextConfig} */
const nextConfig = {
	transpilePackages: ["@untitled-ui/icons-react"],
	reactStrictMode: true,
	images: {
		// Keep optimized images cached for 31 days instead of Next's 60 seconds, so the CDN
		// serves repeat visits instead of re-optimizing the same image on the server.
		minimumCacheTTL: 60 * 60 * 24 * 31,
		remotePatterns: [
			{ protocol: "https", hostname: "flagsapi.com" },
			{ protocol: "https", hostname: "images.unsplash.com" },
			{ protocol: "https", hostname: "res.cloudinary.com" },
			{ protocol: "https", hostname: "storage.googleapis.com" },
			{ protocol: "https", hostname: "**.googleusercontent.com" },
			{ protocol: "https", hostname: "i.pravatar.cc" },
			{ protocol: "https", hostname: "picsum.photos" },
			{ protocol: "http", hostname: "dummyimage.com" },
			{ protocol: "http", hostname: "classore.com" },
			{ protocol: "http", hostname: "storage.googleapis.com" },
		],
	},
	eslint: {
		dirs: ["."],
	},
	async headers() {
		return [
			{
				// Files in public/assets keep the same name when replaced, so they are cached
				// for 30 days (revalidated in the background for a day) rather than forever.
				source: "/assets/:path*",
				headers: [
					{
						key: "Cache-Control",
						value: "public, max-age=2592000, stale-while-revalidate=86400",
					},
				],
			},
		];
	},
	async redirects() {
		return [
			{
				source: "/dashboard/study-guides",
				destination: "/dashboard/education-hub",
				permanent: true,
			},
			{
				source: "/dashboard/study-guides/:id",
				destination: "/dashboard/education-hub/:id",
				permanent: true,
			},
		];
	},
};

export default nextConfig;
