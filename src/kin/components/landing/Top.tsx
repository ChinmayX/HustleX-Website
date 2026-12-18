"use client";

import { useEffect, useRef, useState } from "react";

import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";

import { KinLogo } from "@/kin/components/KinLogo";
import { MediaSlot } from "@/kin/components/media/MediaSlot";
import { KinLink } from "@/kin/components/ui";
import { useWaitlist } from "@/kin/components/Waitlist";
import { announce, filmCopy, heroCopy, navCopy, statementCopy } from "@/kin/content/landing";
import { trackUI } from "@/kin/lib/analytics";
import { media } from "@/kin/media";

/* ── Announcement bar + nav ─────────────────────────────────────────────── */

const ANNOUNCE_KEY = "kin-announce-closed";

// The nav is one dark bar in three joined blocks: logo, links, pre-order. Small "necks"
// (.kl-neck) join the blocks. On phones the links block becomes a Menu button that opens a panel.
// The header's entrance (CSS, keyed on data-intro) plays on a full page load only, not when
// the visitor comes back to this page from another Kin page in the same visit.
let navIntroPlayed = false;

export const LandingNav = () => {
	const [intro] = useState(() => !navIntroPlayed);
	useEffect(() => {
		navIntroPlayed = true;
	}, []);
	const [scrolled, setScrolled] = useState(false);
	const [open, setOpen] = useState(false);
	// Founders strip: dismissible, remembered on this device.
	const [announceOn, setAnnounceOn] = useState(true);
	const { open: openWaitlist } = useWaitlist();

	useEffect(() => {
		if (localStorage.getItem(ANNOUNCE_KEY) === "1") setAnnounceOn(false);
	}, []);
	const closeAnnounce = () => {
		setAnnounceOn(false);
		localStorage.setItem(ANNOUNCE_KEY, "1");
		trackUI("announce_close", { position: "announce" });
	};

	useEffect(() => {
		const on = () => setScrolled(window.scrollY > 24);
		on();
		window.addEventListener("scroll", on, { passive: true });
		return () => window.removeEventListener("scroll", on);
	}, []);

	useEffect(() => {
		if (!open) return;
		const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [open]);

	return (
		<>
			{announceOn && (
				<div className="kl-announce" data-intro={intro || undefined}>
					<span className="kl-dot" aria-hidden />
					<span>{announce.text}</span>
					<KinLink href="/pre-order" onClick={() => trackUI("cta_reserve", { position: "announce" })}>
						{announce.cta}
					</KinLink>
					<button type="button" className="kl-announce-x" aria-label={announce.close} onClick={closeAnnounce}>
						<svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
							<path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.4" />
						</svg>
					</button>
				</div>
			)}
			<header
				className="kl-nav"
				data-scrolled={scrolled}
				data-announce={announceOn}
				data-intro={intro || undefined}
			>
				<nav aria-label="Main" className="kl-bar">
					<KinLink href="/" aria-label={navCopy.home} className="kl-seg kl-seg-logo">
						<KinLogo className="kl-nav-mark" title="" />
					</KinLink>
					<span className="kl-neck" aria-hidden />
					<div className="kl-seg kl-seg-links">
						<ul className="kl-pill">
							{navCopy.links.map(l => (
								<li key={l.href}>
									<KinLink href={l.href} className="kl-pill-link">
										{l.label}
									</KinLink>
								</li>
							))}
						</ul>
					</div>
					<div className="kl-seg kl-seg-menu">
						<button
							type="button"
							className="kl-pill kl-pill-menu"
							aria-expanded={open}
							aria-controls="kl-sheet"
							onClick={() => setOpen(o => !o)}
						>
							<span>{open ? navCopy.close : navCopy.menu}</span>
							<svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden>
								{open ? (
									<path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.4" />
								) : (
									<path d="M3 7h14M3 13h14" stroke="currentColor" strokeWidth="1.4" />
								)}
							</svg>
						</button>
					</div>
					<span className="kl-neck" aria-hidden />
					<div className="kl-seg kl-seg-cta">
						<KinLink
							href="/pre-order"
							className="kl-pill kl-pill-cta"
							onClick={() => trackUI("cta_reserve", { position: "nav" })}
						>
							{navCopy.preorder}
						</KinLink>
					</div>
				</nav>
				<AnimatePresence>
					{open && (
						<motion.div
							id="kl-sheet"
							className="kl-sheet"
							initial={{ opacity: 0, y: -8 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -8 }}
							transition={{ duration: 0.2 }}
						>
							{navCopy.links.map(l => (
								<KinLink key={l.href} href={l.href} onClick={() => setOpen(false)}>
									{l.label}
								</KinLink>
							))}
							<button
								type="button"
								onClick={() => {
									setOpen(false);
									openWaitlist("nav_mobile");
								}}
							>
								{navCopy.updates}
							</button>
						</motion.div>
					)}
				</AnimatePresence>
			</header>
		</>
	);
};

/* ── Hero: the pod floating in the middle, headline bottom left ─────────── */

/* Background trials, picked with ?bg= while we decide: plain white, the rock photo as it is, rocks under a
   fade to white, rocks under a soft light behind the pod. Plain is the default. */
const HERO_BGS = ["plain", "rock", "fade", "glow"] as const;
type HeroBg = (typeof HERO_BGS)[number];
const ROCKS = "/kin/media/hero-rocks/hero-rocks";

export const Hero = () => {
	const ref = useRef<HTMLElement>(null);
	const [bg, setBg] = useState<HeroBg>("plain");
	useEffect(() => {
		const q = new URLSearchParams(window.location.search).get("bg");
		if (HERO_BGS.includes(q as HeroBg)) setBg(q as HeroBg);
	}, []);
	const rocks = bg === "rock" ? ROCKS : `${ROCKS}-cut`;
	const reduce = useReducedMotion();
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
	const renderY = useTransform(scrollYProgress, [0, 1], [0, 80]);
	const film = media["hero-film"].asset;
	const [open, setOpen] = useState(false);

	const hasFilm = film?.kind === "video";
	const watch = () => {
		trackUI("film_open", { position: "hero" });
		setOpen(true);
	};

	return (
		<section ref={ref} className="kl-hero kl-light" data-tone={bg === "plain" ? "light" : "dark"} data-bg={bg} aria-labelledby="kl-h1">
			{bg !== "plain" && (
				<div className="kl-hero-bg" aria-hidden>
					{/* eslint-disable-next-line @next/next/no-img-element -- decorative backdrop, sized by CSS */}
					<img src={`${rocks}-1920.webp`} srcSet={`${rocks}-960.webp 960w, ${rocks}-1920.webp 1920w`} sizes="100vw" alt="" decoding="async" />
				</div>
			)}
			<div className="kl-hero-main w-full">
				<div className="kl-hero-stage">
					<motion.div className="kl-hero-render" style={reduce ? undefined : { y: renderY }}>
						{/* Idle float: the pod bobs and tilts while its shadow below tightens (CSS, kl-float). */}
						<span className="kl-po-shadow kl-hero-shadow" aria-hidden />
						<div className="kl-po-float">
							<MediaSlot id={heroCopy.slot} fill priority sizes="(min-width: 960px) 640px, 90vw" />
						</div>
					</motion.div>
				</div>
				{/* The launch-video button appears once media["hero-film"] has a video. */}
				{hasFilm && (
					<div className="kl-hero-cta flex justify-center">
						<button type="button" className="kl-watch" onClick={watch}>
							<i aria-hidden>▶</i>
							{heroCopy.watch}
						</button>
					</div>
				)}
			</div>
			<div className="kl-hero-copy">
				<h1 id="kl-h1" className="kl-hero-h1">
					{heroCopy.h1}
				</h1>
				<p className="kl-hero-line">{heroCopy.line}</p>
			</div>
			{open && film && film.kind === "video" && <FilmDialog src={film.mp4} poster={film.poster} onClose={() => setOpen(false)} />}
		</section>
	);
};

const FilmDialog = ({ src, poster, onClose }: { src: string; poster: string; onClose: () => void }) => {
	useEffect(() => {
		const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [onClose]);
	return (
		<div
			role="dialog"
			aria-modal="true"
			aria-label={filmCopy.cta}
			className="fixed inset-0 z-[100] grid place-items-center bg-black/90 p-4"
			onClick={onClose}
		>
			{/* eslint-disable-next-line jsx-a11y/media-has-caption */}
			<video src={src} poster={poster} controls autoPlay className="max-h-full max-w-full" onClick={e => e.stopPropagation()} />
		</div>
	);
};

/* ── Statement: words light up one by one as you scroll ─────────────────── */

const Word = ({ word, range, progress }: { word: string; range: [number, number]; progress: MotionValue<number> }) => {
	const opacity = useTransform(progress, range, [0.16, 1]);
	return <motion.span style={{ opacity }}>{word} </motion.span>;
};

export const Statement = () => {
	const ref = useRef<HTMLElement>(null);
	const reduce = useReducedMotion();
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
	const words = statementCopy.split(" ");
	return (
		<section ref={ref} className="kl-statement">
			<div className="kl-statement-sticky">
				<p>
					{reduce
						? statementCopy
						: words.map((w, i) => {
								const start = 0.08 + (i / words.length) * 0.75;
								return <Word key={i} word={w} range={[start, start + 0.06]} progress={scrollYProgress} />;
							})}
				</p>
			</div>
		</section>
	);
};
