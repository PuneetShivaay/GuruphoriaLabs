import { javascript } from "@codemirror/lang-javascript";
import {
  SourceEditor,
  type SourceEditorProps,
} from "../../../features/learning/SourceEditor";
const syntax = javascript();
export default function Editor(props: SourceEditorProps) {
  return <SourceEditor {...props} syntax={syntax} />;
}
