import { EventLoop } from "./eventLoop";
import type {
  ArrowFunctionExpression,
  FunctionExpression,
  Expression,
  FunctionDeclaration,
  Node,
  Statement,
  Identifier,
} from "acorn";
import { parseExample } from "./parse";
import {
  fail,
  limits,
  range,
  SimulationError,
  type Event,
  type Result,
  type Step,
  type Value,
} from "./model";

type Definition =
  FunctionDeclaration | ArrowFunctionExpression | FunctionExpression;
type Binding =
  | { kind: "function"; definition: Definition; scope: Scope }
  | { kind: "const" | "let"; value: Value }
  | { kind: "pending" };
type Callback = Extract<Binding, { kind: "function" }> & { name: string };
type Scope = {
  id: number;
  name: string;
  bindings: Map<string, Binding>;
  parent?: Scope;
  task?: { id: number; resume: () => Run<void> };
};
type Run<T> = Generator<Step, T>;
function lookup(scope: Scope, node: Identifier): Binding {
  const binding = scope.bindings.get(node.name);
  if (!binding && scope.parent) return lookup(scope.parent, node);
  if (!binding)
    fail("runtime", `Define ${node.name} before using it.`, range(node).start);
  if (binding.kind === "pending")
    fail(
      "runtime",
      `Initialize ${node.name} before using it.`,
      range(node).start,
    );
  return binding;
}
function binary(op: string, a: Value, b: Value): Value {
  const x = Number(a),
    y = Number(b);
  switch (op) {
    case "+":
      return typeof a === "string" || typeof b === "string"
        ? String(a) + String(b)
        : x + y;
    case "-":
      return x - y;
    case "*":
      return x * y;
    case "/":
      return x / y;
    case "%":
      return x % y;
    case "===":
      return a === b;
    case "!==":
      return a !== b;
    case "<":
      return typeof a === "string" && typeof b === "string" ? a < b : x < y;
    case "<=":
      return typeof a === "string" && typeof b === "string" ? a <= b : x <= y;
    case ">":
      return typeof a === "string" && typeof b === "string" ? a > b : x > y;
    case ">=":
      return typeof a === "string" && typeof b === "string" ? a >= b : x >= y;
    default:
      throw new Error("Unexpected operator");
  }
}

