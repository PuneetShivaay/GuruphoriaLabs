import { simulateCart } from "./cart";
import { compile, LessonError, type Update, type Expression } from "./compile";
import { effectRuntime } from "./effects";
import {
  checkRequest,
  failure,
  limits,
  type Position,
  type PreviewElement,
  type Request,
  type Result,
  type Scalar,
  type TraceEvent,
  type StateSnapshot,
} from "./model";

type Environment = Map<string, Value>;
function equalProps(previous: Environment | undefined, props: Environment) {
  if (!previous || previous.size !== props.size) return false;
  for (const [key, value] of props)
    if (!previous.has(key) || !Object.is(previous.get(key), value))
      return false;
  return true;
}
type Handler = {
  kind: "handler";
  at: Position;
  body: Expression;
  updates: Update[];
  environment: Environment;
  snapshot: StateSnapshot;
  setters: Map<string, string>;
};
type ElementValue = {
  kind: "element";
  tag: string;
  props: Environment;
  children: Value[];
  at: Position;
};
type Value = Scalar | Handler | ElementValue | Value[];

function scalar(value: Value, at: Position): Scalar {
  if (value !== null && typeof value === "object")
    throw new LessonError(
      "unsupported",
      "Use text, a number or a boolean here.",
      at,
    );
  return value;
}

