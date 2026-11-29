import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Sparkles,
  X,
  Send,
  Trash2,
  RotateCcw,
  AlertCircle,
  Bot,
} from "lucide-react";
import { askAiAssistant, AiServiceError } from "../services/aiService";
import MarkdownRenderer from "./MarkdownRenderer";

const MAX_QUESTION_LENGTH = 2000;

const STARTER_PROMPTS = [
  "How much did I spend this month?",
  "Which category am I overspending on?",
  "What is my total balance across accounts?",
  "How can I improve my savings rate?",
];

const PUBLIC_PATHS = ["/login", "/register", "/signup", "/reset-password"];

function createMessageId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function AiAssistant() {
  const location = useLocation();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState(null);
  const [lastFailedQuestion, setLastFailedQuestion] = useState(null);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const hasToken = !!localStorage.getItem("authToken");
  const isPublicRoute = PUBLIC_PATHS.includes(location.pathname);
  const isAuthenticated = hasToken && !isPublicRoute;

  // Clear chat state and close drawer when logged out or on public routes
  useEffect(() => {
    if (!isAuthenticated) {
      setIsOpen(false);
      setMessages([]);
      setInput("");
      setValidationError(null);
      setLastFailedQuestion(null);
      setIsLoading(false);
    }
  }, [isAuthenticated, location.pathname]);

  // Listen for cross-tab logout
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === "authToken" && !e.newValue) {
        setIsOpen(false);
        setMessages([]);
        setInput("");
        setValidationError(null);
        setLastFailedQuestion(null);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Auto-scroll to newest message or loading indicator
  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, isOpen]);

  // Focus input when drawer opens
  useEffect(() => {
    if (isOpen && textareaRef.current) {
      const timer = setTimeout(() => textareaRef.current?.focus(), 150);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isAuthenticated) {
    return null;
  }

  const sendQuestion = async (rawText, { isRetry = false } = {}) => {
    if (isLoading) return;

    const trimmed = rawText.trim();
    if (!trimmed) {
      setValidationError("Please enter a question.");
      return;
    }
    if (trimmed.length > MAX_QUESTION_LENGTH) {
      setValidationError(
        `Question cannot exceed ${MAX_QUESTION_LENGTH} characters.`
      );
      return;
    }

    setValidationError(null);
    setLastFailedQuestion(null);

    // Build up to 10 prior non-error turns before appending the new user message
    const baseMessages = isRetry
      ? messages.filter((m) => !m.isError)
      : messages;

    const history = baseMessages
      .filter((m) => !m.isError)
      .slice(-10)
      .map(({ role, text }) => ({ role, text }));

    if (!isRetry) {
      const userMsg = {
        id: createMessageId(),
        role: "user",
        text: trimmed,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
    } else {
      // Remove previous error bubble before retrying
      setMessages((prev) => prev.filter((m) => !m.isError));
    }

    setIsLoading(true);

    try {
      const result = await askAiAssistant({
        question: trimmed,
        history,
      });

      const modelMsg = {
        id: createMessageId(),
        role: "model",
        text: result.answer || "I could not generate a response right now.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, modelMsg]);
    } catch (err) {
      if (err instanceof AiServiceError && err.status === 401) {
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");
        localStorage.removeItem("registeredUser");
        setMessages([]);
        setIsOpen(false);
        navigate("/login", { replace: true });
        return;
      }

      if (err instanceof AiServiceError && err.status === 422) {
        setValidationError(err.message);
        return;
      }

      const errorText =
        err?.message ||
        "Something went wrong while contacting the AI assistant.";
      setLastFailedQuestion(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId(),
          role: "model",
          text: errorText,
          timestamp: new Date().toISOString(),
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuestion(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && input.trim()) {
        sendQuestion(input);
      }
    }
  };

  const handleClearChat = () => {
    if (isLoading) return;
    setMessages([]);
    setValidationError(null);
    setLastFailedQuestion(null);
  };

  const handleRetry = () => {
    if (!lastFailedQuestion || isLoading) return;
    sendQuestion(lastFailedQuestion, { isRetry: true });
  };

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open AI Financial Assistant"
          className="fixed right-4 bottom-20 z-40 flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition-all hover:bg-indigo-700 hover:scale-105 active:scale-95 lg:bottom-6 lg:right-6"
        >
          <Sparkles size={18} />
          <span>Ask AI</span>
        </button>
      )}

      {/* Slide-over Chat Drawer */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Expense AI Assistant"
        >
          {/* Backdrop click to close */}
          <div
            className="flex-1"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <aside className="flex h-full w-full flex-col bg-slate-50 shadow-2xl sm:w-[430px] border-l border-slate-200">
            {/* Chat Header */}
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
                  <Sparkles size={18} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900 leading-tight">
                    Expense AI Assistant
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                    Powered by Gemini
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleClearChat}
                  disabled={messages.length === 0 || isLoading}
                  title="Clear Chat"
                  aria-label="Clear Chat"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-40 disabled:pointer-events-none"
                >
                  <Trash2 size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Close"
                  aria-label="Close AI Assistant"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Messages Container */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center px-2 py-6">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
                    <Bot size={24} />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    Ask anything about your finances
                  </h3>
                  <p className="mt-1 max-w-xs text-xs text-slate-500 leading-relaxed">
                    I can analyze your real balances, monthly spending,
                    category budgets, and recent transactions.
                  </p>

                  {/* Quick-Prompt Chips */}
                  <div className="mt-5 flex w-full flex-col gap-2">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        disabled={isLoading}
                        onClick={() => sendQuestion(prompt)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 shadow-2xs transition hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700 active:scale-[0.99] disabled:opacity-50"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg) => {
                  const isUser = msg.role === "user";

                  if (msg.isError) {
                    return (
                      <div
                        key={msg.id}
                        className="flex flex-col items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700"
                      >
                        <div className="flex items-start gap-2">
                          <AlertCircle
                            size={16}
                            className="mt-0.5 shrink-0 text-rose-600"
                          />
                          <p className="leading-relaxed">{msg.text}</p>
                        </div>
                        {lastFailedQuestion && (
                          <button
                            type="button"
                            onClick={handleRetry}
                            disabled={isLoading}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
                          >
                            <RotateCcw size={13} />
                            Retry
                          </button>
                        )}
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-2.5 shadow-2xs ${
                          isUser
                            ? "rounded-br-sm bg-indigo-600 text-sm text-white"
                            : "rounded-bl-sm border border-slate-200 bg-white text-slate-800"
                        }`}
                      >
                        {isUser ? (
                          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                            {msg.text}
                          </p>
                        ) : (
                          <MarkdownRenderer content={msg.text} />
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {/* Loading / Typing Indicator */}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 shadow-2xs">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-500 [animation-delay:-0.3s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-500 [animation-delay:-0.15s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-500" />
                    <span className="ml-1 text-xs font-medium text-slate-500">
                      Thinking...
                    </span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={handleSubmit}
              className="border-t border-slate-200 bg-white p-3"
            >
              {validationError && (
                <div className="mb-2 flex items-center gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-600">
                  <AlertCircle size={14} className="shrink-0" />
                  <span>{validationError}</span>
                </div>
              )}

              <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100 transition">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={input}
                  maxLength={MAX_QUESTION_LENGTH}
                  disabled={isLoading}
                  onChange={(e) => {
                    setInput(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about your spending, budgets, or savings..."
                  className="max-h-28 min-h-[38px] flex-1 resize-none bg-transparent px-1.5 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  aria-label="Send message"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs transition hover:bg-indigo-700 disabled:bg-slate-300 disabled:pointer-events-none"
                >
                  <Send size={16} />
                </button>
              </div>

              <div className="mt-1.5 flex items-center justify-between px-1 text-[10px] text-slate-400">
                <span>Enter to send · Shift+Enter for new line</span>
                <span
                  className={
                    input.length >= MAX_QUESTION_LENGTH - 100
                      ? "font-semibold text-amber-600"
                      : ""
                  }
                >
                  {input.length}/{MAX_QUESTION_LENGTH}
                </span>
              </div>
            </form>
          </aside>
        </div>
      )}
    </>
  );
}

export default AiAssistant;
