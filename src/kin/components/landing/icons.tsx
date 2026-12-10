import type { ReactNode } from "react";

import type { Chip as ChipT, ChipIcon } from "@/kin/content/landing";

// Small line icons for floating chips and spec cells. 24×24, 1.5 stroke, currentColor.

const S = ({ children }: { children: ReactNode }) => (
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
		{children}
	</svg>
);

export const chipIcons: Record<ChipIcon, ReactNode> = {
	rep: (
		<S>
			<path d="M4 7v10M20 7v10M7 9v6M17 9v6M7 12h10" />
		</S>
	),
	speed: (
		<S>
			<path d="M4 16a8 8 0 1 1 16 0" />
			<path d="m12 16 4-5" />
		</S>
	),
	depth: (
		<S>
			<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4" />
		</S>
	),
	log: (
		<S>
			<path d="m5 12.5 4.5 4.5L19 7.5" />
		</S>
	),
	power: (
		<S>
			<path d="M12 3v8" />
			<path d="M7 6.5a7 7 0 1 0 10 0" />
		</S>
	),
	magnet: (
		<S>
			<path d="M6 4v8a6 6 0 0 0 12 0V4h-4v8a2 2 0 0 1-4 0V4z" />
		</S>
	),
	trend: (
		<S>
			<path d="m4 17 5-5 4 3 7-8" />
			<path d="M15 7h5v5" />
		</S>
	),
	done: (
		<S>
			<rect x="4" y="4" width="16" height="16" rx="3" />
			<path d="m8.5 12.5 2.5 2.5 4.5-5" />
		</S>
	),
	fatigue: (
		<S>
			<path d="m4 7 5 5 4-3 7 8" />
			<path d="M15 17h5v-5" />
		</S>
	),
};

/** A floating product-UI pill, like a notification sitting on a photo. */
export const Chip = ({ chip, className = "" }: { chip: ChipT; className?: string }) => (
	<span className={`kl-chip ${className}`}>
		<span className="kl-chip-icon">{chipIcons[chip.icon]}</span>
		<span>
			<span className="kl-chip-label">{chip.label}</span>
			<span className="kl-chip-value">{chip.value}</span>
		</span>
	</span>
);

/** Spec-cell icons, keyed by the spec row label in src/kin/content/specs.ts. */
export const specIcons: Record<string, ReactNode> = {
	Size: (
		<S>
			<rect x="7" y="3" width="10" height="18" rx="2.5" />
		</S>
	),
	Mounting: chipIcons.magnet,
	Sensors: (
		<S>
			<circle cx="12" cy="12" r="3" />
			<path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
		</S>
	),
	Connectivity: (
		<S>
			<path d="m7 7 10 10-5 4V3l5 4L7 17" />
		</S>
	),
	Battery: (
		<S>
			<rect x="3" y="8" width="16" height="8" rx="2" />
			<path d="M21 11v2M6 11v2M9 11v2" />
		</S>
	),
	Charging: (
		<S>
			<rect x="6" y="8" width="12" height="8" rx="4" />
			<path d="M9.5 12h5" />
		</S>
	),
	Controls: chipIcons.power,
	Updates: (
		<S>
			<path d="M20 12a8 8 0 1 1-2.3-5.7" />
			<path d="M20 4v4h-4" />
		</S>
	),
	App: (
		<S>
			<rect x="7" y="2.5" width="10" height="19" rx="2.5" />
			<path d="M11 18.5h2" />
		</S>
	),
	Weight: (
		<S>
			<path d="M6 8h12l2 12H4z" />
			<circle cx="12" cy="5" r="2" />
		</S>
	),
	"In the box": (
		<S>
			<path d="m3 7.5 9-4.5 9 4.5v9L12 21l-9-4.5z" />
			<path d="m3 7.5 9 4.5 9-4.5M12 12v9" />
		</S>
	),
};

/** Kin glyph used next to the wordmark: a faceted pod outline. */
export const KinMark = ({ className = "" }: { className?: string }) => (
	<svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
		<path d="M8 2.5h9.5l2 2V18l-4 3.5H6.5l-2-2V6z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
		<path d="M9 9.5 12 13l3-3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);
