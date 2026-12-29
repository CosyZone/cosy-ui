export type HeroVariant =
	| "split"
	| "centered"
	| "backdrop"
	| "exam"
	| "experiment"
	| "catalog";

export interface HeroBadge {
	text: string;
	tone?:
		| "neutral"
		| "info"
		| "success"
		| "warning"
		| "error"
		| "primary"
		| "secondary"
		| "accent";
	variant?: "solid" | "soft" | "outline";
}

export interface HeroExamTicket {
	/** 票据区域的读屏标签（如「试卷信息」） */
	readonly ariaLabel: string;
	/** 票据左上角的小标题 */
	readonly label: string;
	/** 票据右上角的角标（如考试级别 / 卷别） */
	readonly badge: string;
	/** 大字年份 */
	readonly year: string | number;
	readonly yearId?: string;
	/** 科目名称 */
	readonly subjectLabel: string;
	/** 科目图标组件（可选） */
	readonly subjectIcon?: any;
	/** 票据下方的事实列表 */
	readonly facts: readonly string[];
	/** 水印文字（通常与年份一致） */
	readonly watermark: string | number;
}

export interface HeroCatalogStat {
	readonly value: string | number;
	readonly label: string;
}
