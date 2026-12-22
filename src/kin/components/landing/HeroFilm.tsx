"use client";

import { useEffect, useRef, useState } from "react";

import { animate, motion, useMotionValue, useTransform, type MotionValue } from "motion/react";

import { Words } from "@/kin/components/landing/FitScroll";
import { MediaSlot } from "@/kin/components/media/MediaSlot";
import { KinLink } from "@/kin/components/ui";
import { heroCopy } from "@/kin/content/landing";
import { trackUI } from "@/kin/lib/analytics";
import { useMotionPrefs } from "@/kin/lib/useMotionPrefs";

/*
 * First screen: straight down on Kin as a silhouette on a pool of light, a sweep of light reveals it, then it floats.
 * Frames 1-60 of the take play once, as soon as they have downloaded; frames 60-156 are a seamless 4 s float that
 * loops for as long as the hero is on screen. Numbers match INTRO, LOOP and FPS in the Kin repo's
 * software/design/renders/kin_hero.py. The copy doesn't wait for the frames.
 */
const INTRO = 60;
const LOOP = 96;
const FRAMES = INTRO + LOOP;
const FPS = 24;
const LAST = FRAMES - 1;

const Copy = ({ shown }: { shown: MotionValue<number> }) => {
	const foot = useTransform(shown, [0.7, 1], [0, 1]);
	const footY = useTransform(shown, [0.7, 1], [12, 0]);
	return (
		<div className="kl-film-copy">
			<h1 id="kl-h1" className="kl-film-h1">
				<Words at={shown} range={[0, 0.62]}>
					{heroCopy.h1}
				</Words>
			</h1>
			<motion.div className="kl-film-foot" style={{ opacity: foot, y: footY }}>
				<p>{heroCopy.line}</p>
				<KinLink href="/pre-order" className="kl-btn kl-btn-light" onClick={() => trackUI("cta_reserve", { position: "hero" })}>
					{heroCopy.cta}
				</KinLink>
				<small>{heroCopy.meta}</small>
			</motion.div>
		</div>
	);
};

const HeroFilmMotion = () => {
	const ref = useRef<HTMLElement>(null);
	// Which frame is shown, as 0-1 of the take (the frame player's input).
	const progress = useMotionValue(0);
	const shown = useMotionValue(0);
	const [introIn, setIntroIn] = useState(false);

	useEffect(() => {
		const c = animate(shown, 1, { duration: 1.9, delay: 0.25, ease: [0.3, 0.1, 0.2, 1] });
		return () => c.stop();
	}, [shown]);

	// The intro, once its frames are in; then the float, while the hero is on screen.
	useEffect(() => {
		if (!introIn) return;
		let raf = 0;
		let visible = true;
		let loopStart = 0;
		const intro = animate(0, INTRO - 1, {
			duration: (INTRO - 1) / FPS,
			ease: "linear",
			onUpdate: f => progress.set(f / LAST),
			onComplete: () => {
				loopStart = performance.now();
				raf = requestAnimationFrame(tick);
			},
		});
		const tick = (now: number) => {
			// Frame 156 is the same picture as frame 60, so the loop runs 60 → 156 and wraps without a seam.
			const f = INTRO - 1 + (((now - loopStart) / 1000) * FPS) % LOOP;
			progress.set(f / LAST);
			if (visible) raf = requestAnimationFrame(tick);
		};
		const io = new IntersectionObserver(([e]) => {
			const was = visible;
			visible = e.isIntersecting;
			if (visible && !was && loopStart) raf = requestAnimationFrame(tick);
		});
		if (ref.current) io.observe(ref.current);
		return () => {
			intro.stop();
			cancelAnimationFrame(raf);
			io.disconnect();
		};
	}, [introIn, progress]);

	return (
		<section ref={ref} className="kl-film" aria-labelledby="kl-h1">
			<MediaSlot
				id={heroCopy.film}
				fill
				priority
				progress={progress}
				onFramesLoaded={n => n >= INTRO && setIntroIn(true)}
			/>
			<div className="kl-film-shade" aria-hidden />
			<Copy shown={shown} />
		</section>
	);
};

/** Reduced motion, data saver, weak devices: the lit, resting frame and the copy. */
const HeroFilmStill = () => {
	const shown = useMotionValue(1);
	return (
		<section className="kl-film" aria-labelledby="kl-h1">
			<MediaSlot id={heroCopy.still} fill priority sizes="100vw" />
			<div className="kl-film-shade" aria-hidden />
			<Copy shown={shown} />
		</section>
	);
};

export const HeroFilm = () => {
	const { ready, reduced, saveData, lowPower } = useMotionPrefs();
	return ready && (reduced || saveData || lowPower) ? <HeroFilmStill /> : <HeroFilmMotion />;
};
