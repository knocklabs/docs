import fs from "fs";
import path from "path";
import { SNIPPET_LANGUAGE_ORDER, snippets } from "../data/code";
import {
  CODE_TAB_TITLE,
  DASHBOARD_TAB_TITLE,
  GET_STARTED_INTRO,
  GET_STARTED_TITLE,
  VALUES_TITLE,
  getDashboardSteps,
  getSetupCode,
  getSetupTitle,
  getValuesCode,
} from "./getStarted";
import { KNOCK_IN_APP_SETUP_PROMPT, KNOCK_SETUP_PROMPT } from "./agentPrompts";

/**
 * Helpers for turning the custom MDX components used in our docs into plain
 * markdown for the "Copy for LLM" / llms.txt output.
 *
 * The docs render several React components that have no markdown equivalent. The
 * ones that matter here are:
 *
 *   - `<Typedoc file="..." />`, which inlines an auto-generated SDK reference
 *     page from `/typedocs`. Without resolving it, an SDK component page like
 *     `knock-provider.md` copies as nothing but the bare component tag.
 *   - `<Attributes>` / `<Attribute>`, which render a property reference table.
 *     Those appear both inside the inlined typedoc content and directly in
 *     hand-written pages.
 *
 *   - `<AgentFirstSetup>`, which shows a copyable agent prompt beside the manual
 *     steps. The prompt lives in a component, so without converting it the
 *     markdown has no prompt at all.
 *
 *   - `<MultiLangCodeBlock snippet="..." />`, which shows one code sample in
 *     several languages. The code lives in `/data/code`, so without converting
 *     it the markdown has an empty tag where the sample should be.
 *
 *   - `<GetStartedWithKnock>`, which shows how to create an account and get
 *     the values a page needs. It builds from the content in `./getStarted`.
 *
 *   - `<SetupTabs>` / `<SetupTab>`, which show one task in the dashboard and in
 *     code. The markdown shows every tab, each under its title.
 *
 * We convert these to markdown so the copied content is actually useful to an
 * LLM. The attribute list format mirrors the one produced by
 * `scripts/generateApiMarkdown.ts` (`- **name** (type) *required* - description`).
 */

type AttributeValue = string | boolean;

/**
 * Decodes the handful of HTML entities that show up in typedoc source, so a
 * type like `Partial&lt;Translations&gt;` reads as `Partial<Translations>`.
 * `&amp;` is decoded last to avoid double-decoding.
 */
const decodeHtmlEntities = (input: string): string =>
  input
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");

/** Collapses newlines and repeated whitespace so multi-line descriptions render on one line. */
const normalizeInlineWhitespace = (input: string): string =>
  input.replace(/\s+/g, " ").trim();

const asString = (value: AttributeValue | undefined): string =>
  typeof value === "string" ? value : "";

/**
 * Unwraps a JSX expression attribute value (the part inside `{...}`) down to its
 * string content. Handles the template-literal (`` {`...`} ``) and quoted-string
 * (`{"..."}`) forms we use for descriptions that contain quotes or backticks.
 * Any other expression is returned verbatim as a best effort.
 */
