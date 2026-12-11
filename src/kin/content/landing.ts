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
};

export const navCopy = {
	home: "Kin home",
	links: [
		{ label: "How it works", href: "/#how" },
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
	/** Visually hidden h1 for search and screen readers. */
	h1: "Kin: every rep, logged",
	/** The spaced wordmark, split around the product render. */
	word: ["Kin", "Tracker"],
	slot: "product-render" as SlotId,
	watch: "Watch the launch video",
};

export const filmCopy = {
	id: "film",
	slot: "hero-loop" as SlotId,
	cta: "Watch the film",
};

export const statementCopy =
	"Kin is a small magnetic tracker that clips onto your bar and logs every set for you: reps, bar speed and range of motion, while you just lift.";

export const shiftCopy = {
	lines: [
		{ text: "You came to lift," },
		{ text: "not to type." },
		{ text: "Welcome to the gym" },
		{ text: "that logs itself.", gradient: true },
	],
	body: "Paper logs made training measurable. Apps made it portable. Kin makes it automatic: it clips on, it follows the bar, and the set is in your log before you've racked it.",
};

export const howCopy = {
	id: "how",
	title: "How Kin works",
	body: "A motion sensor inside Kin follows the bar, and the app turns that motion into reps, speed and depth. There's nothing to press and nothing to type.",
	steps: [
		{
			title: "Clip",
			text: "Snap Kin onto the bar. Magnets and a V-groove seat it in a second.",
			slot: "how-clip" as SlotId,
			chip: { icon: "magnet", label: "Kin", value: "Connected" } as Chip,
		},
		{
			title: "Lift",
			text: "Train the way you always do. Kin wakes when you start your workout in the app.",
			slot: "how-lift" as SlotId,
			chip: { icon: "rep", label: "Back squat", value: "Rep 5" } as Chip,
		},
		{
			title: "Logged",
			text: "Rack the bar. Reps, weight and bar speed are already in your log.",
			slot: "how-logged" as SlotId,
			chip: { icon: "log", label: "Logged", value: "8 reps · 100 kg" } as Chip,
		},
	],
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

/** Light "chapters" after the modes: one feature per screen, Previous / Up next. */
export const chaptersCopy = {
	pickerTitle: "What do you want Kin to do for you?",
	previous: "Previous",
	upNext: "Up next",
	inDevelopment: "In development",
	chapters: [
		{
			name: "Auto-start",
			lead: "Tap Start workout and",
			text: "Kin wakes up. There are no buttons on it, so there's nothing to find, press or forget. It goes back to sleep when you're done.",
			chip: { icon: "power", label: "Kin", value: "Waking up…", hint: "Tap Start" } as Chip,
		},
		{
			name: "Live set",
			lead: "Your phone shows the rep",
			text: "you're on and how fast the bar moved, in type big enough to read from the bench. Or leave it in your bag; the set logs either way.",
			chip: { icon: "rep", label: "Back squat", value: "Rep 6 of 8", hint: "Live" } as Chip,
		},
		{
			name: "Fatigue",
			lead: "Kin watches the bar slow down",
			text: "across a set. When speed drops past the limit you picked, it tells you the set is done, before your form does.",
			chip: { icon: "fatigue", label: "Bar speed", value: "−18% this set", hint: "Stop here" } as Chip,
		},
		{
			name: "Reps in reserve",
			lead: "An honest estimate of what",
			text: "was left in the tank, worked out from how your last reps moved. No more guessing whether that was an RPE 8 or a 9.",
			chip: { icon: "speed", label: "Reps in reserve", value: "About 2 left", hint: "Set 3" } as Chip,
		},
		{
			name: "Progress",
			lead: "Estimated max, volume and PRs,",
			text: "built from sets you never had to type. See when you're getting stronger, and when it's time to back off.",
			chip: { icon: "trend", label: "Estimated max", value: "+7.5 kg", hint: "6 weeks" } as Chip,
		},
	],
};

export const dayCopy = {
	title: "How Kin fits into your session",
	events: [
		{
			time: "6:02",
			ampm: "PM",
			chip: { icon: "power", label: "Kin", value: "Start workout" } as Chip,
			text: "Tap Start in the app. Kin wakes up; there are no buttons on it.",
		},
		{
			time: "6:05",
			ampm: "PM",
			chip: { icon: "magnet", label: "Barbell", value: "Clipped on" } as Chip,
			text: "Snap it onto the bar. The magnets seat it in the V-groove.",
		},
		{
			time: "6:09",
			ampm: "PM",
			chip: { icon: "log", label: "Set 1", value: "8 reps · 100 kg" } as Chip,
			text: "Rack the bar and the set is already in your log.",
		},
		{
			time: "6:24",
			ampm: "PM",
			chip: { icon: "fatigue", label: "Bar speed", value: "−18% this set" } as Chip,
			text: "The bar is slowing. Kin estimates one or two reps left in the tank.",
		},
		{
			time: "6:48",
			ampm: "PM",
			chip: { icon: "done", label: "Session", value: "Summary ready" } as Chip,
			text: "Unclip it and pocket it. Volume, top set and speed are waiting for you.",
		},
		{
			time: "Six weeks",
			ampm: "later",
			chip: { icon: "trend", label: "Estimated max", value: "+7.5 kg" } as Chip,
			text: "Your trend line, built from sets you never had to type.",
		},
	],
	note: "Figures shown are illustrative.",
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

/**
 * Tester quotes. PLACEHOLDERS: replace with real quotes (with permission) from
 * the first testers. While every quote is a placeholder, the section only shows
 * in preview mode (NEXT_PUBLIC_SHOW_MEDIA_PLACEHOLDER_LABELS not "false").
 */
export const quotesCopy = {
	eyebrow: "From the testers",
	title: "The people who lifted with it first.",
	featured: { quote: "Placeholder: the one line a tester said that sums Kin up.", name: "Tester name", placeholder: true },
	quotes: [
		{ quote: "Placeholder: a short reaction from a tester.", name: "Tester name", placeholder: true },
		{ quote: "Placeholder: what changed in their sessions once they stopped typing sets.", name: "Tester name", placeholder: true },
		{ quote: "Placeholder: something they noticed about bar speed they hadn't before.", name: "Tester name", placeholder: true },
		{ quote: "Placeholder: a coach's view on using Kin with clients.", name: "Tester name", placeholder: true },
		{ quote: "Placeholder: a one-liner.", name: "Tester name", placeholder: true },
	],
};

export const wallCopy = {
	title: ["Built in the open.", "Every test, posted."],
	body: "What we're building, testing and breaking, as it happens. Placeholders until the first real updates land.",
	author: "Kin",
	handle: "Build log",
	cta: "Follow the build",
};

export const proofCopy = {
	label: "How we test",
	cards: [
		{
			kicker: "The reference",
			title: "A rotary encoder on the bar, rep by rep",
			text: "Every Kin measurement is checked against a lab-grade encoder tethered to the same bar.",
			slot: "proof-rig" as SlotId,
			foot: "Test rig · in progress",
		},
		{
			kicker: "The results",
			title: "Accuracy numbers, warts and all",
			text: "We'll publish rep-count and bar-speed accuracy here once testing is done. Until then, every metric is tagged “In development”.",
			slot: "proof-results" as SlotId,
			foot: "Results · coming soon",
		},
	],
};

export const specsCopy = {
	id: "specs",
	title: "Tech specs",
	intro: "Kin fits a motion sensor, a Bluetooth radio and a rechargeable battery into something the size of a key fob, with no buttons and nothing to snag on a bar.",
	slot: "object-hero" as SlotId,
};

export const preorderCopy = {
	eyebrow: "Kin",
	title: "Be one of the first to lift with Kin.",
	slot: "product-render" as SlotId,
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

export const footerCopy = {
	slot: "footer-photo" as SlotId,
	columns: [
		{
			title: "Kin",
			links: [
				{ label: "Overview", href: "/" },
				{ label: "Pre-order", href: "/pre-order" },
				{ label: "Reservation status", href: "/pre-order/status" },
			],
		},
		{
			title: "Learn",
			links: [
				{ label: "How it works", href: "/#how" },
				{ label: "App", href: "/#app" },
				{ label: "Specs", href: "/#specs" },
				{ label: "FAQ", href: "/#faq" },
			],
		},
		{
			title: "Company",
			links: [
				{ label: "About", href: "/about" },
				{ label: "Contact", href: "/contact" },
			],
		},
		{
			title: "Help",
			links: [
				{ label: "Terms", href: "/legal/terms" },
				{ label: "Privacy", href: "/legal/privacy" },
				{ label: "Refunds", href: "/legal/refunds" },
				{ label: "Shipping", href: "/legal/shipping" },
			],
		},
	],
	writeTo: "Write to us",
	updates: "Sign up for updates",
	place: "Building from Bengaluru",
};
