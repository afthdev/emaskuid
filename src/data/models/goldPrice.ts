import {
  asDouble,
  asOptionalString,
  asPositiveOrNull,
  asString,
} from './jsonUtils';

/** One price row from `/api/prices/:source` or its `/history`. */
export interface GoldPrice {
  readonly source: string;
  readonly material: string;
  readonly materialType: string;
  readonly weight: number;
  readonly weightUnit: string;
  readonly sellPrice: number | null;
  readonly buybackPrice: number | null;
  readonly currency: string;
  readonly recordedDate: string;
  readonly createdAt?: string | null;
  readonly displayName: string;
  readonly favicon?: string | null;
  readonly urlHomepage?: string | null;
}

export function isGoldMaterial(price: Pick<GoldPrice, 'material'>): boolean {
  return price.material.toLowerCase() === 'gold';
}

/** Round-trip cost when buying then selling back to the same toko. */
export function goldPriceSpread(
  price: Pick<GoldPrice, 'sellPrice' | 'buybackPrice'>,
): number | null {
  if (price.sellPrice == null || price.buybackPrice == null) return null;
  return price.sellPrice - price.buybackPrice;
}

export function goldPriceFromJson(json: Record<string, unknown>): GoldPrice {
  return {
    source: asString(json.source),
    material: asString(json.material, 'gold'),
    materialType: asString(json.materialType),
    weight: asDouble(json.weight),
    weightUnit: asString(json.weightUnit, 'gr'),
    sellPrice: asPositiveOrNull(json.sellPrice),
    buybackPrice: asPositiveOrNull(json.buybackPrice),
    currency: asString(json.currency, 'IDR'),
    recordedDate: asString(json.recordedDate),
    createdAt: asOptionalString(json.createdAt),
    displayName: asString(json.displayName),
    favicon: asOptionalString(json.favicon),
    urlHomepage: asOptionalString(json.urlHomepage),
  };
}