const unwrapExpression = (expression: string): string => {
  const trimmed = expression.trim();
  if (trimmed.startsWith("`") && trimmed.endsWith("`")) {
    return trimmed.slice(1, -1).replace(/\\`/g, "`");
  }
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
};

/**
 * Given `index` pointing at a quote or backtick in `source`, returns the index
 * just past the matching closing delimiter (respecting backslash escapes). Used
 * to skip over string contents while scanning JSX so quotes, braces, or `>`
 * inside a value don't affect parsing.
 */
const skipQuoted = (source: string, index: number): number => {
  const quote = source[index];
  let cursor = index + 1;
  while (
    cursor < source.length &&
    !(source[cursor] === quote && source[cursor - 1] !== "\\")
  ) {
    cursor++;
  }
  return cursor + 1;
};

/**
 * Parses the attributes out of a JSX opening tag's inner text (everything
 * between the component name and the closing `>` or `/>`).
 *
 * Supports string values (`name="x"`, `name='x'`), expression values
 * (`` description={`...`} ``, `description={"..."}`), and boolean shorthand
 * (`isRequired`). Hand-rolled character scan rather than a regex so that quotes,
 * backticks, and braces inside a value don't break parsing — that stateful,
 * position-dependent logic doesn't map onto array methods.
 */
const parseJsxAttributes = (input: string): Record<string, AttributeValue> => {
  const attributes: Record<string, AttributeValue> = {};
  const isNameStart = (char: string) => /[A-Za-z_]/.test(char);
  const isNameChar = (char: string) => /[A-Za-z0-9_-]/.test(char);
  const length = input.length;
  let index = 0;

  while (index < length) {
    while (index < length && /\s/.test(input[index])) index++;
    if (index >= length) break;

    // Skip anything that can't start an attribute name (e.g. a stray `/`).
    if (!isNameStart(input[index])) {
      index++;
      continue;
    }

    const nameStart = index;
    while (index < length && isNameChar(input[index])) index++;
    const name = input.slice(nameStart, index);

    while (index < length && /\s/.test(input[index])) index++;

    if (input[index] !== "=") {
      // Boolean shorthand, e.g. `isRequired`.
      attributes[name] = true;
      continue;
    }

    index++;
    while (index < length && /\s/.test(input[index])) index++;
    const valueChar = input[index];

    if (valueChar === '"' || valueChar === "'") {
      const quote = valueChar;
      index++;
      const valueStart = index;
      while (index < length && input[index] !== quote) index++;
      attributes[name] = input.slice(valueStart, index);
      index++;
    } else if (valueChar === "{") {
      index++;
      while (index < length && /\s/.test(input[index])) index++;
      const inner = input[index];
      if (inner === "`" || inner === '"' || inner === "'") {
        // A single quoted or backtick string wrapping the value.
        index++;
        const valueStart = index;
        while (
          index < length &&
          !(input[index] === inner && input[index - 1] !== "\\")
        ) {
          index++;
        }
        const rawValue = input.slice(valueStart, index);
        attributes[name] =
          inner === "`" ? rawValue.replace(/\\`/g, "`") : rawValue;
        index++;
        while (index < length && input[index] !== "}") index++;
        index++;
      } else {
        // Some other expression: capture it with balanced braces, skipping over
        // any string contents so braces inside them don't throw off the count.
        let depth = 1;
        const valueStart = index;
        while (index < length && depth > 0) {
          const exprChar = input[index];
          if (exprChar === '"' || exprChar === "'" || exprChar === "`") {
            index = skipQuoted(input, index);
            continue;
          }
          if (exprChar === "{") {
            depth++;
          } else if (exprChar === "}") {
            depth--;
            if (depth === 0) break;
          }
          index++;
        }
        attributes[name] = unwrapExpression(input.slice(valueStart, index));
        index++;
      }
    } else {
      // Unquoted value (uncommon): read up to the next whitespace.
      const valueStart = index;
      while (index < length && !/\s/.test(input[index])) index++;
      attributes[name] = input.slice(valueStart, index);
    }
  }

  return attributes;
};

/** Renders a single `<Attribute>` as a markdown list item, nesting any children beneath it. */
const renderAttributeItem = (
  attributes: Record<string, AttributeValue>,
  childrenMarkdown: string,
): string => {
  const name = asString(attributes.name);
  const type = decodeHtmlEntities(asString(attributes.type));
  const description = normalizeInlineWhitespace(
    decodeHtmlEntities(asString(attributes.description)),
  );
  const isRequired =
    attributes.isRequired === true || attributes.isRequired === "true";

  // Types are shown as inline code, but some already contain backticks (e.g. an
  // enum written as `a` | `b`); wrapping those again would produce broken nested
  // code spans, so emit them as-is when they already carry their own backticks.
  const typeSuffix = type
    ? type.includes("`")
      ? ` (${type})`
      : ` (\`${type}\`)`
    : "";
  const requiredSuffix = isRequired ? ` *required*` : "";
  const descriptionSuffix = description ? ` - ${description}` : "";
  const heading = `- **${name}**${typeSuffix}${requiredSuffix}${descriptionSuffix}`;

  const trimmedChildren = childrenMarkdown.trim();
  if (!trimmedChildren) return heading;

  const indented = trimmedChildren
    .split("\n")
    .map((childLine) => (childLine ? `  ${childLine}` : childLine))
    .join("\n");
  return `${heading}\n${indented}`;
};

/**
 * Finds the end of a JSX opening tag, skipping over quoted/braced attribute
 * values. Hand-rolled scan so a `>` inside a string or expression doesn't get
 * mistaken for the end of the tag.
 */
const findOpeningTagEnd = (
  source: string,
  from: number,
): { end: number; selfClosing: boolean } => {
  let index = from;
  while (index < source.length) {
    const char = source[index];
    if (char === '"' || char === "'" || char === "`") {
      index = skipQuoted(source, index);
      continue;
    }
    if (char === "{") {
      let depth = 1;
      index++;
      while (index < source.length && depth > 0) {
        const inner = source[index];
        if (inner === '"' || inner === "'" || inner === "`") {
          index = skipQuoted(source, index);
          continue;
        }
        if (inner === "{") depth++;
        else if (inner === "}") depth--;
        index++;
      }
      continue;
    }
    if (char === "/" && source[index + 1] === ">") {
      return { end: index + 2, selfClosing: true };
    }
    if (char === ">") {
      return { end: index + 1, selfClosing: false };
    }
    index++;
  }
  return { end: index, selfClosing: false };
};

/**
 * Renders the `<Attribute>` children of a single (non-nested) `<Attributes>`
 * block as a markdown list. Block-form attributes carry already-converted
 * markdown children, which `renderAttributeItem` indents beneath the item.
 *
 * Scans tag by tag rather than using array methods because each match's length
 * (self-closing vs. block form) determines where the next one starts.
 */
const renderAttributeList = (inner: string): string => {
  const items: string[] = [];
  let index = 0;
  let start = inner.indexOf("<Attribute", index);

  while (start !== -1) {
    // Guard against matching a stray `<Attributes` token. In practice inner
    // blocks are already converted (we work right-most first), but this keeps
    // the scanner from mis-parsing one as an `<Attribute>` element.
    if (inner.startsWith("<Attributes", start)) {
      index = start + "<Attributes".length;
      start = inner.indexOf("<Attribute", index);
      continue;
    }

    const openInnerStart = start + "<Attribute".length;
    const { end, selfClosing } = findOpeningTagEnd(inner, openInnerStart);
    const openInner = inner.slice(
      openInnerStart,
      selfClosing ? end - 2 : end - 1,
    );
    const attributes = parseJsxAttributes(openInner);

    let childrenMarkdown = "";
    if (selfClosing) {
      index = end;
    } else {
      const closeIndex = inner.indexOf("</Attribute>", end);
      if (closeIndex === -1) {
        childrenMarkdown = inner.slice(end);
        index = inner.length;
      } else {
        childrenMarkdown = inner.slice(end, closeIndex);
        index = closeIndex + "</Attribute>".length;
      }
    }

    items.push(renderAttributeItem(attributes, childrenMarkdown));
    start = inner.indexOf("<Attribute", index);
  }

  return items.length ? `\n${items.join("\n")}\n` : "";
};

/**
 * Replaces every `<Attributes>...</Attributes>` block with a markdown list.
 * Works from the innermost (right-most) block outward so that nested attribute
 * groups are converted before their parents, keeping each pass free of nesting.
 */
export const convertAttributesToMarkdown = (content: string): string => {
  let result = content;
  let openIndex = result.lastIndexOf("<Attributes");

  while (openIndex !== -1) {
    const openTagEnd = result.indexOf(">", openIndex);
    if (openTagEnd === -1) break;

    const closeIndex = result.indexOf("</Attributes>", openTagEnd);
    if (closeIndex === -1) break;

    const inner = result.slice(openTagEnd + 1, closeIndex);
    const before = result.slice(0, openIndex);
    const after = result.slice(closeIndex + "</Attributes>".length);

    // The list already starts and ends with a newline, so drop a redundant one
    // where the surrounding text is also blank to avoid stacking blank lines.
    const rendered = renderAttributeList(inner);
    const withoutLeadingBlank =
      rendered.startsWith("\n") && /\n[ \t]*\n[ \t]*$/.test(before)
        ? rendered.slice(1)
        : rendered;
    const markdown =
      withoutLeadingBlank.endsWith("\n") && /^[ \t]*\n/.test(after)
        ? withoutLeadingBlank.slice(0, -1)
        : withoutLeadingBlank;

    result = before + markdown + after;
    openIndex = result.lastIndexOf("<Attributes");
  }

  return result;
};

/** Removes a leading YAML frontmatter block, if present. */
const stripFrontmatter = (content: string): string =>
  content.replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\s*\r?\n?/, "");

/**
 * Replaces `<Typedoc file="..." />` references with the body of the referenced
 * typedoc source file. Missing files are left in place with a warning rather
 * than failing the whole generation.
 */
export const resolveTypedocReferences = (
  content: string,
  typedocsDir: string,
): string =>
  content.replace(/<Typedoc\s+file="([^"]+)"\s*\/>/g, (match, file: string) => {
    const typedocPath = path.join(typedocsDir, `${file}.mdx`);
    if (!fs.existsSync(typedocPath)) {
      console.warn(`Warning: Typedoc file not found for LLM markdown: ${file}`);
      return match;
    }
    const body = fs.readFileSync(typedocPath, "utf-8");
    return stripFrontmatter(body).trim();
  });

