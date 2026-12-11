"use client";

import { useEffect, useRef, useState } from "react";

import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";

import { MediaSlot } from "@/kin/components/media/MediaSlot";
import { chaptersCopy, dayCopy, howCopy, modesCopy } from "@/kin/content/landing";

import { Chip } from "./icons";

/* ── How Kin works: header row + three tiles ────────────────────────────── */

export const How = () => (
	<section id={howCopy.id} className="kl-three">
		<div className="kl-wrap">
			<div className="kl-three-head">
				<h2 className="kl-h2">{howCopy.title}</h2>
				<p className="kl-body">{howCopy.body}</p>
			</div>
			<ol className="kl-three-grid">
				{howCopy.steps.map((s, i) => (
					<li key={s.title}>
						<div className="kl-three-media">
							<MediaSlot id={s.slot} fill />
							<Chip chip={s.chip} />
						</div>
						<p className="kl-mono text-[var(--kl-dim)] mb-2">0{i + 1}</p>
						<h3 className="kl-h3 mb-2">{s.title}</h3>
						<p className="kl-body max-w-[34ch]">{s.text}</p>
					</li>
				))}
			</ol>
		</div>
	</section>
);

/* ── Modes: pinned full-bleed photo, accordion on the left, UI chip on the photo ── */

export const Modes = () => {
	const ref = useRef<HTMLElement>(null);
	const [active, setActive] = useState(0);
	const n = modesCopy.modes.length;
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

	useMotionValueEvent(scrollYProgress, "change", v => {
		const i = Math.min(n - 1, Math.max(0, Math.floor(v * n)));
		setActive(prev => (prev === i ? prev : i));
	});

	/** Clicking a title scrolls to that mode's slice of the pinned section. */
	const go = (i: number) => {
		const el = ref.current;
		if (!el) return;
		const top = el.getBoundingClientRect().top + window.scrollY;
		const span = el.offsetHeight - window.innerHeight;
		window.scrollTo({ top: top + span * ((i + 0.5) / n), behavior: "smooth" });
	};

	return (
		<section ref={ref} className="kl-modes" style={{ height: `${n * 100 + 50}vh` }} aria-label={modesCopy.title.join(" ")}>
			<div className="kl-modes-sticky">
				{modesCopy.modes.map((m, i) => (
					<div key={m.name} className="kl-modes-bg" style={{ opacity: active === i ? 1 : 0 }} aria-hidden={active !== i}>
						<MediaSlot id={m.slot} fill sizes="100vw" />
					</div>
				))}
				{modesCopy.modes.map((m, i) => (
					<div key={m.name} className="kl-modes-chip" data-active={active === i} aria-hidden>
						<Chip chip={m.chip} />
					</div>
				))}
				<div className="kl-wrap kl-modes-content">
					<h2 className="kl-h2">
						{modesCopy.title[0]}
						<br />
						{modesCopy.title[1]}
					</h2>
					<ul className="kl-modes-list">
						{modesCopy.modes.map((m, i) => (
							<li key={m.name} className="kl-mode" data-active={active === i}>
								<button type="button" className="kl-mode-title" aria-expanded={active === i} onClick={() => go(i)}>
									{m.name}
								</button>
								<div className="kl-mode-body">
									<div>
										<p className="kl-body !text-[14px]">{m.body}</p>
										<p className="kl-mode-works">{modesCopy.worksWith}</p>
										<ul className="kl-mode-list">
											{m.list.map(([k, v]) => (
												<li key={k}>
													<b>{k}:</b> {v}
												</li>
											))}
										</ul>
										<span className="kl-tag mb-3">{modesCopy.inDevelopment}</span>
									</div>
								</div>
							</li>
						))}
					</ul>
				</div>
			</div>
		</section>
	);
};

/* ── Chapters: a picker, then one feature per screen with Previous / Up next ── */

