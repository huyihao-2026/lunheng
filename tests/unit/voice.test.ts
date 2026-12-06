import { describe, expect, it } from "vitest";
import {
  classifyMicError,
  classifySpeechError,
  formatBytes,
  nextRecorderStatus,
} from "@/lib/voice/voice-utils";

describe("voice state machine", () => {
  it("moves idle → requesting → recording → stopping → recorded", () => {
    expect(nextRecorderStatus("idle", "request")).toBe("requesting");
    expect(nextRecorderStatus("requesting", "started")).toBe("recording");
    expect(nextRecorderStatus("recording", "stop")).toBe("stopping");
    expect(nextRecorderStatus("stopping", "recorded")).toBe("recorded");
  });

  it("allows retry from error or recorded", () => {
    expect(nextRecorderStatus("error", "request")).toBe("requesting");
    expect(nextRecorderStatus("recorded", "request")).toBe("requesting");
  });

  it("does not move recording to recorded before the blob lands", () => {
    expect(nextRecorderStatus("recording", "recorded")).toBe("recording");
  });
});

describe("voice error classification", () => {
  it("maps NotAllowedError to a Chinese permission message", () => {
    const result = classifyMicError(new DOMException("denied", "NotAllowedError"));
    expect(result.code).toBe("permission_denied");
    expect(result.message).toContain("麦克风");
    expect(result.message).toContain("文字");
  });

  it("maps NotFoundError and NotReadableError", () => {
    expect(classifyMicError(new DOMException("none", "NotFoundError")).code).toBe("no_device");
    expect(classifyMicError(new DOMException("busy", "NotReadableError")).code).toBe("device_busy");
  });

  it("keeps no-speech recoverable", () => {
    const result = classifySpeechError("no-speech");
    expect(result.fatal).toBe(false);
    expect(result.message).toContain("声音");
  });

  it("treats not-allowed as a speech recognition fatal, not a recorder stop", () => {
    const result = classifySpeechError("not-allowed");
    expect(result.fatal).toBe(true);
    expect(result.message).toContain("服务端");
  });

  it("marks network as retry-after-stop", () => {
    const result = classifySpeechError("network");
    expect(result.fatal).toBe(true);
    expect(result.message).toContain("重试");
  });
});

describe("formatBytes", () => {
  it("formats zero, kilobytes and megabytes", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(63 * 1024)).toBe("63 KB");
    expect(formatBytes(2.5 * 1024 * 1024)).toBe("2.5 MB");
  });
});
