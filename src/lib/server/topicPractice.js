import { db } from '$lib/server/db.js';

// Imported m and s values are stored as module and topic respectively.
export async function getPracticeTopics() {
  const { rows } = await db.query(`
    SELECT btrim(module) AS topic, btrim(topic) AS subtopic,
      count(*)::int AS question_count
    FROM public.questions
    WHERE nullif(btrim(module), '') IS NOT NULL
      AND nullif(btrim(topic), '') IS NOT NULL
    GROUP BY btrim(module), btrim(topic)
    ORDER BY btrim(module), btrim(topic)
  `);

  const topics = new Map();
  for (const row of rows) {
    if (!topics.has(row.topic)) {
      topics.set(row.topic, { name: row.topic, questionCount: 0, subtopics: [] });
    }
    const topic = topics.get(row.topic);
    topic.questionCount += row.question_count;
    topic.subtopics.push({ name: row.subtopic, questionCount: row.question_count });
  }
  return [...topics.values()].sort((a, b) =>
    a.name.localeCompare(b.name, 'en', { numeric: true })
  );
}

export async function getTopicPracticeQuestions({ topic, subtopic, limit }) {
  const { rows } = await db.query(`
    SELECT id, module, topic, question_text, options,
      to_jsonb(q) ->> 'image_url' AS image_url,
      to_jsonb(q) ->> 'image_alt' AS image_alt
    FROM public.questions q
    WHERE btrim(module) = $1
      AND nullif(btrim(topic), '') IS NOT NULL
      AND ($2::text IS NULL OR btrim(topic) = $2)
    ORDER BY random()
    LIMIT $3
  `, [topic, subtopic, limit === 'all' ? null : limit]);
  return rows;
}

export async function getTopicPracticeAnswer(questionId, { topic, subtopic }) {
  const { rows } = await db.query(`
    SELECT correct_answer, explanation, jsonb_array_length(options) AS option_count
    FROM public.questions
    WHERE id = $1 AND btrim(module) = $2
      AND nullif(btrim(topic), '') IS NOT NULL
      AND ($3::text IS NULL OR btrim(topic) = $3)
  `, [questionId, topic, subtopic]);
  return rows[0] ?? null;
}
