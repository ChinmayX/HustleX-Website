// ─────────────────────────────────────────────────────────────────────────────
// Kin media manifest. Every image, video and animation on the Kin site goes
// through <MediaSlot id="…" />, which reads its entry here.
//
// Empty slot (no `asset`) → a labelled placeholder at the correct aspect ratio.
// To fill a slot: drop files in public/kin/media/<slot-id>/ and add an `asset`.
// Full how-to: docs/kin/MEDIA.md
// ─────────────────────────────────────────────────────────────────────────────

/** Width / height, e.g. 16 / 9. */
type Ratio = [number, number];

export type ImageAsset = {
	kind: "image";
	/** Fallback (JPEG/PNG). Required. */
	src: string;
	avif?: string;
	webp?: string;
	/** Optional `srcset` strings per format, e.g. "/kin/media/x/x-800.webp 800w, /kin/media/x/x-1600.webp 1600w". */
	srcSet?: { avif?: string; webp?: string; fallback?: string };
	/** Optional mobile art-direction (used below 768px). */
	mobile?: { src: string; avif?: string; webp?: string; width: number; height: number };
	width: number;
	height: number;
};

export type VideoAsset = {
	kind: "video";
	/** Still shown instantly, and only this under reduced motion / Save-Data. Required. */
	poster: string;
	mp4: string;
	webm?: string;
	/** Optional separate mobile sources (used below 768px). */
	mobile?: { poster?: string; mp4: string; webm?: string };
};

/** Scroll-scrubbed image sequence drawn onto <canvas>. */
export type FramesAsset = {
	kind: "frames";
	/** Path pattern with {i} (1-based, zero-padded to `pad`), e.g. "/kin/media/clip-barbell-sequence/f-{i}.webp". */
	pattern: string;
	count: number;
	pad?: number;
	poster: string;
	/** Download order: "coarse" (default) fetches every 8th frame first so a scrub works early; "linear" fetches
	 * from the first frame on, for a take that plays from the start. */
	order?: "coarse" | "linear";
	/** Where the subject sits across the frame, 0–1 (default 0.5). The crop keeps it in place on narrow windows. */
	focus?: number;
	/** Optional frames for phones, used when `media` matches (default: max-width 767px). */
	mobile?: { pattern: string; count: number; poster: string; media?: string };
	/** Fallback loop for low-power / mobile devices. */
	fallbackLoop?: { mp4: string; webm?: string };
};

/** Short video scrubbed by currentTime (encode with keyframe every frame for smooth scrubbing). */
export type ScrubVideoAsset = {
	kind: "scrub-video";
	mp4: string;
	webm?: string;
	poster: string;
	mobile?: { mp4: string; webm?: string; poster?: string };
};

export type RiveAsset = { kind: "rive"; src: string; stateMachine?: string; poster?: string };
export type LottieAsset = { kind: "lottie"; src: string; poster?: string };
export type SvgAsset = { kind: "svg"; src: string; width: number; height: number };

/** Drag-to-rotate turntable. */
export type TurntableAsset = { kind: "turntable"; pattern: string; count: number; pad?: number; poster: string };

export type MediaAsset =
	| ImageAsset
	| VideoAsset
	| FramesAsset
	| ScrubVideoAsset
	| RiveAsset
	| LottieAsset
	| SvgAsset
	| TurntableAsset;

export type SlotType =
	| "svg"
	| "image"
	| "video loop"
	| "video (lightbox)"
	| "scroll sequence"
	| "rive / lottie / video"
	| "image / video"
	| "image sequence";

export type MediaSlotDef = {
	type: SlotType;
	/** Aspect ratio on desktop (≥768px) and, optionally, mobile. Omit for slots that fill their container. */
	aspect?: { desktop: Ratio; mobile?: Ratio };
	/** Recommended dimensions / format, shown on the placeholder. */
	recommended: string;
	/** What goes there, shown on the placeholder. */
	description: string;
	/** Alt text / aria-label. Empty string = decorative. */
	alt: string;
	asset?: MediaAsset;
	/** Scroll sequences: progress (0–1) at which the pod seats and the "snap" pulse fires. */
	snapAt?: number;
};

