import type { LocationId } from "./api";

/** The four places on the block, as a witness would name them. */
export const PLACES: Record<LocationId, string> = {
	"dots-diner": "Dot's Diner",
	"blue-lantern": "the Blue Lantern",
	precinct: "the 9th Precinct",
	"pier-9": "Pier 9",
};

/** The same places as a heading. */
export const PLACE_TITLES: Record<LocationId, string> = {
	"dots-diner": "Dot's Diner",
	"blue-lantern": "The Blue Lantern",
	precinct: "9th Precinct",
	"pier-9": "Pier 9",
};
