import Image from "next/image";
import React from "react";

import { appStore, playStore } from "@/assets/images";

export const AppStore = () => {
	// https://apps.apple.com/app/classore/id6747850881
	return (
		<a
			href="https://apps.apple.com/app/classore/id6747850881"
			target="_blank"
			rel="noopener noreferrer"
			className=""
		>
			<Image src={appStore} alt="App Store" />
		</a>
	);
};

export const PlayStore = () => {
	return (
		<a
			href="https://play.google.com/store/apps/details?id=com.samrheglobal.classore&hl=en"
			target="_blank"
			rel="noopener noreferrer"
			className=""
		>
			<Image src={playStore} alt="Play Store" />
		</a>
	);
};

// The CBT app is on Google Play only; it has no App Store listing yet.
export const CbtPlayStore = () => {
	return (
		<a
			href="https://play.google.com/store/apps/details?id=com.samrheglobal.classorecbt&hl=en"
			target="_blank"
			rel="noopener noreferrer"
			aria-label="Get Classore CBT on Google Play">
			<Image src={playStore} alt="Play Store" />
		</a>
	);
};
