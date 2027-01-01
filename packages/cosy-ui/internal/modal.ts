import "./styles/modal.css";
import {
	buildModalAppearanceStyle,
	modalBoxClasses,
	modalDialogClasses,
	type ModalAppearanceProps,
	type ModalSize,
	type ModalVariant,
} from "./utils/modal-appearance.ts";

export type {
	ModalAppearanceProps,
	ModalSize,
	ModalVariant,
} from "./utils/modal-appearance.ts";

const GLOBAL_FLAG = "cosyModalBound";
const CLOSE_ICON_SVG =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

let bodyScrollLocked = false;
let savedRootOverflow = "";

function syncBodyScrollLock(): void {
	if (typeof document === "undefined" || !document.documentElement) return;
	const anyOpen = Boolean(
		document.querySelector("dialog.cosy-modal[open], dialog.site-sidebar-dialog[open]"),
	);
	if (anyOpen && !bodyScrollLocked) {
		bodyScrollLocked = true;
		savedRootOverflow = document.documentElement.style.overflow;
		document.documentElement.style.overflow = "hidden";
	} else if (!anyOpen && bodyScrollLocked) {
		bodyScrollLocked = false;
		document.documentElement.style.overflow = savedRootOverflow;
	}
}

export function ensureGlobalModalListeners(): void {
	if (typeof document === "undefined" || !document.documentElement) return;
	if (document.documentElement.dataset[GLOBAL_FLAG] === "true") return;
	document.documentElement.dataset[GLOBAL_FLAG] = "true";

	document.addEventListener("click", (event) => {
		const target = event.target;
		if (!(target instanceof Element)) return;

		const closeTrigger = target.closest("[data-modal-close]");
		if (closeTrigger) {
			event.preventDefault();
			const attrValue = closeTrigger.getAttribute("data-modal-close") || "";
			const dialog =
				closeTrigger.closest("dialog") ??
				(attrValue
					? document.getElementById(attrValue)
					: null);
			if (dialog instanceof HTMLDialogElement && dialog.open) {
				dialog.close();
			}
			return;
		}

		const openTrigger = target.closest("[data-modal-target]");
		if (openTrigger) {
			const id = openTrigger.getAttribute("data-modal-target") || "";
			const modal = id ? document.getElementById(id) : null;
			if (modal instanceof HTMLDialogElement) {
				if (openTrigger.closest("dialog") === modal) {
					if (modal.open) modal.close();
					return;
				}
				if (!modal.open) {
					modal.showModal();
					syncBodyScrollLock();
					const initialSelector =
						modal.dataset.initialFocus ||
						modal.getAttribute("data-modal-initial-focus");
					if (initialSelector) {
						modal
							.querySelector<HTMLElement>(initialSelector)
							?.focus({ preventScroll: true });
					} else if (
						modal.classList.contains("cosy-modal--default")
					) {
						setTimeout(() => {
							if (!modal.open) return;
							const firstInput = modal.querySelector<HTMLElement>(
								'input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled]), [contenteditable="true"]',
							);
							firstInput?.focus();
						}, 100);
					}
				}
			}
			return;
		}

		if (target instanceof HTMLDialogElement && target.open) {
			const canBackdropClose = target.classList.contains("site-sidebar-dialog")
				? target.dataset.closeOnBackdrop !== "false"
				: target.classList.contains("cosy-modal") &&
					target.dataset.closeOnBackdrop === "true";
			if (canBackdropClose) target.close();
		}
	});

	document.addEventListener(
		"cancel",
		(event) => {
			const dialog = event.target;
			if (
				dialog instanceof HTMLDialogElement &&
				(dialog.classList.contains("cosy-modal") ||
					dialog.classList.contains("site-sidebar-dialog")) &&
				dialog.dataset.closeOnEsc === "false"
			) {
				event.preventDefault();
			}
		},
		true,
	);

	document.addEventListener(
		"close",
		(event) => {
			if (
				event.target instanceof HTMLDialogElement &&
				(event.target.classList.contains("cosy-modal") ||
						event.target.classList.contains("site-sidebar-dialog"))
			) {
				syncBodyScrollLock();
			}
		},
		true,
	);

	document.addEventListener(
		"toggle",
		(event) => {
			if (
				event.target instanceof HTMLDialogElement &&
				(event.target.classList.contains("cosy-modal") ||
						event.target.classList.contains("site-sidebar-dialog"))
			) {
				syncBodyScrollLock();
			}
		},
		true,
	);

	document.addEventListener("astro:before-swap", () => {
		for (const dialog of document.querySelectorAll<HTMLDialogElement>(
			"dialog.cosy-modal[open], dialog.site-sidebar-dialog[open]",
		)) {
			dialog.close();
		}
		syncBodyScrollLock();
	});
}

