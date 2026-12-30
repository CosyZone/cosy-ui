import katex from "katex";

const HTML_ESCAPES: Record<string, string> = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	'"': "&quot;",
};

export function escapeHtml(value: string): string {
	return value.replace(/[&<>"]/g, (ch) => HTML_ESCAPES[ch]);
}

const MATH_PATTERN = /\$\$([\s\S]+?)\$\$|(?<!\\)\$([^$\n]+?)(?<!\\)\$/g;

/**
 * 把纯文本里的 $...$ / $$...$$ 渲染为 KaTeX HTML，其余片段按纯文本转义，
 * 避免字符串 prop（如 Alert title）无法经过 Markdown/rehype-katex 处理。
 */
export function renderMathInText(text: string): string {
	let result = "";
	let lastIndex = 0;

	const appendPlain = (segment: string) => {
		if (segment) result += escapeHtml(segment).replace(/\\\$/g, "$");
	};

	for (const match of text.matchAll(MATH_PATTERN)) {
		const index = match.index ?? 0;
		appendPlain(text.slice(lastIndex, index));

		const isDisplay = match[1] !== undefined;
		const tex = (isDisplay ? match[1] : (match[2] ?? "")).trim();
		result += katex.renderToString(tex, {
			throwOnError: false,
			strict: false,
			displayMode: isDisplay,
		});
		lastIndex = index + match[0].length;
	}

	appendPlain(text.slice(lastIndex));
	return result;
}
