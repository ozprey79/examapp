import { error, fail, redirect } from '@sveltejs/kit';
import {
  getTopicPracticeAnswer,
  getTopicPracticeQuestions
} from '$lib/server/topicPractice.js';

function requireStudent(locals) {
  if (!locals.user) redirect(303, '/sign-in');
  if (locals.profile?.role !== 'student') redirect(303, '/admin');
}

function getSelection(url) {
  const topic = url.searchParams.get('topic')?.trim();
  const subtopic = url.searchParams.get('subtopic')?.trim() || null;
  const rawLimit = url.searchParams.get('limit') ?? '20';
  const limit = rawLimit === 'all' ? 'all' : Number(rawLimit);
  if (!topic || (limit !== 'all' && ![10, 20, 50].includes(limit))) {
    error(400, 'Choose a topic and a practice size of 10, 20, 50, or all matching questions.');
  }
  return { topic, subtopic, limit };
}

export async function load({ locals, url }) {
  requireStudent(locals);
  const selection = getSelection(url);
  const questions = await getTopicPracticeQuestions(selection);
  return { ...selection, questions };
}

export const actions = {
  answer: async ({ request, locals, url }) => {
    requireStudent(locals);
    const selection = getSelection(url);
    const form = await request.formData();
    const questionId = form.get('questionId');
    const rawAnswer = form.get('selectedAnswer');
    if (typeof questionId !== 'string' || !questionId.trim()
      || typeof rawAnswer !== 'string' || !/^\d+$/.test(rawAnswer)) {
      return fail(400, { message: 'Choose a valid answer.' });
    }

    const question = await getTopicPracticeAnswer(questionId, selection);
    if (!question) {
      return fail(404, { message: 'Question not found in the selected topic and subtopic.' });
    }
    const selectedAnswer = Number(rawAnswer);
    if (!Number.isSafeInteger(selectedAnswer) || selectedAnswer >= question.option_count) {
      return fail(400, { message: 'Choose a valid answer.' });
    }
    return {
      success: true,
      correct: selectedAnswer === question.correct_answer,
      correctAnswer: question.correct_answer,
      explanation: question.explanation
    };
  }
};
