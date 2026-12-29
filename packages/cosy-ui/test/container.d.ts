declare module "*.astro?container" {
	import type { AstroComponentFactory } from "astro";
	const Component: AstroComponentFactory;
	export default Component;
}
