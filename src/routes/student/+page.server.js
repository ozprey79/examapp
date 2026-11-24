// src/routes/student/+page.server.js

import { redirect } from '@sveltejs/kit';

import {
  getStudentDashboardSummary
} from '$lib/server/attempts.js';

import {
  getAvailableTests
} from '$lib/server/questions.js';

import {
  getDueLeitnerQuestions,
  getLeitnerVisualization
} from '$lib/server/leitner.js';

import {
  getSavedQuestions
} from '$lib/server/savedQuestions.js';

import { getPracticeTopics } from '$lib/server/topicPractice.js';


export async function load({
  locals,
  url
}) {
  if (!locals.user) {
    redirect(
      303,
      '/sign-in'
    );
  }


  if (
    locals.profile?.role !==
    'student'
  ) {
    redirect(
      303,
      '/admin'
    );
  }


  const userId =
    locals.user.id;


  const [
    progress,
    tests,
    dueQuestions,
    leitnerVisualization,
    savedQuestions,
    practiceTopics
  ] =
    await Promise.all([
      getStudentDashboardSummary(
        userId
      ),

      getAvailableTests(
        userId
      ),

      getDueLeitnerQuestions(
        userId
      ),

      getLeitnerVisualization(
        userId
      ),

      getSavedQuestions(
        userId
      ),

      getPracticeTopics()
    ]);


  return {
    user:
      locals.user,

    profile:
      locals.profile,

    progress,

    tests,

    leitnerVisualization,

    savedQuestions,

    practiceTopics,
    section: url.searchParams.get('section') === 'topics' ? 'topics' : 'tests',

    savedCount:
      savedQuestions.length,

    revision: {
      dueCount:
        dueQuestions.length
    }
  };
}
