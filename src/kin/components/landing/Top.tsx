"use client";

import { useEffect, useRef, useState } from "react";

import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";

import { MediaSlot } from "@/kin/components/media/MediaSlot";
import { KinLink } from "@/kin/components/ui";
import { useWaitlist } from "@/kin/components/Waitlist";
import { announce, filmCopy, heroCopy, navCopy, shiftCopy, statementCopy } from "@/kin/content/landing";
import { trackUI } from "@/kin/lib/analytics";
import { media } from "@/kin/media";

import { KinMark } from "./icons";

/* ── Announcement bar + nav ─────────────────────────────────────────────── */

export const LandingNav = () => {
	const [scrolled, setScrolled] = useState(false);
	const [open, setOpen] = useState(false);
	const { open: openWaitlist } = useWaitlist();

	useEffect(() => {
		const on = () => setScrolled(window.scrollY > 24);
		on();
		window.addEventListener("scroll", on, { passive: true });
		return () => window.removeEventListener("scroll", on);
	}, []);

	return (
		<>
			<div className="kl-announce">
				<span className="kl-dot" aria-hidden />
				<span>{announce.text}</span>
				<KinLink href="/pre-order" onClick={() => trackUI("cta_reserve", { position: "announce" })}>
					{announce.cta}
				</KinLink>
			</div>
			<header className="kl-nav" data-scrolled={scrolled || open}>
				<nav aria-label="Main" className="kl-wrap kl-nav-inner">
					<KinLink href="/" aria-label={navCopy.home} className="kl-nav-logo">
						<KinMark className="kl-nav-mark" />
						<span className="kl-wordmark !tracking-[0.5em]">Kin</span>
					</KinLink>
					<ul className="kl-nav-links">
						{navCopy.links.map(l => (
							<li key={l.href}>
								<KinLink href={l.href} className="kl-link">
									{l.label}
								</KinLink>
							</li>
						))}
					</ul>
					<div className="kl-nav-right">
						<button type="button" className="kl-link" onClick={() => openWaitlist("nav")}>
							{navCopy.updates}
						</button>
						<KinLink
							href="/pre-order"
							className="kl-btn kl-btn-light"
							onClick={() => trackUI("cta_reserve", { position: "nav" })}
						>
							{navCopy.preorder}
						</KinLink>
						<button
							type="button"
							className="kl-burger"
							aria-expanded={open}
							aria-controls="kl-sheet"
							aria-label={open ? navCopy.close : navCopy.menu}
							onClick={() => setOpen(o => !o)}
						>
							<svg viewBox="0 0 20 20" width="20" height="20" fill="none" aria-hidden>
								{open ? (
									<path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.4" />
								) : (
									<path d="M3 7h14M3 13h14" stroke="currentColor" strokeWidth="1.4" />
								)}
							</svg>
						</button>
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

/* ── Hero: full-bleed photo, spaced wordmark split around the subject ───── */

const Spaced = ({ text }: { text: string }) => <span className="kl-wordmark">{text}</span>;

export const Hero = () => {
	const ref = useRef<HTMLElement>(null);
	const reduce = useReducedMotion();
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
	const wordOpacity = useTransform(scrollYProgress, [0, 0.18, 0.28], [1, 1, 0]);
	const tagOpacity = useTransform(scrollYProgress, [0.22, 0.34], [0, 1]);
	const spread = useTransform(scrollYProgress, [0, 0.3], ["0%", "6%"]);
	const scale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);

	return (
		<section ref={ref} className="kl-hero" aria-labelledby="kl-h1">
			<motion.div className="kl-hero-media" style={reduce ? undefined : { scale }}>
				<MediaSlot id={heroCopy.slot} fill priority sizes="100vw" />
			</motion.div>
			<h1 id="kl-h1" className="sr-only">
				{heroCopy.h1}
			</h1>
			<div className="kl-hero-words" aria-hidden>
				<motion.div className="kl-hero-word" style={reduce ? undefined : { opacity: wordOpacity, paddingInline: spread }}>
					<Spaced text={heroCopy.word[0]} />
					<Spaced text={heroCopy.word[1]} />
				</motion.div>
				<motion.div className="kl-hero-word" style={{ opacity: reduce ? 0 : tagOpacity }}>
					<Spaced text={heroCopy.tagline[0]} />
					<Spaced text={heroCopy.tagline[1]} />
				</motion.div>
			</div>
			<ul className="kl-hero-strip kl-mono" aria-label="Good to know">
				{heroCopy.strip.map(s => (
					<li key={s}>{s}</li>
				))}
			</ul>
		</section>
	);
};

/* ── Film: an inset frame that grows to full-bleed as you scroll ────────── */

export const Film = () => {
	const ref = useRef<HTMLElement>(null);
	const reduce = useReducedMotion();
	const [open, setOpen] = useState(false);
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
	const scale = useTransform(scrollYProgress, [0, 0.55], [0.58, 1]);
	const radius = useTransform(scrollYProgress, [0, 0.55], [10, 0]);
	const film = media["hero-film"].asset;

	return (
		<section ref={ref} className="kl-film" aria-label={filmCopy.cta}>
			<div className="kl-film-sticky">
				<motion.div className="kl-film-frame" style={reduce ? undefined : { scale, borderRadius: radius }}>
					<MediaSlot id={filmCopy.slot} fill />
					{film && film.kind === "video" && (
						<button type="button" className="kl-film-btn" onClick={() => setOpen(true)}>
							<i aria-hidden>▶</i>
							{filmCopy.cta}
						</button>
					)}
				</motion.div>
			</div>
			{open && film && film.kind === "video" && (
				<div
					role="dialog"
					aria-modal="true"
					aria-label={filmCopy.cta}
					className="fixed inset-0 z-[100] grid place-items-center bg-black/90 p-4"
					onClick={() => setOpen(false)}
				>
					{/* eslint-disable-next-line jsx-a11y/media-has-caption */}
					<video src={film.mp4} poster={film.poster} controls autoPlay className="max-h-full max-w-full" />
				</div>
			)}
		</section>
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

/* ── Shift: big staggered lines that slide in from alternating sides ────── */

const ShiftLine = ({
	text,
	gradient,
	i,
	progress,
}: {
	text: string;
	gradient?: boolean;
	i: number;
	progress: MotionValue<number>;
}) => {
	const dir = i % 2 === 0 ? -1 : 1;
	const x = useTransform(progress, [0, 0.5], [`${dir * 14}%`, "0%"]);
	const opacity = useTransform(progress, [0.05 + i * 0.05, 0.3 + i * 0.05], [0, 1]);
	return (
		<motion.span className={`kl-shift-line ${gradient ? "kl-grad" : ""}`} style={{ x, opacity }}>
			{text}
		</motion.span>
	);
};

export const Shift = () => {
	const ref = useRef<HTMLElement>(null);
	const reduce = useReducedMotion();
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
	return (
		<section ref={ref} className="kl-shift">
			<div className="kl-wrap">
				<h2 className="kl-shift-lines">
					{shiftCopy.lines.map((l, i) =>
						reduce ? (
							<span key={i} className={`kl-shift-line ${l.gradient ? "kl-grad" : ""}`}>
								{l.text}
							</span>
						) : (
							<ShiftLine key={i} i={i} text={l.text} gradient={l.gradient} progress={scrollYProgress} />
						),
					)}
				</h2>
				<div className="kl-shift-body">
					<p className="kl-body !text-[15px]">{shiftCopy.body}</p>
				</div>
			</div>
		</section>
	);
};
