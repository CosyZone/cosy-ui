import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import FlowStepWithCss from "../src/FlowStep.astro?container";
import MilestoneCardWithCss from "../src/MilestoneCard.astro?container";
import TableWithCss from "../src/Table.astro?container";

describe("FlowStep, MilestoneCard and Table self-contained contracts", () => {
	it("FlowStep renders cosy-flow-step classes matching its own stylesheet", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(FlowStepWithCss, {
			props: {
				title: "第一步",
				description: "流程描述",
				tone: "accent",
				align: "center",
				width: "lg",
			},
		});
		expect(html).toContain("cosy-flow-step");
		expect(html).toContain("cosy-flow-step--accent");
		expect(html).toContain("cosy-flow-step--width-lg");
		expect(html).toContain("cosy-flow-step__card");
		expect(html).toContain("cosy-flow-step__description");
		expect(html).not.toContain("kui-flow-step");
		expect(html).toContain(".cosy-flow-step--width-lg");
		expect(html).toContain(".cosy-flow-step__card");
	});

	it("MilestoneCard applies its gradient style to cosy-milestone-card", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(MilestoneCardWithCss, {
			props: { eyebrow: "里程碑", title: "完成阶段一" },
		});
		expect(html).toContain("cosy-milestone-card");
		expect(html).toContain(".cosy-milestone-card");
		expect(html).not.toContain(".kui-milestone-card");
	});

	it("Table uses cosy text tokens without legacy --kui- variables", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(TableWithCss, { props: {} });
		expect(html).toContain("cosy-table");
		const css = readFileSync(new URL("../table.css", import.meta.url), "utf8");
		expect(css).toContain("--cosy-text-sm");
		expect(css).toContain("--cosy-font-weight-semibold");
		expect(css).not.toContain("--kui-text-sm");
		expect(css).not.toContain("--kui-weight-semibold");
	});
});
