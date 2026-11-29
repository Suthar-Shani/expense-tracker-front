import { API_BASE_URL } from "../config/api";

/**
 * Custom error class for AI Assistant API failures.
 */
export class AiServiceError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = "AiServiceError";
    this.status = status;
  }
}

/**
 * Sends a natural-language question and recent conversation history
 * to the backend AI Financial Assistant endpoint (`POST /api/ai/ask`).
 *
 * @param {Object} params
 * @param {string} params.question - User question (1..2000 chars after trim)
 * @param {Array<{role: 'user' | 'model', text: string}>} [params.history] - Up to last 10 turns
 * @returns {Promise<{question: string, answer: string, model: string}>}
 */
export async function askAiAssistant({ question, history = [] }) {
  const trimmedQuestion = typeof question === "string" ? question.trim() : "";

  if (!trimmedQuestion) {
    throw new AiServiceError("Please enter a question.", 422);
  }
  if (trimmedQuestion.length > 2000) {
    throw new AiServiceError(
      "Question must be 2000 characters or fewer.",
      422
    );
  }

  const token = localStorage.getItem("authToken");
  if (!token) {
    throw new AiServiceError("Session expired. Please log in again.", 401);
  }

  const sanitizedHistory = Array.isArray(history)
    ? history
        .slice(-10)
        .filter(
          (item) =>
            item &&
            (item.role === "user" || item.role === "model") &&
            typeof item.text === "string" &&
            item.text.trim().length > 0
        )
        .map(({ role, text }) => ({ role, text }))
    : [];

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/ai/ask`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        question: trimmedQuestion,
        history: sanitizedHistory,
      }),
    });
  } catch {
    throw new AiServiceError(
      "Unable to reach the server. Please check your connection and try again.",
      0
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new AiServiceError(
        payload?.message || "Your session has expired. Please log in again.",
        401
      );
    }
    if (response.status === 422) {
      throw new AiServiceError(
        payload?.message || "Please enter a valid question (max 2000 characters).",
        422
      );
    }
    if (response.status === 429) {
      throw new AiServiceError(
        "AI is busy right now (free-tier limit). Please wait a few seconds and try again.",
        429
      );
    }
    throw new AiServiceError(
      payload?.message ||
        "The AI assistant is temporarily unavailable. Please try again.",
      response.status
    );
  }

  const data = payload?.data || {};
  return {
    question: data.question ?? trimmedQuestion,
    answer: data.answer ?? "",
    model: data.model ?? "gemini-2.5-flash",
  };
}
