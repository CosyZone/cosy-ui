export type BadgeVariant =
	| "primary"
	| "secondary"
	| "accent"
	| "neutral"
	| "ghost"
	| "info"
	| "success"
	| "warning"
	| "error"
	| "soft";

export type BadgeSize = "2xs" | "xs" | "sm" | "md" | "lg";
export type BadgeShape = "rounded" | "pill";

export interface BadgeOptions {
	variant?: BadgeVariant;
	color?: string;
	size?: BadgeSize;
	outline?: boolean;
	soft?: boolean;
	shape?: BadgeShape;
	dot?: boolean;
	uppercase?: boolean;
	className?: string;
	style?: string;
}

export type BadgeExtraAttrs = Record<string, string | number | boolean | null | undefined>;

export interface BadgeRenderOptions extends BadgeOptions {
	/** 已转义的文本内容（默认自动 escape） */
	content?: string;
	/** 原样 HTML 内容（优先于 content，由调用方保证安全） */
	html?: string;
	href?: string;
	title?: string;
	attrs?: BadgeExtraAttrs;
}

const variantClassMap: Record<string, string> = {
	primary: "cosy-badge--primary",
	secondary: "cosy-badge--secondary",
	accent: "cosy-badge--accent",
	neutral: "cosy-badge--neutral",
	ghost: "cosy-badge--ghost",
	info: "cosy-badge--info",
	success: "cosy-badge--success",
	warning: "cosy-badge--warning",
	error: "cosy-badge--error",
};

const sizeClassMap: Record<string, string> = {
	"2xs": "cosy-badge--2xs",
	xs: "cosy-badge--xs",
	sm: "cosy-badge--sm",
	md: "cosy-badge--md",
	lg: "cosy-badge--lg",
};

export function getBadgeClassName(props: BadgeOptions = {}): string {
	const {
		variant,
		color,
		size,
		outline = false,
		soft = false,
		shape = "rounded",
		uppercase = false,
		className = "",
	} = props;

	const toneKey =
		(color && color in variantClassMap && color) ||
		(variant && variant !== "soft" && variantClassMap[variant] ? variant : "");

	return [
		"cosy-badge",
		toneKey ? variantClassMap[toneKey] : "",
		size ? sizeClassMap[size] || "" : "",
		outline ? "cosy-badge--outline" : "",
		soft || variant === "soft" ? "cosy-badge--soft" : "",
		shape === "pill" ? "cosy-badge--pill" : "",
		uppercase ? "cosy-badge--uppercase" : "",
		className,
	]
		.filter(Boolean)
		.join(" ");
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

export function renderBadgeHtml(opts: BadgeRenderOptions): string {
	const { content = "", html, href, title, attrs, style, dot, className, ...badgeProps } = opts;
	const isLink = Boolean(href);
	const classes = getBadgeClassName({
		...badgeProps,
		className: [className, isLink ? "cosy-badge--link" : ""].filter(Boolean).join(" "),
	});
	const inner =
		(dot ? '<span class="cosy-badge__dot" aria-hidden="true"></span>' : "") +
		(html !== undefined ? html : escapeHtml(content));
	const attrParts = [
		renderAttr("class", classes),
		style ? renderAttr("style", style) : "",
		isLink ? renderAttr("href", href as string) : "",
		title ? renderAttr("title", title) : "",
		...Object.entries(attrs ?? {}).map(([name, value]) => renderAttr(name, value)),
	].filter(Boolean);
	const tag = isLink ? "a" : "span";
	return `<${tag}${attrParts.join("")}>${inner}</${tag}>`;
}