export interface OpenModalOptions extends ModalAppearanceProps {
	variant?: ModalVariant;
	size?: ModalSize;
	id?: string;
	dialogClass?: string;
	boxClass?: string;
	title?: string;
	titleTag?: "h2" | "h3" | "h4" | "p";
	titleId?: string;
	titleHref?: string;
	titleExternal?: boolean;
	titleInHero?: boolean;
	kicker?: string;
	icon?: string | Node;
	iconPlain?: boolean;
	hero?: Node | string;
	description?: string;
	descId?: string;
	showClose?: boolean;
	closeLabel?: string;
	closeAttrs?: Record<string, string>;
	actionsLayout?: "row" | "stack";
	actionsClass?: string;
	contentClass?: string;
	content?: Node | string | readonly Node[] | null;
	actions?: Node | string | readonly Node[] | null;
	aside?: Node | string | null;
	glow?: boolean;
	mobileSheet?: boolean;
	closeOnBackdrop?: boolean;
	closeOnEsc?: boolean;
	removeOnClose?: boolean;
	initialFocus?: string | HTMLElement | null;
	attrs?: Record<string, string | undefined>;
	style?: string;
	onClose?: () => void;
}

export interface ModalHandle {
	dialog: HTMLDialogElement;
	box: HTMLDivElement;
	close: () => void;
	isOpen: () => boolean;
}

function appendValue(
	parent: HTMLElement,
	value: Node | string | readonly Node[] | null | undefined,
	htmlStrings: boolean,
): void {
	if (value === null || value === undefined || value === "") return;
	if (value instanceof Node) {
		parent.appendChild(value);
		return;
	}
	if (Array.isArray(value)) {
		for (const item of value) {
			if (item instanceof Node) parent.appendChild(item);
		}
		return;
	}
	const text = String(value);
	if (htmlStrings) {
		const tpl = document.createElement("template");
		tpl.innerHTML = text;
		parent.appendChild(tpl.content);
	} else {
		parent.appendChild(document.createTextNode(text));
	}
}

