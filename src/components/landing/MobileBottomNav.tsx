import Link from "next/link";
import { FileText, Trophy, Home, BookOpen, User, type LucideIcon } from "lucide-react";

import { useLandingSession } from "@/hooks/use-landing-session";

const items: { label: string; href: string; icon: LucideIcon; active?: boolean }[] = [
  { label: "Exams", href: "#exams", icon: FileText },
  { label: "Contests", href: "#contests", icon: Trophy },
  { label: "Home", href: "/", icon: Home, active: true },
  { label: "Study", href: "/signin", icon: BookOpen },
  { label: "Profile", href: "/signin", icon: User },
];

const signedInHrefs = {
  STUDENT: { Study: "/dashboard/courses", Profile: "/dashboard/settings" } as Record<string, string>,
  PARENT: { Study: "/parents/dashboard", Profile: "/parents/dashboard" } as Record<string, string>,
};

export default function MobileBottomNav() {
  const session = useLandingSession();
  const overrides = session.status === "signed-in" ? signedInHrefs[session.userType] : {};

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-around border-t border-gray-100 bg-white py-2 lg:hidden">
      {items.map((item) => (
        <Link
          key={item.label}
          href={overrides[item.label] ?? item.href}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-[10px] font-medium ${
            item.active ? "text-violet-700" : "text-gray-400 hover:text-violet-700"
          }`}
        >
          <item.icon className="h-5 w-5" />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
