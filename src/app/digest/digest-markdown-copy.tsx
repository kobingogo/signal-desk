"use client";

import { useState } from "react";

type DigestMarkdownCopyProps = Readonly<{
  body: string;
}>;

export function DigestMarkdownCopy({ body }: DigestMarkdownCopyProps): JSX.Element {
  const [copied, setCopied] = useState(false);

  async function copyMarkdown(): Promise<void> {
    await navigator.clipboard.writeText(body);
    setCopied(true);
  }

  return (
    <button className="btn btn-primary" onClick={copyMarkdown} type="button">
      {copied ? "Copied" : "Copy Markdown"}
    </button>
  );
}