/**
 * Replaces each `<AgentFirstSetup>` wrapper with its agent prompt, followed by
 * the manual steps it wraps. Prompt selection matches `AgentSetupPrompt`.
 */
export const convertAgentSetupToMarkdown = (content: string): string => {
  const openTag = "<AgentFirstSetup";
  const start = content.indexOf(openTag);
  if (start === -1) return content;

  const { end } = findOpeningTagEnd(content, start + openTag.length);
  const attributes = parseJsxAttributes(
    content.slice(start + openTag.length, end - 1),
  );
  const prompt =
    asString(attributes.prompt) ||
    (attributes.inApp ? KNOCK_IN_APP_SETUP_PROMPT : KNOCK_SETUP_PROMPT);

  const converted = [
    "**Set up with an agent.** Give your coding agent this prompt:",
    `\`\`\`text\n${prompt}\n\`\`\``,
    "**Set up manually.** Follow the steps below:",
  ].join("\n\n");

  return (
    content.slice(0, start) +
    converted +
    "\n\n" +
    convertAgentSetupToMarkdown(
      content.slice(end).replace("</AgentFirstSetup>", "").trimStart(),
    )
  );
};

/** Markdown fence languages that differ from our snippet keys. */
const FENCE_LANGUAGES: Record<string, string> = {
  curl: "bash",
  shell: "bash",
  node: "javascript",
  jsweb: "javascript",
};

