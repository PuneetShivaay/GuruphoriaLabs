import { interpret } from "./interpret";
import type { Request } from "./model";
self.onmessage = (event: MessageEvent<Request>) => {
  self.postMessage(interpret(event.data));
};
