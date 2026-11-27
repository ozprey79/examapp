<script>
  let {
    questions,
    currentIndex,
    answers,
    results,
    disabled = false,
    onNavigate
  } = $props();

  const checkedCount = $derived(questions.filter((question) => results[question.id]).length);

  function status(questionId) {
    if (results[questionId]) return results[questionId].correct ? 'correct' : 'incorrect';
    return answers[questionId] !== undefined ? 'selected' : 'unanswered';
  }
</script>

<details class="question-navigator" open>
  <summary>
    <span>Question navigator</span>
    <span class="progress" aria-live="polite">{checkedCount} / {questions.length} checked</span>
  </summary>

  <nav class="question-grid" aria-label="Practice questions">
    {#each questions as question, index (question.id)}
      {@const state = status(question.id)}
      <button
        type="button"
        class={state}
        class:current={currentIndex === index}
        aria-label={`Question ${index + 1}, ${state}`}
        aria-current={currentIndex === index ? 'step' : undefined}
        title={`Question ${index + 1} · ${state}`}
        {disabled}
        onclick={() => onNavigate(index)}
      >
        {index + 1}
      </button>
    {/each}
  </nav>

  <p class="legend">
    <span><i class="current-key" aria-hidden="true"></i>Current</span>
    <span><i class="selected" aria-hidden="true"></i>Selected</span>
    <span><i class="correct" aria-hidden="true"></i>Correct</span>
    <span><i class="incorrect" aria-hidden="true"></i>Incorrect</span>
    <span><i aria-hidden="true"></i>Unanswered</span>
  </p>
</details>

<style>
  .question-navigator {
    border: 1px solid var(--border-soft);
    border-radius: var(--radius);
    padding: var(--space-3) var(--space-4);
    background: var(--surface-strong);
  }

  summary {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-4);
    cursor: pointer;
    font-family: var(--font-ui);
    font-size: .85rem;
    font-weight: 600;
    list-style: none;
  }

  summary::before { content: '−'; color: var(--primary); }
  details:not([open]) summary::before { content: '+'; }
  summary::-webkit-details-marker { display: none; }

  .progress {
    margin-left: auto;
    color: var(--text-muted);
    font-weight: 400;
    font-variant-numeric: tabular-nums;
  }

  .question-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(36px, 1fr));
    gap: 7px;
    max-height: 176px;
    overflow-y: auto;
    padding: 3px;
    margin: var(--space-3) -3px 0;
    scrollbar-width: thin;
  }

  button, .legend i {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
  }

  button {
    min-height: 36px;
    padding: 0 3px;
    color: var(--text);
    font: inherit;
    font-size: .8rem;
    font-variant-numeric: tabular-nums;
  }

  button:hover:not(:disabled) { border-color: var(--primary); }
  button:disabled { opacity: .5; cursor: wait; }

  .selected, .legend i.selected {
    background: color-mix(in srgb, var(--primary) 15%, var(--surface));
    border-color: var(--primary);
  }

  .correct, .legend i.correct {
    background: color-mix(in srgb, var(--success) 15%, var(--surface));
    border-color: var(--success);
    color: var(--success);
  }

  .incorrect, .legend i.incorrect {
    background: color-mix(in srgb, var(--danger) 15%, var(--surface));
    border-color: var(--danger);
    color: var(--danger);
  }

  button.current {
    outline: 2px solid var(--primary);
    outline-offset: 1px;
    font-weight: 700;
  }

  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-4);
    margin: var(--space-3) 0 0;
    color: var(--text-muted);
    font-size: .72rem;
  }

  .legend span { display: inline-flex; align-items: center; gap: 5px; }
  .legend i { display: inline-block; width: 9px; height: 9px; }
  .legend .current-key { outline: 1px solid var(--primary); outline-offset: 1px; }
</style>
