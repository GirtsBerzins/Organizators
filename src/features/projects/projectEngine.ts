import { Item, Project } from '../../types';

export function createProjectWithFirstAction(input: {
  title: string;
  outcome: string;
  firstAction: string;
  now?: Date;
}): { project: Project; firstActionItem: Item } {
  const current = input.now ?? new Date();
  const projectId = `project-${current.getTime()}`;
  const actionId = `action-${current.getTime()}`;

  return {
    project: {
      id: projectId,
      title: input.title,
      outcome: input.outcome,
      firstAction: input.firstAction,
      activeActionId: actionId,
      isStalled: false,
      createdAt: current.toISOString(),
    },
    firstActionItem: {
      id: actionId,
      title: input.firstAction,
      bucket: 'today',
      type: 'project_action',
      status: 'active',
      projectId,
      createdAt: current.toISOString(),
      focusLevel: 'deep',
      energyLevel: 'High Brain Power',
    },
  };
}

export function createNextAction(projectId: string, title: string, now?: Date): Item {
  const current = now ?? new Date();
  return {
    id: `action-${current.getTime()}`,
    title,
    bucket: 'today',
    type: 'project_action',
    status: 'active',
    projectId,
    createdAt: current.toISOString(),
    focusLevel: 'deep',
    energyLevel: 'High Brain Power',
  };
}

export function evaluateProjectStalled(project: Project, items: Item[]): boolean {
  return !items.some(
    (item) =>
      item.projectId === project.id &&
      item.status === 'active' &&
      (item.bucket === 'today' || item.bucket === 'calendar'),
  );
}
