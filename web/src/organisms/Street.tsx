/**
 * The block. The canvas inside is Phaser's (src/game), put there by `useStreet`;
 * this component only gives it a place to live.
 */
export function Street({
	canvasRef,
}: {
	canvasRef: (element: HTMLDivElement | null) => void;
}) {
	return (
		<div
			ref={canvasRef}
			role="img"
			aria-label="A rainy city block at night: Dot's Diner, the Blue Lantern, the 9th Precinct and Pier 9."
			className="absolute inset-0 bg-background [&>canvas]:block"
		/>
	);
}
