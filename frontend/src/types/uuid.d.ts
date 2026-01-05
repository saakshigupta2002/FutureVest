declare module 'uuid' {
  export function v1(): string;
  export function v1(options: { node?: number[] | Buffer; clockseq?: number; msecs?: number | Date; nsecs?: number }): string;

  export function v3(name: string | Buffer, namespace: string | Buffer): string;

  export function v4(): string;
  export function v4(options: { random?: number[] | Buffer; rng?: () => number[] | Buffer }): string;

  export function v5(name: string | Buffer, namespace: string | Buffer): string;

  export function parse(uuid: string): Buffer;
  export function unparse(buffer: Buffer | number[], offset?: number): string;
} 