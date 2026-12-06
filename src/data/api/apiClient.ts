import { AppConfig } from '../../core/config/appConfig';
import {
  goldPriceFromJson,
  isRecord,
  newsDetailFromJson,
  newsItemFromJson,
  priceSourceFromJson,
  type GoldPrice,
  type HistoryPage,
  type NewsDetail,
  type NewsItem,
  type PriceSource,
} from '../models';
import { ApiException } from './apiException';

export type FetchFn = (
  input: string,
  init?: RequestInit,
) => Promise<Response>;

export interface ApiClientOptions {
  baseUrl?: string;
  fetchFn?: FetchFn;
  timeoutMs?: number;
}

/** Thin wrapper over the Logam Mulia API. */
export class ApiClient {
  private readonly baseUrl: string;
  private readonly fetchFn: FetchFn;
  private readonly timeoutMs: number;

  constructor(options: ApiClientOptions = {}) {
    this.baseUrl = (options.baseUrl ?? AppConfig.apiBase).replace(/\/+$/, '');
    this.fetchFn =
      options.fetchFn ?? ((input, init) => globalThis.fetch(input, init));
    this.timeoutMs = options.timeoutMs ?? 25_000;
  }

  private async get(
    path: string,
    query?: Record<string, string | number | undefined>,
  ): Promise<Record<string, unknown>> {
    const url = new URL(`${this.baseUrl}${path}`);
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined) {
          url.searchParams.set(k, String(v));
        }
      }
    }

    const controller = new AbortController();
    const timer = globalThis.setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await this.fetchFn(url.toString(), {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
        signal: controller.signal,
      });

      if (response.status >= 500) {
        throw new ApiException('Terjadi kesalahan saat menghubungi server.');
      }

      let body: unknown;
      try {
        body = await response.json();
      } catch {
        throw new ApiException(`Format respons tidak dikenal dari ${path}`);
      }

      if (!isRecord(body)) {
        throw new ApiException(`Format respons tidak dikenal dari ${path}`);
      }

      if (body.success === false) {
        const errText =
          typeof body.error === 'string' && body.error.trim().length > 0
            ? body.error
            : 'Permintaan gagal';
        throw new ApiException(errText);
      }

      return body;
    } catch (err) {
      if (err instanceof ApiException) {
        throw err;
      }
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw new ApiException('Koneksi ke server habis waktu. Coba lagi.');
      }
      if (err instanceof TypeError) {
        throw new ApiException(
          'Tidak dapat terhubung ke server. Periksa internet Anda.',
        );
      }
      throw new ApiException('Terjadi kesalahan saat menghubungi server.');
    } finally {
      globalThis.clearTimeout(timer);
    }
  }

  /** `GET /health` */
  async health(): Promise<boolean> {
    const body = await this.get('/health');
    return body.status === 'healthy';
  }

  /** `GET /api/prices` */
  async sources(): Promise<PriceSource[]> {
    const body = await this.get('/api/prices');
    const list = Array.isArray(body.data) ? body.data : [];
    return list.filter(isRecord).map(priceSourceFromJson);
  }

  /** `GET /api/prices/:source` */
  async prices(
    source: string,
    options?: { refresh?: boolean },
  ): Promise<GoldPrice[]> {
    const body = await this.get(
      `/api/prices/${encodeURIComponent(source)}`,
      options?.refresh ? { refresh: 'true' } : undefined,
    );
    const list = Array.isArray(body.data) ? body.data : [];
    return list.filter(isRecord).map(goldPriceFromJson);
  }

  /** `GET /api/prices/:source/history` */
  async history(
    source: string,
    options: {
      page?: number;
      length?: number;
      weight?: number;
      material?: string;
      materialType?: string;
    } = {},
  ): Promise<HistoryPage> {
    const page = options.page ?? 1;
    const length = options.length ?? 100;
    const body = await this.get(
      `/api/prices/${encodeURIComponent(source)}/history`,
      {
        page,
        length,
        weight: options.weight,
        material: options.material,
        materialType: options.materialType,
      },
    );
    const list = Array.isArray(body.data) ? body.data : [];
    const pagination = isRecord(body.pagination) ? body.pagination : {};
    return {
      items: list.filter(isRecord).map(goldPriceFromJson),
      page:
        typeof pagination.page === 'number'
          ? Math.trunc(pagination.page)
          : page,
      totalPages:
        typeof pagination.totalPages === 'number'
          ? Math.trunc(pagination.totalPages)
          : 1,
    };
  }

  /** `GET /api/news/investor-id` */
  async news(): Promise<NewsItem[]> {
    const body = await this.get('/api/news/investor-id');
    const list = Array.isArray(body.data) ? body.data : [];
    return list.filter(isRecord).map(newsItemFromJson);
  }

  /** `GET /api/news/investor-id/detail?url=` */
  async newsDetail(url: string): Promise<NewsDetail> {
    const body = await this.get('/api/news/investor-id/detail', { url });
    if (!isRecord(body.data)) {
      throw new ApiException('Detail berita tidak tersedia.');
    }
    return newsDetailFromJson(body.data);
  }
}
