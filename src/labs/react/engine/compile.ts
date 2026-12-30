import { parse } from "@babel/parser";
import type {
  Node,
  FunctionDeclaration,
  ArrowFunctionExpression,
} from "@babel/types";
import { limits, type FailureKind, type Position, type Scalar } from "./model";
import { effectPlan, type EffectPlan } from "./effectSyntax";

export type Update = {
  at: Position;
  setter: string;
  parameter?: string;
  value: Expression;
};
export type Expression = { at: Position } & (
  | { kind: "value"; value: Scalar }
  | { kind: "read"; name: string }
  | {
      kind: "binary";
      operator: "+" | "-" | "*" | "===" | "!==" | "&&" | "||";
      left: Expression;
      right: Expression;
    }
  | { kind: "conditional"; test: Expression; yes: Expression; no: Expression }
  | { kind: "handler"; body: Expression; updates: Update[] }
  | {
      kind: "element";
      tag: string;
      props: Map<string, Expression>;
      children: Expression[];
    }
);
export type Component = {
  effects: EffectPlan[];
  memo: boolean;
  parameters: Map<string, string>;
  locals: Map<string, Expression>;
  setters: Map<string, string>;
  output: Expression;
};
type Scope = {
  bindings: Set<string>;
  setters: Map<string, string>;
  propsName?: string;
};

const tags = new Set([
  "div",
  "span",
  "p",
  "h1",
  "h2",
  "h3",
  "strong",
  "em",
  "section",
  "article",
  "ul",
  "li",
  "button",
  "small",
  "label",
]);
const attributes = new Set([
  "className",
  "title",
  "id",
  "aria-label",
  "disabled",
]);
const reserved = new Set([
  "constructor",
  "prototype",
  "__proto__",
  "key",
  "ref",
  "dangerouslySetInnerHTML",
]);
function position(node: Node): Position {
  return {
    line: node.loc?.start.line ?? 1,
    column: (node.loc?.start.column ?? 0) + 1,
  };
}
export class LessonError extends Error {
  constructor(
    readonly kind: FailureKind,
    message: string,
    readonly at: Position,
  ) {
    super(message);
  }
}
function reject(
  node: Node,
  message: string,
  kind: FailureKind = "unsupported",
): never {
  throw new LessonError(kind, message, position(node));
}
function propName(name: string, node: Node) {
  if (
    reserved.has(name) ||
    !(/^[a-zA-Z][a-zA-Z0-9_]*$/.test(name) || name === "aria-label")
  )
    reject(node, "Use a simple supported prop name.");
  return name;
}

function textContent(value: string) {
  const lines = value.replace(/\t/g, " ").split(/\r\n?|\n/);
  return lines
    .map((line, index) => {
      if (index > 0) line = line.trimStart();
      if (index < lines.length - 1) line = line.trimEnd();
      return line;
    })
    .filter(Boolean)
    .join(" ");
}

