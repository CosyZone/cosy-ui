import {
	buildFormAppearanceTokens,
	buildTokenStyle,
	splitFormAppearanceProps,
	type FormAppearanceProps,
	type FormStyleValue,
	type FormTokenKind,
} from "./form-appearance.ts";

export type ModalVariant = "default" | "card";
export type ModalSize = "xs" | "sm" | "md" | "lg" | "xl";

export const MODAL_SIZE_WIDTHS: Record<ModalSize, string> = {
	xs: "22rem",
	sm: "25rem",
	md: "26.25rem",
	lg: "28rem",
	xl: "31rem",
};

export const MODAL_GLOW_GRADIENT =
	"radial-gradient(120% 72% at 100% 0%, color-mix(in oklab, var(--color-primary) 10%, transparent) 0%, transparent 58%)";

export interface ModalAppearanceProps extends FormAppearanceProps {
	maxHeight?: FormStyleValue;
	backdropBg?: FormStyleValue;
	backdropBlur?: FormStyleValue;
	bgImage?: FormStyleValue;
	enterDuration?: FormStyleValue;
	enterEasing?: FormStyleValue;
	enterOffsetY?: FormStyleValue;
	enterScale?: FormStyleValue;
	closeTop?: FormStyleValue;
	closeRight?: FormStyleValue;
	closeSize?: FormStyleValue;
	closeBg?: FormStyleValue;
	closeColor?: FormStyleValue;
	closeBorder?: FormStyleValue;
	closeHoverBg?: FormStyleValue;
	closeHoverColor?: FormStyleValue;
	closeIconSize?: FormStyleValue;
	heroAlign?: FormStyleValue;
	heroGap?: FormStyleValue;
	heroMarginBottom?: FormStyleValue;
	heroPaddingRight?: FormStyleValue;
	heroTitleGap?: FormStyleValue;
	iconBg?: FormStyleValue;
	iconColor?: FormStyleValue;
	iconSize?: FormStyleValue;
	iconRadius?: FormStyleValue;
	iconShadow?: FormStyleValue;
	iconSvgSize?: FormStyleValue;
	kickerBg?: FormStyleValue;
	kickerColor?: FormStyleValue;
	kickerSize?: FormStyleValue;
	kickerPadding?: FormStyleValue;
	kickerHeight?: FormStyleValue;
	kickerRadius?: FormStyleValue;
	kickerWeight?: FormStyleValue;
	kickerTracking?: FormStyleValue;
	kickerMargin?: FormStyleValue;
	titleSize?: FormStyleValue;
	titleWeight?: FormStyleValue;
	titleLineHeight?: FormStyleValue;
	titleTracking?: FormStyleValue;
	titleColor?: FormStyleValue;
	titleFontFamily?: FormStyleValue;
	titleMarginTop?: FormStyleValue;
	descriptionSize?: FormStyleValue;
	descriptionColor?: FormStyleValue;
	descriptionLineHeight?: FormStyleValue;
	descriptionMarginTop?: FormStyleValue;
	descriptionMarginBottom?: FormStyleValue;
	headGap?: FormStyleValue;
	headMarginBottom?: FormStyleValue;
	artWidth?: FormStyleValue;
	artHeight?: FormStyleValue;
	artRadius?: FormStyleValue;
	actionsGap?: FormStyleValue;
	actionsMarginTop?: FormStyleValue;
	actionsAlign?: FormStyleValue;
	actionsWrap?: FormStyleValue;
	stackGap?: FormStyleValue;
	panelBg?: FormStyleValue;
	panelBorder?: FormStyleValue;
	panelRadius?: FormStyleValue;
	panelPadding?: FormStyleValue;
	panelMarginTop?: FormStyleValue;
	panelMarginBottom?: FormStyleValue;
	bulletsColor?: FormStyleValue;
	bulletsSize?: FormStyleValue;
	bulletsLineHeight?: FormStyleValue;
	bulletsMarginTop?: FormStyleValue;
	bulletsMarginBottom?: FormStyleValue;
	bulletsGap?: FormStyleValue;
	noteColor?: FormStyleValue;
	noteSize?: FormStyleValue;
	noteMarginTop?: FormStyleValue;
	listGap?: FormStyleValue;
	listItemColor?: FormStyleValue;
	listItemSize?: FormStyleValue;
	consentMarginTop?: FormStyleValue;
	contentPadding?: FormStyleValue;
	mobileRadius?: FormStyleValue;
	mobilePadding?: FormStyleValue;
	mobileMaxHeight?: FormStyleValue;
	mobileTitleSize?: FormStyleValue;
}