const slots = {
	"logo-kin": {
		type: "svg",
		recommended: "SVG, single colour (currentColor), ~120×32",
		// Supplied: inlined as components/KinLogo.tsx so it takes currentColor.
		description: "Kin wordmark",
		alt: "Kin",
	},
	"logo-hustlex": {
		type: "svg",
		recommended: "SVG, single colour, ~80×20",
		description: "HustleX mark (small)",
		alt: "HustleX",
	},
	"og-image": {
		type: "image",
		aspect: { desktop: [1200, 630] },
		recommended: "1200×630 JPG/PNG, < 300 KB",
		description: "Social share image",
		alt: "Kin by HustleX",
	},
	"hero-loop": {
		type: "video loop",
		aspect: { desktop: [16, 9], mobile: [4, 5] },
		recommended: "1920×1080 desktop + 1080×1350 mobile · MP4 (H.264) + WebM · ≤ 8 s · < 3 MB · poster JPG",
		description: "Pod snapping onto a barbell, with a hint of the app reacting",
		alt: "Kin clipping onto a barbell",
	},
	"hero-film": {
		type: "video (lightbox)",
		aspect: { desktop: [16, 9] },
		recommended: "1920×1080 MP4 (H.264), with audio, captions file optional",
		description: "Optional launch film. The 'Watch the film' button only appears once this is filled",
		alt: "Kin launch film",
	},
	"clip-barbell-sequence": {
		type: "scroll sequence",
		aspect: { desktop: [16, 9], mobile: [4, 5] },
		recommended: "90–150 WebP frames 1920×1080 (+ low-res 960×540) or 1 scrub video · poster",
		description: "Pod approaching a barbell, rotating, seating in the V-groove, magnet snap",
		alt: "Kin seating onto a barbell's V-groove",
		snapAt: 0.62,
	},
	"clip-stack-sequence": {
		type: "scroll sequence",
		aspect: { desktop: [16, 9], mobile: [4, 5] },
		recommended: "90–150 WebP frames 1920×1080 (+ low-res 960×540) or 1 scrub video · poster",
		description: "Pod seating onto a weight-stack plate, magnet snap",
		alt: "Kin snapping onto a weight-stack plate",
		snapAt: 0.62,
	},
	// Turntable from the Kin repo, software/design/renders (kin_turntable.py): one slow turn, 288 frames,
	// 24 fps, seamless, lit like product-render_hero. MP4 over white; the transparent frames stay in the Kin repo.
	// Shown as the Tech specs image (the slot keeps its first name).
	"hero-turntable": {
		type: "video loop",
		aspect: { desktop: [1, 1] },
		recommended: "960×960 MP4 (H.264) on white · 12 s seamless turn · < 1.5 MB · poster",
		description: "The pod turning slowly in place, its facet edges catching the light",
		alt: "Kin, the clip-on strength tracker, turning slowly",
		asset: { kind: "video", mp4: "/kin/media/hero-turntable/hero-turntable-960.mp4", poster: "/kin/media/hero-turntable/hero-turntable-poster.webp" },
	},
	// Snap loops from the Kin repo, software/design/renders (kin_loop.py): 120 frames, 30 fps, seamless.
	"snap-barbell": {
		type: "video loop",
		aspect: { desktop: [1, 1] },
		recommended: "1080×1080 MP4 (H.264) · 4 s seamless loop · < 1 MB · poster",
		description: "Pod lifts off a barbell and snaps back into the V-groove",
		alt: "Kin snapping onto a barbell",
		asset: snap("snap-barbell"),
	},
	"snap-stack": {
		type: "video loop",
		aspect: { desktop: [1, 1] },
		recommended: "1080×1080 MP4 (H.264) · 4 s seamless loop · < 1 MB · poster",
		description: "Pod lifts off the top plate of a weight stack and snaps back",
		alt: "Kin snapping onto a weight-stack plate",
		asset: snap("snap-stack"),
	},
	// One continuous take from the Kin repo, software/design/renders (kin_scroll.py, encode_scroll.mjs): transparent
	// frames, the section draws the backdrop behind them. Beats (frames) are in FitScroll.tsx.
	"fit-sequence": {
		type: "scroll sequence",
		recommended: "300 transparent WebP frames 1600×900, + the same take framed at 720×1280 for portrait screens",
		description: "Kin turns over, snaps onto a barbell, leaps off, lands on a weight stack and rides it up",
		alt: "Kin turns over to show its V-groove, snaps onto a barbell, lifts off, then lands on the top plate of a weight stack and rides it up",
		asset: {
			kind: "frames",
			pattern: "/kin/media/fit-sequence/d/f-{i}.webp",
			count: 300,
			poster: "/kin/media/fit-sequence/poster.webp",
			focus: 0.6,
			mobile: {
				pattern: "/kin/media/fit-sequence/m/f-{i}.webp",
				count: 300,
				poster: "/kin/media/fit-sequence/poster-m.webp",
				media: "(max-width: 767px), (max-aspect-ratio: 1/1)",
			},
		},
	},
	// First screen, from the Kin repo's software/design/renders/kin_hero.py: opaque frames, 1-60 play once (the
	// silhouette, then the light), 60-156 loop (the float). DRAFT frames (half resolution) until the look is approved.
	"hero-sequence": {
		type: "image sequence",
		recommended: "156 WebP frames 1600×900, + the same take framed at 720×1280 for portrait screens",
		description: "Kin from above as a silhouette on a pool of light, revealed by a sweep of light, then floating",
		alt: "Kin seen from above, a black silhouette on a pool of light, then lit and hovering just off the floor",
		asset: {
			kind: "frames",
			pattern: "/kin/media/hero-sequence/d/f-{i}.webp",
			count: 156,
			order: "linear",
			poster: "/kin/media/hero-sequence/poster.webp",
			mobile: {
				pattern: "/kin/media/hero-sequence/m/f-{i}.webp",
				count: 156,
				poster: "/kin/media/hero-sequence/poster-m.webp",
				media: "(max-width: 767px), (max-aspect-ratio: 1/1)",
			},
		},
	},
	"hero-still": {
		type: "image",
		recommended: "1600×900 WebP + 720×1280 for phones: the hero take's resting frame",
		description: "Kin lit, from above, on a pool of light",
		alt: "Kin seen from above, lit, on a pool of light on a dark floor",
		asset: {
			kind: "image",
			src: "/kin/media/hero-sequence/still.webp",
			width: 1600,
			height: 900,
			mobile: { src: "/kin/media/hero-sequence/still-m.webp", width: 720, height: 1280 },
		},
	},
	// Stills from the same take, for reduced motion and data saver.
	"fit-still-bar": still("Kin seated on a barbell", "still-bar"),
	"fit-still-stack": still("Kin on the top plate of a weight stack", "still-stack"),
	"how-clip": {
		type: "video loop",
		aspect: { desktop: [1, 1] },
		recommended: "1080×1080 MP4 + WebM · ≤ 4 s · < 1 MB · poster",
		description: "Clipping on",
		alt: "Clipping Kin onto the bar",
	},
	"how-lift": {
		type: "video loop",
		aspect: { desktop: [1, 1] },
		recommended: "1080×1080 MP4 + WebM · ≤ 4 s · < 1 MB · poster",
		description: "Lifting",
		alt: "A lifter training with Kin",
	},
	"how-logged": {
		type: "rive / lottie / video",
		aspect: { desktop: [1, 1] },
		recommended: "1080×1080 loop, or .riv / Lottie JSON",
		description: "A set appearing in the log",
		alt: "A set appearing in the Kin app log",
	},
	"widget-reps": widget("Auto rep count widget: rep counter ticking up"),
	"widget-velocity": widget("Bar speed widget: peak / mean velocity per rep"),
	"widget-rom": widget("Range of motion widget: depth per rep"),
	"widget-fatigue": widget("Fatigue widget: velocity dropping on the last reps"),
	"widget-rir": widget("Reps-in-reserve widget: estimate updating"),
	"widget-autolog": widget("Auto-logged set widget: set row sliding into the log"),
	"widget-progress": widget("Progress widget: strength trend over weeks, PR marker"),
	// Screens exported from Figma (HustleX file, page "Mobile KIN", section "Kin App Main"), 390 px wide.
	"app-live-set": phone("Live set view: reps and bar speed in real time", screen("live-set", 1430)),
	"app-set-summary": phone("Set summary the moment you rack it", screen("set-summary", 1225)),
	"app-history": phone("Training history list", screen("history", 875)),
	"app-progress": phone("Trends / progress charts", screen("progress", 1619)),
	"app-machines": phone("Machine station picker, clip, go"),
	"object-hero": {
		type: "image",
		aspect: { desktop: [21, 9], mobile: [4, 5] },
		recommended: "2520×1080 desktop + 1080×1350 mobile · AVIF + WebP + JPG",
		description: "Hero render of the object",
		alt: "Kin, the sensor pod",
		asset: render("object-hero", "product-usbc"),
	},
	"object-detail-1": { ...detail("Close-up: the faceted cover", "Kin's faceted cover"), asset: render("object-detail-1", "product-top") },
	"object-detail-2": { ...detail("Close-up: the V-groove", "Kin's V-shaped groove"), asset: render("object-detail-2", "product-groove") },
	"object-detail-3": {
		...detail("Close-up: USB-C port + lanyard tab", "Kin's USB-C port and lanyard tab"),
		asset: render("object-detail-3", "product-usbc"),
	},
	"object-carry": {
		type: "image / video",
		aspect: { desktop: [16, 9] },
		recommended: "1920×1080 image (AVIF/WebP/JPG) or short loop",
		description: "Lifestyle: on a keyring next to car keys and earbuds, clipped to a gym bag",
		alt: "Kin on a keyring next to car keys and earbuds",
	},
	"object-360": {
		type: "image sequence",
		aspect: { desktop: [1, 1] },
		recommended: "36–72 frames 1200×1200 WebP, transparent or matching bg",
		description: "Optional turntable. Only shown once filled",
		alt: "Kin, drag to rotate",
	},
	"proof-rig": {
		type: "video loop",
		aspect: { desktop: [16, 9] },
		recommended: "1920×1080 MP4 + WebM · ≤ 10 s · poster",
		description: "Rotary-encoder test rig running reps against Kin",
		alt: "Kin on the rotary-encoder test rig",
	},
	"founder-portrait": {
		type: "image / video",
		aspect: { desktop: [4, 5] },
		recommended: "1080×1350 image or short loop",
		description: "Founder portrait",
		alt: "Kin's founder",
	},
	"build-log-1": buildLog(),
	"build-log-2": buildLog(),
	"build-log-3": buildLog(),

	// ── Landing page ──
	"product-render": {
		type: "image",
		recommended: "Transparent PNG/WebP, ~1600×1200, pod at a three-quarter angle, soft contact shadow baked in",
		description: "Kin product render on white (hero). The KIN wordmark splits around it",
		alt: "Kin, the clip-on strength tracker",
		asset: render("product-render", "product-render_hero"),
	},
	"product-render-preorder": {
		type: "image",
		recommended: "Transparent PNG/WebP, ~1600×1200, pod only (no shadow)",
		description: "Kin product render for the pre-order section: the hero still (product-render_hero). Pod only: the section draws its own shadow so the pod can float",
		alt: "Kin, the clip-on strength tracker",
		asset: render("product-render", "product-render_hero"),
	},
	"mode-reps": photo("Mid-squat, Kin on the bar, left third kept dark for text", "A lifter mid-squat with Kin on the bar"),
	"mode-speed": photo("Bench press lockout, motion in the bar, left third dark", "A bench press with Kin on the bar"),
	"mode-depth": photo("Deadlift from the side, full range visible, left third dark", "A deadlift with Kin on the bar"),
	"mode-log": photo("Racking the bar, phone on the bench showing the logged set", "Racking the bar with the logged set on a phone"),
	"proof-results": photo("Chart of Kin vs encoder, or the team at the rig", "Kin accuracy testing", [16, 9]),
	"footer-photo": {
		...photo(
			"Gym-bag flat lay on concrete in window light, Kin on a folded towel in the middle",
			"Kin on a folded towel next to an open gym bag, a shaker, keys, earbuds and a phone",
		),
		// Master and prompts: Kin repo software/design/photography/ (footer-gym-window.jpg, 3456×1152)
		asset: {
			kind: "image",
			src: "/kin/media/footer-photo/footer-photo-1600.jpg",
			srcSet: {
				avif: "/kin/media/footer-photo/footer-photo-800.avif 800w, /kin/media/footer-photo/footer-photo-1600.avif 1600w, /kin/media/footer-photo/footer-photo-2560.avif 2560w",
				webp: "/kin/media/footer-photo/footer-photo-800.webp 800w, /kin/media/footer-photo/footer-photo-1600.webp 1600w, /kin/media/footer-photo/footer-photo-2560.webp 2560w",
			},
			width: 1600,
			height: 533,
		},
	},
	"preorder-thumb": {
		type: "image",
		aspect: { desktop: [1, 1] },
		recommended: "800×800 AVIF/WebP/JPG, transparent or dark bg",
		description: "Kin thumbnail for the order summary",
		alt: "Kin Founders unit",
	},
} satisfies Record<string, MediaSlotDef>;

