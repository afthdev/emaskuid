import { asOptionalString, asString } from './jsonUtils';

/** A toko / price source (`/api/prices`). */
export interface PriceSource {
  readonly name: string;
  readonly displayName: string;
  readonly logo: string;
  readonly favicon?: string | null;
  readonly cover?: string | null;
  readonly url: string;
  readonly urlHomepage?: string | null;
}

export function priceSourceFromJson(json: Record<string, unknown>): PriceSource {
  const name = asString(json.name);
  return {
    name,
    displayName: asString(json.displayName, name),
    logo: asString(json.logo),
    favicon: asOptionalString(json.favicon),
    cover: asOptionalString(json.cover),
    url: asString(json.url),
    urlHomepage: asOptionalString(json.urlHomepage),
  };
}
