<script lang="ts">
	import { type PlayingCard,suitDetails } from './blackjack';
	let { cards, waiting }: { cards: PlayingCard[]; waiting: boolean } = $props();
	// Each hand spreads symmetrically. The same keyed card travels to the discard stack.
	const spread = $derived.by(() => {
		const dealt = cards.filter((card) => card.zone !== 'deck');
		const slots = { player: 0, dealer: 0, pile: 0 };
		for (const card of dealt) if (card.zone !== 'deck') slots[card.zone]++;
		const next = { player: 0, dealer: 0, pile: 0 };
		return dealt.flatMap((card) => {
			const row = card.zone;
			if (row === 'deck') return [];
			const i = next[row]++;
			const count = slots[row];
			if (row === 'pile' && i < count - 12) return [];
			const offset = i - (count - 1) / 2;
			return {
					card,
					offset,
					intervals: Math.max(1, count - 1),
					tilt: row === 'pile' ? ((i * 7) % 15) - 7 : offset * 2.4,
				};
		});
	});
</script>

<div class="stock back" class:waiting aria-hidden="true"></div>
{#each spread as item (item.card.id)}
	{@const card = item.card}
	{@const suit = suitDetails(card.suit)}
	<div
		aria-hidden="true"
		class="flight"
		data-row={card.zone}
		style:--place={item.offset}
		style:--intervals={item.intervals}
		style:--tilt={item.tilt + 'deg'}
	>
		<div class="lift">
			<div class="paper" class:down={card.faceDown}>
				<div class="front" class:red={suit.red}>
					<span>{card.rank}<br />{suit.symbol}</span>
					<strong>{suit.symbol}</strong>
					<span>{card.rank}<br />{suit.symbol}</span>
				</div>
				<div class="back"></div>
			</div>
		</div>
	</div>
{/each}

<style>
	.stock,
	.flight {
		--w: calc(var(--card-height) * 0.7);
		--edge: calc(50cqw - var(--w)/2 - 12px);
		position: absolute;
		left: calc(50% - var(--w) / 2);
		top: calc(50% - var(--card-height) / 2);
		width: var(--w);
		height: var(--card-height);
	}
	.back,
	.front {
		border-radius: calc(var(--w) * 0.12);
		box-shadow: 0 2px 6px #0002;
	}
	.back {
		background: repeating-linear-gradient(45deg, #242424 0 4px, #383838 4px 8px);
		border: 1px solid #696969;
		box-shadow:
			inset 0 0 0 3px #262626,
			inset 0 0 0 4px #555;
	}
	.stock {
		transform: translateX(calc(-1 * var(--edge)));
		box-shadow:
			inset 0 0 0 3px #262626,
			inset 0 0 0 4px #555,
			1px 2px #494949,
			2px 3px #252525,
			3px 4px #555;
		transition: transform 320ms ease;
	}
	.stock.waiting {
		transform: none;
	}
	.flight {
		--step: min(calc(var(--w) * 0.48), calc(2 * var(--edge)/var(--intervals)));
		--rail: calc(50cqh - var(--card-height)/2 - 14px);
		--x: calc(var(--place) * var(--step));
		--y: var(--rail);
		transform: translate(var(--x), var(--y)) rotate(var(--tilt));
		transition: transform 360ms cubic-bezier(0.22, 0.78, 0.21, 1);
		perspective: 700px;
	}
	[data-row='dealer'] {
		--y: calc(-1 * var(--rail));
	}
	[data-row='pile'] {
		--x: var(--edge);
		--y: 0px;
		pointer-events: none;
	}
	.paper,
	.lift {
		width: 100%;
		height: 100%;
	}
	.lift {
		transition: transform 180ms ease;
	}
	@media (hover: hover) {
		[data-row='player']:hover .lift {
			transform: translateY(-10px);
		}
	}
	.paper {
		transform-style: preserve-3d;
		transition: transform 320ms ease;
	}
	.paper.down {
		transform: rotateY(180deg);
	}
	.paper > * {
		position: absolute;
		inset: 0;
		backface-visibility: hidden;
	}
	.paper .back {
		transform: rotateY(180deg);
	}
	.front {
		background: white;
		color: #1b191a;
		display: grid;
		place-items: center;
		font-size: calc(var(--w) * 0.18);
		font-weight: 650;
		line-height: 0.9;
	}
	.front.red {
		color: #dc183c;
	}
	strong {
		font-size: calc(var(--w) * 0.53);
	}
	span {
		position: absolute;
		top: 6%;
		left: 7%;
		text-align: center;
	}
	span:last-child {
		inset: auto 7% 6% auto;
		transform: rotate(180deg);
	}
	@starting-style {
		.flight {
			transform: translateX(calc(-1 * var(--edge))) rotate(-9deg);
		}
		.paper {
			transform: rotateY(180deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.stock,
		.flight,
		.paper,
		.lift {
			transition: none;
		}
	}
</style>
