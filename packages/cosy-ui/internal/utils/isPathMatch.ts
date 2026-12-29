export function isPathMatch(currentPath: string, targetPath: string): boolean {
	// Exact match
	if (currentPath === targetPath) return true;

	// Normalize by removing trailing slashes
	const normalizedCurrentPath = currentPath.endsWith("/")
		? currentPath.slice(0, -1)
		: currentPath;
	const normalizedTargetPath = targetPath.endsWith("/")
		? targetPath.slice(0, -1)
		: targetPath;

	// Same after normalization
	if (normalizedCurrentPath === normalizedTargetPath) return true;

	// Prefix match: /a/b should match /a/b/c
	if (normalizedCurrentPath.startsWith(`${normalizedTargetPath}/`)) return true;

	// Segment-wise prefix match
	const currentSegments = normalizedCurrentPath.split("/").filter(Boolean);
	const targetSegments = normalizedTargetPath.split("/").filter(Boolean);

	// Target can’t be longer than current
	if (targetSegments.length > currentSegments.length) return false;

	for (let i = 0; i < targetSegments.length; i++) {
		if (currentSegments[i] !== targetSegments[i]) return false;
	}

	return true;
}
