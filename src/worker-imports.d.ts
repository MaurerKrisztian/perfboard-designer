// A module imported with `?worker` is bundled by Vite as a Web Worker of its own, and the import
// gives back that worker's constructor (features/autoroute.ts's autorouter).
declare module "*?worker" {
  const WorkerConstructor: new (options?: {name?: string}) => Worker;
  export default WorkerConstructor;
}

declare module "*.wasm?url" {
  const url: string;
  export default url;
}
