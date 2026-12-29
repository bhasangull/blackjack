<script lang="ts" generics="Card extends TableCard">
	import type { Snippet } from 'svelte';
	import { onDestroy } from 'svelte';
	import type { Pose, TableCard } from './table';

	interface Props {
		card: Card;
		pose: Pose;
		width: number;
		height: number;
		instant: boolean;
		decorative: boolean;
		hoverable: boolean;
		face: Snippet<[Card]>;
		back?: Snippet<[]>;
		onhover?: (id: string, isActive: boolean) => void;
	}

	let { card, pose, width, height, instant, decorative, hoverable, face, back, onhover }: Props =
		$props();

	let frame = $state<HTMLDivElement>();
	let running: Animation | undefined;
	let last = '';

	$effect(() => {
		if (!frame) return;
		const next = `translate3d(${pose.x}px, ${pose.y}px, 0) rotate(${pose.rotate}deg)`;
		if (last === next && !instant) return;

		// An interrupted move starts at the visible position. The underlying
		// transform always matches the latest layout, including on resize.
		const from = last && !instant ? getComputedStyle(frame).transform : undefined;
		running?.cancel();
		frame.style.transform = next;
		last = next;
		running = from
			? frame.animate([{ transform: from }, { transform: next }], {
					duration: 500,
					easing: 'cubic-bezier(0.22, 0.72, 0.2, 1)',
				})
			: undefined;
	});

	onDestroy(() => running?.cancel());
</script>

<div
	bind:this={frame}
	class="card-frame"
	style:width={`${width}px`}
	style:height={`${height}px`}
	style:z-index={pose.z}
	style:--card-w={`${width}px`}
	aria-hidden={decorative ? 'true' : undefined}
	onpointerenter={(event) => {
		if (hoverable && event.pointerType === 'mouse') onhover?.(card.id, true);
	}}
	onpointerleave={() => {
		if (hoverable) onhover?.(card.id, false);
	}}
>
	<div class="flip" style:transform={`rotateY(${pose.faceDown ? 180 : 0}deg)`}>
		<div class="side front">
			{@render face(card)}
		</div>
		<div class="side back">
			{#if back}
				{@render back()}
			{:else}
				<span class="default-back"></span>
			{/if}
		</div>
	</div>
</div>

<style>
	.card-frame {
		position: absolute;
		top: 0;
		left: 0;
	}

	.flip {
		width: 100%;
		height: 100%;
		transform-style: preserve-3d;
		transition: transform 520ms cubic-bezier(0.2, 0.8, 0.2, 1);
	}

	.side {
		position: absolute;
		inset: 0;
		overflow: hidden;
		backface-visibility: hidden;
		border-radius: calc(var(--card-w) * 0.14);
	}

	.back {
		transform: rotateY(180deg);
	}

	.default-back {
		display: block;
		width: 100%;
		height: 100%;
		border: 1px solid var(--border);
		border-radius: calc(var(--card-w) * 0.14);
		background: repeating-linear-gradient(45deg, var(--muted) 0 6px, var(--bg) 6px 12px);
	}

	@media (prefers-reduced-motion: reduce) {
		.flip {
			transition: none;
		}
	}
</style>