export const Chapters = () => {
	const ref = useRef<HTMLElement>(null);
	const reduce = useReducedMotion();
	const list = chaptersCopy.chapters;
	const n = list.length;
	const [active, setActive] = useState(0);
	const [local, setLocal] = useState(0); // 0–1 progress inside the active chapter
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

	useMotionValueEvent(scrollYProgress, "change", v => {
		const f = Math.min(n - 0.0001, Math.max(0, v * n));
		const i = Math.floor(f);
		setActive(prev => (prev === i ? prev : i));
		setLocal(f - i);
	});

	const go = (i: number) => {
		const el = ref.current;
		if (!el) return;
		const top = el.getBoundingClientRect().top + window.scrollY;
		const span = el.offsetHeight - window.innerHeight;
		window.scrollTo({ top: top + span * ((i + 0.08) / n), behavior: "smooth" });
	};

	const c = list[active];
	const words = c.text.split(" ");
	const lit = reduce ? words.length : Math.round(Math.min(1, local / 0.7) * words.length);
	const before = list.slice(0, active);
	const after = list.slice(active + 1);

	return (
		<>
			<section className="kl-picker kl-light" data-tone="light" aria-labelledby="kl-picker-title">
				<div className="kl-wrap">
					<p id="kl-picker-title">{chaptersCopy.pickerTitle}</p>
					<ul>
						{list.map((ch, i) => (
							<li key={ch.name}>
								<button type="button" onClick={() => go(i)}>
									{ch.name}
								</button>
							</li>
						))}
					</ul>
				</div>
			</section>
			<section ref={ref} className="kl-chapters kl-light" data-tone="light" style={{ height: `${n * 110}vh` }}>
				<div className="kl-chapters-sticky">
					<div className="kl-wrap kl-chapters-inner">
						<nav className="kl-chapter-nav" aria-label={chaptersCopy.previous}>
							{before.length > 0 && (
								<>
									<p>{chaptersCopy.previous}</p>
									<ul>
										{before.map(ch => (
											<li key={ch.name}>
												<button type="button" onClick={() => go(list.indexOf(ch))}>
													{ch.name}
												</button>
											</li>
										))}
									</ul>
								</>
							)}
						</nav>
						<div className="kl-chapter-main">
							<motion.div
								key={c.name}
								initial={reduce ? false : { opacity: 0, y: 14 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.5, ease: [0.2, 0.8, 0.1, 1] }}
							>
								<h2 className="kl-chapter-title">{c.name}</h2>
								<p className="kl-chapter-text">
									<b>{c.lead}</b>{" "}
									{words.map((w, i) => (
										<span key={i} style={{ color: i < lit ? "var(--kl-ink)" : undefined, transition: "color .25s" }}>
											{w}{" "}
										</span>
									))}
								</p>
								<span className="kl-tag mt-6">{chaptersCopy.inDevelopment}</span>
							</motion.div>
							<motion.div
								key={`${c.name}-chip`}
								className="kl-chapter-chip"
								aria-hidden
								initial={reduce ? false : { opacity: 0, scale: 0.94 }}
								animate={{ opacity: 1, scale: 1 }}
								transition={{ duration: 0.5, delay: 0.1, ease: [0.2, 0.8, 0.1, 1] }}
							>
								<Chip chip={c.chip} />
								{c.chip.hint && <span className="kl-chip-hint">{c.chip.hint}</span>}
							</motion.div>
						</div>
						<nav className="kl-chapter-nav" aria-label={chaptersCopy.upNext}>
							{after.length > 0 && (
								<>
									<p>{chaptersCopy.upNext}</p>
									<ul>
										{after.map(ch => (
											<li key={ch.name}>
												<button type="button" onClick={() => go(list.indexOf(ch))}>
													{ch.name}
												</button>
											</li>
										))}
									</ul>
								</>
							)}
						</nav>
					</div>
				</div>
			</section>
		</>
	);
};

/* ── Session timeline: a glowing line you travel along as you scroll ────── */

const EVENT_GAP = 340;
const LEAD = 0.42; // first event starts this far across the viewport

export const Day = () => {
	const ref = useRef<HTMLElement>(null);
	const reduce = useReducedMotion();
	const [vw, setVw] = useState(1440);
	useEffect(() => {
		const on = () => setVw(window.innerWidth);
		on();
		window.addEventListener("resize", on);
		return () => window.removeEventListener("resize", on);
	}, []);

	const count = dayCopy.events.length;
	const trackWidth = vw * LEAD + count * EVENT_GAP + vw * 0.3;
	const travel = Math.max(0, trackWidth - vw);
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
	const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -travel]);
	const glowX = useTransform(scrollYProgress, [0.05, 0.95], [vw * LEAD - 40, vw * LEAD + (count - 1) * EVENT_GAP + 40]);

	return (
		<section ref={ref} className="kl-day" aria-labelledby="kl-day-title">
			<div className="kl-day-sticky">
				<div className="kl-day-head">
					<h2 id="kl-day-title" className="kl-h2 !font-light">
						{dayCopy.title}
					</h2>
				</div>
				<motion.div className="kl-day-track" style={{ width: trackWidth, x: reduce ? 0 : x }}>
					<div className="kl-day-line" />
					<motion.div className="kl-day-glow" style={{ left: glowX }} />
					{dayCopy.events.map((e, i) => (
						<motion.article
							key={e.time}
							className="kl-day-event"
							data-pos={i % 2 === 0 ? "above" : "below"}
							style={{ left: vw * LEAD + i * EVENT_GAP }}
						>
							<p className="kl-day-time">
								{e.time}
								<small>{e.ampm}</small>
							</p>
							<Chip chip={e.chip} />
							<p>{e.text}</p>
						</motion.article>
					))}
				</motion.div>
				<p className="kl-mono absolute bottom-6 inset-x-0 text-center text-[var(--kl-dim)] max-md:static max-md:mt-10">
					{dayCopy.note}
				</p>
			</div>
		</section>
	);
};