function* execute(source: string): Run<void> {
  const program = parseExample(source);
  const root: Scope = { id: 0, name: "script", bindings: new Map() };
  const stack = [root];
  const loop = new EventLoop<Callback>(snapshot);
  const output: Value[][] = [];
  let nextId = 1,
    count = 0,
    size = 0;
  function snapshot(node: Node, event: Event): Step {
    const location = range(node);
    if (++count > limits.steps)
      fail("limit", "Reduce the number of operations.", location.start);
    const step: Step = {
      source: location,
      ...(loop.used ? { loop: loop.state() } : {}),
      event,
      output: output.map((row) => row.slice()),
      stack: stack.map(({ id, name, bindings }) => {
        const locals: Record<string, Value> = Object.create(null);
        for (const [key, binding] of bindings) {
          if ("value" in binding) locals[key] = binding.value;
        }
        return { id, name, locals };
      }),
    };
    // Plain JSON drops undefined locals, which would undercount large frames.
    size += JSON.stringify(step, (_, value) =>
      value === undefined ? "undefined" : value,
    ).length;
    if (size > limits.trace)
      fail(
        "limit",
        "Reduce logged output or simplify the example.",
        location.start,
      );
    return step;
  }

  function* expression(node: Expression, scope: Scope): Run<Value> {
    switch (node.type) {
      case "AwaitExpression": {
        if (!scope.task)
          fail(
            "unsupported",
            "Place await inside an async function.",
            range(node).start,
          );
        const value = yield* expression(node.argument, scope);
        const ref = yield* loop.resolve(node, value);
        loop.enqueue({
          node,
          from: ref.promiseId,
          to: scope.task.id,
          continuation: scope.name,
          resume: scope.task.resume,
        });
        stack.pop();
        yield snapshot(node, {
          key: "suspend",
          name: scope.name,
          id: ref.promiseId,
        });
        stack.push(scope);
        yield snapshot(node, {
          key: "resume",
          name: scope.name,
          id: ref.promiseId,
        });
        return loop.value(ref);
      }
      case "Literal":
        return node.value as Value;
      case "Identifier": {
        if (node.name === "undefined") return undefined;
        const binding = lookup(scope, node);
        if (!("value" in binding))
          fail(
            "unsupported",
            "Call this function with parentheses.",
            range(node).start,
          );
        return binding.value;
      }
      case "UnaryExpression": {
        const value = yield* expression(node.argument, scope);
        if (typeof value === "object")
          fail(
            "unsupported",
            "Use the resolved value inside .then().",
            range(node).start,
          );
        return node.operator === "!"
          ? !value
          : node.operator === "-"
            ? -Number(value)
            : Number(value);
      }
      case "BinaryExpression": {
        const left = yield* expression(node.left as Expression, scope);
        const right = yield* expression(node.right, scope);
        if (typeof left === "object" || typeof right === "object")
          fail(
            "unsupported",
            "Use the resolved value inside .then().",
            range(node).start,
          );
        const result = binary(node.operator, left, right);
        if (typeof result === "string" && result.length > limits.string)
          fail("limit", "Shorten the resulting string.", range(node).start);
        return result;
      }
      case "AssignmentExpression": {
        const target = node.left as Identifier;
        const binding = lookup(scope, target);
        if (binding.kind !== "let")
          fail(
            "runtime",
            "Only let bindings can be reassigned here.",
            range(target).start,
          );
        const value = yield* expression(node.right, scope);
        binding.value = value;
        yield snapshot(node, { key: "bind", name: target.name, value });
        return value;
      }
      case "CallExpression": {
        const target = node.callee;
        const first = node.arguments[0] as Expression;
        if (target.type === "Identifier" && target.name === "setTimeout") {
          const handler = callback(first, scope, "timer callback");
          const delay = node.arguments[1]
            ? yield* expression(node.arguments[1] as Expression, scope)
            : 0;
          return yield* loop.schedule(
            node,
            handler,
            delay === undefined ? 0 : delay,
          );
        }
        if (
          target.type === "MemberExpression" &&
          target.property.type === "Identifier"
        ) {
          if (target.property.name === "resolve") {
            const value = first ? yield* expression(first, scope) : undefined;
            return yield* loop.resolve(node, value);
          }
          if (target.property.name === "then") {
            const parent = yield* expression(
              target.object as Expression,
              scope,
            );
            if (typeof parent !== "object")
              fail(
                "runtime",
                "Call .then() on a Promise.",
                range(target).start,
              );
            return yield* loop.then(
              target.property,
              parent,
              callback(first, scope, "then handler"),
            );
          }
        }
        const fn =
          target.type === "Identifier"
            ? callback(target, scope, target.name)
            : undefined;
        const args: Value[] = [];
        for (const arg of node.arguments)
          args.push(yield* expression(arg as Expression, scope));
        if (fn) return yield* invoke(node, fn, args);
        // The only other allowed call is console.log.
        output.push(args);
        yield snapshot(node, { key: "log", values: args.slice() });
        return undefined;
      }
      default:
        fail(
          "unsupported",
          "Assign arrow functions to a named variable.",
          range(node).start,
        );
    }
  }

  function callback(target: Expression, scope: Scope, label: string): Callback {
    if (
      target.type === "ArrowFunctionExpression" ||
      target.type === "FunctionExpression"
    )
      return { kind: "function", definition: target, scope, name: label };
    if (target.type === "Identifier") {
      const binding = lookup(scope, target);
      if (binding.kind === "function") return { ...binding, name: target.name };
    }
    fail("runtime", "Use a function for this callback.", range(target).start);
  }
  function* invoke(node: Node, binding: Callback, args: Value[]): Run<Value> {
    if (stack.length - 1 >= limits.calls)
      fail(
        "limit",
        "Reduce call depth and check for recursion.",
        range(node).start,
      );
    const name = binding.name;
    const { params, body } = binding.definition;
    const frame: Scope = {
      id: nextId++,
      name,
      bindings: new Map(),
      parent: binding.scope,
    };
    params.forEach((param, i) =>
      frame.bindings.set((param as Identifier).name, {
        kind: "let",
        value: args[i],
      }),
    );
    stack.push(frame);
    if (binding.definition.async) {
      const promise = loop.pending();
      const execution = bodySteps();
      // Keep the interpreter cursor private. Nested awaits can suspend a child
      // while this frame remains active, so stop only at our own suspension.
      function* resume(): Run<void> {
        while (true) {
          const part = execution.next();
          if (part.done) {
            stack.pop();
            yield* loop.fulfill(
              part.value?.node ?? body,
              promise.promiseId,
              part.value?.value,
            );
            return;
          }
          yield part.value;
          if (part.value.event.key === "suspend" && !stack.includes(frame))
            return;
        }
      }
      frame.task = { id: promise.promiseId, resume };
      yield snapshot(node, { key: "call", name });
      yield* resume();
      return promise;
    }
    yield snapshot(node, { key: "call", name });
    function* bodySteps(): Run<{ node: Node; value: Value } | undefined> {
      return body.type === "BlockStatement"
        ? yield* statements(body.body, frame)
        : { node: body, value: yield* expression(body, frame) };
    }
    const returned = yield* bodySteps();
    stack.pop();
    const value = returned?.value;
    yield snapshot(returned?.node ?? body, { key: "return", name, value });
    return value;
  }
  function* statements(
    list: Statement[],
    scope: Scope,
  ): Run<{ node: Node; value: Value } | undefined> {
    // Resolve names through the defining scope, never the caller's local variables.
    for (const item of list) {
      if (item.type === "FunctionDeclaration")
        scope.bindings.set(item.id.name, {
          kind: "function",
          definition: item,
          scope,
        });
      if (item.type === "VariableDeclaration")
        for (const declaration of item.declarations)
          scope.bindings.set((declaration.id as Identifier).name, {
            kind: "pending",
          });
    }
    for (const item of list) {
      switch (item.type) {
        case "VariableDeclaration":
          for (const declaration of item.declarations) {
            const name = (declaration.id as Identifier).name;
            if (declaration.init?.type === "ArrowFunctionExpression") {
              scope.bindings.set(name, {
                kind: "function",
                definition: declaration.init,
                scope,
              });
              yield snapshot(declaration, { key: "evaluate" });
            } else {
              const value = declaration.init
                ? yield* expression(declaration.init, scope)
                : undefined;
              scope.bindings.set(name, {
                kind: item.kind === "const" ? "const" : "let",
                value,
              });
              yield snapshot(declaration, { key: "bind", name, value });
            }
          }
          break;
        case "ExpressionStatement":
          yield snapshot(item, { key: "evaluate" });
          yield* expression(item.expression, scope);
          break;
        case "ReturnStatement":
          return {
            node: item,
            value: item.argument
              ? yield* expression(item.argument, scope)
              : undefined,
          };
        case "FunctionDeclaration":
        case "EmptyStatement":
          break;
        default:
          fail(
            "unsupported",
            "Use statements directly in the function body.",
            range(item).start,
          );
      }
    }
    return undefined;
  }
  yield snapshot(program, { key: "start" });
  // Module declarations are rejected by validate before the first step.
  yield* statements(program.body as Statement[], root);
  stack.pop();
  if (loop.used) {
    yield snapshot(program, { key: "scriptEnd" });
    yield* loop.drain(invoke);
  }
  yield snapshot(program, { key: "finish" });
}

/** Cooperative batches let the browser process cancellation between trace segments. */
export async function simulate(
  source: string,
  signal?: AbortSignal,
): Promise<Result> {
  const steps: Step[] = [];
  try {
    if (signal?.aborted) fail("cancelled", "Simulation cancelled.");
    for (const step of execute(source)) {
      steps.push(step);
      if (steps.length % 16 === 0)
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
      if (signal?.aborted)
        fail("cancelled", "Simulation cancelled.", step.source.start);
    }
    return { ok: true, steps };
  } catch (error) {
    if (error instanceof SimulationError)
      return { ok: false, error: error.diagnostic };
    if (error instanceof RangeError)
      return {
        ok: false,
        error: {
          kind: "limit",
          message: "Reduce expression or call depth.",
          at: { line: 1, column: 1 },
        },
      };
    throw error;
  }
}
