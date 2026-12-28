import { Component, type ReactNode } from "react";
import { copy } from "./content";
import { readPreferences } from "./preferences";
export class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    const text = copy[readPreferences().language];
    return (
      <main>
        <div>
          <h1>{text.error}</h1>
          <a href="/">{text.back}</a>
        </div>
      </main>
    );
  }
}
