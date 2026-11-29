// The block as data: which tile goes where, what is solid, where the lights are.
// Tile numbers are frames of the Kenney RPG Urban Pack sheet (27 columns, 16px tiles).
// No Phaser in this file, so the layout can be tested without a canvas.

import type { LocationId } from "../api";

export const TILE = 16;
export const COLS = 96;
export const ROWS = 20;
export const WORLD_W = COLS * TILE;
export const WORLD_H = ROWS * TILE;

/** Each location owns a 24-tile stretch of the block, in walking order. */
const STRETCH = 24;
/** The land ends here; east of it is the harbor. */
const SHORE = 84;

// Rows, top to bottom: buildings (0-7), sidewalk (8-11), road (12-16), quay (17), water (18-19).
const FACADE_TOP = 5;
const SIDEWALK = 8;
const CURB = 11;
const ROAD = 12;
const QUAY = 17;
const PIER = { x0: SHORE, x1: 93, y0: 8, y1: 10 };

type Light = "warm" | "lamp" | "cold";

export interface Place {
	id: LocationId;
	sign: string;
	/** Building, in tiles: left edge and width. */
	x: number;
	w: number;
	brick: "red" | "orange";
	/** Tile column of the front door. */
	door: number;
	light: Light;
}

export const PLACES: Place[] = [
	{
		id: "dots-diner",
		sign: "DOT'S DINER",
		x: 5,
		w: 12,
		brick: "orange",
		door: 11,
		light: "warm",
	},
	{
		id: "blue-lantern",
		sign: "BLUE LANTERN",
		x: 29,
		w: 12,
		brick: "red",
		door: 35,
		light: "cold",
	},
	{
		id: "precinct",
		sign: "9TH PRECINCT",
		x: 53,
		w: 12,
		brick: "red",
		door: 58,
		light: "lamp",
	},
	{
		id: "pier-9",
		sign: "PIER 9",
		x: 73,
		w: 9,
		brick: "orange",
		door: 79,
		light: "warm",
	},
];

export interface Tile {
	x: number;
	y: number;
	frame: number;
}

export interface LightPool {
	/** Pixels. */
	x: number;
	y: number;
	radius: number;
	kind: Light;
}

export interface Block {
	/** Drawn once, bottom layer first. */
	ground: Tile[];
	/** Drawn over the ground: windows, doors, props. */
	decor: Tile[];
	lights: LightPool[];
	/** The precinct front desk, in pixels (its centre). */
	desk: { x: number; y: number };
	isSolid: (col: number, row: number) => boolean;
}

// Nine-patches: top-left, top, top-right, left, centre, right, bottom-left, bottom, bottom-right.
const ROOF_BEIGE = [81, 82, 83, 108, 109, 110, 135, 136, 137];
const ROOF_GREY = [89, 90, 91, 116, 117, 118, 143, 144, 145];
const WALL = {
	red: [17, 18, 19, 71, 72, 73, 98, 99, 100],
	orange: [125, 126, 127, 179, 180, 181, 206, 207, 208],
};
const PAVEMENT = 36;
const PAVEMENT_CURB = 63;
const PAVEMENT_QUAY = 9;
const PAVEMENT_EAST = 37;
const ASPHALT = [441, 468];
const LANE_DASH = 433;
const CROSSING = [405, 432, 432, 432, 459];
const WATER = 198;
const WATER_SHORE_NORTH = 171;
const WATER_SHORE_WEST = 197;
const PLANKS = 383;

const AWNING = { left: 328, mid: 329, right: 330 };
const SHOPFRONT = [386, 387, 388];
const DOOR = { white: 285, orange: 283, double: 284, garage: [412, 413] };
const WINDOW = { beige: 364, beigeSmall: 363, grey: 445, wide: 472 };
const LAMP_POST = { top: 164, base: 191 };
const BLUE_LAMP = { top: 168, base: 195 };
const GREEN_LAMP = { top: 169, base: 196 };
const TREE = { top: 264, base: 291 };
const FENCE = { left: 382, mid: 383, right: 384 };
const DESK_TILES = [270, 271];
const BARRIER = 249;
const PROP = { mailbox: 305, bin: 279, bench: 250, crate: 300, crates: 304 };

