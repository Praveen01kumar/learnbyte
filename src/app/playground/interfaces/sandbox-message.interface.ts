import { LogLevel } from '../enums/playground.enums';

export interface ISandboxLogMessage {
  type: 'log';
  level: LogLevel;
  text: string;
  partial?: boolean;
}

export interface ISandboxClearMessage {
  type: 'clear';
}

export interface ISandboxStatusMessage {
  type: 'status';
  state: 'running' | 'listening' | 'finished';
  code?: number;
  ms?: number;
  ports?: number[];
}

export interface ISandboxStdinWaitMessage {
  type: 'stdin-wait';
}

export interface ISandboxHeartbeatMessage {
  type: 'hb';
}

export interface ISandboxReadyMessage {
  type: 'ready';
}

export interface ISandboxHttpResponseMessage {
  type: 'http-response';
  id: number;
  status?: number;
  statusText?: string;
  headers?: Record<string, string>;
  body?: string;
  size?: number;
  ms?: number;
  error?: string;
}

export type SandboxMessage =
  | ISandboxLogMessage
  | ISandboxClearMessage
  | ISandboxStatusMessage
  | ISandboxStdinWaitMessage
  | ISandboxHeartbeatMessage
  | ISandboxReadyMessage
  | ISandboxHttpResponseMessage;

/** Messages from a preview iframe carry the page marker and the run they belong to. */
export interface IFrameEnvelope {
  __pg: true;
  runId: number;
  type: string;
}
