/** Static app-wide configuration. */
export const AppConfig = {
  appName: 'EmasKu',
  apiBase: 'https://logam-mulia-api.iamutaki.workers.dev',
  apiDocsUrl: 'https://logam-mulia-api.iamutaki.workers.dev/api/docs',
  apiRepoUrl: 'https://github.com/iamutaki/logam-mulia-api',
  /** Material type used as the default reference for portfolio valuation. */
  defaultMaterial: 'gold',
} as const;
