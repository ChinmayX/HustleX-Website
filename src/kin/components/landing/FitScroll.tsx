"use client";

import { useRef } from "react";

import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";

import { MediaSlot } from "@/kin/components/media/MediaSlot";
import { fitCopy } from "@/kin/content/landing";
import { useMotionPrefs } from "@/kin/lib/useMotionPrefs";

/* ── Fit: one continuous take, scrubbed by scroll. Kin snaps onto a barbell, lifts off, rides a weight stack ── */

/**
 * Where each beat sits in the 240-frame render. Keep in step with BEATS in the Kin repo's
 * software/design/renders/kin_scroll.py (snap_bar 78, lift 122, snap_stack 170, rise 188, top 230).
 * `at` is when a caption lights up; the one before it dims.
 */
const FRAMES = 240;
const FIT_BEATS = [
	{ from: 0, to: 56, at: [0] },
	{ from: 72, to: 120, at: [78, 98] },
	{ from: 128, to: 152, at: [134] },
	{ from: 166, to: FRAMES, at: [172, 204] },
];
/** Frames a text takes to fade in or out. */
const FADE = 9;

/** Scroll progress → take progress: a short hold on the first and last frame. */
const TAKE_IN = [0.015, 0.95];

const Caption = ({ frame, at, next, children }: { frame: MotionValue<number>; at: number; next?: number; children: string }) => {
	const stops = next === undefined ? [at, at + FADE] : [at, at + FADE, next, next + FADE];
	const opacity = useTransform(frame, stops, next === undefined ? [0, 1] : [0, 1, 1, 0.42]);
	const y = useTransform(frame, [at, at + FADE], [10, 0]);
	// A caption that starts with its beat is already covered by the beat's own fade.
	return <motion.p style={at === 0 ? undefined : { opacity, y }}>{children}</motion.p>;
};

const Beat = ({ frame, index }: { frame: MotionValue<number>; index: number }) => {
	const { from, to, at } = FIT_BEATS[index];
	const beat = fitCopy.beats[index];
	const first = index === 0;
	const last = index === FIT_BEATS.length - 1;
	const stops = [from, from + FADE, to, to + FADE];
	const opacity = useTransform(frame, stops, [first ? 1 : 0, 1, 1, last ? 1 : 0]);
	const y = useTransform(frame, stops, [first ? 0 : 28, 0, 0, last ? 0 : -28]);
	const rule = useTransform(frame, [from + 2, from + 22], [first ? 1 : 0, 1]);
	const Heading = first ? "h2" : "h3";
	return (
		<motion.div className="kl-fit-beat" style={{ opacity, y }}>
			<Heading id={first ? "kl-fit-title" : undefined} className="kl-fit-title">
				{beat.title}
			</Heading>
			<motion.span className="kl-fit-rule" style={{ scaleX: rule }} aria-hidden />
			<div className="kl-fit-captions">
				{beat.captions.map((c, i) => (
					<Caption key={c} frame={frame} at={at[i]} next={at[i + 1]}>
						{c}
					</Caption>
				))}
			</div>
		</motion.div>
	);
};

const Track = ({ frame, range, label }: { frame: MotionValue<number>; range: [number, number]; label: string }) => {
	const scaleX = useTransform(frame, range, [0, 1]);
	const opacity = useTransform(frame, [range[0] - 10, range[0] + 6, range[1], range[1] + 14], [0.45, 1, 1, 0.45]);
	return (
		<motion.li style={{ opacity }}>
			<span className="kl-mono">{label}</span>
			<i>
				<motion.b style={{ scaleX }} />
			</i>
		</motion.li>
	);
};

const FitPinned = () => {
	const ref = useRef<HTMLElement>(null);
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
	// The spring turns wheel steps into one glide. It drives the frames and the copy, so they stay in step.
	const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.35, restDelta: 0.00005 });
	const take = useTransform(smooth, TAKE_IN, [0, 1]);
	const frame = useTransform(take, [0, 1], [0, FRAMES]);
	const glow = useTransform(frame, [0, 60, 130, 160, FRAMES], [1, 0.85, 1, 0.8, 0.7]);

	return (
		<section ref={ref} id={fitCopy.id} className="kl-fit" aria-labelledby="kl-fit-title">
			<div className="kl-fit-sticky">
				<div className="kl-fit-stage">
					<motion.div className="kl-fit-glow" style={{ opacity: glow }} aria-hidden />
					<MediaSlot id={fitCopy.slot} fill progress={take} />
				</div>
				<div className="kl-fit-shade" aria-hidden />
				<div className="kl-wrap kl-fit-content">
					<div className="kl-fit-beats">
						{fitCopy.beats.map((b, i) => (
							<Beat key={b.title} frame={frame} index={i} />
						))}
					</div>
					<ul className="kl-fit-tracks" aria-hidden>
						<Track frame={frame} range={[0, 122]} label={fitCopy.tracks[0]} />
						<Track frame={frame} range={[132, FRAMES]} label={fitCopy.tracks[1]} />
					</ul>
				</div>
			</div>
		</section>
	);
};

/** Reduced motion, data saver, very weak devices: the two resting states, side by side. */
const FitStatic = () => {
	const [intro, bar, , stack] = fitCopy.beats;
	return (
		<section id={fitCopy.id} className="kl-fit" data-static aria-labelledby="kl-fit-title">
			<div className="kl-wrap">
				<h2 id="kl-fit-title" className="kl-fit-title">
					{intro.title}
				</h2>
				<div className="kl-fit-captions mt-5">
					{[...intro.captions, `${fitCopy.beats[2].title}. ${fitCopy.beats[2].captions[0]}`].map(c => (
						<p key={c}>{c}</p>
					))}
				</div>
				<div className="kl-fit-grid">
					{[
						{ beat: bar, slot: fitCopy.stills[0] },
						{ beat: stack, slot: fitCopy.stills[1] },
					].map(({ beat, slot }) => (
						<figure key={slot}>
							<div className="kl-fit-still">
								<MediaSlot id={slot} fill sizes="(max-width: 759px) 100vw, 50vw" />
							</div>
							<figcaption>
								<h3 className="kl-h3 mb-3">{beat.title}</h3>
								<div className="kl-fit-captions">
									{beat.captions.map(c => (
										<p key={c}>{c}</p>
									))}
								</div>
							</figcaption>
						</figure>
					))}
				</div>
			</div>
		</section>
	);
};

export const Fit = () => {
	const { ready, reduced, saveData, lowPower } = useMotionPrefs();
	return ready && (reduced || saveData || lowPower) ? <FitStatic /> : <FitPinned />;
};
