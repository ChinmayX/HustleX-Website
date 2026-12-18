"use client";

import { useState } from "react";

import { PhoneFrame } from "@/kin/components/PhoneFrame";
import { appCopy, type AppScreen } from "@/kin/content/landing";
import { media, type SlotId } from "@/kin/media";

// The Kin app, drawn in code so the page shows real UI before screenshots exist.
// Numbers are illustrative. Swap a screen for a recording later via a media slot.

const Top = ({ left, right }: { left: string; right?: string }) => (
	<div className="ka-top">
		<span>{left}</span>
		<span>{right ?? "9:41"}</span>
	</div>
);

const Bars = ({ values, dimFrom }: { values: number[]; dimFrom?: number }) => {
	const max = Math.max(...values);
	return (
		<div className="ka-bars" aria-hidden>
			{values.map((v, i) => (
				<span
					key={i}
					className={dimFrom !== undefined && i >= dimFrom ? "ka-dim" : ""}
					style={{ height: `${(v / max) * 100}%` }}
				/>
			))}
		</div>
	);
};

const Live = () => (
	<div className="ka">
		<Top left="Back squat · Set 3" />
		<div className="ka-row mb-3">
			<span className="ka-pill">
				<span className="kl-dot !w-[5px] !h-[5px]" /> Live
			</span>
			<span className="ka-muted">100 kg</span>
		</div>
		<div className="ka-muted mb-1">Rep</div>
		<div className="ka-big">
			6<span className="ka-muted text-[28px]"> / 8</span>
		</div>
		<div className="ka-card mt-4">
			<div className="ka-row">
				<span className="ka-muted">Bar speed</span>
				<span>0.58 m/s</span>
			</div>
			<Bars values={[0.71, 0.69, 0.66, 0.64, 0.61, 0.58, 0.58, 0.58]} dimFrom={6} />
		</div>
		<div className="ka-card">
			<div className="ka-row">
				<span className="ka-muted">Range of motion</span>
				<span>48 cm</span>
			</div>
		</div>
		<div className="ka-btn">End set</div>
	</div>
);

const Summary = () => (
	<div className="ka">
		<Top left="Set complete" />
		<div className="ka-title">Back squat</div>
		<div className="ka-sub">Set 3 · logged automatically</div>
		<div className="grid grid-cols-3 gap-2 mb-2">
			{[
				["8", "reps"],
				["100", "kg"],
				["0.63", "m/s avg"],
			].map(([v, l]) => (
				<div key={l} className="ka-card !mb-0">
					<div className="text-[18px] font-light tracking-[-0.03em]">{v}</div>
					<div className="ka-muted text-[9px]">{l}</div>
				</div>
			))}
		</div>
		<div className="ka-card">
			<div className="ka-row">
				<span className="ka-muted">Speed per rep</span>
				<span className="ka-live">−18%</span>
			</div>
			<Bars values={[0.71, 0.7, 0.67, 0.65, 0.63, 0.61, 0.6, 0.58]} />
		</div>
		<div className="ka-card">
			<div className="ka-row">
				<span className="ka-muted">Reps in reserve</span>
				<span>~2</span>
			</div>
		</div>
		<div className="ka-btn">Next set</div>
	</div>
);

const History = () => (
	<div className="ka">
		<Top left="History" />
		<div className="ka-title">This week</div>
		<div className="ka-sub">3 sessions · 41 sets · 0 typed</div>
		{[
			{ day: "Today", name: "Lower A", sets: [["Back squat", "4 × 8 · 100 kg"], ["Romanian deadlift", "3 × 10 · 80 kg"]] },
			{ day: "Tue", name: "Upper A", sets: [["Bench press", "4 × 6 · 75 kg"], ["Barbell row", "4 × 8 · 60 kg"]] },
			{ day: "Sun", name: "Lower B", sets: [["Deadlift", "3 × 5 · 140 kg"]] },
		].map(s => (
			<div key={s.day} className="ka-card">
				<div className="ka-row mb-1">
					<span>{s.name}</span>
					<span className="ka-muted">{s.day}</span>
				</div>
				<div className="ka-list">
					{s.sets.map(([e, v]) => (
						<div key={e}>
							<span className="ka-muted">{e}</span>
							<span>{v}</span>
						</div>
					))}
				</div>
			</div>
		))}
	</div>
);

