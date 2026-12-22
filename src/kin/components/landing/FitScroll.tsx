"use client";

import { useEffect, useRef, useState } from "react";

import { motion, useMotionTemplate, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";

import { MediaSlot } from "@/kin/components/media/MediaSlot";
import marks from "@/kin/content/fit-marks.json";
import { fitCopy } from "@/kin/content/landing";
import { useMotionPrefs } from "@/kin/lib/useMotionPrefs";
import { media, type FramesAsset } from "@/kin/media";

/*
 * Fit: one continuous take, scrubbed by scroll. A light finds Kin in the dark, it rolls over to show the V-groove,
 * drops onto a barbell, leaps at the camera and lands on a weight stack that rises with it.
 *
 * Every number here is a frame of the 300-frame render. Keep them in step with BEATS in the Kin repo's
 * software/design/renders/kin_scroll.py (groove 68, snap_bar 134, lift 186, snap_stack 234, rise 254, top 294).
 */
const FRAMES = 300;
/** When each beat's copy arrives and starts to leave, and how long its words take. `captions` light up in turn. */
const BEATS = {
	groove: { from: 66, to: 102, words: 16, captions: [] },
	bar: { from: 138, to: 184, words: 14, captions: [146, 164] },
	leap: { from: 195, to: 218, words: 9, captions: [200] },
	stack: { from: 240, to: FRAMES + 20, words: 14, captions: [248, 272] },
};
/** The backdrop's horizon: dark until Kin touches the bar, gone again for the leap. Same curve as HORIZON in the render. */
const HORIZON = [
	[112, 132, 146, 186, 206, 228, 262],
	[0, 0.18, 1, 0.85, 0, 0, 0.8],
];
/** Scroll progress → take progress: a short hold on the last frame. */
const TAKE_IN = [0, 0.965];

/** Words resolve one after the other out of a soft blur, scrubbed between two values of `at`. */
export const Words = ({ children, at, range }: { children: string; at: MotionValue<number>; range: [number, number] }) => {
	const words = children.split(" ");
	const step = (range[1] - range[0]) / (words.length + 2);
	return words.map((w, i) => (
		<span key={i}>
			<Word at={at} range={[range[0] + i * step, range[0] + (i + 3) * step]}>
				{w}
			</Word>
			{i < words.length - 1 && " "}
		</span>
	));
};

const Word = ({ children, at, range }: { children: string; at: MotionValue<number>; range: [number, number] }) => {
	const opacity = useTransform(at, range, [0, 1]);
	const filter = useTransform(at, v => {
		const t = Math.min(1, Math.max(0, (v - range[0]) / (range[1] - range[0])));
		return t >= 1 ? "none" : `blur(${((1 - t) * 10).toFixed(2)}px)`;
	});
	return <motion.span style={{ opacity, filter, display: "inline-block" }}>{children}</motion.span>;
};

/** One beat's copy: arrives by word, leaves as a whole. */
const Beat = ({ name, frame }: { name: keyof typeof BEATS; frame: MotionValue<number> }) => {
	const { from, to, words, captions } = BEATS[name];
	const beat = fitCopy.beats[name];
	const opacity = useTransform(frame, [to, to + 8], [1, 0]);
	const y = useTransform(frame, [from, from + words, to, to + 8], [18, 0, 0, -22]);
	const visibility = useTransform(frame, f => (f < from || f > to + 8 ? "hidden" : "visible"));
	return (
		<motion.div className="kl-fit-beat" data-beat={name} style={{ opacity, y, visibility }}>
			{beat.title && (
				<h3 className="kl-fit-title">
					<Words at={frame} range={[from, from + words]}>
						{beat.title}
					</Words>
				</h3>
			)}
			{beat.lead && (
				<p className="kl-fit-lead">
					<Words at={frame} range={[from, from + words]}>
						{beat.lead}
					</Words>
				</p>
			)}
			{captions.length > 0 && (
				<div className="kl-fit-captions">
					{captions.map((at, i) => (
						<Caption key={at} frame={frame} at={at}>
							{beat.captions[i]}
						</Caption>
					))}
				</div>
			)}
		</motion.div>
	);
};

const Caption = ({ frame, at, children }: { frame: MotionValue<number>; at: number; children: string }) => {
	const opacity = useTransform(frame, [at, at + 10], [0, 1]);
	const y = useTransform(frame, [at, at + 10], [10, 0]);
	return <motion.p style={{ opacity, y }}>{children}</motion.p>;
};

/* ── Callouts: hairlines that stay attached to the part while it moves ── */

const CALLOUTS = [
	{ mark: marks.wide.groove, label: fitCopy.callouts.groove, y: 0.3, from: 72 },
	{ mark: marks.wide.magnets, label: fitCopy.callouts.magnets, y: 0.52, from: 78 },
];
const CALLOUT_OUT = 100;

const Callout = ({ frame, size, ...c }: (typeof CALLOUTS)[number] & { frame: MotionValue<number>; size: [number, number] }) => {
	const [w, h] = size;
	const focus = (media[fitCopy.slot].asset as FramesAsset).focus ?? 0.5;
	// Where the marked point is on screen: the frame covers the window, cropped around `focus`.
	const point = (f: number) => {
		const pts = c.mark.points;
		const at = Math.min(pts.length - 1, Math.max(0, f - c.mark.first));
		const i = Math.floor(at);
		const [a, b] = [pts[i], pts[Math.min(pts.length - 1, i + 1)]];
		const scale = Math.max(w / 16, h / 9);
		const [fw, fh] = [scale * 16, scale * 9];
		return [(a[0] + (b[0] - a[0]) * (at - i)) * fw + (w - fw) * focus, (a[1] + (b[1] - a[1]) * (at - i)) * fh + (h - fh) / 2];
	};
	const x0 = Math.min(40, Math.max(20, w * 0.028));
	const y0 = h * c.y;
	const d = useTransform(frame, f => {
		const [px, py] = point(f);
		const elbow = Math.max(x0 + 150, px - Math.abs(py - y0));
		return `M${x0} ${y0}H${elbow.toFixed(1)}L${px.toFixed(1)} ${py.toFixed(1)}`;
	});
	const cx = useTransform(frame, f => point(f)[0]);
	const cy = useTransform(frame, f => point(f)[1]);
	const pathLength = useTransform(frame, [c.from, c.from + 14], [0, 1]);
	const opacity = useTransform(frame, [c.from, c.from + 2, CALLOUT_OUT, CALLOUT_OUT + 6], [0, 1, 1, 0]);
	const dot = useTransform(frame, [c.from + 11, c.from + 16], [0, 1]);
	return (
		<motion.g style={{ opacity }}>
			<motion.path d={d} style={{ pathLength }} fill="none" stroke="rgb(255 255 255 / 0.55)" strokeWidth={1} />
			<motion.circle cx={cx} cy={cy} r={3} fill="#fff" style={{ opacity: dot }} />
			<motion.circle cx={cx} cy={cy} r={9} fill="none" stroke="rgb(255 255 255 / 0.4)" style={{ opacity: dot }} />
			<text x={x0} y={y0 - 12} className="kl-mono" fill="#fff">
				{c.label}
			</text>
		</motion.g>
	);
};

const Callouts = ({ frame }: { frame: MotionValue<number> }) => {
	const ref = useRef<SVGSVGElement>(null);
	const [size, setSize] = useState<[number, number] | null>(null);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const ro = new ResizeObserver(() => setSize([el.clientWidth, el.clientHeight]));
		ro.observe(el);
		return () => ro.disconnect();
	}, []);
	return (
		<svg ref={ref} className="kl-fit-callouts" aria-hidden>
			{size && size[0] > 0 && CALLOUTS.map(c => <Callout key={`${c.label}${size}`} frame={frame} size={size} {...c} />)}
		</svg>
	);
};