const LANGUAGE_LABELS: Record<string, string> = {
  curl: "cURL",
  shell: "Shell",
  node: "Node.js",
  javascript: "JavaScript",
  jsweb: "JavaScript (web)",
  ruby: "Ruby",
  python: "Python",
  php: "PHP",
  go: "Go",
  java: "Java",
  csharp: "C#",
  elixir: "Elixir",
  swift: "Swift",
  kotlin: "Kotlin",
  json: "JSON",
  yaml: "YAML",
};

/** Drops blank lines around a sample and the indentation its lines share. */
const dedent = (code: string): string => {
  const lines = code
    .replace(/^(?:[ \t]*\n)+/, "")
    .trimEnd()
    .split("\n");
  const indents = lines
    .filter((line) => line.trim())
    .map((line) => line.length - line.trimStart().length);
  const shared = Math.min(...indents);
  return lines.map((line) => line.slice(shared)).join("\n");
};

/**
 * Replaces each `<MultiLangCodeBlock>` with its title and one fenced code block
 * per language. Blocks keep the tag's indentation, so samples inside lists and
 * accordions stay nested. An unknown snippet throws, because the page itself
 * would fail to render.
 */
export const convertMultiLangCodeBlocksToMarkdown = (
  content: string,
): string => {
  const openTag = "<MultiLangCodeBlock";
  const start = content.indexOf(openTag);
  if (start === -1) return content;

  const { end, selfClosing } = findOpeningTagEnd(
    content,
    start + openTag.length,
  );
  const attributes = parseJsxAttributes(
    content.slice(start + openTag.length, selfClosing ? end - 2 : end - 1),
  );
  const name = asString(attributes.snippet);
  const snippet = snippets[name];
  if (!snippet) {
    throw new Error(`Unknown code snippet in LLM markdown: ${name}`);
  }

  const title = asString(attributes.title);
  const blocks = SNIPPET_LANGUAGE_ORDER.filter(
    (language) => language in snippet,
  ).map((language) => {
    const fence = FENCE_LANGUAGES[language] ?? language;
    return `${LANGUAGE_LABELS[language]}:\n\n\`\`\`${fence}\n${dedent(
      snippet[language],
    )}\n\`\`\``;
  });

  const lineStart = content.lastIndexOf("\n", start - 1) + 1;
  const indent = content.slice(lineStart, start).match(/^[ \t]*$/)?.[0] ?? "";
  const converted = [...(title ? [`**${title}**`] : []), ...blocks]
    .join("\n\n")
    .replace(/\n(?=[^\n])/g, `\n${indent}`);

  return (
    content.slice(0, start) +
    converted +
    convertMultiLangCodeBlocksToMarkdown(content.slice(end))
  );
};

