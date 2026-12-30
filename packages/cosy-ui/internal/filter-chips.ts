export interface FilterChipOption {
	value: string;
	label: string;
	count?: number;
	disabled?: boolean;
	title?: string;
	attrs?: FilterChipExtraAttrs;
}

export type FilterChipExtraAttrs = Record<string, string | number | boolean | null | undefined>;
export type FilterChipsVariant = "default" | "soft" | "outlined";
export type FilterChipsSize = "sm" | "md";

export interface FilterChipsRenderOptions {
	options: FilterChipOption[];
	activeValue?: string;
	label?: string;
	filterKey?: string;
	chipDataAttr?: string;
	ariaLabel?: string;
	variant?: FilterChipsVariant;
	size?: FilterChipsSize;
	scrollOnMobile?: boolean;
	labelWidth?: string;
	id?: string;
	className?: string;
	style?: string;
	attrs?: FilterChipExtraAttrs;
}

function escapeHtml(value: string | number): string {
	return String(value)
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}

function renderAttr(name: string, value: string | number | boolean | null | undefined): string {
	if (value === null || value === undefined || value === false) return "";
	if (value === true) return ` ${name}`;
	return ` ${name}="${escapeHtml(value)}"`;
}

export function renderFilterChipsHtml(opts: FilterChipsRenderOptions): string {
	const {
		options,
		activeValue = "",
		label,
		filterKey,
		chipDataAttr,
		ariaLabel = "筛选条件",
		variant = "default",
		size = "md",
		scrollOnMobile = false,
		labelWidth,
		id,
		className,
		style,
		attrs,
	} = opts;

	const rootClass = [
		"cosy-filter-chips",
		variant !== "default" ? `cosy-filter-chips--${variant}` : "",
		size === "sm" ? "cosy-filter-chips--sm" : "",
		scrollOnMobile ? "cosy-filter-chips--scroll-mobile" : "",
		className,
	]
		.filter(Boolean)
		.join(" ");
	const rootStyle = [style, labelWidth ? `--cosy-chip-label-width: ${labelWidth}` : ""]
		.filter(Boolean)
		.join("; ");
	const rootAttrs = [
		id ? renderAttr("id", id) : "",
		`class="${escapeHtml(rootClass)}"`,
		'role="group"',
		`aria-label="${escapeHtml(ariaLabel)}"`,
		rootStyle ? `style="${escapeHtml(rootStyle)}"` : "",
		...Object.entries(attrs ?? {}).map(([name, value]) => renderAttr(name, value)),
	]
		.filter(Boolean)
		.join(" ");

	const labelHtml = label ? `<span class="cosy-filter-chips__label">${escapeHtml(label)}</span>` : "";
	const chipsHtml = options
		.map((option) => {
			const active = option.value === activeValue;
			const chipAttrs = [
				'type="button"',
				`class="cosy-filter-chips__chip${active ? " is-active" : ""}"`,
				renderAttr("data-value", option.value),
				filterKey ? renderAttr("data-filter", filterKey) : "",
				chipDataAttr ? renderAttr(chipDataAttr, option.value) : "",
				renderAttr("aria-pressed", active ? "true" : "false"),
				option.disabled ? 'disabled aria-disabled="true"' : "",
				option.title ? renderAttr("title", option.title) : "",
				...Object.entries(option.attrs ?? {}).map(([name, value]) => renderAttr(name, value)),
			]
				.filter(Boolean)
				.join(" ");
			const countHtml = option.count !== undefined
				? `<small class="cosy-filter-chips__count">${escapeHtml(option.count)}</small>`
				: "";
			return `<button ${chipAttrs}>${escapeHtml(option.label)}${countHtml}</button>`;
		})
		.join("");

	return `<div ${rootAttrs}>${labelHtml}<div class="cosy-filter-chips__list">${chipsHtml}</div></div>`;
}
