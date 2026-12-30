export type FormStyleValue = string | number;
export type FormTokenKind = "raw" | "length" | "unitless";

export interface FormAppearanceProps {
	bg?: FormStyleValue;
	color?: FormStyleValue;
	border?: FormStyleValue;
	borderWidth?: FormStyleValue;
	radius?: FormStyleValue;
	width?: FormStyleValue;
	minWidth?: FormStyleValue;
	maxWidth?: FormStyleValue;
	height?: FormStyleValue;
	minHeight?: FormStyleValue;
	padding?: FormStyleValue;
	fontFamily?: FormStyleValue;
	fontSize?: FormStyleValue;
	fontWeight?: FormStyleValue;
	lineHeight?: FormStyleValue;
	letterSpacing?: FormStyleValue;
	textAlign?: FormStyleValue;
	textTransform?: FormStyleValue;
	fontVariantNumeric?: FormStyleValue;
	shadow?: FormStyleValue;
	transition?: FormStyleValue;
	cursor?: FormStyleValue;
	placeholderColor?: FormStyleValue;
	placeholderOpacity?: FormStyleValue;
	hoverBg?: FormStyleValue;
	hoverColor?: FormStyleValue;
	hoverBorder?: FormStyleValue;
	hoverShadow?: FormStyleValue;
	focusBg?: FormStyleValue;
	focusColor?: FormStyleValue;
	focusBorder?: FormStyleValue;
	focusShadow?: FormStyleValue;
	focusOutline?: FormStyleValue;
	focusOutlineOffset?: FormStyleValue;
	disabledOpacity?: FormStyleValue;
	disabledCursor?: FormStyleValue;
	disabledBg?: FormStyleValue;
	disabledColor?: FormStyleValue;
	disabledBorder?: FormStyleValue;
	readonlyOpacity?: FormStyleValue;
	readonlyBg?: FormStyleValue;
	readonlyColor?: FormStyleValue;
	invalidBorder?: FormStyleValue;
	invalidBg?: FormStyleValue;
	invalidShadow?: FormStyleValue;
	darkBg?: FormStyleValue;
	darkColor?: FormStyleValue;
	darkBorder?: FormStyleValue;
	darkPlaceholderColor?: FormStyleValue;
	darkFocusBorder?: FormStyleValue;
	darkFocusShadow?: FormStyleValue;
	darkDisabledBg?: FormStyleValue;
	darkDisabledColor?: FormStyleValue;
	darkDisabledBorder?: FormStyleValue;
}

export const FORM_APPEARANCE_TOKEN_MAP: Record<string, [string, FormTokenKind]> = {
	bg: ["bg", "raw"],
	color: ["color", "raw"],
	border: ["border", "raw"],
	borderWidth: ["border-width", "length"],
	radius: ["radius", "length"],
	width: ["width", "length"],
	minWidth: ["min-width", "length"],
	maxWidth: ["max-width", "length"],
	height: ["height", "length"],
	minHeight: ["min-height", "length"],
	padding: ["padding", "length"],
	fontFamily: ["font-family", "raw"],
	fontSize: ["font-size", "length"],
	fontWeight: ["font-weight", "unitless"],
	lineHeight: ["line-height", "unitless"],
	letterSpacing: ["letter-spacing", "length"],
	textAlign: ["text-align", "raw"],
	textTransform: ["text-transform", "raw"],
	fontVariantNumeric: ["font-variant-numeric", "raw"],
	shadow: ["shadow", "raw"],
	transition: ["transition", "raw"],
	cursor: ["cursor", "raw"],
	placeholderColor: ["placeholder", "raw"],
	placeholderOpacity: ["placeholder-opacity", "unitless"],
	hoverBg: ["hover-bg", "raw"],
	hoverColor: ["hover-color", "raw"],
	hoverBorder: ["hover-border", "raw"],
	hoverShadow: ["hover-shadow", "raw"],
	focusBg: ["focus-bg", "raw"],
	focusColor: ["focus-color", "raw"],
	focusBorder: ["focus", "raw"],
	focusShadow: ["focus-shadow", "raw"],
	focusOutline: ["focus-outline", "raw"],
	focusOutlineOffset: ["focus-outline-offset", "length"],
	disabledOpacity: ["disabled-opacity", "unitless"],
	disabledCursor: ["disabled-cursor", "raw"],
	disabledBg: ["disabled-bg", "raw"],
	disabledColor: ["disabled-color", "raw"],
	disabledBorder: ["disabled-border", "raw"],
	readonlyOpacity: ["readonly-opacity", "unitless"],
	readonlyBg: ["readonly-bg", "raw"],
	readonlyColor: ["readonly-color", "raw"],
	invalidBorder: ["invalid-border", "raw"],
	invalidBg: ["invalid-bg", "raw"],
	invalidShadow: ["invalid-shadow", "raw"],
	darkBg: ["dark-bg", "raw"],
	darkColor: ["dark-color", "raw"],
	darkBorder: ["dark-border", "raw"],
	darkPlaceholderColor: ["dark-placeholder", "raw"],
	darkFocusBorder: ["dark-focus", "raw"],
	darkFocusShadow: ["dark-focus-shadow", "raw"],
	darkDisabledBg: ["dark-disabled-bg", "raw"],
	darkDisabledColor: ["dark-disabled-color", "raw"],
	darkDisabledBorder: ["dark-disabled-border", "raw"],
};

export const SELECT_APPEARANCE_TOKEN_MAP: Record<string, [string, FormTokenKind]> = {
	appearance: ["appearance", "raw"],
};

export const TEXTAREA_APPEARANCE_TOKEN_MAP: Record<string, [string, FormTokenKind]> = {
	resize: ["resize", "raw"],
};

function formatTokenValue(value: unknown, kind: FormTokenKind): string | undefined {
	if (value === undefined || value === null) return undefined;
	if (typeof value === "number") {
		if (kind === "length") return value === 0 ? "0" : `${value}px`;
		return String(value);
	}
	const text = String(value).trim();
	return text ? text : undefined;
}

export function buildFormAppearanceTokens(
	prefix: string,
	props: Record<string, unknown>,
	extraMap: Record<string, [string, FormTokenKind]> = {},
): Record<string, string> {
	const map = { ...FORM_APPEARANCE_TOKEN_MAP, ...extraMap };
	const tokens: Record<string, string> = {};
	for (const [prop, [suffix, kind]] of Object.entries(map)) {
		const formatted = formatTokenValue(props[prop], kind);
		if (formatted !== undefined) {
			tokens[`--cosy-${prefix}-${suffix}`] = formatted;
		}
	}
	return tokens;
}

export function splitFormAppearanceProps(
	props: Record<string, unknown>,
	extraMap: Record<string, [string, FormTokenKind]> = {},
): { appearance: Record<string, unknown>; rest: Record<string, unknown> } {
	const keys = new Set([
		...Object.keys(FORM_APPEARANCE_TOKEN_MAP),
		...Object.keys(extraMap),
	]);
	const appearance: Record<string, unknown> = {};
	const rest: Record<string, unknown> = {};
	for (const [key, value] of Object.entries(props)) {
		if (keys.has(key)) appearance[key] = value;
		else rest[key] = value;
	}
	return { appearance, rest };
}

export function buildTokenStyle(
	tokens: Record<string, string>,
	extraStyle?: string,
): string | undefined {
	const declarations = Object.entries(tokens)
		.map(([name, value]) => `${name}: ${value};`)
		.join(" ");
	const combined = [declarations, extraStyle || ""].filter(Boolean).join(" ");
	return combined || undefined;
}