// Lower every branch, including unused components and unclicked handlers.
// Only explicit data operations reach the interpreter.
function expression(
  node: Node,
  scope: Scope,
  names: Set<string>,
  depth = 0,
): Expression {
  if (depth > limits.syntaxDepth)
    reject(node, "Reduce expression nesting.", "limit");
  const lower = (child: Node) => expression(child, scope, names, depth + 1);
  const at = position(node);
  switch (node.type) {
    case "StringLiteral":
    case "BooleanLiteral":
    case "NumericLiteral":
      if (typeof node.value === "number" && !Number.isFinite(node.value))
        reject(node, "Use a finite number.");
      return { kind: "value", value: node.value, at };
    case "NullLiteral":
      return { kind: "value", value: null, at };
    case "Identifier":
      if (!scope.bindings.has(node.name))
        reject(node, "Use a declared constant or prop.", "binding");
      return { kind: "read", name: node.name, at };
    case "MemberExpression": {
      if (
        node.computed ||
        node.object.type !== "Identifier" ||
        node.object.name !== scope.propsName ||
        node.property.type !== "Identifier"
      )
        reject(node, "Only named component props can be read.");
      return {
        kind: "read",
        name: "." + propName(node.property.name, node.property),
        at,
      };
    }
    case "BinaryExpression":
    case "LogicalExpression": {
      const operator = node.operator;
      if (
        operator !== "+" &&
        operator !== "-" &&
        operator !== "*" &&
        operator !== "===" &&
        operator !== "!==" &&
        operator !== "&&" &&
        operator !== "||"
      )
        reject(
          node,
          "Use supported arithmetic, strict comparison or a condition.",
        );
      return {
        kind: "binary",
        operator,
        left: lower(node.left),
        right: lower(node.right),
        at,
      };
    }
    case "ConditionalExpression":
      return {
        kind: "conditional",
        test: lower(node.test),
        yes: lower(node.consequent),
        no: lower(node.alternate),
        at,
      };
    case "ArrowFunctionExpression": {
      if (node.async || node.params.length)
        reject(node, "Use a synchronous handler without parameters.");
      const statements =
        node.body.type === "BlockStatement" ? node.body.body : [];
      if (node.body.type === "BlockStatement" && node.body.directives.length)
        reject(node, "Remove directives.");
      const calls =
        node.body.type === "CallExpression"
          ? [node.body]
          : statements.map((statement) =>
              statement.type === "ExpressionStatement"
                ? statement.expression
                : statement,
            );
      if (calls[0]?.type !== "CallExpression")
        return {
          kind: "handler",
          updates: [],
          body: lower(returnValue(node.body)),
          at,
        };
      const updates: Update[] = calls.map((call) => {
        if (
          call.type !== "CallExpression" ||
          call.callee.type !== "Identifier" ||
          !scope.setters.has(call.callee.name) ||
          call.arguments.length !== 1
        )
          reject(call, "Call only a state setter with one value or updater.");
        const setter = call.callee.name;
        const argument = call.arguments[0]!;
        if (argument.type !== "ArrowFunctionExpression")
          return { setter, value: lower(argument), at: position(call) };
        const parameter = argument.params[0];
        if (
          argument.async ||
          argument.params.length !== 1 ||
          parameter?.type !== "Identifier" ||
          parameter.name === scope.propsName
        )
          reject(argument, "Give the updater one unambiguous state parameter.");
        const bindings = new Set(scope.bindings);
        bindings.add(parameter.name);
        return {
          setter,
          parameter: parameter.name,
          value: expression(
            returnValue(argument.body),
            { ...scope, bindings },
            names,
            depth + 1,
          ),
          at: position(call),
        };
      });
      return {
        kind: "handler",
        updates,
        body: { kind: "value", value: null, at },
        at,
      };
    }
    case "JSXElement": {
      const opening = node.openingElement;
      if (opening.name.type !== "JSXIdentifier")
        reject(opening, "Use a simple element or component name.");
      const tag = opening.name.name;
      if (!tags.has(tag) && !names.has(tag))
        reject(opening.name, "Use a supported tag or declared component.");
      const props = new Map<string, Expression>();
      for (const attribute of opening.attributes) {
        if (
          attribute.type !== "JSXAttribute" ||
          attribute.name.type !== "JSXIdentifier"
        )
          reject(attribute, "Pass each prop explicitly.");
        const name = propName(attribute.name.name, attribute);
        if (props.has(name) || name === "children")
          reject(
            attribute,
            "Pass each prop once and place children between tags.",
          );
        if (
          tags.has(tag) &&
          !attributes.has(name) &&
          !(tag === "button" && name === "onClick")
        )
          reject(attribute, "This element attribute is unavailable.");
        const value = attribute.value;
        props.set(
          name,
          value
            ? lower(
                value.type === "JSXExpressionContainer"
                  ? value.expression
                  : value,
              )
            : { kind: "value", value: true, at: position(attribute) },
        );
      }
      const children: Expression[] = [];
      for (const child of node.children) {
        if (child.type === "JSXText") {
          const value = textContent(child.value);
          if (value)
            children.push({ kind: "value", value, at: position(child) });
        } else if (child.type === "JSXExpressionContainer") {
          if (child.expression.type !== "JSXEmptyExpression")
            children.push(lower(child.expression));
        } else children.push(lower(child));
      }
      return { kind: "element", tag, props, children, at };
    }
    default:
      return reject(
        node,
        "This syntax is unavailable. Use JSX, props and simple expressions.",
      );
  }
}

function returnValue(node: Node): Node {
  if (node.type !== "BlockStatement") return node;
  const statement = node.body.at(-1);
  if (
    node.directives.length ||
    node.body.length !== 1 ||
    statement?.type !== "ReturnStatement" ||
    !statement.argument
  )
    reject(node, "Return one expression.");
  return statement.argument;
}

