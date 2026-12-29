<script lang="ts">
	import { createShoe, handTotal, isBlackjack, moveCards, type PlayingCard } from './blackjack';
	import CardDealer from './CardDealer.svelte';
	import type { BlackjackLabels } from './labels';
	import PlayingBack from './PlayingBack.svelte';
	import PlayingFace from './PlayingFace.svelte';
	import type { Zone } from './table';

	let { labels }: { labels: BlackjackLabels } = $props();

	type Phase = 'idle' | 'dealing' | 'player' | 'dealer' | 'done';
	type Outcome = 'blackjack' | 'win' | 'lose' | 'push';

	let cards = $state<PlayingCard[]>(createShoe(2));
	let phase = $state<Phase>('idle');
	let outcome = $state<Outcome>();
	let busy = $state(false);

	const hand = (zone: Zone) => cards.filter((card) => card.zone === zone);
	const playerHand = $derived(hand('player'));
	const dealerHand = $derived(hand('dealer'));
	const playerTotal = $derived(handTotal(playerHand));
	const dealerVisible = $derived(handTotal(dealerHand.filter((card) => !card.faceDown)));
	const holeHidden = $derived(dealerHand.some((card) => card.faceDown));
	const announcement = $derived.by(() => {
		if (playerHand.length === 0) return '';
		const status = outcome ? labels[outcome] : phase === 'dealer' ? labels.dealerTurn : '';
		const dealer = holeHidden ? dealerVisible + ', ' + labels.hidden : dealerVisible;
		return `${labels.dealer} ${dealer}. ${labels.player} ${playerTotal}. ${status}`;
	});

	const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

	async function take(zone: Zone, isFaceDown = false) {
		const top = cards.find((card) => card.zone === 'deck');
		if (!top) return;
		cards = moveCards(cards, [top.id], zone, isFaceDown);
		await sleep(200);
	}

	function revealHole() {
		cards = cards.map((card) =>
			card.zone === 'dealer' && card.faceDown ? { ...card, faceDown: false } : card,
		);
	}

	function settle() {
		const player = handTotal(hand('player'));
		const dealer = handTotal(hand('dealer'));
		const playerNatural = isBlackjack(hand('player'));
		const dealerNatural = isBlackjack(hand('dealer'));

		if (playerNatural && dealerNatural) outcome = 'push';
		else if (playerNatural) outcome = 'blackjack';
		else if (dealerNatural || player > 21) outcome = 'lose';
		else if (dealer > 21 || player > dealer) outcome = 'win';
		else outcome = player === dealer ? 'push' : 'lose';

		revealHole();
		phase = 'done';
	}

	async function startRound() {
		if (busy || (phase !== 'idle' && phase !== 'done')) return;
		busy = true;
		outcome = undefined;
		phase = 'dealing';

		// Keep the last hand in view until the next deal.
		const used = [...playerHand, ...dealerHand].map((card) => card.id);
		if (used.length > 0) {
			cards = moveCards(cards, used, 'pile');
			await sleep(500);
		}

		if (cards.filter((card) => card.zone === 'deck').length < 20) {
			cards = createShoe(2);
			await sleep(80);
		}

		await take('player');
		await take('dealer');
		await take('player');
		await take('dealer', true);

		if (isBlackjack(hand('player')) || isBlackjack(hand('dealer'))) {
			revealHole();
			await sleep(480);
			settle();
		} else {
			phase = 'player';
		}

		busy = false;
	}

	async function dealerTurn() {
		phase = 'dealer';
		revealHole();
		await sleep(420);

		while (handTotal(hand('dealer')) < 17) {
			await take('dealer');
			await sleep(260);
		}

		await sleep(240);
		settle();
	}

	async function drawCard() {
		if (busy || phase !== 'player') return;
		busy = true;
		await take('player');
		const total = handTotal(hand('player'));
		if (total > 21) settle();
		else if (total === 21) await dealerTurn();
		busy = false;
	}

	async function stand() {
		if (busy || phase !== 'player') return;
		busy = true;
		await dealerTurn();
		busy = false;
	}
	type Action = 'deal' | 'next' | 'hit' | 'stand';
</script>

