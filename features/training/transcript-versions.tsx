import type { useRecorder } from "./use-recorder";

type Versions = Pick<ReturnType<typeof useRecorder>, "original" | "alternative" | "previewText" | "setTranscript" | "finalizing">;

export function TranscriptVersions({ recorder, onSelect }: { recorder: Versions; onSelect?: (text: string) => void }) {
  if (recorder.finalizing || (!recorder.original && !recorder.alternative)) return null;
  const variants = [
    ["实时稿", recorder.previewText],
    ["整段转写", recorder.alternative],
    ["校正前的文字", recorder.original],
  ];
  return (
    <details className="my-2 w-full min-w-0 text-sm text-muted">
      <summary className="cursor-pointer">{recorder.alternative ? "对照实时稿与整段转写" : "对照校正前的转写"}</summary>
      {variants.map(([label, text]) => text && (
        <div key={label} className="my-2 break-words">
          <p>{text}</p>
          <button type="button" className="underline" onClick={() => {
            recorder.setTranscript(text);
            onSelect?.(text);
          }}>使用{label}</button>
        </div>
      ))}
    </details>
  );
}
