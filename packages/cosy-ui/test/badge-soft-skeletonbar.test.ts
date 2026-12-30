import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import BadgeWithCss from "../src/Badge.astro?container";
import ButtonWithCss from "../src/Button.astro?container";
import SkeletonBarWithCss from "../src/SkeletonBar.astro?container";

describe("Badge soft/outline, Button outline tone and SkeletonBar contracts", () => {
	it("Badge renders soft and neutral classes with self-contained tone styles", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(BadgeWithCss, {
			props: { variant: "success", size: "sm", soft: true },
		});
		expect(html).toContain("cosy-badge");
		expect(html).toContain("cosy-badge--success");
		expect(html).toContain("cosy-badge--soft");
		expect(html).toContain("cosy-badge--sm");
		expect(html).not.toContain("kui-badge");
		expect(html).toContain(".cosy-badge--soft");
		expect(html).toContain(".cosy-badge--neutral");

		const neutral = await container.renderComponent(BadgeWithCss, {
			props: { variant: "neutral", outline: true },
		});
		expect(neutral).toContain("cosy-badge--neutral");
		expect(neutral).toContain("cosy-badge--outline");

		const softCombo = await container.renderComponent(BadgeWithCss, {
			props: { variant: "soft", color: "primary", size: "xs" },
		});
		expect(softCombo).toContain("cosy-badge--primary");
		expect(softCombo).toContain("cosy-badge--soft");
		expect(softCombo).toContain("cosy-badge--xs");
		expect(softCombo).not.toContain("cosy-badge--soft--");
	});

	it("Button outline uses tone custom property for color combination", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(ButtonWithCss, {
			props: { variant: "outline", class: "cosy-btn--error" },
		});
		expect(html).toContain("cosy-btn--outline");
		expect(html).toContain("cosy-btn--error");
		expect(html).toContain("--cosy-btn-tone: var(--cosy-btn-error)");
		expect(html).toContain("color: var(--cosy-btn-tone)");
		expect(html).toContain(".cosy-btn--active");
	});

	it("SkeletonBar renders preset dimensions and self-contained animation styles", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(SkeletonBarWithCss, {
			props: { width: "third", height: "heading", animated: true },
		});
		expect(html).toContain("cosy-skeleton-bar");
		expect(html).toContain("cosy-skeleton-bar--animated");
		expect(html).toContain("width: 33.333%; height: 2rem;");
		expect(html).toContain(".cosy-skeleton-bar {");
		expect(html).toContain("cosy-skeleton-bar 1.8s ease-in-out infinite");
		expect(html).not.toContain("kui-skeleton");
	});
});