<section class="tableau" aria-label={labels.table}>
	<div class="field">
		<CardDealer {cards} label={labels.table} decorative centerDeck={phase === 'idle'}>
			{#snippet face(card)}
				<PlayingFace {card} />
			{/snippet}
			{#snippet back()}
				<PlayingBack />
			{/snippet}
		</CardDealer>
		{#if dealerHand.length > 0}
			<span class="total dealer" aria-hidden="true">{dealerVisible}</span>
		{/if}
		{#if playerHand.length > 0}
			<span class="total player" data-result={outcome} aria-hidden="true">
				{#if outcome}
					<svg
						viewBox="0 0 24 24"
						class="size-5"
						fill="none"
						stroke="currentColor"
						stroke-width="2.6"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						{#if outcome === 'blackjack'}
							<path d="m3 6 5 5 4-8 4 8 5-5-2 11H5ZM6 21h12" />
						{:else if outcome === 'win'}
							<path d="m4 12 5 5L20 6" />
						{:else if outcome === 'lose'}
							<path d="m5 5 14 14M19 5 5 19" />
						{:else}
							<path d="M4 9h16M4 15h16" />
						{/if}
					</svg>
				{/if}
				{playerTotal}
			</span>
		{/if}
	</div>
	<p class="sr-only" role="status" aria-live="polite">{announcement}</p>
	<div class="moves">
		{#if phase === 'player' || phase === 'dealer'}
			{@render action('hit', drawCard)}
			{@render action('stand', stand)}
		{:else}
			{@render action(phase === 'done' ? 'next' : 'deal', startRound)}
		{/if}
	</div>
</section>

{#snippet action(kind: Action, run: () => void)}
	<button type="button" data-action={kind} aria-label={labels[kind]} onclick={run} disabled={busy}>
		<svg
			aria-hidden="true"
			viewBox="0 0 40 40"
			fill="none"
			stroke="currentColor"
			stroke-width="2.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			{#if kind === 'deal' || kind === 'next'}
				<path d="m12 12-5 2a2 2 0 0 0-1.3 2.6l6.4 17a2 2 0 0 0 2.6 1.2l6-2.3" />
				<g transform="rotate(10 23 19)">
					<rect x="14" y="6" width="19" height="26" rx="3" />
					<path
						fill="currentColor"
						stroke="none"
						d="M23.5 12c-1.4 2.5-5.5 4.6-5.5 7.4a3.1 3.1 0 0 0 4.9 2.6l-1.6 3.5h4.4L24.1 22a3.1 3.1 0 0 0 4.9-2.6c0-2.8-4.1-4.9-5.5-7.4Z"
					/>
				</g>
			{:else if kind === 'hit'}
				<g transform="rotate(12 22 18)">
					<path d="M13 19V7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v22a2 2 0 0 1-2 2h-9" />
					<path
						d="M23 11c-1 2-5 4.4-5 7a2.9 2.9 0 0 0 4.4 2.4L21 24h4l-1.4-3.6A2.9 2.9 0 0 0 28 18c0-2.6-4-5-5-7Z"
						fill="currentColor"
						stroke="none"
					/>
				</g>
				<circle cx="11.5" cy="28.5" r="7.5" />
				<path d="M8.3 28.5h6.4m-3.2-3.2v6.4" stroke-width="2.2" />
			{:else}
				<path
					d="M11 22V10a2.75 2.75 0 0 1 5.5 0v8-11.5a2.75 2.75 0 0 1 5.5 0V18 8.5a2.75 2.75 0 0 1 5.5 0V20 13a2.75 2.75 0 0 1 5.5 0v11a12 12 0 0 1-12 12c-5 0-8-2.1-11-6.3l-5.2-7.6c-2.1-3.1 1.3-6.1 4.1-3.2L14 24"
				/>
			{/if}
		</svg>
	</button>
{/snippet}

<style>
	.tableau {
		--mint: light-dark(#167349, #8dffba);
		--coral: light-dark(#b33737, #ff9b91);
		--gold: light-dark(#865909, #ffe196);
		position: relative;
		isolation: isolate;
		container-type: inline-size;
		user-select: none;
		padding-inline: clamp(10px, 3vw, 24px);
		color: var(--fg);
	}
	.field {
		position: relative;
		--card-height: clamp(80px, 20cqw, 120px);
		height: clamp(calc(2 * var(--card-height) + 160px), 54svh, 450px);
		container-type: inline-size;
	}
	.total {
		position: absolute;
		left: 50%;
		transform: translateX(-50%);
		--score-inset: calc(var(--card-height) + 40px);
		display: flex;
		align-items: center;
		gap: 5px;
		font-size: 1rem;
		font-variant-numeric: tabular-nums;
		font-weight: 600;
		pointer-events: none;
	}
	.dealer {
		top: var(--score-inset);
	}
	.player {
		bottom: var(--score-inset);
	}
	.player[data-result='win'] {
		color: var(--mint);
	}
	.player[data-result='lose'] {
		color: var(--coral);
	}
	.player[data-result='blackjack'] {
		color: var(--gold);
	}
	.moves {
		display: flex;
		justify-content: center;
		gap: 14px;
		padding: 16px 0 12px;
	}

	button {
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		border-radius: 50%;
		color: color-mix(in srgb, var(--fg) 74%, transparent);
		border: 1px solid color-mix(in srgb, var(--fg) 18%, transparent);
		background: var(--surface);
		touch-action: manipulation;
		transition:
			color 150ms ease,
			background-color 150ms ease,
			border-color 150ms ease;
	}

	button svg {
		width: 25px;
	}

	button:focus-visible {
		outline: 2px solid var(--fg);
		outline-offset: 3px;
	}

	button:disabled {
		opacity: 0.38;
		cursor: inherit;
	}

	@media (hover: hover) {
		button:enabled:hover {
			color: var(--fg);
			border-color: color-mix(in srgb, var(--fg) 32%, transparent);
			background-color: color-mix(in srgb, var(--fg) 9%, var(--bg));
		}
	}

	button:enabled:active {
		background-color: color-mix(in srgb, var(--fg) 14%, var(--bg));
	}

	@media (prefers-reduced-motion: reduce) {
		button {
			transition: none;
		}
	}
</style>
