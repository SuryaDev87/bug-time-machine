
export interface ErrorEvent {
  errorId: string;
  timestamp: string;

  service: string;
  environment: string;

  request: {
    method: string;
    url: string;
    headers: Record<string, string>;
    query: Record<string, unknown>;
    body?: unknown;
  };

  response: {
    statusCode: number;
    body?: unknown;
  };

  error: {
    name: string;
    message: string;
  };
}
