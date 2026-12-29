import { describe, expect, it } from "vitest";
import * as Cosy from "../index";

describe("cosy-ui public exports", () => {
	it("exports the image helpers consumers depend on", () => {
		expect(typeof Cosy.getExampleImage).toBe("function");
		expect(typeof Cosy.getProductImage).toBe("function");
		expect(typeof Cosy.getAvatarImage).toBe("function");
		expect(typeof Cosy.getLandscapeImage).toBe("function");
		expect(Cosy.getExampleImage({ width: 100, height: 100 })).toContain("http");
	});

	it("exports shared utilities", () => {
		expect(typeof Cosy.LinkUtil).toBe("function");
		expect(typeof Cosy.LangPackage).toBe("function");
		expect(typeof Cosy.getBackgroundClass).toBe("function");
		expect(typeof Cosy.getBorderClass).toBe("function");
		expect(typeof Cosy.MAC_WINDOW_BG_CONFIGS).toBe("object");
	});

	it("exports core components", () => {
		const components = [
			"Alert",
			"AlertDialog",
			"AppHeader",
			"AppLayout",
			"ApplePad",
			"ApplePhone",
			"Avatar",
			"Badge",
			"Banner",
			"Button",
			"Card",
			"Container",
			"DashboardLayout",
			"DeckCard",
			"Footer",
			"Grid",
			"Header",
			"Heading",
			"Image",
			"NavSection",
			"Sidebar",
			"Text",
			"AmbientSurface",
			"ContentIsland",
			"DescriptionList",
			"DifficultyBadge",
			"Divider",
			"Dropdown",
			"DropdownItem",
			"FlowConnector",
			"List",
			"PageHeader",
			"Progress",
			"Spinner",
			"StatusIndicator",
			"TabItem",
			"Tabs",
			"Icon",
			"IconSurface",
			"IconIllustration",
			"TiltIllustration",
			"ResponsiveImage",
			"ChatBubble",
			"ArtListCard",
			"ChartContainer",
			"HeroBanner",
			"NotFoundState",
			"ReferenceAnswer",
			"Shell",
			"Table",
			"BrowserWindow",
			"ChatWindow",
			"EmailWindow",
			"Example",
			"HeadingWithIcon",
			"PhoneCallWindow",
			"ReflectiveQuestion",
			"TerminalWindow",
			"BlockQuote",
			"MediaCardBadge",
			"Cover",
			"SlideGradeNav",
			"SlideSubjectNav",
			"FooterBottom",
			"Pagination",
			"PanelHeader",
			"ChatCard",
			"FlowStep",
			"ReadingRoadmap",
			"UserFeedback",
			"MilestoneCard",
			"LearningChecklist",
			"LearningPathGrid",
			"UnauthorizedPrompt",
			"ChartPanel",
			"CtaBanner",
			"ArchitectureEvolution",
			"BreadcrumbBar",
			"StickyBreadcrumb",
			"CategoryNav",
			"NavCard",
			"NeighborNavigation",
			"PlaybackControls",
			"Definition",
			"Theorem",
			"ChoiceQuestion",
			"SymbolsTable",
			"AnimatedProcess",
			"PageSkeleton",
			"InteractiveDeck",
			"SidebarNavItem",
			"SidebarNav",
			"SidebarDesktop",
			"SidebarMobile",
			"AuthCard",
			"AuthPane",
			"AppMainContent",
			"HeroSection",
			"SearchDialog",
			"HeadingWithIconH2",
			"HeadingWithIconH3",
			"HeadingWithIconH4",
			"ChapterList",
			"MediaCard",
			"NetworkErrorCard",
			"DashboardSectionCard",
		];
		for (const name of components) {
			expect(Cosy, `missing export: ${name}`).toHaveProperty(name);
		}
	});
});
