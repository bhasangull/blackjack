<span class="card-back" aria-hidden="true">
	<span class="pattern"></span>
</span>

<style>
	.card-back {
		display: block;
		width: 100%;
		height: 100%;
		padding: calc(var(--card-w) * 0.018);
		border: 1px solid rgb(255 255 255 / 0.2);
		border-radius: calc(var(--card-w) * 0.14);
		background: #262626;
		box-shadow: 0 6px 16px -6px rgb(0 0 0 / 0.35);
	}

	.pattern {
		display: block;
		width: 100%;
		height: 100%;
		border: 1px solid rgb(255 255 255 / 0.25);
		border-radius: calc(var(--card-w) * 0.115);
		background: repeating-linear-gradient(
			45deg,
			rgb(255 255 255 / 0.12) 0 5px,
			transparent 5px 10px
		);
	}
</style>
