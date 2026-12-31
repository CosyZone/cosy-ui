export interface PaginationRenderOptions {
	currentPage: number;
	totalPages: number;
	mode?: "link" | "button";
	getHref?: (page: number) => string;
	/** Fallback base URL used to build `?page=N` links when getHref is omitted. */
	baseUrl?: string;
	previousLabel?: string;
	nextLabel?: string;
	ariaLabel?: string;
	infoText?: string;
	simpleInfoText?: string;
	itemDataAttr?: string;
	prevExtraAttr?: string;
	nextExtraAttr?: string;
	pagesExtraAttr?: string;
	className?: string;
	style?: string;
	/** 紧凑模式：仅展示上一页/下一页，不展示页码列表 */
	compact?: boolean;
	/** Optional aria-label template for page items, e.g. "Page {page}" or "第 {page} 页". */
	pageLabelTemplate?: string;
}

export function getPageNumbers(currentPage: number, totalPages: number): (number | "...")[] {
	const pages: (number | "...")[] = [];
	const maxVisible = 7;

	if (totalPages <= maxVisible) {
		for (let i = 1; i <= totalPages; i++) {
			pages.push(i);
		}
	} else {
		pages.push(1);
		if (currentPage > 3) pages.push("...");
		const start = Math.max(2, currentPage - 1);
		const end = Math.min(totalPages - 1, currentPage + 1);
		for (let i = start; i <= end; i++) pages.push(i);
		if (currentPage < totalPages - 2) pages.push("...");
		pages.push(totalPages);
	}
	return pages;
}

function escapeHtml(value: string | number): string {
	return String(value)
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}

function extraAttr(raw?: string): string {
	const trimmed = raw?.trim();
	return trimmed ? ` ${trimmed}` : "";
}

const CHEVRON_LEFT =
	'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg>';
const CHEVRON_RIGHT =
	'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>';

export function renderPaginationHtml(opts: PaginationRenderOptions): string {
	const {
		currentPage,
		totalPages,
		mode = "link",
		getHref,
		baseUrl,
		previousLabel = "上一页",
		nextLabel = "下一页",
		ariaLabel = "分页导航",
		infoText,
		simpleInfoText,
		itemDataAttr = "data-page",
		prevExtraAttr,
		nextExtraAttr,
		pagesExtraAttr,
		className,
		style,
		compact = false,
		pageLabelTemplate,
	} = opts;

	const navClass = `cosy-pagination${compact ? " cosy-pagination--compact" : ""}${className ? ` ${className}` : ""}`;
	const navOpen = `<nav class="${escapeHtml(navClass)}" aria-label="${escapeHtml(ariaLabel)}"${style ? ` style="${escapeHtml(style)}"` : ""}>`;

	if (totalPages <= 1) {
		if (!simpleInfoText) return "";
		return `${navOpen}<p class="cosy-pagination__info">${escapeHtml(simpleInfoText)}</p></nav>`;
	}

	const defaultHref = (page: number) => {
		if (baseUrl !== undefined) {
			const sep = baseUrl.includes("?") ? "&" : "?";
			return `${baseUrl}${sep}page=${page}`;
		}
		return `?page=${page}`;
	};
	const hrefFor = (page: number) => getHref ? getHref(page) : defaultHref(page);

	const renderDirection = (isPrev: boolean) => {
		const enabled = isPrev ? currentPage > 1 : currentPage < totalPages;
		const targetPage = isPrev ? currentPage - 1 : currentPage + 1;
		const label = isPrev ? previousLabel : nextLabel;
		const content = isPrev
			? `${CHEVRON_LEFT}<span class="cosy-pagination__direction-text">${escapeHtml(label)}</span>`
			: `<span class="cosy-pagination__direction-text">${escapeHtml(label)}</span>${CHEVRON_RIGHT}`;
		const rawExtra = isPrev ? prevExtraAttr : nextExtraAttr;

		if (!enabled) {
			return `<span class="cosy-pagination__btn cosy-pagination__direction is-disabled" aria-disabled="true" aria-label="${escapeHtml(label)}"${extraAttr(rawExtra)}>${content}</span>`;
		}
		const dataAttr = itemDataAttr ? ` ${itemDataAttr}="${targetPage}"` : "";
		const extra = extraAttr(rawExtra);
		if (mode === "button") {
			return `<button type="button" class="cosy-pagination__btn cosy-pagination__direction" aria-label="${escapeHtml(label)}"${dataAttr}${extra}>${content}</button>`;
		}
		return `<a class="cosy-pagination__btn cosy-pagination__direction" href="${escapeHtml(hrefFor(targetPage))}" aria-label="${escapeHtml(label)}"${dataAttr}${extra}>${content}</a>`;
	};

	const itemsHtml = getPageNumbers(currentPage, totalPages)
		.map((page) => {
			if (page === "...") {
				return '<span class="cosy-pagination__ellipsis" aria-hidden="true">…</span>';
			}
			if (page === currentPage) {
				return `<span class="cosy-pagination__btn is-current" aria-current="page">${page}</span>`;
			}
			const itemAria = escapeHtml(
				pageLabelTemplate ? pageLabelTemplate.replace("{page}", String(page)) : `第 ${page} 页`,
			);
			const dataAttr = itemDataAttr ? ` ${itemDataAttr}="${page}"` : "";
			if (mode === "button") {
				return `<button type="button" class="cosy-pagination__btn"${dataAttr} aria-label="${itemAria}">${page}</button>`;
			}
			return `<a class="cosy-pagination__btn" href="${escapeHtml(hrefFor(page))}"${dataAttr} aria-label="${itemAria}">${page}</a>`;
		})
		.join("");

	const infoHtml = infoText ? `<p class="cosy-pagination__info">${escapeHtml(infoText)}</p>` : "";
	const controlsHtml = compact
		? `${renderDirection(true)}${renderDirection(false)}`
		: `${renderDirection(true)}<div class="cosy-pagination__pages"${extraAttr(pagesExtraAttr)}>${itemsHtml}</div>${renderDirection(false)}`;
	return `${navOpen}${infoHtml}<div class="cosy-pagination__controls">${controlsHtml}</div></nav>`;
}
