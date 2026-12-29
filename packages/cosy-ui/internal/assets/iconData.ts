/**
 * 图标数据共享文件
 * 这个文件包含所有图标的SVG路径数据
 * 供Astro和Vue组件共同使用
 */

export interface IconData {
	/**
	 * 图标路径数据
	 */
	path: string;
	/**
	 * 额外的视图框设置，默认为"0 0 24 24"
	 */
	viewBox?: string;
	/**
	 * 图标类型：fill（实心）或stroke（线条），默认为"stroke"
	 */
	type?: "fill" | "stroke";
	/**
	 * 是否为多路径图标，默认为false
	 */
	multiPath?: boolean;
}

// 导入所有图标数据
import * as icons from "./icons-data";

// 导出图标数据对象，按字母顺序排列
export const iconData: Record<string, IconData> = {
	alertTriangle: icons.alertTriangle,
	appstore: icons.appstore,
	arrowDownS: icons.arrowDownS,
	arrowLeft: icons.arrowLeft,
	arrowRight: icons.arrowRight,
	arrowUpS: icons.arrowUpS,
	bookOpen: icons.bookOpen,
	calendar: icons.calendar,
	chart: icons.chart,
	check: icons.check,
	checkCircle: icons.checkCircle,
	chevronDown: icons.chevronDown,
	chevronLeft: icons.chevronLeft,
	chevronRight: icons.chevronRight,
	chevronUp: icons.chevronUp,
	close: icons.close,
	clipboard: icons.clipboard,
	clock: icons.clock,
	code: icons.code,
	dashboard: icons.dashboard,
	delete: icons.deleteIcon,
	document: icons.document,
	download: icons.download,
	edit: icons.edit,
	eye: icons.eye,
	eyeOff: icons.eyeOff,
	facebook: icons.facebook,
	folder: icons.folder,
	function: icons.functionIcon,
	github: icons.github,
	globe: icons.globe,
	heart: icons.heart,
	helpCircle: icons.helpCircle,
	home: icons.home,
	inboxArchive: icons.inboxArchive,
	info: icons.info,
	infoCircle: icons.infoCircle,
	iphoneBattery: icons.iphoneBattery,
	iphoneSignal: icons.iphoneSignal,
	iphoneWifi: icons.iphoneWifi,
	keyRound: icons.keyRound,
	lightbulb: icons.lightbulb,
	link: icons.link,
	linkedin: icons.linkedin,
	listChecks: icons.listChecks,
	logIn: icons.logIn,
	loginCircle: icons.loginCircle,
	logOut: icons.logOut,
	mail: icons.mail,
	mailCheck: icons.mailCheck,
	mapPin: icons.mapPin,
	menu: icons.menu,
	message: icons.message,
	micOff: icons.micOff,
	moreHorizontal: icons.moreHorizontal,
	notification: icons.notification,
	phone: icons.phone,
	phoneIncoming: icons.phoneIncoming,
	phoneOff: icons.phoneOff,
	quote: icons.quote,
	refresh: icons.refresh,
	report: icons.report,
	save: icons.save,
	search: icons.search,
	security: icons.security,
	settings: icons.settings,
	shieldUser: icons.shieldUser,
	sigma: icons.sigma,
	star: icons.star,
	sunCloudy: icons.sunCloudy,
	terminal: icons.terminal,
	tools: icons.tools,
	twitter: icons.twitter,
	upload: icons.upload,
	user: icons.user,
	userPlus: icons.userPlus,
	users: icons.users,
	view: icons.view,
	volume2: icons.volume2,
	wallet: icons.wallet,
	website: icons.website,
	wechat: icons.wechat,
	whatsapp: icons.whatsapp,
	xCircle: icons.xCircle,
};
