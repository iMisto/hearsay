// The street: one rainy block at night, drawn by Phaser. See ./types.ts for the contract
// with the React app. The scene draws no interface: prompts, dialogue and HUD are React.

import * as Phaser from "phaser";
import {
	buildBlock,
	locationAt,
	PLACES,
	startSpot,
	TILE,
	WORLD_H,
	WORLD_W,
	witnessSpot,
} from "./block";
import { DESK, type MountStreet } from "./types";

const SHEET = "tiles";
const SHEET_URL = "/street/tilemap_packed.png";
const SHEET_COLS = 27;

// The sheet's six people: three rows each (standing, two steps), four columns (facing).
const PERSON_COL = 23;
const FACING = { left: 0, down: 1, up: 2, right: 3 };
type Facing = keyof typeof FACING;
const PEOPLE = {
	kid: 0,
	woman: 3,
	oldMan: 6,
	docker: 9,
	bald: 12,
	darkHair: 15,
};
// Looks only: who gets which of the pack's people. Anyone else takes the next one free.
const CAST: Record<string, number> = {
	ida: PEOPLE.woman,
	eddie: PEOPLE.kid,
	rosie: PEOPLE.darkHair,
	vince: PEOPLE.bald,
	gus: PEOPLE.docker,
	malloy: PEOPLE.oldMan,
};
// The investigator is the pack's bald man in a hat and coat, repainted at start.
const PI = "investigator";
const PI_SOURCE_ROW = PEOPLE.bald;
// Scene art keeps its own colours. These are not shared with the panels.
const PI_PAINT = {
	shirt: [0x89, 0x8c, 0xa6],
	shirtLight: [0xaa, 0xa8, 0xbd],
	coat: [0x7a, 0x5c, 0x3c],
	coatLight: [0x9c, 0x7a, 0x50],
	hat: "#2b2730",
	band: "#5c4a3a",
};
const LIGHT_RGB = { warm: "255, 196, 120", lamp: "214, 226, 255" };

const SPEED = 96; // pixels a second
const REACH = 26; // pixels, feet to feet
const BODY = { halfWidth: 4, height: 5 }; // the player's feet
const PERSONAL_SPACE = 13;
const STEP_MS = 160;
const NIGHT = 0.8; // how much of the block the dark covers, 0 to 1

const DEPTH = {
	ground: 0,
	dark: 10,
	ring: 20,
	people: 30,
	glow: 5000,
	sign: 5010,
	rain: 5020,
};

const MOVE_KEYS: Record<string, [number, number]> = {
	ArrowLeft: [-1, 0],
	a: [-1, 0],
	ArrowRight: [1, 0],
	d: [1, 0],
	ArrowUp: [0, -1],
	w: [0, -1],
	ArrowDown: [0, 1],
	s: [0, 1],
};

/** A design token as the browser resolves it: the CSS string, and the same colour as a number. */
function token(name: string): {
	css: string;
	rgb: [number, number, number];
	value: number;
} {
	const css =
		getComputedStyle(document.documentElement).getPropertyValue(name).trim() ||
		"white";
	// Tokens are OKLCH. Painting one pixel is the only way to ask the browser for its sRGB value.
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 1;
	const context = canvas.getContext("2d", { willReadFrequently: true });
	if (!context) return { css, rgb: [255, 255, 255], value: 0xffffff };
	context.fillStyle = css;
	context.fillRect(0, 0, 1, 1);
	const [r = 255, g = 255, b = 255] = context.getImageData(0, 0, 1, 1).data;
	return { css, rgb: [r, g, b], value: (r << 16) | (g << 8) | b };
}

