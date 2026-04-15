import { create } from 'zustand';
import { createNextAction, createProjectWithFirstAction, evaluateProjectStalled } from '../features/projects/projectEngine';
import { createFocusWindow } from '../features/focus/focusMode';
import { resolveBucketFromAnswers, SortingAnswers, SortingResolution } from '../features/sorting/sortingWizard';
import { Bucket, EnergyLevel, FocusSession, Item, Project } from '../types';

interface AppState {
  items: Item[];
  projects: Project[];
  quickDoneCount: number;
  focusSession?: FocusSession;
  inboxInput: string;
  setInboxInput: (value: string) => void;
  appendInboxLine: (value: string) => void;
  captureInboxLines: () => void;
  addInboxItems: (titles: string[]) => void;
  routeInboxItem: (itemId: string, answers: SortingAnswers) => SortingResolution;
  removeItem: (itemId: string) => void;
  setItemEnergyLevel: (itemId: string, energyLevel: EnergyLevel) => void;
  addProject: (title: string, outcome: string, firstAction: string) => void;
  completeTodayTask: (itemId: string, nextActionTitle?: string) => void;
  moveIncompleteByDays: (days: number) => void;
  startFocusSession: (hours?: number) => void;
  endFocusSession: () => void;
  runWeeklyStagnationReview: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  items: [],
  projects: [],
  quickDoneCount: 0,
  inboxInput: '',
  setInboxInput: (value) => set({ inboxInput: value }),
  appendInboxLine: (value) =>
    set((state) => ({
      inboxInput: state.inboxInput.trim().length ? `${state.inboxInput}\n${value}` : value,
    })),
  captureInboxLines: () => {
    const lines = get()
      .inboxInput.split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const now = new Date().toISOString();
    const newItems = lines.map((line, idx) => ({
      id: `inbox-${Date.now()}-${idx}`,
      title: line,
      bucket: 'inbox' as const,
      type: 'task' as const,
      status: 'active' as const,
      createdAt: now,
      focusLevel: 'normal' as const,
      energyLevel: 'Low Brain Power' as const,
    }));

    set((state) => ({ items: [...newItems, ...state.items], inboxInput: '' }));
  },
  addInboxItems: (titles) => {
    const now = new Date().toISOString();
    const newItems = titles.filter(Boolean).map((title, idx) => ({
      id: `inbox-${Date.now()}-${idx}`,
      title: title.trim(),
      bucket: 'inbox' as const,
      type: 'task' as const,
      status: 'active' as const,
      createdAt: now,
      focusLevel: 'normal' as const,
      energyLevel: 'Low Brain Power' as const,
    }));
    set((state) => ({ items: [...newItems, ...state.items] }));
  },
  routeInboxItem: (itemId, answers) => {
    const resolution = resolveBucketFromAnswers(answers);
    if (resolution === 'do_now') {
      set((state) => ({
        items: state.items.filter((item) => item.id !== itemId),
        quickDoneCount: state.quickDoneCount + 1,
      }));
      return resolution;
    }
    set((state) => ({
      items: state.items.map((item) =>
        item.id === itemId
          ? {
              ...item,
              bucket: resolution,
              type: resolution === 'reference' ? 'reference' : 'task',
            }
          : item,
      ),
    }));
    return resolution;
  },
  removeItem: (itemId) =>
    set((state) => ({
      items: state.items.filter((item) => item.id !== itemId),
    })),
  setItemEnergyLevel: (itemId, energyLevel) =>
    set((state) => ({
      items: state.items.map((item) => (item.id === itemId ? { ...item, energyLevel } : item)),
    })),
  addProject: (title, outcome, firstAction) => {
    const { project, firstActionItem } = createProjectWithFirstAction({
      title,
      outcome,
      firstAction,
    });
    set((state) => ({
      projects: [project, ...state.projects],
      items: [firstActionItem, ...state.items],
    }));
  },
  completeTodayTask: (itemId, nextActionTitle) => {
    const completedItem = get().items.find((item) => item.id === itemId);
    set((state) => ({
      items: state.items.map((item) =>
        item.id === itemId ? { ...item, status: 'completed' } : item,
      ),
    }));

    if (completedItem?.projectId && nextActionTitle?.trim()) {
      const nextAction = createNextAction(completedItem.projectId, nextActionTitle.trim());
      set((state) => ({
        items: [nextAction, ...state.items],
        projects: state.projects.map((project) =>
          project.id === completedItem.projectId
            ? { ...project, activeActionId: nextAction.id, isStalled: false }
            : project,
        ),
      }));
    }
  },
  moveIncompleteByDays: (days) => {
    const target = new Date();
    target.setDate(target.getDate() + days);
    const dueAt = target.toISOString();
    set((state) => ({
      items: state.items.map((item) =>
        item.status === 'active' ? { ...item, dueAt, bucket: item.bucket === 'inbox' ? 'today' : item.bucket } : item,
      ),
    }));
  },
  startFocusSession: (hours = 3) => set({ focusSession: createFocusWindow(hours) }),
  endFocusSession: () =>
    set((state) => ({
      focusSession: state.focusSession ? { ...state.focusSession, active: false } : undefined,
    })),
  runWeeklyStagnationReview: () => {
    const { projects, items } = get();
    set({
      projects: projects.map((project) => ({
        ...project,
        isStalled: evaluateProjectStalled(project, items),
      })),
    });
  },
}));