/**
 * Replaces each `<GetStartedWithKnock>` with the same steps the page shows, at
 * the tag's indentation.
 */
export const convertGetStartedToMarkdown = (content: string): string =>
  content.replace(
    /^([ \t]*)<GetStartedWithKnock\b([^>]*?)\/>/gm,
    (_match, indent: string, props: string) => {
      const attributes = parseJsxAttributes(props);
      const options = {
        install: asString(attributes.install),
        publicKey: asString(attributes.publicKey),
        secretKey: asString(attributes.secretKey),
        feedChannelId: asString(attributes.feedChannelId),
        guideChannelId: asString(attributes.guideChannelId),
      };
      const valuesCode = getValuesCode(options);
      const codeOnly = attributes.codeOnly === true;
      const steps = getDashboardSteps(options).map(
        ({ before, link, after }) =>
          `${before}[${link.label}](${link.href})${after}`,
      );
      return [
        `**${GET_STARTED_TITLE}**`,
        ...(codeOnly ? [] : [`**${CODE_TAB_TITLE}**`]),
        GET_STARTED_INTRO,
        `\`\`\`bash title="${getSetupTitle(options)}"\n${getSetupCode(
          options,
        )}\n\`\`\``,
        ...(valuesCode
          ? [`\`\`\`bash title="${VALUES_TITLE}"\n${valuesCode}\n\`\`\``]
          : []),
        "To learn more about temporary accounts, see [agent registration](/developer-tools/agent-registration).",
        ...(codeOnly
          ? []
          : [
              `**${DASHBOARD_TAB_TITLE}**`,
              steps.length > 1
                ? steps.map((step, index) => `${index + 1}. ${step}`).join("\n")
                : steps[0],
            ]),
      ]
        .join("\n\n")
        .replace(/^(?=.)/gm, indent);
    },
  );

/** Replaces `<SetupTabs>` with the content of every tab, each under its title. */
export const convertSetupTabsToMarkdown = (content: string): string =>
  content
    .replace(/^[ \t]*<\/?SetupTabs>[ \t]*\n+/gm, "")
    .replace(/^[ \t]*<\/SetupTab>[ \t]*\n+/gm, "")
    .replace(/^([ \t]*)<SetupTab title="([^"]+)">[ \t]*\n+/gm, "$1**$2**\n\n");

/**
 * Prepares raw MDX for LLM/markdown output: inlines `<Typedoc>` references, then
 * converts the `<AgentFirstSetup>`, `<GetStartedWithKnock>`,
 * `<SetupTabs>`, `<MultiLangCodeBlock>`, and `<Attributes>` components (including any that came from the inlined typedoc content) into
 * markdown.
 */
export const convertMdxForLlm = (
  content: string,
  typedocsDir: string,
): string => {
  const withTypedocs = resolveTypedocReferences(content, typedocsDir);
  return convertAttributesToMarkdown(
    convertMultiLangCodeBlocksToMarkdown(
      convertSetupTabsToMarkdown(
        convertGetStartedToMarkdown(convertAgentSetupToMarkdown(withTypedocs)),
      ),
    ),
  );
};
