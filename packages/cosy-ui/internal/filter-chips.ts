export interface FilterChipOption {
	value: string;
	label: string;
	count?: number;
}

export interface FilterChipsRenderOptions {
	options: FilterChipOption[];
	activeValue?: string;
	label?: string;
	filterKey?: string;
	chipDataAttr?: string;
	ariaLabel?: string;
	className?: string;
	style?: string;
}

function escapeHtml(value: string | number): string {
	return String(value)
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}

export function renderFilterChipsHtml(opts: FilterChipsRenderOptions): string {
	const {
		options,
		activeValue = "",
		label,
		filterKey,
		chipDataAttr,
		ariaLabel = "筛选条件",
		className,
		style,
	} = opts;

	const rootClass = `cosy-filter-chips${className ? ` ${className}` : ""}`;
	const rootAttrs = [
		`class="${escapeHtml(rootClass)}"`,
		'role="group"',
		`aria-label="${escapeHtml(ariaLabel)}"`,
		style ? `style="${escapeHtml(style)}"` : "",
	].filter(Boolean).join(" ");

	const labelHtml = label ? `<span class="cosy-filter-chips__label">${escapeHtml(label)}</span>` : "";
	const chipsHtml = options
		.map((option) => {
			const active = option.value === activeValue;
			const attrs = [
				'type="button"',
				`class="cosy-filter-chips__chip${active ? " is-active" : ""}"`,
				`data-value="${escapeHtml(option.value)}"`,
				filterKey ? `data-filter="${escapeHtml(filterKey)}"` : "",
				chipDataAttr ? `${escapeHtml(chipDataAttr)}="${escapeHtml(option.value)}"` : "",
				`aria-pressed="${active ? "true" : "false"}"`,
			].filter(Boolean).join(" ");
			const countHtml = option.count !== undefined
				? `<small class="cosy-filter-chips__count">${escapeHtml(option.count)}</small>`
				: "";
			return `<button ${attrs}>${escapeHtml(option.label)}${countHtml}</button>`;
		})
		.join("");

	return `<div ${rootAttrs}>${labelHtml}<div class="cosy-filter-chips__list">${chipsHtml}</div></div>`;
}
