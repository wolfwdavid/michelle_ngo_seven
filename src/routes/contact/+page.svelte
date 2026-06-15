<!--
  _seven Phase 3 PAGE-04 (D-05/D-09): /contact page.

  Phase 3 restyle: the editorial header is now rendered through the shared
  <PageTitleBand /> (cinematic title band — large uppercase h1 over generous
  dark space + subtle accent rule, no imagery, no new tokens / UI-12). The
  page stays info-only — narrow reading column (max-w-2xl) + <ContactBlock />,
  with NO <form> (D-09; contact form Out of Scope, mailto: is the channel).

  Inherited decisions (still in force):
    D-03 — /contact stays as a real page (does NOT redirect, does NOT drop)
    D-37 — composition: title band / <ContactBlock /> (no intro paragraph, no form)
    D-32 — same shared <ContactBlock /> as /about and Footer column 1
-->
<script lang="ts">
  import ContactBlock from '$lib/components/ContactBlock.svelte';
  import PageTitleBand from '$lib/components/PageTitleBand.svelte';
</script>

<svelte:head>
  <title>Contact — Michelle Ngo</title>
  <meta name="description" content="Reach Michelle Ngo by email or phone." />
</svelte:head>

<!-- Phase 4 (04-05): single <main> landmark lives in +layout.svelte (D-05); use <div>
  here to avoid nested <main> (axe landmark-no-duplicate-main) when layout+page co-mount. -->
<div class="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
  <PageTitleBand title="Contact" />

  <div class="mt-10 md:mt-12">
    <ContactBlock />
  </div>
</div>
