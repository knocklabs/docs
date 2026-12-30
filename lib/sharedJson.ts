/**
 * JSON in which each repeated object is stored once.
 *
 * Dereferencing an OpenAPI spec copies a schema into every place that uses it,
 * so one resource's data can hold the same large schema a dozen times. Here
 * the copies become `{ $dup: index }` pointers into `shared`.
 */
export type SharedJson<T> = {
  root: unknown;
  shared: unknown[];
  // Only carries T for expandJson. Never set.
  __type?: T;
};

const POINTER_KEY = "$dup";
// Pointing at anything smaller would save little or nothing.
const MIN_LENGTH = 40;

type JsonNode = {
  value: unknown;
  length: number;
  uses: number;
  sharedIndex?: number;
};

const isObject = (value: unknown): value is object =>
  value !== null && typeof value === "object";

function mapValues(value: object, fn: (child: unknown) => unknown): unknown {
  if (Array.isArray(value)) return value.map(fn);
  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [key, fn(child)]),
  );
}

/** Takes JSON data: no cycles, and no values that JSON.stringify would change. */
export function shareJson<T>(data: T): SharedJson<T> {
  const nodes: JsonNode[] = [];
  const idsByContent = new Map<string, number>();

  // Give equal objects the same node. Children come first, so an object's
  // content only has to name its children's nodes, not repeat them.
  const collect = (value: unknown): unknown => {
    if (!isObject(value)) return value;
    if (POINTER_KEY in value) {
      throw new Error(`Can't share JSON that has a "${POINTER_KEY}" key`);
    }

    const withIds = mapValues(value, collect);
    const content = JSON.stringify(withIds);
    let id = idsByContent.get(content);
    if (id === undefined) {
      id = nodes.length;
      idsByContent.set(content, id);
      nodes.push({
        value: withIds,
        length: JSON.stringify(value).length,
        uses: 0,
      });
    }
    return { [POINTER_KEY]: id };
  };

  const rootPointer = collect(data);

  for (const { value } of nodes) {
    mapValues(value as object, (child) => {
      if (isObject(child)) nodes[child[POINTER_KEY]].uses++;
      return child;
    });
  }

  const shared: unknown[] = [];
  const write = (value: unknown): unknown => {
    if (!isObject(value)) return value;
    const node = nodes[value[POINTER_KEY]];
    if (node.uses < 2 || node.length < MIN_LENGTH) {
      return mapValues(node.value as object, write);
    }
    if (node.sharedIndex === undefined) {
      const content = mapValues(node.value as object, write);
      // Added after its children, so expandJson can go through in order.
      node.sharedIndex = shared.push(content) - 1;
    }
    return { [POINTER_KEY]: node.sharedIndex };
  };

  return { root: write(rootPointer), shared };
}

/** Repeated objects come back as one object, so don't change the result. */
export function expandJson<T>({ root, shared }: SharedJson<T>): T {
  const expanded: unknown[] = [];
  const expand = (value: unknown): unknown => {
    if (!isObject(value)) return value;
    if (POINTER_KEY in value) return expanded[value[POINTER_KEY] as number];
    return mapValues(value, expand);
  };
  for (const value of shared) expanded.push(expand(value));
  return expand(root) as T;
}
