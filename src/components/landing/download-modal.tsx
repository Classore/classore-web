import Image from "next/image";
import React from "react";

import CbtAppImg from "@/assets/images/cbt-app-home.webp";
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

					<div className="grid gap-4 sm:grid-cols-2">
						<section className="flex flex-col items-center rounded-2xl border border-neutral-200 p-4">
							<div className="relative h-56 w-28 overflow-hidden rounded-xl bg-gradient-to-b from-primary-50 to-primary-100">
								<Image
									src={MobileAppImg}
									alt="Classore app"
									fill
									sizes="112px"
									className="object-contain p-1"
								/>
							</div>
							<h3 className="mt-3 text-sm font-bold text-neutral-900">Classore</h3>
							<p className="mt-1 text-xs text-neutral-500">Lessons and practice on iOS and Android.</p>
							<div className="mt-auto flex flex-col items-center gap-2 pt-3">
								<AppStore />
								<PlayStore />
							</div>
						</section>

						<section className="flex flex-col items-center rounded-2xl border border-neutral-200 p-4">
							<div className="relative h-56 w-28 overflow-hidden rounded-xl border border-neutral-200">
								<Image
									src={CbtAppImg}
									alt="Classore CBT app home screen"
									fill
									sizes="112px"
									className="object-cover object-top"
								/>
							</div>
							<h3 className="mt-3 text-sm font-bold text-neutral-900">Classore CBT</h3>
							<p className="mt-1 text-xs text-neutral-500">
								Timed CBT mock tests with instant scoring. Android only.
							</p>
							<div className="mt-auto flex flex-col items-center gap-2 pt-3">
								<CbtPlayStore />
							</div>
						</section>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
};