const FitPinned = () => {
	const ref = useRef<HTMLElement>(null);
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
	const { scrollYProgress: arriving } = useScroll({ target: ref, offset: ["start end", "start start"] });
	// The spring turns wheel steps into one glide. It drives the frames, the backdrop and the copy together.
	const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.35, restDelta: 0.00005 });
	const take = useTransform(smooth, TAKE_IN, [0, 1]);
	const frame = useTransform(take, [0, 1], [0, FRAMES]);

	const horizon = useTransform(frame, ...(HORIZON as [number[], number[]]));
	// The horizon opens as it lights up, and keeps sinking a little while the camera moves.
	const rise = useTransform(frame, [112, 150, 186, 228, FRAMES], [0.55, 1, 1.08, 0.6, 1]);
	// Contact: a short bloom where Kin meets the steel.
	const contact = useTransform(frame, [132, 136, 160], [0, 1, 0]);

	// Portrait screens only: darkens the guide rods behind the copy.
	const cover = useTransform(frame, [228, 242], [0, 1]);

	const introOut = useTransform(frame, [22, 44], [1, 0]);
	const introY = useTransform(frame, [0, 44], [0, -90]);
	const introBlur = useTransform(frame, [22, 44], [0, 10]);
	const introFilter = useMotionTemplate`blur(${introBlur}px)`;
	const introSeen = useTransform(frame, f => (f > 44 ? "hidden" : "visible"));

	return (
		<section ref={ref} id={fitCopy.id} className="kl-fit" aria-labelledby="kl-fit-title">
			<div className="kl-fit-sticky">
				<motion.div className="kl-fit-horizon" style={{ opacity: horizon, scaleY: rise }} aria-hidden />
				<motion.div className="kl-fit-contact" style={{ opacity: contact }} aria-hidden />
				<div className="kl-fit-stage">
					<MediaSlot id={fitCopy.slot} fill progress={take} />
				</div>
				<div className="kl-fit-shade" aria-hidden />
				<motion.div className="kl-fit-cover" style={{ opacity: cover }} aria-hidden />
				<Callouts frame={frame} />
				<motion.h2
					id="kl-fit-title"
					className="kl-fit-intro"
					style={{ opacity: introOut, y: introY, filter: introFilter, visibility: introSeen }}
				>
					<Words at={arriving} range={[0.45, 0.95]}>
						{fitCopy.title}
					</Words>
				</motion.h2>
				{(Object.keys(BEATS) as (keyof typeof BEATS)[]).map(name => (
					<Beat key={name} name={name} frame={frame} />
				))}
			</div>
		</section>
	);
};

/** Reduced motion, data saver, very weak devices: the two resting states, side by side. */
const FitStatic = () => {
	const { groove, bar, leap, stack } = fitCopy.beats;
	return (
		<section id={fitCopy.id} className="kl-fit" data-static aria-labelledby="kl-fit-title">
			<div className="kl-wrap">
				<h2 id="kl-fit-title" className="kl-fit-title">
					{fitCopy.title}
				</h2>
				<div className="kl-fit-captions">
					<p>{groove.lead}</p>
					<p>{`${leap.title}. ${leap.captions[0]}`}</p>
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