function execute(request: Request): Result {
  const components = compile(request.source);
  const handlers: Handler[] = [];
  const trace: TraceEvent[] = [];
  let traceSize = 0;
  function record(event: TraceEvent) {
    traceSize += JSON.stringify(event).length;
    if (traceSize > limits.traceCharacters)
      throw new LessonError(
        "limit",
        "Shorten the replay or reduce preview size.",
        event.at,
      );
    trace.push(event);
  }
  type Instance = { snapshot: StateSnapshot; setters: Map<string, string> };
  const owners = new WeakMap<Environment, Instance>();
  // Reuse ancestors and unrelated siblings when only a child scheduled work.
  let dirtyRoot: string | undefined;
  const outputs = new Map<string, Value>();
  const effects = effectRuntime(record, request.strictEffects === true);
  const memoProps = new Map<string, Environment>();
  const reused = new Set<string>();
  const effectOrder: string[] = [];
  let committed = new Map<string, StateSnapshot>();
  let rendering = new Map<string, StateSnapshot>();
  let steps = 0,
    elements = 0,
    characters = 0;
  function charge(at: Position, depth: number) {
    if (++steps > limits.steps || depth > limits.callDepth)
      throw new LessonError("limit", "Reduce nesting or repeated work.", at);
  }
  function account(value: Scalar, at: Position) {
    if (typeof value === "number" && !Number.isFinite(value))
      throw new LessonError("limit", "Use smaller numbers.", at);
    if (typeof value === "string") characters += value.length;
    if (characters > limits.outputCharacters)
      throw new LessonError(
        "limit",
        "Reduce the amount of generated text.",
        at,
      );
    return value;
  }
  function evaluate(
    node: Expression,
    environment: Environment,
    depth: number,
  ): Value {
    const { at } = node;
    charge(at, depth);
    const read = (next: Expression) => evaluate(next, environment, depth + 1);
    switch (node.kind) {
      case "value":
        return node.value;
      case "read":
        return environment.get(node.name) ?? null;
      case "handler":
        return { ...node, environment, ...owners.get(environment)! };
      case "conditional":
        return read(scalar(read(node.test), at) ? node.yes : node.no);
      case "binary": {
        const left = scalar(read(node.left), at);
        if (node.operator === "&&") return left ? read(node.right) : left;
        if (node.operator === "||") return left || read(node.right);
        const right = scalar(read(node.right), at);
        if (node.operator === "===") return left === right;
        if (node.operator === "!==") return left !== right;
        if (
          node.operator === "+" &&
          (typeof left === "string" || typeof right === "string")
        )
          return account(String(left) + String(right), at);
        if (typeof left !== "number" || typeof right !== "number")
          throw new LessonError(
            "unsupported",
            "Use numbers for arithmetic.",
            at,
          );
        return account(
          node.operator === "+"
            ? left + right
            : node.operator === "-"
              ? left - right
              : left * right,
          at,
        );
      }
      case "element": {
        const props: Environment = new Map();
        for (const [name, expression] of node.props)
          props.set(name, read(expression));
        const children = node.children.map(read);
        return { kind: "element", tag: node.tag, props, children, at };
      }
    }
  }
  function invoke(
    name: string,
    props: Environment,
    depth: number,
    path: string,
  ): Value {
    const component = components.get(name)!;
    const at = component.output.at;
    charge(at, depth);
    const identity = path + "/" + name;
    const previous = committed.get(identity);
    const outsideUpdate =
      dirtyRoot &&
      identity !== dirtyRoot &&
      !identity.startsWith(dirtyRoot + "/");
    const cachedParent = Array.from(reused).some((parent) =>
      identity.startsWith(parent + "/"),
    );
    const memoHit =
      component.memo &&
      identity !== dirtyRoot &&
      equalProps(memoProps.get(identity), props);
    if (previous && (outsideUpdate || cachedParent || memoHit)) {
      if (memoHit && !outsideUpdate && !cachedParent) {
        reused.add(identity);
        record({ phase: "memo", component: identity, at });
      }
      rendering.set(identity, previous);
      return outputs.get(identity)!;
    }
    if (component.memo) memoProps.set(identity, props);
    const state: Record<string, Scalar> = Object.create(null);
    const snapshot = { component: identity, state };
    rendering.set(identity, snapshot);
    const environment: Environment = new Map();
    owners.set(environment, { snapshot, setters: component.setters });
    for (const [key, value] of props) environment.set("." + key, value);
    for (const [local, key] of component.parameters)
      environment.set(local, props.get(key) ?? null);
    const hooks = new Set(component.setters.values());
    for (const [key, expression] of component.locals) {
      if (hooks.has(key)) {
        const value = previous
          ? previous.state[key]!
          : scalar(evaluate(expression, environment, depth + 1), expression.at);
        state[key] = value;
        environment.set(key, value);
      } else environment.set(key, evaluate(expression, environment, depth + 1));
    }
    // Send only plain values to the inspector. Handler scopes and JSX stay private.
    const inputs: Record<string, Scalar> = Object.create(null);
    const locals: Record<string, Scalar> = Object.create(null);
    for (const [key, value] of props)
      if (value === null || typeof value !== "object") inputs[key] = value;
    for (const key of component.locals.keys()) {
      const value = environment.get(key);
      if (
        !hooks.has(key) &&
        value !== undefined &&
        (value === null || typeof value !== "object")
      )
        locals[key] = value;
    }
    record({ phase: "render", snapshot, at, props: inputs, locals });
    effects.prepare(identity, component.effects, (expr) =>
      scalar(evaluate(expr, environment, depth + 1), expr.at),
    );
    const output = evaluate(component.output, environment, depth + 1);
    outputs.set(identity, output);
    return output;
  }
  // Charge each occurrence, even if a child value is repeated many times.
  function append(
    value: Value,
    children: PreviewElement["children"],
    at: Position,
    depth: number,
    path: string,
  ) {
    charge(at, depth);
    if (value === null || typeof value === "boolean") return;
    if (Array.isArray(value)) {
      value.forEach((child, index) =>
        append(child, children, at, depth + 1, path + "." + index),
      );
    } else if (typeof value === "object") {
      if (value.kind !== "element")
        throw new LessonError("unsupported", "Pass handlers to a button.", at);
      if (components.has(value.tag)) {
        const props = new Map(value.props);
        if (value.children.length)
          props.set(
            "children",
            value.children.length === 1 ? value.children[0]! : value.children,
          );
        const output = invoke(value.tag, props, depth + 1, path);
        append(output, children, value.at, depth + 1, path + "/" + value.tag);
        effectOrder.push(path + "/" + value.tag);
      } else children.push(materialize(value, depth, path));
    } else {
      const text = String(value);
      account(text, at);
      children.push(text);
    }
  }
  function materialize(
    element: ElementValue,
    depth: number,
    path: string,
  ): PreviewElement {
    const { tag, at } = element;
    if (++elements > limits.elements)
      throw new LessonError("limit", "Use fewer preview elements.", at);
    const result: PreviewElement = { tag, at, attributes: {}, children: [] };
    for (const [name, value] of element.props) {
      charge(at, depth);
      if (name === "onClick") {
        if (
          !value ||
          typeof value !== "object" ||
          Array.isArray(value) ||
          value.kind !== "handler"
        )
          throw new LessonError(
            "unsupported",
            "Use an arrow function for onClick.",
            at,
          );
        if (!element.props.get("disabled"))
          result.click = handlers.push(value) - 1;
      } else result.attributes[name] = account(scalar(value, at), at);
    }
    element.children.forEach((child, index) =>
      append(
        child,
        result.children,
        at,
        depth + 1,
        path + "/" + tag + "." + index,
      ),
    );
    return result;
  }
  const at = components.get("App")!.output.at;
  function removeMissing(next: Map<string, StateSnapshot>) {
    for (const key of committed.keys()) {
      if (next.has(key)) continue;
      outputs.delete(key);
      memoProps.delete(key);
      record({ phase: "unmount", component: key, at });
      effects.remove(key);
    }
  }
  function render(updatedComponent?: string) {
    dirtyRoot = updatedComponent;
    reused.clear();
    effectOrder.length = 0;
    handlers.length = 0;
    rendering = new Map();
    const children: PreviewElement["children"] = [];
    append(invoke("App", new Map(), 0, ""), children, at, 0, "/App");
    const root = children[0];
    if (children.length !== 1 || !root || typeof root === "string")
      throw new LessonError(
        "unsupported",
        "Return one root element from App.",
        at,
      );
    record({ phase: "commit", root, at });
    removeMissing(rendering);
    committed = rendering;
    effectOrder.push("/App");
    effects.flush(effectOrder);
    return root;
  }
  let root = render();
  let interaction: { click: number; value: Scalar } | undefined;
  const clicks =
    request.clicks ?? (request.click === undefined ? [] : [request.click]);
  for (const click of clicks) {
    const handler = handlers[click];
    if (!handler)
      return failure(
        "interaction",
        "Choose an enabled button in this example.",
        at,
      );
    const { snapshot, environment } = handler;
    record({ phase: "event", click, snapshot, at: handler.at });
    const value = account(
      scalar(evaluate(handler.body, environment, 0), handler.body.at),
      handler.body.at,
    );
    interaction = { click, value };
    if (!handler.updates.length) continue;
    const component = snapshot.component;
    // Replacement expressions see the captured render. Updaters consume the
    // accumulated value only after the entire handler has queued its work.
    const queue = handler.updates.map((update) => {
      const state = handler.setters.get(update.setter)!;
      const target = { component, state, at: update.at };
      if (update.parameter !== undefined) {
        record({ ...target, phase: "queue", update: "functional" });
        return {
          ...target,
          parameter: update.parameter,
          expression: update.value,
        };
      }
      const replacement = scalar(
        evaluate(update.value, environment, 0),
        update.at,
      );
      record({
        ...target,
        phase: "queue",
        update: "replace",
        value: replacement,
      });
      return { ...target, replacement };
    });
    const next = { ...snapshot.state };
    for (const update of queue) {
      const { state, at } = update;
      const before = next[state]!;
      let after: Scalar;
      if ("expression" in update) {
        const scope = new Map(environment);
        owners.set(scope, owners.get(environment)!);
        scope.set(update.parameter, before);
        after = scalar(evaluate(update.expression, scope, 0), at);
      } else after = update.replacement;
      next[state] = after;
      record({ phase: "apply", component, state, before, after, at });
    }
    if (
      Object.keys(next).every((key) =>
        Object.is(next[key], snapshot.state[key]),
      )
    ) {
      record({ phase: "unchanged", at: handler.at });
      continue;
    }
    committed.set(component, { component, state: next });
    root = render(component);
  }
  if (request.unmount) removeMissing(new Map());
  return {
    ok: true,
    root,
    steps,
    trace,
    ...(interaction ? { interaction } : {}),
  };
}

export function interpret(request: Request): Result {
  const invalid = checkRequest(request);
  if (invalid) return invalid;
  try {
    return request.cart ? simulateCart(request) : execute(request);
  } catch (error) {
    if (error instanceof LessonError)
      return failure(error.kind, error.message, error.at);
    if (error instanceof RangeError)
      return failure("limit", "Simplify the nested source.");
    if (error instanceof SyntaxError) {
      const location = "loc" in error ? (error.loc as Position) : undefined;
      return failure(
        "syntax",
        "Check JSX tags, braces and parentheses.",
        location
          ? { line: location.line, column: location.column + 1 }
          : undefined,
      );
    }
    return failure(
      "worker",
      "Could not process this example. Retry with a smaller example.",
    );
  }
}
