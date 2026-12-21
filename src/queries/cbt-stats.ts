import { useQuery } from "@tanstack/react-query";

// Public, rounded-down student count from the Classore CBT backend.
const BASE_URL = (
	process.env.NEXT_PUBLIC_CBT_API_URL ||
	"https://classore-cbt-backend-224829194037.us-central1.run.app"
).replace(/\/+$/, "");

const getStudentCount = async (signal?: AbortSignal): Promise<number> => {
	const response = await fetch(`${BASE_URL}/api/v1/public/stats/`, { signal });
	if (!response.ok) throw new Error(`CBT API responded with ${response.status}`);
	const data: { students?: unknown } = await response.json();
	if (typeof data.students !== "number" || !Number.isFinite(data.students)) {
		throw new Error("CBT API returned an invalid student count");
	}
	return data.students;
};

export const useStudentCount = () =>
	useQuery({
		queryKey: ["cbt-student-count"],
		queryFn: ({ signal }) => getStudentCount(signal),
		staleTime: 10 * 60 * 1000,
		retry: 1,
		refetchOnWindowFocus: false,
	});