export function locationAt(x: number): LocationId {
	const index = Math.min(PLACES.length - 1, Math.floor(x / (STRETCH * TILE)));
	return (PLACES[index] as Place).id;
}

/** Where the nth witness of a place stands, in pixels (feet). They line up outside the door. */
export function witnessSpot(place: Place, n: number): { x: number; y: number } {
	const side = n % 2 === 0 ? -1 : 1;
	const step = 2 + 2 * Math.floor(n / 2);
	return {
		x: (place.door + side * step) * TILE + TILE / 2,
		y: (SIDEWALK + 1) * TILE + 4,
	};
}

/** Where the player starts: on the sidewalk in front of the first place. */
export function startSpot(): { x: number; y: number } {
	const first = PLACES[0] as Place;
	return { x: first.door * TILE + TILE / 2, y: (SIDEWALK + 2) * TILE + 8 };
}

export function buildBlock(): Block {
	const ground: Tile[] = [];
	const decor: Tile[] = [];
	const lights: LightPool[] = [];
	const blocked = new Set<number>();
	const key = (x: number, y: number) => y * COLS + x;
	const block = (x: number, y: number) => blocked.add(key(x, y));
	const put = (list: Tile[], x: number, y: number, frame: number) =>
		list.push({ x, y, frame });
	const light = (col: number, row: number, radius: number, kind: Light) =>
		lights.push({ x: col * TILE, y: row * TILE, radius, kind });
	const patch = (
		x0: number,
		y0: number,
		w: number,
		h: number,
		nine: number[],
	) => {
		for (let y = 0; y < h; y++)
			for (let x = 0; x < w; x++) {
				const cx = x === 0 ? 0 : x === w - 1 ? 2 : 1;
				const cy = y === 0 ? 0 : y === h - 1 ? 2 : 1;
				put(ground, x0 + x, y0 + y, nine[cy * 3 + cx] as number);
			}
	};

	// Land and water.
	for (let y = 0; y < ROWS; y++)
		for (let x = 0; x < COLS; x++) {
			const onPier =
				x >= PIER.x0 && x <= PIER.x1 && y >= PIER.y0 && y <= PIER.y1;
			if (onPier) put(ground, x, y, PLANKS);
			else if (x >= SHORE)
				put(ground, x, y, x === SHORE ? WATER_SHORE_WEST : WATER);
			else if (y > QUAY)
				put(ground, x, y, y === QUAY + 1 ? WATER_SHORE_NORTH : WATER);
			else if (y === QUAY) put(ground, x, y, PAVEMENT_QUAY);
			else if (y >= ROAD) {
				const dash = y === ROAD + 2 && x % 2 === 0;
				put(
					ground,
					x,
					y,
					dash
						? LANE_DASH
						: (ASPHALT[(x * 7 + y * 13) % ASPHALT.length] as number),
				);
			} else if (y === CURB) put(ground, x, y, PAVEMENT_CURB);
			else put(ground, x, y, x === SHORE - 1 ? PAVEMENT_EAST : PAVEMENT);

			const walkable = onPier || (x < SHORE && y >= SIDEWALK && y <= QUAY);
			if (!walkable) block(x, y);
		}

	// The road stops at the water.
	for (let y = ROAD; y < QUAY; y++) {
		put(decor, SHORE - 1, y, BARRIER);
		block(SHORE - 1, y);
	}

	for (const place of PLACES) {
		const { x, w, door } = place;
		const pier = place.id === "pier-9";
		patch(x, 1, w, 4, pier ? ROOF_GREY : ROOF_BEIGE);
		patch(x, FACADE_TOP, w, 3, WALL[place.brick]);
		const top = FACADE_TOP;
		const street = FACADE_TOP + 2;

		// A crossing in front of every door.
		CROSSING.forEach((frame, i) => {
			put(ground, door, ROAD + i, frame);
		});

		if (place.id === "dots-diner") {
			for (let i = 1; i < w - 1; i++) {
				const frame =
					i === 1 ? AWNING.left : i === w - 2 ? AWNING.right : AWNING.mid;
				put(decor, x + i, top + 1, frame);
			}
			SHOPFRONT.forEach((frame, i) => {
				put(decor, x + 1 + i, street, frame);
				put(decor, x + w - 4 + i, street, frame);
			});
			put(decor, door, street, DOOR.white);
			for (const i of [2, 5, 8]) put(decor, x + i, top, WINDOW.grey);
			light(x + 2.5, street + 1, 30, "warm");
			light(x + w - 2.5, street + 1, 30, "warm");
		}
		if (place.id === "blue-lantern") {
			put(decor, door, street, DOOR.orange);
			for (const i of [2, 4, 8, 10]) put(decor, x + i, top, WINDOW.beige);
			for (const i of [2, 9]) put(decor, x + i, street, WINDOW.beigeSmall);
			put(decor, door + 1, street, BLUE_LAMP.top);
			put(decor, door + 1, street + 1, BLUE_LAMP.base);
			block(door + 1, street + 1);
			light(door + 1.5, street + 0.5, 44, "cold");
		}
		if (place.id === "precinct") {
			put(decor, door, street, DOOR.white);
			put(decor, door + 1, street, DOOR.white);
			for (const i of [1, 3, 8, 10]) put(decor, x + i, top, WINDOW.beige);
			for (const i of [2, 9]) put(decor, x + i, street, WINDOW.beigeSmall);
			put(decor, door - 1, street, GREEN_LAMP.top);
			put(decor, door - 1, street + 1, GREEN_LAMP.base);
			block(door - 1, street + 1);
			light(door - 0.5, street + 0.5, 34, "lamp");
		}
		if (pier) {
			DOOR.garage.forEach((frame, i) => {
				put(decor, x + 2 + i, street, frame);
			});
			put(decor, door, street, DOOR.double);
			for (const i of [2, 4, 6]) put(decor, x + i, top, WINDOW.wide);
		}
		light(door + 0.5, street + 1.2, 40, place.light);
	}

	// The precinct front desk, on the sidewalk beside the doors.
	const precinct = PLACES[2] as Place;
	const deskCol = precinct.door + 3;
	DESK_TILES.forEach((frame, i) => {
		put(decor, deskCol + i, SIDEWALK, frame);
		block(deskCol + i, SIDEWALK);
	});
	light(deskCol + 1, SIDEWALK + 0.5, 30, "lamp");

	// Between the buildings: trees, a fence, and things left on the pavement.
	for (const col of [1, 3, 19, 22, 26, 43, 46, 50, 67, 70]) {
		put(decor, col, 6, TREE.top);
		put(decor, col, 7, TREE.base);
	}
	for (let col = 44; col <= 49; col++)
		put(
			decor,
			col,
			7,
			col === 44 ? FENCE.left : col === 49 ? FENCE.right : FENCE.mid,
		);
	const props: [number, number, number][] = [
		[20, SIDEWALK, PROP.mailbox],
		[2, SIDEWALK, PROP.bin],
		[24, SIDEWALK, PROP.bench],
		[42, SIDEWALK, PROP.bin],
		[48, SIDEWALK, PROP.bench],
		[68, SIDEWALK, PROP.mailbox],
		[82, SIDEWALK, PROP.crates],
		[87, PIER.y0, PROP.crate],
		[88, PIER.y0, PROP.crates],
		[92, PIER.y1, PROP.crate],
	];
	for (const [col, row, frame] of props) {
		put(decor, col, row, frame);
		block(col, row);
	}

	// Street lamps along the curb, and one at the end of the pier.
	for (let col = 7; col < SHORE; col += 12) {
		put(decor, col, CURB - 1, LAMP_POST.top);
		// Not solid: a post in the middle of the walking line only gets in the way.
		put(decor, col, CURB, LAMP_POST.base);
		light(col, CURB + 0.2, 46, "lamp");
	}
	light(PIER.x1 - 2, PIER.y0 + 1.5, 40, "lamp");

	return {
		ground,
		decor,
		lights,
		desk: { x: (deskCol + 1) * TILE, y: SIDEWALK * TILE + TILE / 2 },
		isSolid: (col, row) =>
			col < 0 ||
			row < 0 ||
			col >= COLS ||
			row >= ROWS ||
			blocked.has(key(col, row)),
	};
}
