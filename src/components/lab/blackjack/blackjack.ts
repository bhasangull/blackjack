export type Zone = 'player' | 'dealer' | 'pile' | 'deck';

export const suits = [
	{ key: 'spades', symbol: '♠', red: false },
	{ key: 'hearts', symbol: '♥', red: true },
	{ key: 'clubs', symbol: '♣', red: false },
	{ key: 'diamonds', symbol: '♦', red: true },
] as const;

export const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const;

export type Suit = (typeof suits)[number]['key'];
export type Rank = (typeof ranks)[number];

export function suitDetails(suit: Suit) {
	return suits.find((item) => item.key === suit) ?? suits[0];
}

export interface PlayingCard {
	id: string;
	zone: Zone;
	faceDown: boolean;
	rank: Rank;
	suit: Suit;
	/** Shoe a card came from, so multiple decks keep unique ids. */
	deck: number;
}

export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
	const out = [...items];
	for (let index = out.length - 1; index > 0; index--) {
		const swap = Math.floor(random() * (index + 1));
		const held = out[index];
		out[index] = out[swap];
		out[swap] = held;
	}
	return out;
}

export function createShoe(decks = 2, random: () => number = Math.random): PlayingCard[] {
	const cards = Array.from({ length: decks }, (_, deck) =>
		suits.flatMap(({ key: suit }) =>
			ranks.map((rank): PlayingCard => ({
				id: `${deck}-${rank}-${suit}`,
				zone: 'deck',
				faceDown: true,
				rank,
				suit,
				deck,
			})),
		),
	).flat();

	return shuffle(cards, random);
}

export function cardValue(rank: Rank): number {
	if (rank === 'A') return 11;
	return ['10', 'J', 'Q', 'K'].includes(rank) ? 10 : Number(rank);
}

export function handTotal(cards: readonly PlayingCard[]): number {
	let total = cards.reduce((sum, card) => sum + cardValue(card.rank), 0);
	let aces = cards.filter((card) => card.rank === 'A').length;

	while (total > 21 && aces > 0) {
		total -= 10;
		aces--;
	}

	return total;
}

export function isBlackjack(cards: readonly PlayingCard[]): boolean {
	return cards.length === 2 && handTotal(cards) === 21;
}

/** Moves cards to the end of the list so they land on top of the new zone. */
export function moveCards(
	cards: PlayingCard[],
	ids: readonly string[],
	zone: Zone,
	isFaceDown = false,
): PlayingCard[] {
	const moving = new Set(ids);
	const picked = cards
		.filter((card) => moving.has(card.id))
		.map((card) => ({ ...card, zone, faceDown: isFaceDown }));

	return [...cards.filter((card) => !moving.has(card.id)), ...picked];
}
