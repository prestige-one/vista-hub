import { Fragment } from "react";

// Leave spaces outside the animated words for normal line wrapping and selection.
export default function RevealWords({ text }: { text: string }) {
  return text.split(" ").map((word, index) => (
    <Fragment key={index}>
      {index > 0 && " "}<span className="vh-title-word">{word}</span>
    </Fragment>
  ));
}