function widget(description: string): MediaSlotDef {
	return {
		type: "rive / lottie / video",
		recommended: ".riv (state machine 'loop') / Lottie JSON / MP4 loop, sized to the card",
		description,
		alt: "",
	};
}

function phone(description: string, asset?: ImageAsset): MediaSlotDef {
	return {
		type: "image / video",
		aspect: { desktop: [9, 19.5] },
		recommended: "1179×2556 screen recording (MP4) or PNG, no device frame",
		description,
		alt: description,
		...(asset ? { asset } : {}),
	};
}

/** Full-length app screen; taller than the phone, so it scrolls inside the frame. */
function screen(name: string, height: number): ImageAsset {
	return { kind: "image", src: `/kin/media/app/${name}.png`, width: 390, height };
}

function detail(description: string, alt: string): MediaSlotDef {
	return {
		type: "image",
		aspect: { desktop: [4, 5] },
		recommended: "1080×1350 AVIF + WebP + JPG",
		description,
		alt,
	};
}

function photo(description: string, alt: string, ratio?: Ratio): MediaSlotDef {
	return {
		type: "image",
		...(ratio ? { aspect: { desktop: ratio } } : {}),
		recommended: ratio ? "1920×1080 AVIF + WebP + JPG" : "2560×1440 desktop + 1080×1920 mobile, AVIF + WebP + JPG",
		description,
		alt,
	};
}

