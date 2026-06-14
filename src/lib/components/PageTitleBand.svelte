<!-- Shared cinematic title band (Phase 3 D-05/D-06/D-07, UI-12).
     Large uppercase h1 over generous dark space + subtle neutral accent rule.
     No background imagery, no new tokens. Body content stays in the page's
     own narrow reading column below this band. -->
<script lang="ts">
  let { title }: { title: string } = $props();
</script>

<header class="py-12 md:py-16">
  <h1 class="text-3xl md:text-4xl font-bold uppercase tracking-wider">{title}</h1>
  <div class="mt-4 w-12 h-0.5 bg-white/20"></div>
</header>