const Progress = () => (
	<div className="ka">
		<Top left="Progress" />
		<div className="ka-title">Back squat</div>
		<div className="ka-sub">Estimated max · 6 weeks</div>
		<div className="ka-card">
			<div className="ka-row">
				<span className="text-[26px] font-extralight tracking-[-0.04em]">132.5 kg</span>
				<span className="ka-live">+7.5 kg</span>
			</div>
			<svg viewBox="0 0 200 80" className="mt-2 w-full" aria-hidden>
				<defs>
					<linearGradient id="ka-fill" x1="0" x2="0" y1="0" y2="1">
						<stop offset="0" stopColor="#fff" stopOpacity="0.22" />
						<stop offset="1" stopColor="#fff" stopOpacity="0" />
					</linearGradient>
				</defs>
				<path d="M0 64 L33 60 L66 54 L100 50 L133 41 L166 36 L200 22 L200 80 L0 80Z" fill="url(#ka-fill)" />
				<path d="M0 64 L33 60 L66 54 L100 50 L133 41 L166 36 L200 22" fill="none" stroke="#fff" strokeWidth="1.5" />
				<circle cx="200" cy="22" r="3" fill="var(--kin-live)" />
			</svg>
		</div>
		<div className="ka-card">
			<div className="ka-row">
				<span className="ka-muted">Speed at 100 kg</span>
				<span>0.52 → 0.63 m/s</span>
			</div>
		</div>
		<div className="ka-card">
			<div className="ka-row">
				<span className="ka-muted">New PR</span>
				<span>5 × 110 kg</span>
			</div>
		</div>
	</div>
);

const screens: Record<AppScreen, () => React.JSX.Element> = { live: Live, summary: Summary, history: History, progress: Progress };

// A filled media slot (Figma export) replaces the coded screen.
const slots: Record<AppScreen, SlotId> = {
	live: "app-live-set",
	summary: "app-set-summary",
	history: "app-history",
	progress: "app-progress",
};

const Shot = ({ id }: { id: SlotId }) => {
	const a = media[id].asset;
	if (!a || a.kind !== "image") return null;
	return (
		<div className="ka-shot">
			{/* eslint-disable-next-line @next/next/no-img-element */}
			<img src={a.src} width={a.width} height={a.height} alt={media[id].alt} loading="lazy" decoding="async" />
		</div>
	);
};

export const AppSection = () => {
	const [active, setActive] = useState(0);
	const tabs = appCopy.tabs;
	const offset = (i: number) => {
		const d = i - active;
		return d === 0 || d === 1 || d === -1 ? String(d) : "far";
	};
	return (
		<section id={appCopy.id} className="kl-app" aria-labelledby="kl-app-title">
			<div className="kl-app-stage">
				{tabs.map((t, i) => {
					const Screen = screens[t.key];
					const o = offset(i);
					return (
						<div
							key={t.key}
							className="kl-app-slide"
							data-offset={o}
							aria-hidden={o !== "0"}
							onClick={() => o !== "0" && o !== "far" && setActive(i)}
						>
							<PhoneFrame className="kl-app-phone">
								{media[slots[t.key]].asset ? <Shot id={slots[t.key]} /> : <Screen />}
							</PhoneFrame>
						</div>
					);
				})}
			</div>
			<div className="kl-wrap kl-app-foot">
				<h2 id="kl-app-title" className="kl-h2">
					{appCopy.title[0]}
					<br />
					{appCopy.title[1]}
				</h2>
				<div>
					<div className="kl-tabs" role="tablist" aria-label="App screens">
						{tabs.map((t, i) => (
							<button
								key={t.key}
								type="button"
								role="tab"
								aria-selected={active === i}
								className="kl-tab"
								onClick={() => setActive(i)}
							>
								{t.label}
							</button>
						))}
					</div>
					<p className="kl-body !text-[14px] max-w-[52ch] min-h-[4.8em]">{tabs[active].text}</p>
					<p className="kl-mono text-[var(--kl-dim)] mt-6">{appCopy.stores}</p>
				</div>
			</div>
		</section>
	);
};
