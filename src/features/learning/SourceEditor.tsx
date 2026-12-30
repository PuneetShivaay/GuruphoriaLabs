import { useLayoutEffect, useRef } from "react";
import { Decoration, EditorView, keymap, lineNumbers } from "@codemirror/view";
import { Compartment, EditorState } from "@codemirror/state";
import type { Extension } from "@codemirror/state";
import { syntaxHighlighting, HighlightStyle } from "@codemirror/language";
import { tags } from "@lezer/highlight";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";

const colors = HighlightStyle.define([
  { tag: tags.keyword, color: "#c4a7ff" },
  {
    tag: [tags.function(tags.variableName), tags.propertyName],
    color: "#61dafb",
  },
  { tag: [tags.string, tags.number], color: "#ffcf77" },
  { tag: tags.comment, color: "#98b6cc" },
]);
export type SourceEditorProps = {
  initial: string;
  line: number | undefined;
  invalid: boolean;
  readOnly?: boolean;
  onEdit: (code: string) => void;
  label: string;
};
export function SourceEditor({
  initial,
  line,
  invalid,
  onEdit,
  label,
  readOnly = false,
  syntax,
}: SourceEditorProps & { syntax: Extension }) {
  const host = useRef<HTMLDivElement>(null);
  const editor = useRef<EditorView | null>(null);
  const highlight = useRef(new Compartment());
  useLayoutEffect(() => {
    const view = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: initial,
        extensions: [
          EditorState.readOnly.of(readOnly),
          lineNumbers(),
          history(),
          keymap.of([...defaultKeymap, ...historyKeymap]),
          syntax,
          syntaxHighlighting(colors),
          EditorView.contentAttributes.of({
            "aria-label": label,
            tabindex: "0",
            spellcheck: "false",
            autocapitalize: "off",
          }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) onEdit(update.state.doc.toString());
          }),
          highlight.current.of([]),
        ],
      }),
    });
    editor.current = view;
    return () => {
      view.destroy();
      editor.current = null;
    };
  }, [initial, onEdit, syntax, label, readOnly]);
  useLayoutEffect(() => {
    const view = editor.current;
    if (!view) return;
    const pos =
      line && line <= view.state.doc.lines
        ? view.state.doc.line(line).from
        : undefined;
    const marker =
      pos === undefined
        ? []
        : EditorView.decorations.of(
            Decoration.set([
              Decoration.line({ class: invalid ? "issue" : "up-next" }).range(
                pos,
              ),
            ]),
          );
    view.dispatch({
      effects: [
        highlight.current.reconfigure(marker),
        ...(pos === undefined
          ? []
          : [EditorView.scrollIntoView(pos, { y: "nearest" })]),
      ],
    });
  }, [line, invalid, initial, onEdit, syntax, label, readOnly]);
  return <div className="source" ref={host} />;
}
