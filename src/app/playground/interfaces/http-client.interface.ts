export interface IHttpRequestSpec {
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string;
}

export interface IHttpResponseView {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  size: number;
  ms: number;
}

export interface IHttpHistoryItem {
  id: number;
  spec: IHttpRequestSpec;
  status: number | null;
  error: string | null;
  ms: number;
}