/** Blender render from Kin repo software/design/renders/out/white (2400×1800 transparent), resized to 800/1600 px. */
function render(slot: string, name: string): ImageAsset {
	const base = `/kin/media/${slot}/${name}`;
	return {
		kind: "image",
		src: `${base}-1600.png`,
		srcSet: { webp: `${base}-800.webp 800w, ${base}-1600.webp 1600w` },
		width: 1600,
		height: 1200,
	};
}

function snap(slot: string): VideoAsset {
	const base = `/kin/media/${slot}/${slot}`;
	return { kind: "video", mp4: `${base}-1080.mp4`, poster: `${base}-poster.webp` };
}

function still(alt: string, name: string): MediaSlotDef {
	return {
		type: "image",
		aspect: { desktop: [1, 1] },
		recommended: "1080×1080 transparent WebP",
		description: alt,
		alt,
		asset: { kind: "image", src: `/kin/media/fit-sequence/${name}.webp`, width: 1080, height: 1080 },
	};
}

function buildLog(): MediaSlotDef {
	return {
		type: "image",
		aspect: { desktop: [16, 9] },
		recommended: "1280×720 AVIF/WebP/JPG",
		description: "Build-log thumbnail",
		alt: "",
	};
}

export type SlotId = keyof typeof slots;
export const media: Record<SlotId, MediaSlotDef> = slots;
export const hasAsset = (id: SlotId) => !!media[id].asset;