function isTyping(target: EventTarget | null): boolean {
	return (
		target instanceof HTMLElement &&
		(target.isContentEditable ||
			["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
	);
}

interface Person {
	id: string;
	sprite: Phaser.GameObjects.Image;
	label: Phaser.GameObjects.Text;
	x: number;
	y: number;
}

export const mountStreet: MountStreet = (parent, witnesses, callbacks) => {
	const block = buildBlock();
	const pressed = new Set<string>();
	let paused = false;
	let talkingTo: string | null = null;
	let scene: StreetScene | null = null;

	class StreetScene extends Phaser.Scene {
		private colours = {
			primary: token("--primary"),
			evidence: token("--evidence"),
			foreground: token("--foreground"),
			muted: token("--muted-foreground"),
			background: token("--background"),
		};
		private player!: Phaser.GameObjects.Image;
		private at = startSpot();
		private facing: Facing = "down";
		private walkedMs = 0;
		private people: Person[] = [];
		private ring!: Phaser.GameObjects.Ellipse;
		private nearby: string | null = null;
		private location: string | null = null;

		constructor() {
			super("street");
		}

		preload() {
			this.load.spritesheet(SHEET, SHEET_URL, {
				frameWidth: TILE,
				frameHeight: TILE,
			});
		}

		create() {
			scene = this;
			this.paintInvestigator();
			this.paintLights();
			this.drawBlock();
			this.drawNight();
			this.drawSigns();
			this.placePeople();
			this.startRain();

			this.player = this.add
				.image(this.at.x, this.at.y, PI, FACING.down)
				.setOrigin(0.5, 1);
			const camera = this.cameras.main;
			camera.setBounds(0, 0, WORLD_W, WORLD_H);
			camera.setRoundPixels(true);
			camera.startFollow(this.player, true, 0.12, 0.12);
			this.fit();
			this.scale.on(Phaser.Scale.Events.RESIZE, this.fit, this);

			this.refresh();
		}

		/** A whole-number zoom at which the block covers the canvas. */
		private fit() {
			const { width, height } = this.scale;
			this.cameras.main.setZoom(
				Math.max(
					1,
					Math.round(height / 240),
					Math.ceil(height / WORLD_H),
					Math.ceil(width / WORLD_W),
				),
			);
		}

		private paintInvestigator() {
			const sheet = this.textures
				.get(SHEET)
				.getSourceImage() as HTMLImageElement;
			const texture = this.textures.createCanvas(PI, TILE * 4, TILE * 3);
			if (!texture) return;
			const context = texture.context;
			context.drawImage(
				sheet,
				PERSON_COL * TILE,
				PI_SOURCE_ROW * TILE,
				TILE * 4,
				TILE * 3,
				0,
				0,
				TILE * 4,
				TILE * 3,
			);
			const image = context.getImageData(0, 0, TILE * 4, TILE * 3);
			const pixels = image.data;
			const swap = (from: number[], to: number[]) => {
				for (let i = 0; i < pixels.length; i += 4)
					if (
						pixels[i] === from[0] &&
						pixels[i + 1] === from[1] &&
						pixels[i + 2] === from[2]
					) {
						pixels[i] = to[0] as number;
						pixels[i + 1] = to[1] as number;
						pixels[i + 2] = to[2] as number;
					}
			};
			swap(PI_PAINT.shirt, PI_PAINT.coat);
			swap(PI_PAINT.shirtLight, PI_PAINT.coatLight);
			context.putImageData(image, 0, 0);

			for (let row = 0; row < 3; row++)
				for (let col = 0; col < 4; col++) {
					const x = col * TILE;
					const y = row * TILE;
					// The head's top edge moves a pixel between frames; find it.
					let top = 0;
					while (
						top < TILE &&
						pixels[((y + top) * TILE * 4 + x + 7) * 4 + 3] === 0
					)
						top++;
					context.fillStyle = PI_PAINT.hat;
					context.fillRect(x + 4, y + top - 1, 8, 3);
					context.fillRect(x + 2, y + top + 2, 12, 1);
					context.fillStyle = PI_PAINT.band;
					context.fillRect(x + 4, y + top + 1, 8, 1);
					texture.add(row * 4 + col, 0, x, y, TILE, TILE);
				}
			texture.refresh();
		}

		/** Soft discs: one to cut holes in the dark, one per colour of glow. */
		private paintLights() {
			const size = 128;
			const disc = (name: string, rgb: string, strength: number) => {
				const texture = this.textures.createCanvas(name, size, size);
				if (!texture) return;
				const gradient = texture.context.createRadialGradient(
					size / 2,
					size / 2,
					0,
					size / 2,
					size / 2,
					size / 2,
				);
				gradient.addColorStop(0, `rgba(${rgb}, ${strength})`);
				gradient.addColorStop(0.5, `rgba(${rgb}, ${strength * 0.45})`);
				gradient.addColorStop(1, `rgba(${rgb}, 0)`);
				texture.context.fillStyle = gradient;
				texture.context.fillRect(0, 0, size, size);
				texture.refresh();
			};
			disc("hole", "255, 255, 255", 0.8);
			disc("glow-warm", LIGHT_RGB.warm, 0.2);
			disc("glow-lamp", LIGHT_RGB.lamp, 0.12);
			disc("glow-cold", this.colours.primary.rgb.join(", "), 0.4);

			const rain = this.textures.createCanvas("rain", 1, 6);
			if (rain) {
				rain.context.fillStyle = this.colours.foreground.css;
				rain.context.fillRect(0, 0, 1, 6);
				rain.refresh();
			}
		}

		private drawBlock() {
			const baked = this.add
				.renderTexture(0, 0, WORLD_W, WORLD_H)
				.setOrigin(0)
				.setDepth(DEPTH.ground);
			baked.beginDraw();
			for (const tile of [...block.ground, ...block.decor])
				baked.batchDrawFrame(SHEET, tile.frame, tile.x * TILE, tile.y * TILE);
			baked.endDraw();
		}

		private drawNight() {
			const dark = this.add
				.renderTexture(0, 0, WORLD_W, WORLD_H)
				.setOrigin(0)
				.setDepth(DEPTH.dark);
			dark.fill(this.colours.background.value, NIGHT);
			const hole = this.make.image({ key: "hole" }, false);
			for (const pool of block.lights) {
				const scale = (pool.radius * 2) / hole.width;
				hole.setScale(scale);
				dark.erase(hole, pool.x, pool.y);
				this.add
					.image(pool.x, pool.y, `glow-${pool.kind}`)
					.setScale(scale * 1.25)
					.setBlendMode(Phaser.BlendModes.ADD)
					.setDepth(DEPTH.glow);
			}
			hole.destroy();
		}

		private text(
			x: number,
			y: number,
			words: string,
			size: number,
			font: string,
		) {
			return this.add
				.text(x, y, words, {
					fontFamily:
						getComputedStyle(document.documentElement)
							.getPropertyValue(font)
							.trim() || "sans-serif",
					fontSize: `${size}px`,
				})
				.setResolution(4)
				.setDepth(DEPTH.sign);
		}

		private drawSigns() {
			for (const place of PLACES) {
				const colour =
					place.id === "blue-lantern"
						? this.colours.primary
						: this.colours.foreground;
				const sign = this.text(
					(place.x + place.w / 2) * TILE,
					4 * TILE + 10,
					place.sign,
					8,
					"--font-serif",
				)
					.setOrigin(0.5)
					.setColor(colour.css);
				this.add
					.rectangle(
						sign.x,
						sign.y,
						Math.ceil(sign.width) + 8,
						12,
						this.colours.background.value,
						0.92,
					)
					.setStrokeStyle(1, colour.value, 0.9)
					.setDepth(DEPTH.sign - 1);
			}
		}

		private placePeople() {
			this.ring = this.add
				.ellipse(0, 0, 18, 8)
				.setStrokeStyle(1, this.colours.evidence.value)
				.setDepth(DEPTH.ring)
				.setVisible(false);

			const taken = new Set(Object.values(CAST));
			const spare = Object.values(PEOPLE).filter((row) => !taken.has(row));
			const counts = new Map<string, number>();
			witnesses.forEach((witness, i) => {
				const place =
					PLACES.find((p) => p.id === witness.location) ?? PLACES[0];
				if (!place) return;
				const n = counts.get(place.id) ?? 0;
				counts.set(place.id, n + 1);
				const spot = witnessSpot(place, n);
				const row =
					CAST[witness.id] ??
					spare[i % Math.max(1, spare.length)] ??
					Object.values(PEOPLE)[i % 6] ??
					0;
				const sprite = this.add
					.image(
						spot.x,
						spot.y,
						SHEET,
						row * SHEET_COLS + PERSON_COL + FACING.down,
					)
					.setOrigin(0.5, 1)
					.setDepth(DEPTH.people + spot.y)
					.setInteractive({ useHandCursor: true });
				sprite.on(Phaser.Input.Events.POINTER_DOWN, () =>
					this.talk(witness.id),
				);
				sprite.setData("row", row);
				const label = this.text(
					spot.x,
					spot.y - TILE - 2,
					witness.name,
					6,
					"--font-sans",
				)
					.setOrigin(0.5, 1)
					.setStroke(this.colours.background.css, 2);
				this.people.push({ id: witness.id, sprite, label, ...spot });
			});

			// The desk is part of the baked block; this is only something to click.
			const desk = this.add
				.zone(block.desk.x, block.desk.y, TILE * 2, TILE)
				.setInteractive({ useHandCursor: true });
			desk.on(Phaser.Input.Events.POINTER_DOWN, () => this.talk(DESK));
		}

		private startRain() {
			if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
			this.add
				.particles(0, 0, "rain", {
					x: { min: 0, max: WORLD_W + 60 },
					y: -8,
					lifespan: 760,
					speedY: { min: 400, max: 480 },
					speedX: { min: -70, max: -50 },
					rotate: 8,
					alpha: { start: 0.42, end: 0.12 },
					quantity: 5,
					frequency: 18,
				})
				.setDepth(DEPTH.rain);
		}

		/** E, Enter, a click or a tap: talk to whoever is in reach, if it is them. */
		talk(id: string | null = this.nearby) {
			if (!paused && id !== null && id === this.nearby) callbacks.onTalk(id);
		}

		private blocked(x: number, y: number): boolean {
			for (const dx of [-BODY.halfWidth, BODY.halfWidth])
				for (const dy of [-BODY.height, 0])
					if (
						block.isSolid(
							Math.floor((x + dx) / TILE),
							Math.floor((y + dy) / TILE),
						)
					)
						return true;
			// A witness is in the way only if this step moves closer to them.
			return this.people.some((p) => {
				const next = Math.hypot(p.x - x, p.y - y);
				return (
					next < PERSONAL_SPACE &&
					next < Math.hypot(p.x - this.at.x, p.y - this.at.y)
				);
			});
		}

		update(_time: number, delta: number) {
			if (paused) return;
			let dx = 0;
			let dy = 0;
			for (const key of pressed) {
				const move = MOVE_KEYS[key];
				if (move) {
					dx += move[0];
					dy += move[1];
				}
			}
			dx = Math.sign(dx);
			dy = Math.sign(dy);
			const moving = dx !== 0 || dy !== 0;
			if (moving) {
				const step = (SPEED * Math.min(delta, 50)) / 1000 / Math.hypot(dx, dy);
				if (!this.blocked(this.at.x + dx * step, this.at.y))
					this.at.x += dx * step;
				if (!this.blocked(this.at.x, this.at.y + dy * step))
					this.at.y += dy * step;
				this.facing =
					dx < 0 ? "left" : dx > 0 ? "right" : dy < 0 ? "up" : "down";
				this.walkedMs += delta;
			} else this.walkedMs = 0;

			const stride = moving ? 1 + (Math.floor(this.walkedMs / STEP_MS) % 2) : 0;
			this.player
				.setPosition(Math.round(this.at.x), Math.round(this.at.y))
				.setFrame(stride * 4 + FACING[this.facing])
				.setDepth(DEPTH.people + this.at.y);
			this.refresh();
		}

		/** Work out who is in reach and which location this is; report what changed. */
		refresh() {
			let nearest: string | null = null;
			let best = REACH;
			const reach = (id: string, x: number, y: number) => {
				const distance = Math.hypot(x - this.at.x, y - this.at.y);
				if (distance < best) {
					best = distance;
					nearest = id;
				}
			};
			for (const person of this.people) reach(person.id, person.x, person.y);
			reach(DESK, block.desk.x, block.desk.y + TILE);

			if (nearest !== this.nearby) {
				this.nearby = nearest;
				callbacks.onApproach(nearest);
			}
			const location = locationAt(this.at.x);
			if (location !== this.location) {
				this.location = location;
				callbacks.onEnter(location);
			}
			this.mark();
		}

		/** Witnesses turn to face you in reach; the one you are talking to gets the ring. */
		mark() {
			this.ring.setVisible(false);
			for (const person of this.people) {
				const talking = person.id === talkingTo;
				const close = person.id === this.nearby;
				const dx = this.at.x - person.x;
				const dy = this.at.y - person.y;
				const facing: Facing = !close
					? "down"
					: Math.abs(dx) > Math.abs(dy)
						? dx < 0
							? "left"
							: "right"
						: dy < 0
							? "up"
							: "down";
				person.sprite.setFrame(
					(person.sprite.getData("row") as number) * SHEET_COLS +
						PERSON_COL +
						FACING[facing],
				);
				person.label.setColor(
					(talking
						? this.colours.evidence
						: close
							? this.colours.foreground
							: this.colours.muted
					).css,
				);
				if (talking)
					this.ring.setPosition(person.x, person.y - 1).setVisible(true);
			}
		}
	}

	const onKeyDown = (event: KeyboardEvent) => {
		if (
			paused ||
			isTyping(event.target) ||
			event.ctrlKey ||
			event.metaKey ||
			event.altKey
		)
			return;
		const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
		if (key in MOVE_KEYS) {
			pressed.add(key);
			event.preventDefault(); // or the arrows scroll the page
		} else if ((key === "e" || key === "Enter") && !event.repeat) scene?.talk();
	};
	const onKeyUp = (event: KeyboardEvent) => {
		pressed.delete(
			event.key.length === 1 ? event.key.toLowerCase() : event.key,
		);
	};
	const onBlur = () => pressed.clear();
	window.addEventListener("keydown", onKeyDown);
	window.addEventListener("keyup", onKeyUp);
	window.addEventListener("blur", onBlur);

	const game = new Phaser.Game({
		type: Phaser.AUTO,
		parent,
		pixelArt: true,
		roundPixels: true,
		transparent: true,
		banner: false,
		audio: { noAudio: true },
		// Keys are read from the window above, so the scene never holds on to them.
		input: { keyboard: false, gamepad: false },
		scale: { mode: Phaser.Scale.RESIZE, width: "100%", height: "100%" },
		scene: StreetScene,
	});

	return {
		setPaused(next) {
			paused = next;
			pressed.clear();
			if (scene) scene.input.enabled = !next;
		},
		setTalkingTo(id) {
			talkingTo = id;
			scene?.mark();
		},
		destroy() {
			window.removeEventListener("keydown", onKeyDown);
			window.removeEventListener("keyup", onKeyUp);
			window.removeEventListener("blur", onBlur);
			scene = null;
			// Phaser removes its canvas a frame later; a remount must not see two.
			game.canvas?.remove();
			game.destroy(true);
		},
	};
};
