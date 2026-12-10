<script>
	import { Select } from 'bits-ui';
	import Check from 'phosphor-svelte/lib/Check';
	import CaretUpDown from 'phosphor-svelte/lib/CaretUpDown';
	import CaretUp from 'phosphor-svelte/lib/CaretUp';
	import CaretDown from 'phosphor-svelte/lib/CaretDown';
	import { twMerge } from 'tailwind-merge';

	let {
		value = $bindable(),
		items,
		contentProps,
		placeholder,
		classTrigger,
		classContent,
		type = 'single',
		id,
		onValueChange,
		...rootProps
	} = $props();

	const selectedLabel = $derived(items.find((item) => String(item.value) === String(value))?.label);
</script>


<Select.Root 
	bind:value
	{type}
	{id}
	{onValueChange}
	{...rootProps}
>
	<Select.Trigger
		title={selectedLabel ? selectedLabel : placeholder}
		class={twMerge(
			'group h-8 px-2 cursor-pointer text-muted-foreground border-border bg-background hover:bg-primary hover:text-primary-foreground inline-flex w-auto max-w-full min-w-0 items-center gap-1.5 overflow-hidden rounded border transition-colors select-none',
			classTrigger
		)}
	>
		<span class="min-w-0 flex-1 truncate text-left">
			{selectedLabel ? selectedLabel : placeholder}
		</span>
		<CaretUpDown class="text-muted-foreground group-hover:text-primary-foreground ml-auto size-5 shrink-0 transition-colors" />
	</Select.Trigger>
	<Select.Portal>
		<Select.Content
			class={twMerge(
				"mt-2 border-border cursor-pointer bg-background z-50 flex w-[180px] min-w-[var(--bits-select-anchor-width)] max-w-[calc(100vw-2rem)] max-h-[min(20rem,var(--bits-select-content-available-height))] flex-col overflow-hidden rounded border shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
				classContent
			)}
			{...contentProps}
		>
			<Select.ScrollUpButton
				class="flex w-full cursor-pointer items-center justify-center border-b border-border/60 bg-background py-1 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
			>
				<CaretUp class="size-4" weight="bold" />
			</Select.ScrollUpButton>
			<Select.Viewport class="min-h-0 flex-1 py-1">
				{#each items as { value, label, disabled } (value)}
					<Select.Item 
						class="min-h-8 flex justify-between items-center gap-2 px-2 py-1.5 text-foreground outline-none hover:bg-primary hover:text-primary-foreground data-[highlighted]:bg-primary data-[highlighted]:text-primary-foreground data-[disabled]:text-muted-foreground data-[disabled]:pointer-events-none"
						{value} 
						{label} 
						{disabled}
					>
						{#snippet children({ selected })}
							<span class="min-w-0 flex-1 text-left leading-snug break-words">
								{label}
							</span>
							{#if selected}
								<Check aria-label="check" class="size-4 shrink-0" />
							{/if}
						{/snippet}
					</Select.Item>
				{/each}
			</Select.Viewport>
			<Select.ScrollDownButton
				class="flex w-full cursor-pointer items-center justify-center border-t border-border/60 bg-background py-1 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
			>
				<CaretDown class="size-4" weight="bold" />
			</Select.ScrollDownButton>
		</Select.Content>
	</Select.Portal>
</Select.Root>
