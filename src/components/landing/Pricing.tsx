import React from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Coins, Check, Sparkles, Loader2, Heart } from "lucide-react";
import { toast } from "sonner";

import { useUserStore } from "@/store/z-store";
import { getToken } from "@/lib/cookies";
import { usePurchaseTokensPaystack, findPaymentUrl } from "@/queries/token-wallet";
import type { LandingPackage } from "@/lib/landing-data";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type Plan = {
  id: string;
  name: string;
  price: string;
  tokens: string;
  bonusTokens: number;
};

const toPlan = (pkg: LandingPackage): Plan => ({
  id: pkg.id,
  name: pkg.name,
  price: new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: pkg.currency || "NGN",
    maximumFractionDigits: 0,
  }).format(pkg.price),
  tokens: `${pkg.base_tokens.toLocaleString("en-US")} Tokens`,
  bonusTokens: pkg.bonus_tokens,
});

const perks = ["Pay once, use across all exams", "No monthly subscriptions", "Secure payments", "Use on web & mobile"];

interface AuthModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  plan: Plan | null;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onOpenChange, plan }) => {
  const router = useRouter();

  if (!plan) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[420px] rounded-2xl p-6">
        <div className="flex w-full flex-col gap-5 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
            <Coins className="h-6 w-6" />
          </div>

          <DialogHeader className="space-y-1.5 text-center sm:text-center">
            <DialogTitle className="text-xl font-bold text-gray-900">
              Get Started with {plan.name}
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-500">
              You need a Classore account to purchase tokens and access study bundles.
            </DialogDescription>
          </DialogHeader>

          {/* Plan preview summary */}
          <div className="rounded-xl border border-violet-100 bg-violet-50/60 p-3.5 flex items-center justify-between">
            <div className="text-left">
              <p className="text-sm font-bold text-gray-900">{plan.name} Pack</p>
              <p className="text-xs text-violet-700 font-medium">{plan.tokens}</p>
            </div>
            <div className="text-right">
              <p className="text-base font-extrabold text-gray-900">{plan.price}</p>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            <Button
              type="button"
              className="w-full bg-violet-700 hover:bg-violet-800 text-white font-semibold py-2.5 rounded-xl shadow-sm"
              onClick={() => {
                onOpenChange(false);
                router.push("/signin?redirect=/dashboard/wallet");
              }}
            >
              Sign In to Continue
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold py-2.5 rounded-xl"
              onClick={() => {
                onOpenChange(false);
                router.push(`/signup?plan=${plan.name.toLowerCase()}`);
              }}
            >
              Create a Free Account
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default function Pricing({ packages }: { packages: LandingPackage[] }) {
  const { user } = useUserStore();
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const isAuthenticated = isMounted && (Boolean(user) || Boolean(getToken()));
  const plans = React.useMemo(() => packages.map(toPlan), [packages]);

  const [pendingPlanId, setPendingPlanId] = React.useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = React.useState(false);
  const [selectedPlanForAuth, setSelectedPlanForAuth] = React.useState<Plan | null>(null);

  const purchaseMutation = usePurchaseTokensPaystack({
    onSuccess: (data) => {
      const url = findPaymentUrl(data);
      if (url) {
        window.location.href = url;
      } else {
        toast.error("Could not get payment link. Please try again.");
        console.error("[Paystack] No URL found in response:", data);
      }
      setPendingPlanId(null);
    },
    onError: (err: any) => {
      console.error("[Paystack init error]", err);
      const errMsg =
        err?.response?.data?.message ||
        err?.message ||
        "Could not initialize payment. Please try again.";
      toast.error(typeof errMsg === "string" ? errMsg : "Could not initialize payment. Please try again.");
      setPendingPlanId(null);
    },
  });

  const handlePlanClick = (plan: Plan) => {
    if (purchaseMutation.isPending) return;

    if (!isAuthenticated) {
      setSelectedPlanForAuth(plan);
      setAuthModalOpen(true);
      return;
    }

    setPendingPlanId(plan.id);
    purchaseMutation.mutate({ packageId: plan.id, origin: "web" });
  };

  return (
    <section id="pricing" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-violet-700">Pricing That Works For You</p>
        <h2 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">Affordable Learning with Tokens</h2>
        <p className="mx-auto mt-3 max-w-xl text-gray-500">
          Choose a plan that fits your goals. Spend tokens to access any exam, lesson or test.
        </p>
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-orange-50 px-4 py-2 text-sm font-semibold text-orange-700">
          <Heart aria-hidden="true" className="h-4 w-4 shrink-0 fill-orange-500 text-orange-500" />
          1% of every payment helps a child return to school.
        </p>
      </div>

      {plans.length > 0 && (
        <div
          className="mt-8 flex overflow-x-auto snap-x snap-mandatory hide-scrollbar py-4 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 md:grid-cols-3 lg:[grid-template-columns:repeat(var(--plan-cols),minmax(0,1fr))] sm:auto-rows-fr gap-4"
          style={{ "--plan-cols": Math.min(plans.length, 5) } as React.CSSProperties}
        >
          {plans.map((plan) => {
            const isPendingThisPlan = purchaseMutation.isPending && pendingPlanId === plan.id;

            return (
              <div
                key={plan.id}
                onClick={() => handlePlanClick(plan)}
                className="group flex flex-col items-center shrink-0 w-[70%] sm:w-auto snap-center rounded-2xl border border-gray-100 bg-white p-5 text-center shadow-sm transition-all duration-200 cursor-pointer hover:-translate-y-1 hover:border-violet-300 hover:shadow-xl"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 transition-transform duration-200 group-hover:scale-105">
                  <Coins aria-hidden="true" className="h-5 w-5 text-violet-700" />
                </div>
                <h3 className="mt-3 font-bold text-gray-900">{plan.name}</h3>
                <p className="mt-1 text-2xl font-extrabold text-gray-900">{plan.price}</p>
                <p className="text-sm text-gray-500">{plan.tokens}</p>
                {/* The line is kept when there is no bonus so every card lines up. */}
                <p className="mt-2 min-h-[1.5rem]">
                  {plan.bonusTokens > 0 && (
                    <span className="rounded-full border border-green-200 bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                      +{plan.bonusTokens.toLocaleString("en-US")} bonus
                    </span>
                  )}
                </p>

                <button
                  type="button"
                  disabled={purchaseMutation.isPending}
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlanClick(plan);
                  }}
                  className="mt-4 w-full rounded-lg border border-violet-600 py-2.5 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-50 disabled:opacity-60 cursor-pointer"
                >
                  {isPendingThisPlan ? (
                    <span className="flex items-center justify-center gap-1.5">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Processing…
                    </span>
                  ) : (
                    "Get Started"
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Why Classore banner */}
      <Link
        href={isAuthenticated ? "/dashboard/wallet" : "/signup"}
        className="group mt-4 flex flex-col gap-4 rounded-2xl border border-violet-100/70 bg-[#F8F5FE] p-5 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <Sparkles aria-hidden="true" className="h-5 w-5" />
          </div>
          <h3 className="whitespace-nowrap font-bold text-gray-900">Why Classore?</h3>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:flex lg:gap-6">
          {perks.map((p) => (
            <li key={p} className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-violet-700 text-white">
                <Check aria-hidden="true" className="h-2.5 w-2.5 stroke-[3]" />
              </span>
              {p}
            </li>
          ))}
        </ul>
      </Link>

      {/* Auth required modal */}
      <AuthModal
        isOpen={authModalOpen}
        onOpenChange={setAuthModalOpen}
        plan={selectedPlanForAuth}
      />
    </section>
  );
}
