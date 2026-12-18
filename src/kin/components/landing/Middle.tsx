"use client";

import { useRef, useState } from "react";

import { useMotionValueEvent, useScroll } from "motion/react";

import { MediaSlot } from "@/kin/components/media/MediaSlot";
import { fitCopy, modesCopy } from "@/kin/content/landing";

import { Chip } from "./icons";

/* ── Fit: the two snap loops, barbell and weight stack, side by side ──── */

export const Fit = () => (
	<section id={fitCopy.id} className="kl-fit" aria-labelledby="kl-fit-title">
		<div className="kl-wrap">
			<div className="kl-fit-head">
				<h2 id="kl-fit-title" className="kl-h2">
					{fitCopy.title}
				</h2>
				<p className="kl-body">{fitCopy.body}</p>
			</div>
			<div className="kl-fit-grid">
				{fitCopy.items.map(it => (
					<figure key={it.label}>
						<div className="kl-fit-media">
							<MediaSlot id={it.slot} fill />
						</div>
						<figcaption>
							<p className="kl-mono text-[var(--kl-dim)] mb-2">{it.label}</p>
							<h3 className="kl-h3 mb-2">{it.title}</h3>
							<p className="kl-body max-w-[40ch]">{it.text}</p>
						</figcaption>
					</figure>
				))}
			</div>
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
