/** Thrown when an API request fails; `message` is user-presentable. */
export class ApiException extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ApiException';
  }
}
