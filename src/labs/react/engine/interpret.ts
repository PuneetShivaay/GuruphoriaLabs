import { compile, LessonError, type Expression } from "./compile";
import {
  checkRequest,
  failure,
  limits,
  type Position,
  type PreviewElement,
  type Request,
  type Result,
  type Scalar,
} from "./model";

type Environment = Map<string, Value>;
type Handler = { kind: "handler"; body: Expression; environment: Environment };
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
        return { kind: "handler", body: node.body, environment };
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
        if (components.has(node.tag)) {
          if (children.length)
            props.set(
              "children",
              children.length === 1 ? children[0]! : children,
            );
          return invoke(node.tag, props, depth + 1);
        }
        return { kind: "element", tag: node.tag, props, children, at };
      }
    }
  }
  function invoke(name: string, props: Environment, depth: number): Value {
    const component = components.get(name)!;
    charge(component.output.at, depth);
    const environment: Environment = new Map();
    for (const [key, value] of props) environment.set("." + key, value);
    for (const [local, key] of component.parameters)
      environment.set(local, props.get(key) ?? null);
    for (const [key, expression] of component.locals)
      environment.set(key, evaluate(expression, environment, depth + 1));
    return evaluate(component.output, environment, depth + 1);
  }

  // Charge each occurrence, even if a child value is repeated many times.
  function append(
    value: Value,
    children: PreviewElement["children"],
    at: Position,
    depth: number,
  ) {
    charge(at, depth);
    if (value === null || typeof value === "boolean") return;
    if (Array.isArray(value)) {
      for (const child of value) append(child, children, at, depth + 1);
    } else if (typeof value === "object") {
      if (value.kind !== "element")
        throw new LessonError("unsupported", "Pass handlers to a button.", at);
      children.push(materialize(value, depth));
    } else {
      const text = String(value);
      account(text, at);
      children.push(text);
    }
  }
  function materialize(element: ElementValue, depth: number): PreviewElement {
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
    for (const child of element.children)
      append(child, result.children, at, depth + 1);
    return result;
  }
  const output = invoke("App", new Map(), 0);
  const at = components.get("App")!.output.at;
  if (
    !output ||
    typeof output !== "object" ||
    Array.isArray(output) ||
    output.kind !== "element"
  )
    throw new LessonError(
      "unsupported",
      "Return one root element from App.",
      at,
    );
  const root = materialize(output, 0);
  if (request.click === undefined) return { ok: true, root, steps };
  const handler = handlers[request.click];
  if (!handler)
    return failure(
      "interaction",
      "Choose an enabled button in this example.",
      at,
    );
  const value = account(
    scalar(evaluate(handler.body, handler.environment, 0), handler.body.at),
    handler.body.at,
  );
  return {
    ok: true,
    root,
    interaction: { click: request.click, value },
    steps,
  };
}

export function interpret(request: Request): Result {
  const invalid = checkRequest(request);
  if (invalid) return invalid;
  try {
    return execute(request);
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
