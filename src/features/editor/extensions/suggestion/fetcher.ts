import z from "zod";
import ky from "ky";
import { toast } from "sonner";

const SuggestionRequestSchema = z.object({
  fileName: z.string(),
  code: z.string(),
  currentLine: z.string(),
  previousLines: z.string(),
  textBeforeCursor: z.string(),
  textAfterCursor: z.string(),
  nextLines: z.string(),
  lineNumber: z.number(),
});

const SuggestionResponseSchema = z.object({
  suggestion: z.string(),
});

// Converting from zod objects to typescript types. Using native typeof will return the zod object
type SuggestionRequest = z.infer<typeof SuggestionRequestSchema>;
type SuggestionResponse = z.infer<typeof SuggestionResponseSchema>;

export const fetcher = async (
  payload: SuggestionRequest,
  signal: AbortSignal,
): Promise<string | null> => {
  try {
    const validatedPayload = SuggestionRequestSchema.parse(payload);

    const response = await ky
      .post("/api/suggestion", {
        json: validatedPayload,
        signal,
        retry: 0,
        timeout: 10_000,
      })
      .json<SuggestionResponse>();

    const validatedResponse = SuggestionResponseSchema.parse(response);
    return validatedResponse.suggestion || null;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return null;
    }
    toast.error("Failed to fetch AI completion");

    return null;
  }
};
