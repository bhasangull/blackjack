export type Zone = 'deck' | 'dealer' | 'player' | 'pile';

export interface TableCard {
	id: string;
	zone: Zone;
	/** Shows the back in a zone other than the deck, such as the dealer's hole card. */
	faceDown?: boolean;
}

export interface Pose {
	x: number;
	y: number;
	rotate: number;
	faceDown: boolean;
	z: number;
}

/** Stable per-card tilt for the discard pile, so a card keeps its angle once it lands. */
export function pileTilt(id: string) {
	let hash = 0;
	for (const char of id) {
		hash = Math.trunc(hash * 31 + (char.codePointAt(0) ?? 0));
	}
	return ((Math.abs(hash) % 17) - 8) * 1.1;
}
