import { AppSection } from "@/kin/components/landing/AppSection";
import { Faq, LandingFooter, Preorder, Proof, Quotes, Specs, Thesis, Wall } from "@/kin/components/landing/Bottom";
import { Chapters, Day, How, Modes } from "@/kin/components/landing/Middle";
import { Film, Hero, LandingNav, Shift, Statement } from "@/kin/components/landing/Top";
import { kinConfig, kinUrl } from "@/kin/config";
import { faq } from "@/kin/content/faq";
import { seo } from "@/kin/content/home";
import { media } from "@/kin/media";

const jsonLd = () => {
	const img = media["object-hero"].asset;
	return [
		{
			"@context": "https://schema.org",
			"@type": "Product",
			name: `${kinConfig.parentBrand} ${kinConfig.productName}`,
			description: seo.description,
			brand: { "@type": "Brand", name: kinConfig.parentBrand },
			manufacturer: { "@type": "Organization", name: kinConfig.legalEntity },
			...(img && img.kind === "image" ? { image: `${kinConfig.canonicalOrigin}${img.src}` } : {}),
			url: kinUrl(),
			offers: {
				"@type": "Offer",
				price: kinConfig.founderPrice,
				priceCurrency: kinConfig.currency,
				availability: "https://schema.org/PreOrder",
				url: kinUrl("/pre-order"),
				seller: { "@type": "Organization", name: kinConfig.legalEntity },
			},
		},
		{
			"@context": "https://schema.org",
			"@type": "FAQPage",
			mainEntity: faq.items.map(i => ({
				"@type": "Question",
				name: i.q,
				acceptedAnswer: { "@type": "Answer", text: i.a },
			})),
		},
	];
};

// Layout and pacing modelled on aina.com (current and Nov 2026 versions) and electronicmaterialsoffice.com.
// Light sections (data-tone="light") come from the earlier aina layout.
// The previous section components in src/kin/components/sections/ are no longer used here.
const KinHome = () => (
	<div className="kl">
		<LandingNav />
		<main id="main">
			<Hero />
			<Film />
			<Statement />
			<Shift />
			<How />
			<Modes />
			<Chapters />
			<Day />
			<AppSection />
			<Thesis />
			<Quotes />
			<Wall />
			<Proof />
			<Specs />
			<Preorder />
			<Faq />
		</main>
		<LandingFooter />
		<script
			type="application/ld+json"
			// eslint-disable-next-line react/no-danger
			dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()).replace(/</g, "\\u003c") }}
		/>
	</div>
);
export default KinHome;
