import { asOptionalString, asString } from './jsonUtils';

/** A news row from `/api/news/investor-id`. */
export interface NewsItem {
  readonly title: string;
  readonly url: string;
  readonly publishedAt: string;
  readonly summary: string;
  readonly category: string;
  readonly displayName: string;
  readonly logo?: string | null;
  readonly cover?: string | null;
  readonly urlHomepage?: string | null;
}

export function newsItemFromJson(json: Record<string, unknown>): NewsItem {
  return {
    title: asString(json.title),
    url: asString(json.url),
    publishedAt: asString(json.publishedAt),
    summary: asString(json.summary),
    category: asString(json.category),
    displayName: asString(json.displayName, 'Investor.id'),
    logo: asOptionalString(json.logo),
    cover: asOptionalString(json.cover),
    urlHomepage: asOptionalString(json.urlHomepage),
  };
}
