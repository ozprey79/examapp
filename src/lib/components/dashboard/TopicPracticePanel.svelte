<script>
  let { topics = [] } = $props();

  let selectedTopic = $state('');
  let selectedSubtopic = $state('');
  let limit = $state(20);

  const topic = $derived(topics.find((item) => item.name === selectedTopic));
  const subtopics = $derived(topic?.subtopics ?? []);
  const questionCount = $derived(selectedSubtopic
    ? subtopics.find((item) => item.name === selectedSubtopic)?.questionCount ?? 0
    : topic?.questionCount ?? 0);
  const practiceCount = $derived(limit === 'all' ? questionCount : Math.min(limit, questionCount));
  const totalQuestions = $derived(topics.reduce((sum, item) => sum + item.questionCount, 0));
</script>

<header class="topic-heading">
  <div>
    <p class="eyebrow">Focused practice</p>
    <h2>Choose your topic</h2>
    <p class="intro">Pick a topic and subtopic to practise questions from across the question bank.</p>
  </div>
  <p class="bank-count"><strong>{totalQuestions.toLocaleString()}</strong> questions · {topics.length} topics</p>
</header>

{#if topics.length === 0}
  <div class="empty-state">
    <strong>No topics available yet.</strong>
    <p>Questions with a topic and subtopic will appear here when they are added.</p>
  </div>
{:else}
  <form action="/student/topic-practice" method="GET">
    <div class="selectors">
      <label>
        <span>01 · Topic</span>
        <select name="topic" required bind:value={selectedTopic} onchange={() => selectedSubtopic = ''}>
          <option value="" disabled>Choose a topic</option>
          {#each topics as item (item.name)}
            <option value={item.name}>{item.name} ({item.questionCount})</option>
          {/each}
        </select>
      </label>

      <label>
        <span>02 · Subtopic</span>
        <select name="subtopic" bind:value={selectedSubtopic} disabled={!topic}>
          <option value="">{topic ? 'All subtopics' : 'Choose a topic first'}</option>
          {#each subtopics as item (item.name)}
            <option value={item.name}>{item.name} ({item.questionCount})</option>
          {/each}
        </select>
      </label>

      <label>
        <span>03 · Practice size</span>
        <select name="limit" bind:value={limit}>
          <option value={10}>Up to 10 questions</option>
          <option value={20}>Up to 20 questions</option>
          <option value={50}>Up to 50 questions</option>
          <option value="all">All matching questions{topic ? ` (${questionCount})` : ''}</option>
        </select>
      </label>
    </div>

    <div class="practice-footer">
      <p aria-live="polite">
        {#if topic}
          <strong>{questionCount.toLocaleString()}</strong> matching question{questionCount === 1 ? '' : 's'}
          <span> · {practiceCount} in this practice</span>
        {:else}
          Choose a topic to see available questions.
        {/if}
      </p>
      <button type="submit" disabled={questionCount === 0}>Start practice <span aria-hidden="true">→</span></button>
    </div>
  </form>
{/if}

<style>
  .topic-heading {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--space-5);
    margin-bottom: var(--space-6);
  }

  h2, p { margin: 0; }

  .eyebrow, label > span {
    font-size: var(--type-label-size);
    text-transform: uppercase;
    letter-spacing: var(--label-letter-spacing);
    color: var(--text-muted);
  }

  h2 {
    margin-top: var(--space-2);
    font-size: clamp(1.4rem, 3vw, 2rem);
  }

  .intro {
    max-width: 52ch;
    margin-top: var(--space-3);
    color: var(--text-muted);
    line-height: 1.6;
  }

  .bank-count {
    color: var(--text-muted);
    white-space: nowrap;
    font-size: .875rem;
  }

  .bank-count strong { color: var(--primary); }

  .selectors {
    display: grid;
    grid-template-columns: 1fr 1fr minmax(170px, .6fr);
    gap: var(--space-5);
  }

  label {
    display: grid;
    gap: var(--space-3);
    min-width: 0;
  }

  select {
    width: 100%;
    min-height: 52px;
    padding: var(--space-3);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--text);
    font: inherit;
    text-overflow: ellipsis;
  }

  select:disabled {
    opacity: .5;
    cursor: not-allowed;
  }

  .practice-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--space-4);
    margin-top: var(--space-6);
    padding-top: var(--space-5);
    border-top: 1px solid var(--border);
  }

  .practice-footer p {
    color: var(--text-muted);
    line-height: 1.6;
  }

  .practice-footer strong { color: var(--text); }

  button {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-6);
    padding: var(--space-3) var(--space-5);
    border: 1px solid var(--primary);
    border-radius: var(--radius);
    background: var(--primary);
    color: var(--primary-text);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
    min-height: 48px;
  }

  button:hover:not(:disabled) { background: var(--primary-hover); }

  button:disabled {
    opacity: .4;
    cursor: not-allowed;
  }

  .empty-state { padding: var(--space-6) 0; }

  .empty-state p {
    margin-top: var(--space-3);
    color: var(--text-muted);
  }

  @media (max-width: 900px) {
    .selectors { grid-template-columns: 1fr 1fr; }
    label:last-child { grid-column: 1 / -1; }
  }

  @media (max-width: 600px) {
    .topic-heading { flex-direction: column; }
    .selectors { grid-template-columns: 1fr; }
    .practice-footer { align-items: stretch; flex-direction: column; }
    .practice-footer span { display: block; }
  }
</style>
