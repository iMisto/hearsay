import { Arc } from "loading-dev";

/** Ordinary waiting: a button that is submitting, a panel that is loading. */
export function Spinner({ size = 16 }: { size?: number }) {
	return <Arc size={size} color="currentColor" />;
}
