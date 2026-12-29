<script lang="ts">
	import { type PlayingCard, suitDetails } from './blackjack';

	let { card }: { card: PlayingCard } = $props();
	const suit = $derived(suitDetails(card.suit));
</script>

<span class="card-face" class:red={suit.red} aria-hidden="true">
	<span class="corner">
		<span class="rank">{card.rank}</span>
		<span class="pip">{suit.symbol}</span>
	</span>
	<span class="center">{suit.symbol}</span>
	<span class="corner bottom">
		<span class="rank">{card.rank}</span>
		<span class="pip">{suit.symbol}</span>
	</span>
</span>

<style>
	.card-face {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		width: 100%;
		height: 100%;
		padding: calc(var(--card-w) * 0.065);
		border: 1px solid rgb(0 0 0 / 0.1);
		border-radius: calc(var(--card-w) * 0.14);
		background: #fff;
		box-shadow: 0 6px 16px -6px rgb(0 0 0 / 0.35);
		color: #171717;
		font-weight: 600;
		line-height: 1;
	}

	.card-face.red {
		color: #e11d48;
	}

	.corner {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}

	.corner.bottom {
		transform: rotate(180deg);
	}

	.rank {
		font-size: calc(var(--card-w) * 0.167);
		letter-spacing: -0.02em;
	}

	.pip {
		font-size: calc(var(--card-w) * 0.143);
		line-height: 1.1;
	}

	.center {
		align-self: center;
		font-size: calc(var(--card-w) * 0.357);
		line-height: 1;
	}
</style>
