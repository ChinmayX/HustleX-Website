// ─────────────────────────────────────────────────────────────────────────────
// /kin landing page copy. Edit words here; components only lay them out.
// Prices, counts and links come from src/kin/config.ts, never typed in here.
// Every metric shown on a chip or app screen is illustrative until validated
// against the encoder rig: keep the "In development" tags until then.
// ─────────────────────────────────────────────────────────────────────────────

import { balanceDue, kinConfig, orTBA } from "@/kin/config";
import { formatINR } from "@/kin/lib/format";
import type { SlotId } from "@/kin/media";

const reserve = formatINR(kinConfig.reservationAmount);
const founder = formatINR(kinConfig.founderPrice);
const regular = formatINR(kinConfig.regularPrice);
const ship = orTBA(kinConfig.shipWindow, "to be announced");

export type ChipIcon = "rep" | "speed" | "depth" | "log" | "power" | "magnet" | "trend" | "done" | "fatigue";
/** `hint` is the small tag under a chip, e.g. "Tap Start". */
export type Chip = { icon: ChipIcon; label: string; value: string; hint?: string };

export const announce = {
	text: `Founders batch: the first ${kinConfig.founderBatchSize} at ${founder}`,
	cta: "Reserve",
	close: "Dismiss",
};

export const navCopy = {
	home: "Kin home",
	links: [
		{ label: "App", href: "/#app" },
		{ label: "Specs", href: "/#specs" },
		{ label: "FAQ", href: "/#faq" },
	],
	updates: "Sign up for updates",
	preorder: "Pre-order",
	menu: "Menu",
	close: "Close",
};

export const heroCopy = {
	/** The page's h1, bottom left. */
	h1: "Every rep, logged.",
	/** One supporting line, bottom right. Keep it to what the spec sheet backs. */
	line: "Clips onto your bar or weight stack and logs every set for you.",
	/** The pod turning slowly in place (turntable loop). */
	slot: "product-render" as SlotId,
	watch: "Watch the launch video",
	/** The lit hero (HeroFilm.tsx): its take, its still, its button and the line under the button. */
	film: "hero-sequence" as SlotId,
	/** Shown instead under reduced motion or data saver. */
	still: "hero-still" as SlotId,
	cta: `Reserve for ${reserve}`,
	meta: `Founders price ${founder} for the first ${kinConfig.founderBatchSize} · refundable`,
};

/** Launch-film lightbox. The hero button only shows once media["hero-film"] has a video. */
export const filmCopy = {
	cta: "Watch the film",
};

export const statementCopy =
	"Kin is a small magnetic tracker that clips onto your bar and logs every set for you: reps, bar speed and range of motion, while you just lift.";

/**
 * Bar or stack: one scroll-scrubbed take (FitScroll.tsx). Takes the #how anchor that the nav and footer
 * "How it works" links point at. Each beat's captions light up in turn; the timing is in FitScroll.tsx.
 */
type FitBeat = { title?: string; lead?: string; captions: string[] };

export const fitCopy = {
	id: "how",
	slot: "fit-sequence" as SlotId,
	/** Shown instead of the take under reduced motion or data saver. */
	stills: ["fit-still-bar", "fit-still-stack"] as SlotId[],
	title: "On the bar or on the stack",
	callouts: { groove: "V-groove", magnets: "Magnets" },
	beats: {
		groove: {
			lead: "Magnets and a V-groove seat Kin in a second.",
			captions: [],
		},
		bar: {
			title: "Seats in the V-groove",
			captions: [
				"The groove centres Kin on the bar and the magnets hold it there.",
				"Squat, bench, deadlift, press, rows.",
			],
		},
		leap: {
			title: "Lift it off when you're done",
			captions: ["There's nothing to tighten."],
		},
		stack: {
			title: "Sits on the top plate",
			captions: [
				"Lat pulldown, cable rows, leg press, chest press.",
				"On a machine, Kin rides the stack the way it rides the bar.",
			],
		},
	} satisfies Record<string, FitBeat> as Record<"groove" | "bar" | "leap" | "stack", FitBeat>,
};

