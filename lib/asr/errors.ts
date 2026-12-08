export type AsrErrorCode =
  | "ASR_NOT_CONFIGURED"
  | "ASR_TIMEOUT"
  | "ASR_FAILED"
  | "ASR_HALLUCINATION"
  | "AUDIO_TOO_LARGE"
  | "AUDIO_TYPE"
  | "NO_AUDIO"
  | "RATE_LIMITED";

export class AsrError extends Error {
  code: AsrErrorCode;
  status: number;

  constructor(code: AsrErrorCode, message: string, status = 502) {
    super(message);
    this.name = "AsrError";
    this.code = code;
    this.status = status;
  }
}
