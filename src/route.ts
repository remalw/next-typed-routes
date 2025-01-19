type ExtractParams<S extends string> =
  S extends `${string}[${infer P}]${infer Rest}`
    ? P extends `...${infer R}`
      ? { [K in R]: string[] } & ExtractParams<Rest>
      : { [K in P]: string } & ExtractParams<Rest>
    : Record<never, never>;

export function route<S extends string>(
  pattern: S,
  params: ExtractParams<S>,
): string {
  let result: string = pattern;
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      result = result.replace(`[...${key}]`, value.join('/'));
    } else {
      result = result.replace(`[${key}]`, String(value));
    }
  }
  return result;
}
