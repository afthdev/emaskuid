import { asOptionalString, asString } from './jsonUtils';

/** Full article from `/api/news/investor-id/detail`. */
export interface NewsDetail {
  readonly title: string;
  readonly author: string;
  readonly publishedAt: string;
  readonly content: string;
  readonly cover?: string | null;
  readonly tags?: string | null;
}

export function newsDetailFromJson(json: Record<string, unknown>): NewsDetail {
  return {
    title: asString(json.title),
    author: asString(json.author),
    publishedAt: asString(json.publishedAt),
    content: asString(json.content),
    cover: asOptionalString(json.cover),
    tags: asOptionalString(json.tags),
  };
}
