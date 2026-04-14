import { Bucket } from '../../types';

export interface SortingAnswers {
  actionable: boolean;
  thisWeek: boolean;
  delegated: boolean;
  multiStep: boolean;
  doNow: boolean;
  hasTime: boolean;
}

export type SortingResolution = Bucket | 'do_now';

// GTD routing:
// - non-actionable -> reference
// - not this week -> someday
// - delegated -> waiting_for
// - multi-step -> projects
// - single-step and doable in 2-5 minutes -> do_now (skip bucket storage)
export function resolveBucketFromAnswers(answers: SortingAnswers): SortingResolution {
  if (!answers.actionable) {
    return 'reference';
  }
  if (!answers.thisWeek) {
    return 'someday';
  }
  if (answers.delegated) {
    return 'waiting_for';
  }
  if (answers.multiStep) {
    return 'projects';
  }
  if (answers.doNow) {
    return 'do_now';
  }
  if (answers.hasTime) {
    return 'calendar';
  }
  return 'today';
}