export const modesCopy = {
	title: ["Four numbers", "on every set"],
	inDevelopment: "In development",
	worksWith: "Tracks",
	modes: [
		{
			name: "Reps",
			body: "Kin counts every rep as it happens. No tapping between sets, no guessing whether that was eight or nine.",
			list: [
				["Barbell", "squat, bench, deadlift, press, rows"],
				["Live view", "a big counter on your phone, if you want one"],
				["Sets", "split automatically when you rack the bar"],
			],
			slot: "mode-reps" as SlotId,
			chip: { icon: "rep", label: "Back squat · Set 3", value: "Rep 6 of 8" } as Chip,
		},
		{
			name: "Bar speed",
			body: "Peak and mean velocity on every rep. When the bar slows down, you see a hard day coming before you feel it.",
			list: [
				["Velocity", "peak and mean, per rep"],
				["Velocity loss", "across the set"],
				["Reps in reserve", "an honest estimate of what's left"],
			],
			slot: "mode-speed" as SlotId,
			chip: { icon: "speed", label: "Mean velocity", value: "0.62 m/s" } as Chip,
		},
		{
			name: "Range of motion",
			body: "How far the bar travelled, rep after rep. See whether the last rep went as deep as the first.",
			list: [
				["Depth", "per rep, in centimetres"],
				["Consistency", "rep-to-rep spread across a set"],
				["Bar path", "on the roadmap"],
			],
			slot: "mode-depth" as SlotId,
			chip: { icon: "depth", label: "Range of motion", value: "48 cm" } as Chip,
		},
		{
			name: "Auto-log",
			body: "Sets, reps and weight land in your training log the moment you rack. Enter the load once; Kin does the rest.",
			list: [
				["History", "every session, without typing"],
				["Progress", "trends and PRs over weeks"],
				["Export", "your data stays yours"],
			],
			slot: "mode-log" as SlotId,
			chip: { icon: "log", label: "Logged", value: "Back squat 4 × 8 · 100 kg" } as Chip,
		},
	],
};

export type AppScreen = "live" | "summary" | "history" | "progress";

export const appCopy = {
	id: "app",
	title: ["See what the", "Kin app does"],
	tabs: [
		{
			key: "live" as AppScreen,
			label: "Live set",
			text: "Big numbers while you lift: the rep you're on and how fast the bar moved. Glance at it, or leave your phone in your bag.",
		},
		{
			key: "summary" as AppScreen,
			label: "Set summary",
			text: "Rack the bar and the set is summarised: reps, load, speed per rep and how much it slowed down.",
		},
		{
			key: "history" as AppScreen,
			label: "History",
			text: "Every session, every set, without typing a thing. Edit anything Kin got wrong in a tap.",
		},
		{
			key: "progress" as AppScreen,
			label: "Progress",
			text: "Strength trends and PRs over weeks, so you know when to push and when to back off.",
		},
	],
	stores: "iOS and Android. The manual tracker comes first; Kin support arrives with the hardware.",
};

export const thesisCopy = {
	title: "Kin is designed to be the least effort way to know exactly what you lifted.",
	rows: [
		{
			title: "Logging breaks the session",
			text: "Typing sets between reps pulls you out of the workout. Most people stop after a few weeks, and the log goes quiet.",
		},
		{
			title: "“Felt heavy” isn't data",
			text: "How fast the bar moves says more about fatigue and readiness than how a set felt. Velocity-based training has lived in labs and elite gyms; Kin brings it to yours.",
		},
		{
			title: "Nothing to press",
			text: "Kin has no buttons and no screen. The app wakes it, the magnets hold it, USB-C charges it, and it lives on your keyring.",
		},
	],
};

export const specsCopy = {
	id: "specs",
	title: "Tech specs",
	intro: "Kin fits a motion sensor, a Bluetooth radio and a rechargeable battery into something the size of a key fob, with no buttons and nothing to snag on a bar.",
	slot: "hero-turntable" as SlotId, // the pod turning slowly, so every side is seen
};

export const preorderCopy = {
	eyebrow: "Kin",
	title: "Be one of the first to lift with Kin.",
	slot: "product-render-preorder" as SlotId,
	from: "From",
	founder,
	regular,
	meta: [`Ships ${ship}`, `${reserve} reservation, refundable`],
	tiers: [
		{ name: "Founders", price: founder, note: `First ${kinConfig.founderBatchSize} units` },
		{ name: "General", price: regular, note: "After the Founders batch" },
	],
	now: "Now",
	cta: "Pre-order",
	updates: "Sign up for updates",
	small: `Reserve for ${reserve} today, pay the balance of ${formatINR(balanceDue)} before shipping. UPI and cards. Made in Bengaluru.`,
};

/** Footer, laid out like the HustleX site footer: brand block left, two columns of ↗ links right. */
export const footerCopy = {
	slot: "footer-photo" as SlotId,
	links: [
		{ label: "Pre-order", href: "/pre-order" },
		{ label: "Reservation status", href: "/pre-order/status" },
		{ label: "How it works", href: "/#how" },
		{ label: "Specs", href: "/#specs" },
		{ label: "FAQ", href: "/#faq" },
		{ label: "About", href: "/about" },
		{ label: "Contact", href: "/contact" },
		{ label: "Privacy policy", href: "/legal/privacy" },
		{ label: "Terms", href: "/legal/terms" },
		{ label: "Shipping policy", href: "/legal/shipping" },
		{ label: "Refund policy", href: "/legal/refunds" },
	],
	updates: "Sign up for updates",
	copyright: (year: number) => `© ${year} | Kin by ${kinConfig.parentBrand}`,
	ownedBy: `${kinConfig.productName} is made by ${kinConfig.parentBrand}, a brand owned and operated by ${kinConfig.legalEntity}.`,
};
