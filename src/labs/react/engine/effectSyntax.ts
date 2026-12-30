import type { Node, CallExpression } from "@babel/types";
import type { Expression } from "./compile";
import type { Position } from "./model";

export type EffectPlan = {
  at: Position;
  dependencies: Expression[] | null;
  title?: Expression;
  delay?: Expression;
  cleanup?: { at: Position; clear: boolean; title?: Expression };
};

// Recognize data operations only. No browser function or learner callback is retained.
export function effectPlan(
  call: CallExpression,
  lower: (node: Node) => Expression,
  position: (node: Node) => Position,
  reject: (node: Node, message: string) => never,
  bound: (name: string) => boolean,
): EffectPlan {
  const [fn, deps] = call.arguments;
  if (
    call.arguments.length > 2 ||
    fn?.type !== "ArrowFunctionExpression" ||
    fn.async ||
    fn.params.length ||
    fn.body.type !== "BlockStatement" ||
    fn.body.directives.length
  )
    return reject(call, "Use useEffect(() => { ... }, [dependencies]).");
  if (deps && deps.type !== "ArrayExpression")
    return reject(deps, "Write the dependencies as an array.");
  const plan: EffectPlan = {
    at: position(call),
    dependencies: deps
      ? deps.elements.map((item) =>
          item
            ? lower(item)
            : reject(deps, "Remove gaps in the dependency list."),
        )
      : null,
  };
  function title(node: Node) {
    if (
      node.type !== "AssignmentExpression" ||
      node.operator !== "=" ||
      node.left.type !== "MemberExpression" ||
      node.left.computed ||
      node.left.object.type !== "Identifier" ||
      node.left.object.name !== "document" ||
      node.left.property.type !== "Identifier" ||
      node.left.property.name !== "title"
    )
      return reject(
        node,
        "Only a simulated document.title assignment is available here.",
      );
    return lower(node.right);
  }
  let handle: string | undefined;
  for (const statement of fn.body.body) {
    if (plan.cleanup) return reject(statement, "Put cleanup last.");
    if (statement.type === "ExpressionStatement" && !plan.title) {
      plan.title = title(statement.expression);
    } else if (
      statement.type === "VariableDeclaration" &&
      statement.kind === "const" &&
      statement.declarations.length === 1 &&
      !handle
    ) {
      const declaration = statement.declarations[0]!;
      const init = declaration.init;
      if (
        declaration.id.type !== "Identifier" ||
        init?.type !== "CallExpression" ||
        init.callee.type !== "Identifier" ||
        init.callee.name !== "setInterval" ||
        init.arguments.length !== 2
      )
        return reject(
          statement,
          "Use const id = setInterval(() => {}, delay).",
        );
      const callback = init.arguments[0]!;
      if (
        callback.type !== "ArrowFunctionExpression" ||
        callback.async ||
        callback.params.length ||
        callback.body.type !== "BlockStatement" ||
        callback.body.directives.length ||
        callback.body.body.length
      )
        return reject(
          callback,
          "Use an empty callback to inspect interval lifetime without running timer code.",
        );
      handle = declaration.id.name;
      if (
        bound(handle) ||
        ["useEffect", "setInterval", "clearInterval", "document"].includes(
          handle,
        )
      )
        return reject(declaration, "Choose a distinct interval handle.");
      plan.delay = lower(init.arguments[1]!);
    } else if (statement.type === "ReturnStatement") {
      const cleanup = statement.argument;
      if (
        cleanup?.type !== "ArrowFunctionExpression" ||
        cleanup.async ||
        cleanup.params.length
      )
        return reject(statement, "Return a synchronous cleanup arrow.");
      const body = cleanup.body;
      if (body.type === "BlockStatement" && body.directives.length)
        return reject(body, "Remove directives.");
      plan.cleanup = { at: position(cleanup), clear: false };
      for (const action of body.type === "BlockStatement"
        ? body.body
        : [body]) {
        const op =
          action.type === "ExpressionStatement" ? action.expression : action;
        if (
          op.type === "CallExpression" &&
          op.callee.type === "Identifier" &&
          op.callee.name === "clearInterval" &&
          op.arguments.length === 1 &&
          op.arguments[0]?.type === "Identifier" &&
          op.arguments[0].name === handle &&
          !plan.cleanup.clear
        )
          plan.cleanup.clear = true;
        else if (!plan.cleanup.title) plan.cleanup.title = title(op);
        else
          return reject(op, "Clear only the interval created by this effect.");
      }
    } else
      return reject(
        statement,
        "Use a title, one virtual interval and optional cleanup.",
      );
  }
  return plan;
}
