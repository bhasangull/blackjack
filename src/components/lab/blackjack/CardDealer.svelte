<script lang="ts" generics="Card extends TableCard">
	import type { Snippet } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import CardFrame from './CardFrame.svelte';
	import { pileTilt, type Pose, type TableCard, type Zone } from './table';

	interface Props {
		cards: Card[];
		face: Snippet<[Card]>;
		back?: Snippet<[]>;
		label: string;
		class?: string;
		/** Hides the cards from assistive technology when the game has its own summary. */
		decorative?: boolean;
		centerDeck?: boolean;
	}

	let {
		cards,
		face,
		back,
		label,
		class: className,
		decorative = false,
		centerDeck = false,
	}: Props = $props();

	const EDGE = 16;
	const HOVER_LIFT = 18;
	const HOVER_PUSH = 14;
	const STEP_RATIO = 0.46;

	let stage = $state<HTMLElement>();
	let width = $state(0);
	let height = $state(0);
	let hovered = $state<string>();

	const reduce = $derived(prefersReducedMotion.current);

	/** True only for the frame that applies a fresh measurement, so cards jump there. */
	let resized = $state(false);
	let measuredWidth = 0;
	let measuredHeight = 0;
	const fitWidth = (value: number) => Math.min(84, Math.max(56, value));
	const cardWidth = $derived(Math.round(fitWidth(width * 0.14)));
	const cardHeight = $derived(Math.round((cardWidth * 120) / 84));
	const scale = $derived(cardWidth / 84);

	// Cards keep their slot once dealt: a new card lands to the right of the
	// previous one instead of the whole hand re-centering.
	const step = $derived(Math.min(cardWidth * STEP_RATIO, (width - cardWidth - EDGE * 2) / 5));
	const origin = $derived(width / 2 - (cardWidth + step) / 2);
	const maxX = $derived(Math.max(EDGE, width - cardWidth - EDGE));

	const deck = $derived(cards.filter((card) => card.zone === 'deck'));
	const player = $derived(cards.filter((card) => card.zone === 'player'));
	const dealer = $derived(cards.filter((card) => card.zone === 'dealer'));
	const pile = $derived(cards.filter((card) => card.zone === 'pile'));

	$effect(() => {
		if (!stage) return;
		const element = stage;
		const measure = () => {
			const nextWidth = element.clientWidth;
			const nextHeight = element.clientHeight;
			if (nextWidth === measuredWidth && nextHeight === measuredHeight) return;
			measuredWidth = nextWidth;
			measuredHeight = nextHeight;
			// Reveal the new layout immediately, then resume transitions once this
			// measurement has been adopted.
			resized = true;
			width = nextWidth;
			height = nextHeight;
			queueMicrotask(() => {
				resized = false;
			});
		};
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(element);
		return () => observer.disconnect();
	});

	$effect(() => {
		if (hovered && player.every((card) => card.id !== hovered)) hovered = undefined;
	});

	type Frame = { card: Card; pose: Pose };

	const frames = $derived.by(() => {
		if (width === 0 || height === 0) return [];

		const output: Frame[] = [];
		const groups = [
			['deck', deck],
			['player', player],
			['dealer', dealer],
			['pile', pile],
		] as const;

		for (const [zone, group] of groups) {
			for (const [slot, card] of group.entries()) {
				// The stack never shows more than seven edges, so the rest stay unrendered.
				if (zone === 'deck' && slot > 6) continue;

				output.push({ card, pose: poseFor(card, zone, slot) });
			}
		}

		// Keep a stable DOM order across zones. Moving nodes around cancels the
		// flip transition, so a card must not be re-inserted when it changes zone.
		output.sort((a, b) => a.card.id.localeCompare(b.card.id));

		return output;
	});

	function poseFor(card: Card, zone: Zone, slot: number): Pose {
		if (zone === 'deck') {
			// A thin visible edge for the first few cards, then the stack stops growing.
			const depth = Math.min(slot, 6) * 0.6;
			return {
				x: (centerDeck ? (width - cardWidth) / 2 : EDGE) - depth,
				y: (height - cardHeight) / 2 - depth,
				rotate: 0,
				faceDown: true,
				z: slot,
			};
		}

		if (zone === 'pile') {
			return {
				x: width - cardWidth - EDGE,
				y: (height - cardHeight) / 2,
				rotate: pileTilt(card.id),
				faceDown: false,
				z: 400 + slot,
			};
		}

		const x = Math.min(origin + slot * step, maxX);
		const tilt = slot * 1.7 * scale;

		if (zone === 'dealer') {
			return {
				x,
				y: EDGE + slot * 2 * scale,
				rotate: tilt,
				faceDown: card.faceDown === true,
				z: 200 + slot,
			};
		}

		const hoveredSlot = hovered ? player.findIndex((item) => item.id === hovered) : -1;
		const push =
			slot === hoveredSlot || hoveredSlot < 0
				? 0
				: Math.sign(slot - hoveredSlot) * HOVER_PUSH * scale;
		const lift = slot === hoveredSlot ? HOVER_LIFT * scale : 0;

		return {
			x: x + push,
			y: height - cardHeight - EDGE + slot * 1.6 * scale - lift,
			rotate: tilt,
			faceDown: card.faceDown === true,
			z: slot === hoveredSlot ? 300 : 100 + slot,
		};
	}
</script>

<section
	bind:this={stage}
	aria-label={label}
	class={['relative isolate h-full w-full touch-manipulation select-none', className]
		.filter(Boolean)
		.join(' ')}
>
	{#each frames as { card, pose } (card.id)}
		<CardFrame
			{card}
			{pose}
			width={cardWidth}
			height={cardHeight}
			instant={reduce || resized}
			{decorative}
			hoverable={card.zone === 'player'}
			{face}
			{back}
			onhover={(id, isActive) => {
				if (isActive) hovered = id;
				else if (hovered === id) hovered = undefined;
			}}
		/>
	{/each}
</section>