export function openModal(options: OpenModalOptions = {}): ModalHandle {
	ensureGlobalModalListeners();
	const variant: ModalVariant = options.variant ?? "card";
	const isCard = variant === "card";
	const closeOnBackdrop =
		options.closeOnBackdrop ?? isCard;
	const closeOnEsc = options.closeOnEsc ?? true;
	const showClose = options.showClose ?? true;
	const closeLabel = options.closeLabel ?? "关闭";
	const removeOnClose = options.removeOnClose ?? true;

	const appearanceInput = options as Record<string, unknown>;
	const inlineStyle = buildModalAppearanceStyle(
		appearanceInput,
		options.style,
		{
			variant,
			size: options.size,
			glow: options.glow,
			mobileSheet: options.mobileSheet,
		},
	);

	const dialog = document.createElement("dialog");
	dialog.className = modalDialogClasses({
		variant,
		mobileSheet: options.mobileSheet,
		className: options.dialogClass,
	});
	if (options.id) dialog.id = options.id;
	if (inlineStyle) dialog.setAttribute("style", inlineStyle);
	dialog.dataset.closeOnBackdrop = closeOnBackdrop ? "true" : "false";
	dialog.dataset.closeOnEsc = closeOnEsc ? "true" : "false";
	dialog.setAttribute("aria-modal", "true");
	if (options.attrs) {
		for (const [key, value] of Object.entries(options.attrs)) {
			if (value !== undefined && key !== "style" && key !== "class") {
				dialog.setAttribute(key, value);
			}
		}
	}

	const box = document.createElement("div");
	box.className = modalBoxClasses(options.boxClass);
	dialog.appendChild(box);

	const titleText = options.title?.trim() || "";
	const hasDesc = Boolean(
		options.description && options.description.trim(),
	);
	const titleId =
		options.titleId ||
		(titleText ? `${options.id || "cosy-modal"}-title` : undefined);
	const descId =
		options.descId ||
		(hasDesc ? `${options.id || "cosy-modal"}-desc` : undefined);
	if (titleId && !options.attrs?.["aria-labelledby"]) {
		dialog.setAttribute("aria-labelledby", titleId);
	}
	if (descId && !options.attrs?.["aria-describedby"]) {
		dialog.setAttribute("aria-describedby", descId);
	}

	const buildCloseButton = () => {
		const btn = document.createElement("button");
		btn.type = "button";
		btn.className = "cosy-modal__close";
		btn.setAttribute("aria-label", closeLabel);
		btn.setAttribute("data-modal-close", "");
		btn.innerHTML = CLOSE_ICON_SVG;
		if (options.closeAttrs) {
			for (const [key, value] of Object.entries(options.closeAttrs)) {
				btn.setAttribute(key, value);
			}
		}
		return btn;
	};

	const actionsClass = [
		"cosy-modal__actions",
		options.actionsLayout === "stack"
			? "cosy-modal__actions--stack"
			: "",
		options.actionsClass ?? "",
	]
		.filter(Boolean)
		.join(" ");

	if (!isCard) {
		const header = document.createElement("div");
		header.className = "cosy-modal__header";
		if (titleText) {
			if (options.titleHref) {
				const link = document.createElement("a");
				link.href = options.titleHref;
				if (options.titleExternal) {
					link.target = "_blank";
					link.rel = "noopener noreferrer";
				}
				link.className = "cosy-modal__title cosy-modal__title-link";
				link.textContent = titleText;
				if (titleId) link.id = titleId;
				header.appendChild(link);
			} else {
				const Tag = options.titleTag || "h4";
				const heading = document.createElement(Tag);
				heading.className = "cosy-modal__title";
				heading.textContent = titleText;
				if (titleId) heading.id = titleId;
				header.appendChild(heading);
			}
		}
		if (showClose) {
			const form = document.createElement("form");
			form.method = "dialog";
			form.className = "cosy-modal__close-form";
			const btn = document.createElement("button");
			btn.type = "submit";
			btn.className = "cosy-modal__close";
			btn.setAttribute("formmethod", "dialog");
			btn.setAttribute("aria-label", closeLabel);
			btn.textContent = "✕";
			if (options.closeAttrs) {
				for (const [key, value] of Object.entries(options.closeAttrs)) {
					btn.setAttribute(key, value);
				}
			}
			form.appendChild(btn);
			header.appendChild(form);
		}
		box.appendChild(header);

		const content = document.createElement("div");
		content.className = ["cosy-modal__content", options.contentClass ?? ""]
			.filter(Boolean)
			.join(" ");
		appendValue(content, options.content, true);
		box.appendChild(content);

		if (options.actions) {
			const actions = document.createElement("div");
			actions.className = actionsClass;
			appendValue(actions, options.actions, true);
			box.appendChild(actions);
		}
	} else {
		if (showClose) box.appendChild(buildCloseButton());

		let heroUsed = false;
		if (options.hero !== undefined && options.hero !== null && options.hero !== "") {
			appendValue(box, options.hero, true);
			heroUsed = true;
		} else if (options.icon || (options.kicker && options.kicker.trim())) {
			const iconNode =
				options.icon instanceof Node
					? options.icon
					: options.icon
						? (() => {
								const wrap = document.createElement("span");
								wrap.innerHTML = options.icon as string;
								return wrap.firstElementChild ?? wrap;
							})()
						: null;

			if (options.kicker && options.kicker.trim() && !iconNode) {
				const kickerEl = document.createElement("p");
				kickerEl.className = "cosy-modal__kicker";
				kickerEl.textContent = options.kicker;
				box.appendChild(kickerEl);
			} else {
				const hero = document.createElement("div");
				hero.className = "cosy-modal__hero";
				if (iconNode) {
					const iconWrap = document.createElement("span");
					iconWrap.className = [
						"cosy-modal__icon",
						options.iconPlain ? "cosy-modal__icon--plain" : "",
					]
						.filter(Boolean)
						.join(" ");
					iconWrap.setAttribute("aria-hidden", "true");
					iconWrap.appendChild(iconNode);
					hero.appendChild(iconWrap);
				}
				if (options.titleInHero && titleText) {
					hero.appendChild(createTitleElement());
				}
				if (options.kicker && options.kicker.trim()) {
					const kickerEl = document.createElement("span");
					kickerEl.className = "cosy-modal__kicker";
					kickerEl.textContent = options.kicker;
					hero.appendChild(kickerEl);
				}
				box.appendChild(hero);
				heroUsed = Boolean(options.titleInHero && titleText);
			}
		}

		function createTitleElement(): HTMLElement {
			let titleEl: HTMLElement;
			if (options.titleHref) {
				const link = document.createElement("a");
				link.href = options.titleHref;
				if (options.titleExternal) {
					link.target = "_blank";
					link.rel = "noopener noreferrer";
				}
				link.className = "cosy-modal__title cosy-modal__title-link";
				titleEl = link;
			} else {
				titleEl = document.createElement(options.titleTag || "h2");
			}
			titleEl.className = options.titleHref
				? "cosy-modal__title cosy-modal__title-link"
				: "cosy-modal__title";
			titleEl.textContent = options.title ?? "";
			if (titleId) titleEl.id = titleId;
			return titleEl;
		}

		const titleEl =
			titleText && !heroUsed ? createTitleElement() : null;
		const descEl = hasDesc
			? (() => {
					const p = document.createElement("p");
					p.className = "cosy-modal__description";
					p.textContent = options.description ?? "";
					if (descId) p.id = descId;
					return p;
				})()
			: null;

		if (options.aside && (titleEl || descEl)) {
			const head = document.createElement("div");
			head.className = "cosy-modal__head";
			const main = document.createElement("div");
			main.className = "cosy-modal__head-main";
			if (titleEl) main.appendChild(titleEl);
			if (descEl) main.appendChild(descEl);
			const aside = document.createElement("div");
			aside.className = "cosy-modal__aside";
			appendValue(aside, options.aside, true);
			head.append(main, aside);
			box.appendChild(head);
		} else {
			if (titleEl) box.appendChild(titleEl);
			if (descEl) box.appendChild(descEl);
		}

		if (options.content !== undefined && options.content !== null) {
			if (options.contentClass) {
				const contentWrap = document.createElement("div");
				contentWrap.className = options.contentClass;
				appendValue(contentWrap, options.content, true);
				box.appendChild(contentWrap);
			} else {
				appendValue(box, options.content, true);
			}
		}

		if (options.actions !== undefined && options.actions !== null) {
			const actions = document.createElement("div");
			actions.className = actionsClass;
			appendValue(actions, options.actions, true);
			box.appendChild(actions);
		}
	}

	let settled = false;
	const handleCloseCleanup = () => {
		if (settled) return;
		settled = true;
		options.onClose?.();
		if (removeOnClose) dialog.remove();
		syncBodyScrollLock();
	};
	dialog.addEventListener("close", handleCloseCleanup);

	document.body.appendChild(dialog);
	dialog.showModal();
	syncBodyScrollLock();

	const focusTarget = options.initialFocus;
	if (focusTarget) {
		const el =
			typeof focusTarget === "string"
				? dialog.querySelector<HTMLElement>(focusTarget)
				: focusTarget;
		el?.focus({ preventScroll: true });
	}

	return {
		dialog,
		box,
		isOpen: () => dialog.open,
		close: () => {
			if (dialog.open) dialog.close();
			handleCloseCleanup();
		},
	};
}
