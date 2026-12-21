import { useQuery } from "@tanstack/react-query";
import React from "react";

import { getToken } from "@/lib/cookies";
import { useUserStore } from "@/store/z-store";

type UserType = "STUDENT" | "PARENT";

const API_URL =
	process.env.NEXT_PUBLIC_API_URL ||
	"https://classore-be-june-224829194037.europe-west1.run.app/classore/v1";

const isUserType = (value: unknown): value is UserType =>
	value === "STUDENT" || value === "PARENT";

// Plain fetch on purpose: the shared axios client clears the session on a 401, and simply
// looking at the landing page should never sign anyone out.
const fetchUserType = async (token: string, signal?: AbortSignal): Promise<UserType | null> => {
	const response = await fetch(`${API_URL}/auth/profile`, {
		headers: { Authorization: `Bearer ${token}` },
		signal,
	});
	if (response.status === 401 || response.status === 403) return null;
	if (!response.ok) throw new Error(`Profile request failed with ${response.status}`);
	const body = await response.json();
	const userType = body?.data?.user_type;
	return isUserType(userType) ? userType : null;
};

export type LandingSession =
	| { status: "guest" | "loading" }
	| { status: "signed-in"; userType: UserType; dashboardHref: string; ctaLabel: string };

/**
 * Who is looking at the landing page. Anything uncertain resolves to "guest", and the server
 * render is always "guest"; "loading" only happens in the browser when there is a token.
 */
export const useLandingSession = (): LandingSession => {
	const [mounted, setMounted] = React.useState(false);
	React.useEffect(() => setMounted(true), []);

	const storedType = useUserStore((state) => state.user?.user_type);
	const token = mounted ? getToken() : undefined;

	const { data, isPending, isError } = useQuery({
		queryKey: ["landing-session", token],
		queryFn: ({ signal }) => fetchUserType(token as string, signal),
		enabled: Boolean(token),
		staleTime: 5 * 60_000,
		retry: false,
	});

	if (!token || isError || data === null) return { status: "guest" };

	// While the check is in flight, trust the user type saved at sign-in if there is one.
	const userType = data ?? (isPending && isUserType(storedType) ? storedType : undefined);
	if (!userType) return { status: "loading" };

	return userType === "PARENT"
		? { status: "signed-in", userType, dashboardHref: "/parents/dashboard", ctaLabel: "Go to Dashboard" }
		: { status: "signed-in", userType, dashboardHref: "/dashboard", ctaLabel: "Continue Learning" };
};
