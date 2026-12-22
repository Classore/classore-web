import { ExternalLink } from "lucide-react";
import Image from "next/image";
import React from "react";

import MobileAppImg from "@/assets/images/mobile-img.webp";
import { AppStore, CbtPlayStore, PlayStore } from "@/components/shared/app-download";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";

interface DownloadModalProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}

export const DownloadModal: React.FC<DownloadModalProps> = ({ isOpen, onOpenChange }) => {
	return (
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[420px] rounded-2xl p-6">
				<div className="flex w-full flex-col gap-6 text-center">
					<DialogHeader className="space-y-2 text-center sm:text-center">
						<DialogTitle className="text-xl font-bold text-neutral-900">
							Download Our Mobile Apps
						</DialogTitle>
						<DialogDescription className="text-sm text-neutral-500">
							Choose the app that fits what you are preparing for.
						</DialogDescription>
					</DialogHeader>

					<div className="relative mx-auto flex h-32 w-32 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-primary-50 to-primary-100 p-4">
						<Image
							src={MobileAppImg}
							alt="Classore mobile app"
							width={120}
							height={120}
							className="object-contain drop-shadow-md"
						/>
					</div>

					<div className="space-y-4">
						<section className="rounded-2xl border border-neutral-200 p-4">
							<h3 className="text-sm font-bold text-neutral-900">Classore</h3>
							<p className="mt-1 text-xs text-neutral-500">
								Lessons and practice on iOS and Android.
							</p>
							<div className="mt-3 flex flex-col items-center justify-center gap-3 sm:flex-row">
								<AppStore />
								<PlayStore />
							</div>
						</section>

						<section className="rounded-2xl border border-neutral-200 p-4">
							<h3 className="text-sm font-bold text-neutral-900">Classore CBT</h3>
							<p className="mt-1 text-xs text-neutral-500">
								Timed CBT mock tests with instant scoring. Android app or any browser.
							</p>
							<div className="mt-3 flex flex-col items-center justify-center gap-3 sm:flex-row">
								<CbtPlayStore />
								<a
									href="https://test.classore.com"
									target="_blank"
									rel="noopener noreferrer"
									className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-800">
									Use it on the web
									<ExternalLink aria-hidden="true" className="h-4 w-4" />
								</a>
							</div>
						</section>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
};
