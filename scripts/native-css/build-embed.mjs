/**
 * 生成可嵌入样式层：把 base.css / properties.css 里作用于全局的选择器
 * 改写为 `.cosy-scope` 作用域，供 embed.css 使用。
 *
 * 宿主站点（cofficlab / kuaiyizhi 等）有自己的排版与主题变量，
 * 共享 UI 组件不能重置整页样式，也不能改写宿主的 :root 主题变量，
 * 因此嵌入模式只保留两类规则：
 *   - 主题变量：声明在 .cosy-scope 上（就近声明必然覆盖继承来的 :root 值）；
 *   - 重置与排版：限定在 .cosy-scope 内，且用 :where() 保持零特异性，
 *     宿主与组件自身的规则一律优先。
 * 页面级 :root 规则（背景、滚动锁定、滚动条、页面动画）直接丢弃。
 *
 * 用法:
 *   node scripts/native-css/build-embed.mjs          # 重新生成
 *   node scripts/native-css/build-embed.mjs --check  # 校验磁盘上的文件是否最新
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const NATIVE_DIR = path.join(ROOT, "packages/cosy-ui/internal/styles/native");

const HEADER = [
	"/*",
	" * 由 scripts/native-css/build-embed.mjs 生成，请勿手改。",
	" * 源文件：internal/styles/native/%s",
	" */",
	"",
].join("\n");

/** 主题变量块的特征：声明里出现 daisyUI 主题变量或 color-scheme。 */
const THEME_BODY_RE =
	/--(?:color|radius|size)-[a-z0-9-]+\s*:|--border\s*:|--depth\s*:|--noise\s*:|color-scheme\s*:/;

/** 页面级 :root 规则里才会出现的关键帧，嵌入模式下无人引用。 */
const PAGE_KEYFRAMES = new Set(["set-page-has-scroll"]);

const RECURSE_AT_RULES = new Set([
	"@media",
	"@supports",
	"@layer",
	"@container",
	"@scope",
]);

/** 按顶层花括号切分，逐块处理；保留 at-rule 嵌套结构。 */
function transform(css, stats) {
	let out = "";
	let index = 0;

	while (index < css.length) {
		const open = css.indexOf("{", index);
		if (open === -1) {
			out += css.slice(index);
			break;
		}

		let depth = 1;
		let cursor = open + 1;
		while (cursor < css.length && depth > 0) {
			if (css[cursor] === "{") depth++;
			else if (css[cursor] === "}") depth--;
			cursor++;
		}

		const rawPrelude = css.slice(index, open);
		const body = css.slice(open + 1, cursor - 1);
		const leading = rawPrelude.match(/^(\s*(?:\/\*[\s\S]*?\*\/\s*)*)/)[1];
		const prelude = rawPrelude.slice(leading.length).trim();

		out += leading;

		if (prelude === "") {
			out += `{${body}}`;
		} else if (prelude.startsWith("@")) {
			const atName = prelude.split(/[\s(]/)[0];
			if (atName === "@keyframes") {
				const name = prelude.slice("@keyframes".length).trim();
				if (PAGE_KEYFRAMES.has(name)) stats.dropped.push(prelude);
				else out += `${prelude} {${body}}`;
			} else if (RECURSE_AT_RULES.has(atName)) {
				const inner = transform(body, stats);
				// 内层规则全部被丢弃时，连同 at-rule 外壳一起丢弃。
				if (inner.trim() !== "") out += `${prelude} {${inner}}`;
			} else {
				out += `${prelude} {${body}}`;
			}
		} else {
			out += `${transformRule(prelude, body, stats)}`;
		}

		index = cursor;
	}

	return out;
}

function transformRule(selectorList, body, stats) {
	const selectors = splitSelectors(selectorList);
	const touchesRoot = selectors.some((selector) =>
		/:root|\[data-theme/.test(selector),
	);

	if (touchesRoot) {
		if (!THEME_BODY_RE.test(body)) {
			stats.dropped.push(selectorList);
			return "";
		}
		stats.themed.push(selectorList);
		return `${unique(selectors.map(scopeThemeSelector)).join(",")} {${body}}`;
	}

	const scoped = unique(selectors.map(scopeSelector)).join(",");
	stats.scoped.push(selectorList);
	return `${scoped} {${body}}`;
}

function unique(list) {
	return [...new Set(list)];
}

/** 逗号切分时跳过 :is()/:where()/:not() 与属性选择器内部。 */
function splitSelectors(selectorList) {
	const result = [];
	let depth = 0;
	let current = "";

	for (const char of selectorList) {
		if (char === "(" || char === "[") depth++;
		if (char === ")" || char === "]") depth--;
		if (char === "," && depth === 0) {
			result.push(current.trim());
			current = "";
			continue;
		}
		current += char;
	}

	if (current.trim() !== "") result.push(current.trim());
	return result;
}

/** 主题变量：:root 与裸 [data-theme] 一律换成 .cosy-scope。 */
function scopeThemeSelector(selector) {
	return selector
		.replaceAll(":where(:root,[data-theme])", ".cosy-scope,.cosy-scope[data-theme]")
		.replaceAll(":where(:root)", ".cosy-scope")
		.replaceAll(":root", ".cosy-scope")
		.replace(/(^|,)\s*\[data-theme/g, "$1.cosy-scope[data-theme");
}

/** 重置与排版：限定在作用域内，零特异性；html/:host 视为作用域根本身。 */
function scopeSelector(selector) {
	if (selector === "html" || selector === ":host") return ".cosy-scope";
	return `:where(.cosy-scope) ${selector}`;
}

function build(sourceName) {
	const source = fs.readFileSync(path.join(NATIVE_DIR, sourceName), "utf8");
	const stats = { dropped: [], themed: [], scoped: [] };
	const css = transform(source, stats).replace(/(\n[ \t]*){3,}/g, "\n\n");
	return {
		content: HEADER.replace("%s", sourceName) + css,
		stats,
	};
}

const TARGETS = ["base.css", "properties.css"];
const check = process.argv.includes("--check");
const stale = [];

for (const sourceName of TARGETS) {
	const targetName = sourceName.replace(/\.css$/, ".scoped.css");
	const targetPath = path.join(NATIVE_DIR, targetName);
	const { content, stats } = build(sourceName);

	if (check) {
		const onDisk = fs.existsSync(targetPath)
			? fs.readFileSync(targetPath, "utf8")
			: null;
		if (onDisk !== content) stale.push(targetName);
		continue;
	}

	fs.writeFileSync(targetPath, content);
	console.log(
		`${targetName}: 作用域化 ${stats.scoped.length} 条，主题 ${stats.themed.length} 条，丢弃 ${stats.dropped.length} 条`,
	);
}

if (check) {
	if (stale.length > 0) {
		console.error(`嵌入样式层已过期：${stale.join(", ")}`);
		console.error("请运行 node scripts/native-css/build-embed.mjs");
		process.exit(1);
	}
	console.log("嵌入样式层是最新的");
}
