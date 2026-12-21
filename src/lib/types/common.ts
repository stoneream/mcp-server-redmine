// APIレスポンスの型
export interface RedmineApiResponse<T> {
  offset?: number;
  limit?: number;
  total_count?: number;
  [key: string]: T | T[] | number | undefined;
}

export interface RedmineErrorResponse {
  errors: string[];
}
