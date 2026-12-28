import {
  parse,
  type AnyNode,
  type Node,
  type Program,
  type Pattern,
} from "acorn";
import { fail, limits, range } from "./model";

const operators = new Set([
  "+",
  "-",
  "*",
  "/",
  "%",
  "===",
  "!==",
  "<",
  "<=",
  ">",
  ">=",
]);
function reject(node: Node, reason: string): never {
  fail("unsupported", reason, range(node).start);
}
function checkName(node: Pattern) {
  if (
    node.type !== "Identifier" ||
    ["console", "arguments", "undefined", "Promise", "setTimeout"].includes(
      node.name,
    )
  ) {
    reject(
      node,
      "Use a simple name other than console, arguments or undefined.",
    );
  }
}

// Validate even unreachable statements. No AST node can invoke a host operation.
function validate(
  node: AnyNode,
  depth = 0,
  context: "body" | "initializer" | "callback" | "other" = "other",
): void {
  if (depth > limits.nesting)
    fail("limit", "Simplify this deeply nested expression.", range(node).start);
  const visit = (child: AnyNode) => validate(child, depth + 1);
  switch (node.type) {
    case "BlockStatement":
      if (context !== "body")
        reject(node, "Use a block only as a function body.");
      node.body.forEach(visit);
      return;
    case "Program":
      node.body.forEach(visit);
      return;
    case "EmptyStatement":
    case "Identifier":
      return;
    case "ExpressionStatement":
      visit(node.expression);
      return;
    case "Literal":
      if (typeof node.value === "string" && node.value.length > limits.string)
        fail("limit", "Shorten this string.", range(node).start);
      if (["string", "number", "boolean"].includes(typeof node.value)) return;
      return reject(node, "Use a number, string or boolean literal.");
    case "VariableDeclaration":
      if (node.kind !== "let" && node.kind !== "const")
        reject(node, "Declare variables with let or const.");
      for (const item of node.declarations) {
        checkName(item.id);
        if (item.init) validate(item.init, depth + 1, "initializer");
      }
      return;
    case "FunctionDeclaration":
    case "FunctionExpression":
    case "ArrowFunctionExpression":
      if (node.generator)
        reject(node, "Use a regular or async function without yield.");
      if (
        node.type === "FunctionExpression" &&
        (context !== "callback" || node.id)
      )
        reject(
          node,
          "Use an anonymous callback or pass a declared function by name.",
        );
      if (
        node.type === "ArrowFunctionExpression" &&
        context !== "initializer" &&
        context !== "callback"
      )
        reject(node, "Assign arrow functions to a named variable.");
      if (node.type === "FunctionDeclaration") {
        if (!node.id) reject(node, "Name this function.");
        checkName(node.id);
      }
      node.params.forEach(checkName);
      validate(node.body, depth + 1, "body");
      return;
    case "ReturnStatement":
      if (node.argument) visit(node.argument);
      return;
    case "AwaitExpression":
      visit(node.argument);
      return;
    case "UnaryExpression":
      if (!["!", "-", "+"].includes(node.operator))
        reject(node, "Use !, + or -.");
      visit(node.argument);
      return;
    case "BinaryExpression":
      if (!operators.has(node.operator))
        reject(node, "Use basic arithmetic or a strict comparison.");
      visit(node.left);
      visit(node.right);
      return;
    case "AssignmentExpression":
      if (node.operator !== "=")
        reject(node, "Use a simple assignment with =.");
      checkName(node.left);
      visit(node.right);
      return;
    case "CallExpression": {
      const target = node.callee;
      const timer =
        target.type === "Identifier" && target.name === "setTimeout";
      if (
        timer ||
        (target.type === "MemberExpression" &&
          !target.computed &&
          target.property.type === "Identifier" &&
          target.property.name === "then")
      ) {
        if (target.type === "MemberExpression") visit(target.object);
        const [handler, delay] = node.arguments;
        if (
          !handler ||
          node.arguments.length > (timer ? 2 : 1) ||
          ![
            "Identifier",
            "FunctionExpression",
            "ArrowFunctionExpression",
          ].includes(handler.type)
        )
          reject(
            node,
            timer
              ? "Use setTimeout(callback, delay) with a function."
              : "Provide one function to .then().",
          );
        validate(handler, depth + 1, "callback");
        if (delay) visit(delay);
        return;
      }
      if (
        target.type === "MemberExpression" &&
        !target.computed &&
        target.object.type === "Identifier" &&
        target.object.name === "Promise" &&
        target.property.type === "Identifier" &&
        target.property.name === "resolve"
      ) {
        if (node.arguments.length > 1)
          reject(node, "Pass at most one value to Promise.resolve.");
        node.arguments.forEach(visit);
        return;
      }
      if (
        target.type === "MemberExpression" &&
        !target.computed &&
        target.object.type === "Identifier" &&
        target.object.name === "console" &&
        target.property.type === "Identifier" &&
        target.property.name === "log"
      ) {
        node.arguments.forEach(visit);
        return;
      }
      if (target.type !== "Identifier")
        reject(target, "Call a named function or use console.log.");
      if (["setInterval", "fetch", "eval", "Function"].includes(target.name))
        reject(target, "Call a synchronous function declared in this example.");
      node.arguments.forEach(visit);
      return;
    }
    default:
      reject(
        node,
        `${node.type} is outside this lesson. Use simple declarations, calls and returns.`,
      );
  }
}

export function parseExample(source: string): Program {
  if (source.length > limits.source)
    fail("limit", `Shorten the example to ${limits.source} characters.`);
  let program;
  try {
    program = parse(source, {
      ecmaVersion: 2022,
      sourceType: "module",
      locations: true,
    });
  } catch (error) {
    if (error instanceof SyntaxError && "loc" in error) {
      const loc = error.loc as { line: number; column: number };
      fail("syntax", error.message.replace(/ \(\d+:\d+\)$/, ""), {
        line: loc.line,
        column: loc.column + 1,
      });
    }
    if (error instanceof RangeError)
      fail("limit", "Reduce the nesting of this example.");
    throw error;
  }
  validate(program);
  return program;
}
