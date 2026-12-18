"use client";

import { ArrowUpRight, Instagram, Linkedin, Mail, Twitter } from "iconoir-react";

import { useOffer } from "@/kin/components/Counter";
import { KinLogo } from "@/kin/components/KinLogo";
import { MediaSlot } from "@/kin/components/media/MediaSlot";
import { KinLink } from "@/kin/components/ui";
import { useWaitlist } from "@/kin/components/Waitlist";
import { kinConfig, showPlaceholderLabels } from "@/kin/config";
import { faq } from "@/kin/content/faq";
import { footerCopy, preorderCopy, proofCopy, quotesCopy, specsCopy, thesisCopy } from "@/kin/content/landing";
import { specs } from "@/kin/content/specs";
import { trackUI } from "@/kin/lib/analytics";
import { company } from "@/shared/company";

import { specIcons } from "./icons";

/* ── Thesis: big statement, three ruled columns ────────────────────────── */

export const Thesis = () => (
	<section className="kl-thesis kl-light" data-tone="light">
		<div className="kl-wrap">
			<h2 className="kl-thesis-title">{thesisCopy.title}</h2>
			<div className="kl-thesis-cols">
				{thesisCopy.rows.map(r => (
					<div key={r.title}>
						<h3>{r.title}</h3>
						<p>{r.text}</p>
					</div>
				))}
			</div>
		</div>
	</section>
);

/* ── Tester quotes: featured line, then a ruled row of cards ────────────── */

export const Quotes = () => {
	const all = [quotesCopy.featured, ...quotesCopy.quotes];
	// Placeholders only show in preview mode; real quotes always show.
	if (all.every(q => q.placeholder) && !showPlaceholderLabels) return null;
	return (
		<section className="kl-quotes kl-light" data-tone="light">
			<div className="kl-wrap">
				<div className="kl-quotes-head">
					<div>
						<p className="kl-eyebrow">{quotesCopy.eyebrow}</p>
						<h2 className="kl-quotes-title">{quotesCopy.title}</h2>
					</div>
					<figure className="kl-quote-featured md:pt-8">
						<blockquote>“{quotesCopy.featured.quote}”</blockquote>
						<figcaption className="kl-quote-name">{quotesCopy.featured.name}</figcaption>
					</figure>
				</div>
				<div className="kl-quote-grid">
					{quotesCopy.quotes.map((q, i) => (
						<figure key={i} className="kl-quote-card">
							<blockquote>“{q.quote}”</blockquote>
							<figcaption className="kl-quote-name">{q.name}</figcaption>
						</figure>
					))}
				</div>
			</div>
		</section>
	);
};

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

/* ── Pre-order: copy and stacked tiers left, product render right ────────── */

export const Preorder = () => {
	const { open } = useWaitlist();
	const { stock, full } = useOffer();
	const activeTier = full ? 1 : 0;
	return (
		<section className="kl-po kl-light" data-tone="light" aria-labelledby="kl-po-title">
			<div className="kl-wrap kl-po-grid">
				<div>
					<p className="kl-eyebrow">{preorderCopy.eyebrow}</p>
					<h2 id="kl-po-title" className="kl-po-title">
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
					<ol className="kl-stack">
						{preorderCopy.tiers.map((t, i) => {
							const isActive = i === activeTier;
							const note =
								i === 0 && stock && !stock.sample && !full
									? `${stock.remaining} of ${kinConfig.founderBatchSize} left`
									: t.note;
							return (
								<li
									key={t.name}
									className="kl-stack-card"
									data-active={isActive}
									style={{ "--d": Math.max(0, i - activeTier) } as React.CSSProperties}
								>
									<span>
										<span className="kl-stack-name">
											{isActive && <span className="kl-stack-dot" aria-hidden />}
											{t.name}
											{isActive && <span className="kl-stack-now">{preorderCopy.now.toUpperCase()}</span>}
										</span>
										{isActive && <span className="kl-stack-note">{note}</span>}
									</span>
									<span className="kl-stack-price">{t.price}</span>
								</li>
							);
						})}
					</ol>
					<div className="kl-po-actions">
						<KinLink
							href="/pre-order"
							className="kl-btn kl-btn-dark"
							onClick={() => trackUI("cta_reserve", { position: "preorder_section" })}
						>
							{preorderCopy.cta} <span aria-hidden>→</span>
						</KinLink>
						<button type="button" className="kl-underline !text-[14px]" onClick={() => open("preorder_section")}>
							{preorderCopy.updates}
						</button>
					</div>
					<p className="kl-po-small">{preorderCopy.small}</p>
				</div>
				<div className="kl-po-render">
					<MediaSlot id={preorderCopy.slot} fill sizes="(min-width: 960px) 460px, 90vw" />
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

/* ── Footer: photo band, then the HustleX footer layout (brand block, ↗ link grid) ── */

const footerSocials = () => {
	const s = kinConfig.socials;
	const email = kinConfig.supportEmail || s.email;
	return [
		{ label: "X (Twitter)", href: s.twitter, icon: <Twitter /> },
		{ label: "Instagram", href: kinConfig.instagramUrl || s.instagram, icon: <Instagram /> },
		{ label: "Email", href: `mailto:${email}`, icon: <Mail /> },
		{ label: "LinkedIn", href: s.linkedin, icon: <Linkedin /> },
	].filter(x => x.href && x.href !== "mailto:");
};

export const LandingFooter = () => {
	const { open } = useWaitlist();
	return (
		<footer>
			<div className="kl-foot-photo">
				<MediaSlot id={footerCopy.slot} fill sizes="100vw" />
			</div>
			<div className="kl-foot">
				<div className="kl-wrap kl-foot-grid">
					<div className="kl-foot-brand">
						<KinLogo className="h-10 w-auto text-white" />
						<ul className="kl-foot-social">
							{footerSocials().map(s => (
								<li key={s.label}>
									<a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
										{s.icon}
									</a>
								</li>
							))}
						</ul>
						<p className="kl-foot-copy">{footerCopy.copyright(new Date().getFullYear())}</p>
						<p className="kl-foot-small">{footerCopy.ownedBy}</p>
						<p className="kl-foot-small">
							{company.address.map(line => (
								<span key={line}>{line}</span>
							))}
						</p>
					</div>
					<ul className="kl-foot-links">
						{footerCopy.links.map(l => (
							<li key={l.href}>
								<KinLink href={l.href}>
									<span>{l.label}</span>
									<ArrowUpRight width={16} height={16} aria-hidden />
								</KinLink>
							</li>
						))}
						<li>
							<button type="button" onClick={() => open("footer")}>
								<span>{footerCopy.updates}</span>
								<ArrowUpRight width={16} height={16} aria-hidden />
							</button>
						</li>
					</ul>
				</div>
			</div>
		</footer>
	);
};