function component(
  fn: FunctionDeclaration | ArrowFunctionExpression,
  names: Set<string>,
): Component {
  if (fn.async || fn.generator || fn.params.length > 1)
    reject(fn, "Use a synchronous component with at most one props parameter.");
  const parameters = new Map<string, string>();
  const setters = new Map<string, string>();
  const scope: Scope = { bindings: new Set(), setters };
  const parameter = fn.params[0];
  if (parameter?.type === "Identifier") scope.propsName = parameter.name;
  else if (parameter?.type === "ObjectPattern") {
    for (const item of parameter.properties) {
      if (
        item.type !== "ObjectProperty" ||
        item.computed ||
        item.key.type !== "Identifier" ||
        item.value.type !== "Identifier"
      )
        reject(item, "Destructure simple named props.");
      parameters.set(item.value.name, propName(item.key.name, item.key));
      scope.bindings.add(item.value.name);
    }
  } else if (parameter) reject(parameter, "Use props or destructured props.");
  const locals = new Map<string, Expression>();
  const effects: EffectPlan[] = [];
  let output: Node = fn.body;
  if (fn.body.type === "BlockStatement") {
    const body = fn.body;
    if (body.directives.length) reject(body, "Remove directives.");
    for (const statement of body.body.slice(0, -1)) {
      if (
        statement.type === "ExpressionStatement" &&
        statement.expression.type === "CallExpression" &&
        statement.expression.callee.type === "Identifier" &&
        statement.expression.callee.name === "useEffect"
      ) {
        effects.push(
          effectPlan(
            statement.expression,
            (node) => expression(node, scope, names),
            position,
            reject,
            (name) =>
              scope.bindings.has(name) ||
              setters.has(name) ||
              scope.propsName === name,
          ),
        );
        continue;
      }
      if (
        statement.type !== "VariableDeclaration" ||
        statement.kind !== "const"
      )
        reject(statement, "Use const declarations before the return.");
      for (const declaration of statement.declarations) {
        if (declaration.id.type === "ArrayPattern") {
          const [state, setter] = declaration.id.elements;
          const init = declaration.init;
          if (
            declaration.id.elements.length !== 2 ||
            state?.type !== "Identifier" ||
            setter?.type !== "Identifier" ||
            init?.type !== "CallExpression" ||
            init.callee.type !== "Identifier" ||
            init.callee.name !== "useState" ||
            init.arguments.length !== 1 ||
            scope.bindings.has("useState") ||
            scope.propsName === "useState" ||
            setters.has("useState") ||
            setter.name === "useState"
          )
            reject(
              declaration,
              "Declare a state value and setter with useState(initialValue).",
            );
          locals.set(state.name, expression(init.arguments[0]!, scope, names));
          scope.bindings.add(state.name);
          setters.set(setter.name, state.name);
          continue;
        }
        if (declaration.id.type !== "Identifier" || !declaration.init)
          reject(declaration, "Initialize a named constant.");
        locals.set(
          declaration.id.name,
          expression(declaration.init, scope, names),
        );
        scope.bindings.add(declaration.id.name);
      }
    }
    const last = body.body.at(-1);
    if (last?.type !== "ReturnStatement" || !last.argument)
      reject(last ?? body, "End the component with a return value.");
    output = last.argument;
  }
  if (effects.length) {
    for (const name of [
      "useEffect",
      "document",
      "setInterval",
      "clearInterval",
    ])
      if (
        scope.bindings.has(name) ||
        setters.has(name) ||
        scope.propsName === name
      )
        reject(fn, "Choose local names distinct from effect APIs.");
  }
  return {
    effects,
    memo: false,
    parameters,
    locals,
    setters,
    output: expression(output, scope, names),
  };
}

export function compile(source: string) {
  const program = parse(source, {
    sourceType: "module",
    plugins: ["jsx"],
    attachComment: false,
  }).program;
  if (program.interpreter || program.directives.length)
    reject(program, "Start with a component declaration.");
  const functions = new Map<
    string,
    FunctionDeclaration | ArrowFunctionExpression
  >();
  const memoized = new Set<string>();
  for (const statement of program.body) {
    const declaration =
      statement.type === "ExportDefaultDeclaration"
        ? statement.declaration
        : statement;
    let name: string, fn: FunctionDeclaration | ArrowFunctionExpression;
    if (declaration.type === "FunctionDeclaration" && declaration.id) {
      name = declaration.id.name;
      fn = declaration;
    } else if (
      declaration.type === "VariableDeclaration" &&
      declaration.kind === "const" &&
      declaration.declarations.length === 1
    ) {
      const variable = declaration.declarations[0]!;
      let init = variable.init;
      if (
        init?.type === "CallExpression" &&
        init.arguments.length === 1 &&
        variable.id.type === "Identifier"
      ) {
        const callee = init.callee;
        if (
          (callee.type === "Identifier" && callee.name === "memo") ||
          (callee.type === "MemberExpression" &&
            !callee.computed &&
            callee.object.type === "Identifier" &&
            callee.object.name === "React" &&
            callee.property.type === "Identifier" &&
            callee.property.name === "memo")
        ) {
          const argument = init.arguments[0];
          if (argument?.type !== "ArrowFunctionExpression")
            reject(init, "Wrap one arrow component with memo.");
          memoized.add(variable.id.name);
          init = argument;
        }
      }
      if (
        variable.id.type !== "Identifier" ||
        init?.type !== "ArrowFunctionExpression"
      )
        reject(variable, "Use a named arrow component.");
      name = variable.id.name;
      fn = init;
    } else
      reject(
        statement,
        "Declare a function component. Imports and top-level execution are unavailable.",
      );
    if (
      !/^[A-Z][A-Za-z0-9_]*$/.test(name) ||
      (statement.type === "ExportDefaultDeclaration" && name !== "App")
    )
      reject(
        declaration,
        "Capitalize component names and use App as the entry.",
      );
    if (functions.size >= limits.components)
      reject(statement, "Use fewer components.", "limit");
    functions.set(name, fn);
  }
  if (!functions.has("App"))
    reject(program, "Define an App component to start.", "binding");
  const names = new Set(functions.keys());
  const components = new Map<string, Component>();
  for (const [name, fn] of functions)
    components.set(name, { ...component(fn, names), memo: memoized.has(name) });
  return components;
}
