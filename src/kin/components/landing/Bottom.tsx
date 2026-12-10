"use client";

import { useOffer } from "@/kin/components/Counter";
import { MediaSlot } from "@/kin/components/media/MediaSlot";
import { KinLink } from "@/kin/components/ui";
import { useWaitlist } from "@/kin/components/Waitlist";
import { kinConfig } from "@/kin/config";
import { buildLog } from "@/kin/content/buildLog";
import { faq } from "@/kin/content/faq";
import { footerCopy, preorderCopy, proofCopy, specsCopy, thesisCopy, wallCopy } from "@/kin/content/landing";
import { specs } from "@/kin/content/specs";
import { trackUI } from "@/kin/lib/analytics";

import { KinMark, specIcons } from "./icons";

/* ── Thesis ─────────────────────────────────────────────────────────────── */

export const Thesis = () => (
	<section className="kl-thesis">
		<div className="kl-wrap kl-thesis-grid">
			<h2 className="kl-h2 !text-[clamp(30px,3vw,42px)] !font-light max-w-[17ch]">{thesisCopy.title}</h2>
			<div>
				{thesisCopy.rows.map(r => (
					<div key={r.title} className="kl-thesis-row">
						<h3>{r.title}</h3>
						<p className="kl-body">{r.text}</p>
					</div>
				))}
			</div>
		</div>
	</section>
);

/* ── Build wall: masonry of build-log posts ─────────────────────────────── */

const fmtDate = (iso: string) =>
	new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const Wall = () => (
	<section className="kl-wall">
		<div className="kl-wrap">
			<header className="kl-wall-head">
				<h2 className="kl-h2">
					{wallCopy.title[0]} <span className="dim">{wallCopy.title[1]}</span>
				</h2>
				<p className="kl-body">{wallCopy.body}</p>
			</header>
			<div className="kl-masonry">
				{buildLog.map((p, i) => (
					<article key={p.title} className="kl-post">
						<div className="kl-post-head">
							<span className="kl-avatar">K</span>
							<div>
								<div className="kl-post-name">{wallCopy.author}</div>
								<div className="kl-post-handle">{wallCopy.handle}</div>
							</div>
						</div>
						<p className="kl-post-text">{p.title}</p>
						{i % 2 === 0 && (
							<div className="kl-post-media">
								<MediaSlot id={p.slot} />
							</div>
						)}
						<footer className="kl-post-foot">
							<span>{fmtDate(p.date)}</span>
							{p.href ? (
								<a href={p.href} className="hover:text-white">
									{wallCopy.cta} ↗
								</a>
							) : (
								<span>{wallCopy.cta} ↗</span>
							)}
						</footer>
					</article>
				))}
			</div>
		</div>
	</section>
);

/* ── Proof: two articles side by side ───────────────────────────────────── */

export const Proof = () => (
	<section className="kl-proof" aria-label={proofCopy.label}>
		<div className="kl-wrap">
			<div className="kl-proof-grid">
				{proofCopy.cards.map(c => (
					<article key={c.title} className="kl-proof-card">
						<div className="kl-media">
							<MediaSlot id={c.slot} fill />
						</div>
						<p className="kl-mono text-white">{c.kicker}</p>
						<h3>{c.title}</h3>
						<p className="kl-body max-w-[48ch] mb-8">{c.text}</p>
						<footer>
							<p className="text-[11px] text-[var(--kl-dim)]">{c.foot}</p>
						</footer>
					</article>
				))}
			</div>
		</div>
	</section>
);

/* ── Specs: hero image + ruled grid of cells ────────────────────────────── */

export const Specs = () => (
	<section id={specsCopy.id} className="kl-specs">
		<div className="kl-wrap">
			<h2 className="kl-h2">{specsCopy.title}</h2>
			<p className="kl-body kl-specs-intro">{specsCopy.intro}</p>
			<div className="kl-specs-grid">
				<div className="kl-specs-hero">
					<MediaSlot id={specsCopy.slot} fill sizes="(min-width: 1000px) 66vw, 100vw" />
				</div>
				{specs.rows.map(r => (
					<div key={r.label} className="kl-spec">
						{specIcons[r.label] ?? specIcons.Size}
						<h3>
							{r.label}
							{r.target && <span className="kl-tag !h-[17px] !text-[9px]">{specs.targetTag}</span>}
						</h3>
						<p>{r.value || specs.todoValue}</p>
					</div>
				))}
			</div>
			<p className="kl-specs-note">{specs.note}</p>
		</div>
	</section>
);

