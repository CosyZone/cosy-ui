import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import ToastWithCss from "../src/Toast.astro?container";
import ToastContainer from "../src/ToastContainer.astro";

describe("toast parameterized placement and variant", () => {
	it("renders Toast pill variant with dot indicator", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(ToastWithCss, {
			props: { message: "已保存", type: "success", id: "t1", variant: "pill" },
		});
		expect(html).toContain("cosy-toast cosy-toast--success cosy-toast--pill");
		expect(html).toContain("cosy-toast__dot");
		expect(html).toContain("已保存");
		expect(html).toContain("cosy-toast--pill");
	});

	it("renders ToastContainer with placement, variant, duration, maxVisible, zIndex and offset", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(ToastContainer, {
			props: {
				containerId: "kyz-pack-toast",
				placement: "bottom-center",
				variant: "pill",
				duration: 3600,
				maxVisible: 3,
				zIndex: 2147483000,
				offset: "28px",
				class: "kyz-toast-host",
				style: "pointer-events:none;",
			},
		});
		expect(html).toContain('id="kyz-pack-toast"');
		expect(html).toContain("cosy-toast-container--bottom-center");
		expect(html).toContain("cosy-toast-container--pill");
		expect(html).toContain("kyz-toast-host");
		expect(html).toContain("--cosy-toast-z-index:2147483000");
		expect(html).toContain("--cosy-toast-offset:28px");
		expect(html).toContain('data-duration="3600"');
		expect(html).toContain('data-max-visible="3"');
	});

	it("default container keeps top-right solid defaults", async () => {
		const container = await AstroContainer.create();
		const html = await container.renderComponent(ToastContainer, { props: {} });
		expect(html).toContain('id="toast-container"');
		expect(html).toContain("cosy-toast-container--top-right");
		expect(html).toContain("cosy-toast-container--solid");
		expect(html).toContain('data-duration="3000"');
		expect(html).toContain('data-max-visible="0"');
	});

	it("client script uses textContent and supports multi-container discovery", () => {
		const source = fs.readFileSync(path.resolve(__dirname, "../src/ToastContainer.astro"), "utf8");
		expect(source).toContain("messageElement.textContent = message");
		expect(source).not.toContain("${message}</span>");
		expect(source).toContain('document.querySelector("[data-cosy-toast-container]")');
		expect(source).toContain("cosy-toast--pill");
		expect(source).toContain("maxVisible");
	});
});