export const MODAL_EXTRA_TOKEN_MAP: Record<string, [string, FormTokenKind]> = {
	maxHeight: ["max-height", "length"],
	backdropBg: ["backdrop-bg", "raw"],
	backdropBlur: ["backdrop-blur", "raw"],
	bgImage: ["bg-image", "raw"],
	enterDuration: ["enter-duration", "raw"],
	enterEasing: ["enter-easing", "raw"],
	enterOffsetY: ["enter-y", "length"],
	enterScale: ["enter-scale", "unitless"],
	closeTop: ["close-top", "length"],
	closeRight: ["close-right", "length"],
	closeSize: ["close-size", "length"],
	closeBg: ["close-bg", "raw"],
	closeColor: ["close-color", "raw"],
	closeBorder: ["close-border", "raw"],
	closeHoverBg: ["close-hover-bg", "raw"],
	closeHoverColor: ["close-hover-color", "raw"],
	closeIconSize: ["close-icon-size", "length"],
	heroAlign: ["hero-align", "raw"],
	heroGap: ["hero-gap", "length"],
	heroMarginBottom: ["hero-margin-bottom", "length"],
	heroPaddingRight: ["hero-padding-right", "length"],
	heroTitleGap: ["hero-title-gap", "length"],
	iconBg: ["icon-bg", "raw"],
	iconColor: ["icon-color", "raw"],
	iconSize: ["icon-size", "length"],
	iconRadius: ["icon-radius", "length"],
	iconShadow: ["icon-shadow", "raw"],
	iconSvgSize: ["icon-svg-size", "length"],
	kickerBg: ["kicker-bg", "raw"],
	kickerColor: ["kicker-color", "raw"],
	kickerSize: ["kicker-size", "length"],
	kickerPadding: ["kicker-padding", "length"],
	kickerHeight: ["kicker-height", "length"],
	kickerRadius: ["kicker-radius", "length"],
	kickerWeight: ["kicker-weight", "unitless"],
	kickerTracking: ["kicker-tracking", "length"],
	kickerMargin: ["kicker-margin", "length"],
	titleSize: ["title-size", "length"],
	titleWeight: ["title-weight", "unitless"],
	titleLineHeight: ["title-line-height", "unitless"],
	titleTracking: ["title-tracking", "length"],
	titleColor: ["title-color", "raw"],
	titleFontFamily: ["title-font-family", "raw"],
	titleMarginTop: ["title-margin-top", "length"],
	descriptionSize: ["description-size", "length"],
	descriptionColor: ["description-color", "raw"],
	descriptionLineHeight: ["description-line-height", "unitless"],
	descriptionMarginTop: ["description-margin-top", "length"],
	descriptionMarginBottom: ["description-margin-bottom", "length"],
	headGap: ["head-gap", "length"],
	headMarginBottom: ["head-margin-bottom", "length"],
	artWidth: ["art-width", "length"],
	artHeight: ["art-height", "length"],
	artRadius: ["art-radius", "length"],
	actionsGap: ["actions-gap", "length"],
	actionsMarginTop: ["actions-margin-top", "length"],
	actionsAlign: ["actions-align", "raw"],
	actionsWrap: ["actions-wrap", "raw"],
	stackGap: ["stack-gap", "length"],
	panelBg: ["panel-bg", "raw"],
	panelBorder: ["panel-border", "raw"],
	panelRadius: ["panel-radius", "length"],
	panelPadding: ["panel-padding", "length"],
	panelMarginTop: ["panel-margin-top", "length"],
	panelMarginBottom: ["panel-margin-bottom", "length"],
	bulletsColor: ["bullets-color", "raw"],
	bulletsSize: ["bullets-size", "length"],
	bulletsLineHeight: ["bullets-line-height", "unitless"],
	bulletsMarginTop: ["bullets-margin-top", "length"],
	bulletsMarginBottom: ["bullets-margin-bottom", "length"],
	bulletsGap: ["bullets-gap", "length"],
	noteColor: ["note-color", "raw"],
	noteSize: ["note-size", "length"],
	noteMarginTop: ["note-margin-top", "length"],
	listGap: ["list-gap", "length"],
	listItemColor: ["list-item-color", "raw"],
	listItemSize: ["list-item-size", "length"],
	consentMarginTop: ["consent-margin-top", "length"],
	contentPadding: ["content-padding", "length"],
	mobileRadius: ["mobile-radius", "length"],
	mobilePadding: ["mobile-padding", "length"],
	mobileMaxHeight: ["mobile-max-height", "length"],
	mobileTitleSize: ["mobile-title-size", "length"],
};

export interface ModalTokenOptions {
	variant?: ModalVariant;
	size?: ModalSize;
	glow?: boolean;
	mobileSheet?: boolean;
}

export function modalDialogClasses(
	options: ModalTokenOptions & { className?: string } = {},
): string {
	const variant = options.variant ?? "default";
	const mobileSheet = options.mobileSheet ?? variant === "card";
	return [
		"cosy-modal",
		`cosy-modal--${variant}`,
		mobileSheet ? "cosy-modal--sheet" : "",
		options.className ?? "",
	]
		.filter(Boolean)
		.join(" ");
}

export function modalBoxClasses(className?: string): string {
	return ["cosy-modal__box", className ?? ""].filter(Boolean).join(" ");
}

export function buildModalAppearanceTokens(
	props: Record<string, unknown>,
	options: ModalTokenOptions = {},
): Record<string, string> {
	const variant = options.variant ?? "card";
	const tokens = buildFormAppearanceTokens(
		"modal",
		props,
		MODAL_EXTRA_TOKEN_MAP,
	);
	if (options.size && props.width === undefined) {
		tokens["--cosy-modal-width"] = MODAL_SIZE_WIDTHS[options.size];
	}
	if (props.bgImage === undefined) {
		if (options.glow === false) {
			tokens["--cosy-modal-bg-image"] = "none";
		} else if (options.glow === true || variant === "card") {
			tokens["--cosy-modal-bg-image"] = MODAL_GLOW_GRADIENT;
		}
	}
	return tokens;
}

export function buildModalAppearanceStyle(
	props: Record<string, unknown>,
	extraStyle?: string,
	options: ModalTokenOptions = {},
): string | undefined {
	return buildTokenStyle(
		buildModalAppearanceTokens(props, options),
		extraStyle,
	);
}

export function splitModalAppearanceProps(props: Record<string, unknown>): {
	appearance: Record<string, unknown>;
	rest: Record<string, unknown>;
} {
	const { appearance, rest } = splitFormAppearanceProps(
		props,
		MODAL_EXTRA_TOKEN_MAP,
	);
	return { appearance, rest };
}
