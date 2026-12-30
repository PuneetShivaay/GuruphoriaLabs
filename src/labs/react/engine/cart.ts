import {
  failure,
  type Request,
  type Result,
  type PreviewElement,
  type TraceEvent,
} from "./model";

export type CartAction = "replace" | "append" | "mutate";
export function cartSource(action: CartAction, quantity = 1, amount = 1) {
  const update = {
    replace: `setCart([{ ...cart[0],
        qty: cart[0].qty + ${amount} }]);`,
    append: `setCart([...cart,
        { qty: ${amount} }]);`,
    mutate: `cart[0].qty += ${amount};
      setCart(cart);`,
  };
  return `function App() {
  const [cart, setCart] =
    useState([{ qty: ${quantity} }]);
  return (
    <button onClick={() => {
      ${update[action]}
    }}>
      Items {cart.length} / First {cart[0].qty}
    </button>
  );
}`;
}

// Recognize only complete lesson templates. Never run the submitted handler.
// The two numbers are the only editable operands in this specialized model.
export function simulateCart(request: Request): Result {
  const source = request.source.replaceAll("\r\n", "\n").trim();
  const quantity = Number(source.match(/qty: (\d+)/)?.[1]);
  const amount = Number(
    source.match(/(?:qty \+ |qty \+= |\.\.\.cart,\s*\{ qty: )(\d+)/)?.[1],
  );
  const action = (["replace", "append", "mutate"] as const).find((kind) => {
    return (
      amount >= 1 &&
      amount <= 99 &&
      source === cartSource(kind, quantity, amount)
    );
  });
  if (!action || !(quantity >= 1 && quantity <= 99))
    return failure(
      "unsupported",
      "Use the cart template. Change only quantities (1 to 99), or restore the code.",
      { line: 3, column: 1 },
    );
  const clicks =
    request.clicks ?? (request.click === undefined ? [] : [request.click]);
  if (
    clicks.length > 1 ||
    clicks.some((id) => id !== 0) ||
    request.unmount ||
    request.strictEffects
  )
    return failure("interaction", "Use one cart click.");
  const at = (line: number) => ({ line, column: 1 });
  const cart = [{ qty: quantity }];
  const component = "/App";
  const snapshot = {
    component,
    state: { cart: "A", first: "item A", qty: quantity },
  };
  function output(items: typeof cart): PreviewElement {
    return {
      tag: "button",
      children: ["Items " + items.length + " / First " + items[0]!.qty],
      attributes: {},
      click: 0,
      at: at(5),
    };
  }
  let root = output(cart);
  const trace: TraceEvent[] = [
    { phase: "render", snapshot, props: {}, locals: {}, at: at(3) },
    { phase: "commit", root, at: at(9) },
  ];
  if (clicks.length) {
    trace.push({ phase: "event", click: 0, snapshot, at: at(5) });

    const next =
      action === "append"
        ? [...cart, { qty: amount }]
        : action === "replace"
          ? [{ ...cart[0]!, qty: quantity + amount }]
          : cart;
    if (action === "mutate") cart[0]!.qty += amount;
    const reference = next === cart ? "A" : "B";
    trace.push(
      {
        phase: "queue",
        component,
        state: "cart",
        update: "replace",
        value: reference,
        at: at(action === "mutate" ? 7 : 6),
      },
      {
        phase: "apply",
        component,
        state: "cart",
        before: "A",
        after: reference,
        at: at(7),
      },
    );
    if (next === cart) trace.push({ phase: "unchanged", at: at(7) });
    else {
      root = output(next);
      trace.push(
        {
          phase: "render",
          snapshot: {
            component,
            state: {
              cart: reference,
              first: cart[0] === next[0] ? "item A" : "item B",
              qty: next[0]!.qty,
            },
          },
          props: {},
          locals: {},
          at: at(3),
        },
        { phase: "commit", root, at: at(9) },
      );
    }
  }
  return { ok: true, trace, root, steps: trace.length };
}
