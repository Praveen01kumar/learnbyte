export interface ILazyTopicState {
  loaded: boolean;
  loading: boolean;
  error: boolean;
}

export type LazyBlockKind = 'mini-project' | 'exercises' | 'interview';
