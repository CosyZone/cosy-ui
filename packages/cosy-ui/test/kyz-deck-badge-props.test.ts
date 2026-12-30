import { readFileSync } from "node:fs";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import BadgeWithCss from "../src/Badge.astro?container";
import FlowStepWithCss from "../src/FlowStep.astro?container";
import InteractiveDeckWithCss from "../src/InteractiveDeck.astro?container";

const stripStyles = (html: string) =>
	html.replace(/<style[\s\S]*?<\/style>/g, "");

describe("InteractiveDeck, FlowStep and Badge customization props for kyz", () => {
	it("InteractiveDeck applies style to root and exposes --deck-* token hooks", async () => {
		const container = await AstroContainer.create();
		const style =
			"--deck-accent: #0f5f58; --deck-accent-strong: #14857a; --deck-bg: #e6f6ef; --deck-slide-padding: 1rem; --deck-btn-bg: #fff;";
		const html = await container.renderComponent(InteractiveDeckWithCss, {
			props: { title: "识字", class: "dyg-deck", style },
		});
		const markup = stripStyles(html);
		const rootTag = markup.match(/<section[^>]*class="[^"]*interactive-deck[^"]*"[^>]*>/)?.[0] ?? "";
		expect(rootTag).toContain("dyg-deck");
		expect(rootTag).toContain('style="');
		for (const decl of style.split(";").map((s) => s.trim()).filter(Boolean)) {
			expect(rootTag).toContain(decl);
		}

		expect(html).toContain("var(--deck-bg,");
		expect(html).toContain("var(--deck-slide-padding,");
		expect(html).toContain("var(--deck-slide-mobile-padding,");
		expect(html).toContain("var(--deck-controls-bg,");
		expect(html).toContain("var(--deck-btn-bg,");
		expect(html).toContain("var(--deck-btn-color,");
		expect(html).toContain("var(--deck-btn-hover-bg,");
		expect(html).toContain("var(--deck-btn-hover-border-color,");
		expect(html).toContain("var(--deck-btn-next-bg,");
		expect(html).toContain("var(--deck-btn-next-hover-bg,");
		expect(html).toContain("var(--deck-dot-bg,");
		expect(html).toContain("var(--deck-dot-active-bg,");
		expect(html).toContain("var(--deck-hint-color,");

		const bare = await container.renderComponent(InteractiveDeckWithCss, {
			props: { title: "默认" },
		});
		expect(stripStyles(bare)).not.toContain("style=");
	});

	it("FlowStep applies style to root and exposes --cosy-flow-step-* token hooks", async () => {
		const container = await AstroContainer.create();
		const style =
			"--cosy-flow-step-card-bg: #0f172a; --cosy-flow-step-card-border-color: #334155; --cosy-flow-step-title-color: #f8fafc; --cosy-flow-step-description-color: #cbd5e1;";
		const html = await container.renderComponent(FlowStepWithCss, {
			props: { title: "令牌生成", description: "描述", tone: "info", style },
		});
		const markup = stripStyles(html);
		const rootTag = markup.match(/<article[^>]*>/)?.[0] ?? "";
		expect(rootTag).toContain("cosy-flow-step");
		expect(rootTag).toContain("cosy-flow-step--info");
		expect(rootTag).toContain('style="');
		for (const decl of style.split(";").map((s) => s.trim()).filter(Boolean)) {
			expect(rootTag).toContain(decl);
		}

		expect(html).toContain("var(--cosy-flow-step-card-bg,");
		expect(html).toContain("var(--cosy-flow-step-card-border-color,");
		expect(html).toContain("var(--cosy-flow-step-title-color,");
		expect(html).toContain("var(--cosy-flow-step-description-color,");
		expect(html).not.toContain("kui-flow-step");
	});

	it("Badge applies style to badge element and supports font-size/gap tokens", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(BadgeWithCss, {
			props: {
				size: "sm",
				variant: "primary",
				style: "margin-bottom: .5rem; gap: 0.375rem; --cosy-badge-font-size: .7rem;",
			},
			slots: { default: "<b>标签</b>" },
		});
		const markup = stripStyles(html);
		const badgeTag = markup.match(/<span[^>]*cosy-badge[^>]*>/)?.[0] ?? "";
		expect(badgeTag).toContain("cosy-badge--sm");
		expect(badgeTag).toContain("cosy-badge--primary");
		expect(badgeTag).toContain("margin-bottom: .5rem");
		expect(badgeTag).toContain("gap: 0.375rem");
		expect(badgeTag).toContain("--cosy-badge-font-size: .7rem");
		expect(markup).toContain("<b>标签</b>");

		const css = readFileSync(new URL("../badge.css", import.meta.url), "utf8");
		expect(css).toContain("var(--cosy-badge-font-size,");
		expect(css).toContain("var(--cosy-badge-gap,");

		const bare = await container.renderComponent(BadgeWithCss, {
			props: { size: "xs" },
			slots: { default: "默认" },
		});
		expect(stripStyles(bare)).toContain('<span class="cosy-badge cosy-badge--xs">默认</span>');
	});
});
