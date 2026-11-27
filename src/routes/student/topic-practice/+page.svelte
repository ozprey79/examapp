<script>
  import RevisionQuestionPlayer from '$lib/components/revision/RevisionQuestionPlayer.svelte';

  let { data } = $props();
  const backHref = '/student?section=topics';
  const answerAction = $derived(`?${new URLSearchParams({
    '/answer': '',
    topic: data.topic,
    ...(data.subtopic ? { subtopic: data.subtopic } : {}),
    limit: String(data.limit)
  })}`);
</script>

<svelte:head>
  <title>{data.topic} · Topic practice</title>
</svelte:head>

{#key data.questions.map((question) => question.id).join(',')}
  <RevisionQuestionPlayer
    questions={data.questions}
    title={data.subtopic ?? data.topic}
    eyebrow={data.subtopic ? `Topic practice · ${data.topic}` : 'Topic practice · All subtopics'}
    {backHref}
    {answerAction}
    showNavigator
    exitLabel="Choose another topic"
    completeTitle="Topic practice complete"
    completeLabel="Choose another topic"
    finishLabel="Finish practice"
    emptyMessage="No questions match this topic and subtopic. Choose another combination to practice."
  />
{/key}
