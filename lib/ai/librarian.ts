import { AGENTS } from "./agents";
import { librarianOutputSchema } from "./schemas";
import { runAgent } from "./run-agent";

export type LibrarianSource = {
  title: string;
  kind: string;
  content: string;
};

export type LibrarianResult = {
  answer: string;
  citationIndexes: number[];
  provider: "mock" | "openai" | "mock-fallback";
};

export async function askLibrarian(
  userKey: string,
  question: string,
  sources: LibrarianSource[],
  fallback: { answer: string; citations: number[] },
): Promise<LibrarianResult> {
  const sourcePayload = sources.map((source, index) => ({
    index: index + 1,
    kind: source.kind,
    title: source.title,
    content: source.content.slice(0, 1200),
  }));
  const result = await runAgent({
    agent: "librarian",
    system: AGENTS.librarian.system,
    user: JSON.stringify({ question, sources: sourcePayload }),
    schema: librarianOutputSchema,
    userKey,
    schemaHint: '{"answer":"只基于资料的中文回答，句末标 [1]","citationIndexes":[1,2]}',
    mock: () => ({ answer: fallback.answer, citationIndexes: fallback.citations }),
  });
  const valid = result.data.citationIndexes.filter((index) => index >= 1 && index <= sources.length);
  if (result.provider === "openai" && valid.length === 0 && sources.length > 0) {
    return { answer: fallback.answer, citationIndexes: fallback.citations, provider: "mock-fallback" };
  }
  return { answer: result.data.answer, citationIndexes: valid, provider: result.provider };
}
