"use client";

import { useEffect, useRef } from "react";

import { animate, motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";

import { Words } from "@/kin/components/landing/FitScroll";
import { MediaSlot } from "@/kin/components/media/MediaSlot";
import { KinLink } from "@/kin/components/ui";
import { heroCopy } from "@/kin/content/landing";
import { trackUI } from "@/kin/lib/analytics";
import { useMotionPrefs } from "@/kin/lib/useMotionPrefs";

/*
 * First screen: Kin on a black floor, found by a sweep of light. Frames 0-59 of the take play by themselves when the
 * page opens; scrolling then pushes in onto the logo and the light falls away into the black of the statement below.
 * Frame numbers match INTRO and FRAMES in the Kin repo's software/design/renders/kin_hero.py.
 */
const FRAMES = 150;
const INTRO = 59;
const INTRO_S = 2.8;

const Copy = ({ intro }: { intro: ReturnType<typeof useMotionValue<number>> }) => {
	const after = useTransform(intro, [0.72, 1], [0, 1]);
	const afterY = useTransform(intro, [0.72, 1], [12, 0]);
	return (
		<>
			<h1 id="kl-h1" className="kl-film-h1">
				<Words at={intro} range={[0.12, 0.7]}>
					{heroCopy.h1}
				</Words>
			</h1>
			<motion.div className="kl-film-foot" style={{ opacity: after, y: afterY }}>
				<p>{heroCopy.line}</p>
				<KinLink href="/pre-order" className="kl-btn kl-btn-light" onClick={() => trackUI("cta_reserve", { position: "hero" })}>
					{heroCopy.cta}
				</KinLink>
				<small>{heroCopy.meta}</small>
			</motion.div>
		</>
	);
};

const HeroPinned = () => {
	const ref = useRef<HTMLElement>(null);
	// 0 → 1 while the intro plays, once per page load.
	const intro = useMotionValue(0);
	useEffect(() => {
		const c = animate(intro, 1, { duration: INTRO_S, delay: 0.35, ease: [0.3, 0.1, 0.2, 1] });
		return () => c.stop();
	}, [intro]);
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
	const scroll = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.35, restDelta: 0.00005 });
	// The intro and the scroll add up, so scrolling during the intro never jumps.
	const progress = useTransform(() => (intro.get() * INTRO + scroll.get() * (FRAMES - 1 - INTRO)) / (FRAMES - 1));
	const copyOut = useTransform(scroll, [0, 0.35], [1, 0]);
	const copyY = useTransform(scroll, [0, 0.35], [0, -60]);
	// The take ends on pure black; the page's black is a touch warm. Ease into it before the statement.
	const toPage = useTransform(scroll, [0.82, 1], [0, 1]);
	return (
		<section ref={ref} className="kl-film" aria-labelledby="kl-h1">
			<div className="kl-film-sticky">
				<MediaSlot id={heroCopy.film} fill priority progress={progress} />
				<div className="kl-film-shade" aria-hidden />
				<motion.div className="kl-film-end" style={{ opacity: toPage }} aria-hidden />
				<motion.div className="kl-film-copy" style={{ opacity: copyOut, y: copyY }}>
					<Copy intro={intro} />
				</motion.div>
			</div>
		</section>
	);
};

/** Reduced motion and data saver: the lit frame and the copy, no pinning. */
const HeroStatic = () => {
	const done = useMotionValue(1);
	return (
		<section className="kl-film" data-static aria-labelledby="kl-h1">
			<div className="kl-film-sticky">
				<MediaSlot id={heroCopy.film} fill priority />
				<div className="kl-film-shade" aria-hidden />
				<div className="kl-film-copy">
					<Copy intro={done} />
				</div>
			</div>
		</section>
	);
};

export const HeroFilm = () => {
	const { ready, reduced, saveData } = useMotionPrefs();
	return ready && (reduced || saveData) ? <HeroStatic /> : <HeroPinned />;
};