/* ── Pre-order: price tiers on a line, one CTA ──────────────────────────── */

export const Preorder = () => {
	const { open } = useWaitlist();
	const { stock, full } = useOffer();
	const activeTier = full ? 1 : 0;
	return (
		<section className="kl-po" aria-labelledby="kl-po-title">
			<div className="kl-wrap w-full">
				<h2 id="kl-po-title" className="kl-display">
					{preorderCopy.title}
				</h2>
				<p className="kl-po-meta">
					<span>
						{preorderCopy.from} {full ? preorderCopy.regular : preorderCopy.founder}
						{!full && <s>{preorderCopy.regular}</s>}
					</span>
					{preorderCopy.meta.map(m => (
						<span key={m}>{m}</span>
					))}
				</p>
				<ol className="kl-tiers" style={{ "--n": preorderCopy.tiers.length } as React.CSSProperties}>
					{preorderCopy.tiers.map((t, i) => (
						<li key={t.name} className="kl-tier" data-active={i === activeTier}>
							<span className="kl-tier-node" aria-hidden />
							<span className="kl-tier-name">
								{t.name}
								{i === activeTier && <span className="kl-tier-now">{preorderCopy.now}</span>}
							</span>
							<span className="kl-tier-price">{t.price}</span>
							<span className="kl-tier-note">
								{i === 0 && stock && !stock.sample && !full
									? `${stock.remaining} of ${kinConfig.founderBatchSize} left`
									: t.note}
							</span>
						</li>
					))}
				</ol>
				<div className="flex flex-col items-center gap-4">
					<KinLink
						href="/pre-order"
						className="kl-btn kl-btn-light kl-btn-lg"
						onClick={() => trackUI("cta_reserve", { position: "preorder_section" })}
					>
						{preorderCopy.cta} <span aria-hidden>→</span>
					</KinLink>
					<button type="button" className="kl-underline" onClick={() => open("preorder_section")}>
						{preorderCopy.updates}
					</button>
					<p className="kl-po-small">{preorderCopy.small}</p>
				</div>
			</div>
		</section>
	);
};

/* ── FAQ ────────────────────────────────────────────────────────────────── */

export const Faq = () => (
	<section id="faq" className="kl-faq">
		<div className="kl-wrap kl-faq-grid">
			<h2 className="kl-h2">{faq.headline}</h2>
			<div>
				{faq.items.map(i => (
					<details key={i.q}>
						<summary>
							{i.q}
							<i aria-hidden>+</i>
						</summary>
						<p className="kl-body">{i.a}</p>
					</details>
				))}
			</div>
		</div>
	</section>
);

/* ── Footer: photo band, mono link columns, centred mark ────────────────── */

export const LandingFooter = () => {
	const { open } = useWaitlist();
	return (
		<footer>
			<div className="kl-foot-photo">
				<MediaSlot id={footerCopy.slot} fill sizes="100vw" />
			</div>
			<div className="kl-foot">
				<div className="kl-wrap">
					<div className="kl-foot-cols">
						{footerCopy.columns.map(c => (
							<div key={c.title}>
								<h4>{c.title}</h4>
								<ul>
									{c.links.map(l => (
										<li key={l.href}>
											<KinLink href={l.href}>{l.label}</KinLink>
										</li>
									))}
								</ul>
							</div>
						))}
						<div>
							<h4>{footerCopy.writeTo}</h4>
							<ul>
								{kinConfig.supportEmail && (
									<li>
										<a href={`mailto:${kinConfig.supportEmail}`}>{kinConfig.supportEmail}</a>
									</li>
								)}
								<li>
									<button type="button" onClick={() => open("footer")}>
										{footerCopy.updates}
									</button>
								</li>
							</ul>
						</div>
						{kinConfig.instagramUrl && (
							<div className="flex items-start gap-4">
								<a href={kinConfig.instagramUrl} className="kl-link" aria-label="Instagram">
									Instagram ↗
								</a>
							</div>
						)}
					</div>
					<div className="kl-foot-base kl-mono !text-[10px]">
						<span>
							© {new Date().getFullYear()} {kinConfig.legalEntity}
						</span>
						<span className="flex items-center gap-2 text-white">
							<KinMark className="w-4 h-4" />
							<span className="kl-wordmark !tracking-[0.5em]">Kin</span>
						</span>
						<span>{footerCopy.place}</span>
					</div>
				</div>
			</div>
		</footer>
	);
};
