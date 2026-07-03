import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight, Loader2, BookOpen, ExternalLink, AlertCircle, RotateCcw } from "lucide-react";

interface Source {
  id: string;
  title: string;
  author: string;
  sector: string;
  year: number;
  imageUrl: string | null;
}

interface AiSearchResult {
  answer: string;
  sources: Source[];
}

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
}

const SUGGESTIONS = [
  "What are the key trends in Indian fintech?",
  "Which sectors are seeing the most VC activity?",
  "Tell me about the SaaS landscape in India",
  "What's happening in climate tech investing?",
];

export default function AiSearch({ onSelectReport }: { onSelectReport?: (id: string) => void }) {
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const searchMutation = useMutation({
    mutationFn: async (q: string) => {
      const history = messages.map((m) => ({ role: m.role, content: m.content }));
      const res = await apiRequest("POST", "/api/ai-search", { query: q, history });
      return res.json() as Promise<AiSearchResult>;
    },
    onSuccess: (data) => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer, sources: data.sources },
      ]);
      setError(null);
      setDisplayedText("");
      setIsTyping(true);
    },
    onError: (err: Error) => {
      setError(err.message || "Search failed. Please try again.");
      toast({ title: "Search failed", description: err.message || "Please try again.", variant: "destructive" });
    },
  });

  const latestAssistantMsg = messages.filter((m) => m.role === "assistant").pop();

  useEffect(() => {
    if (!isTyping || !latestAssistantMsg) return;
    const fullText = latestAssistantMsg.content;
    let i = 0;
    const speed = 6;
    const timer = setInterval(() => {
      i += 3;
      if (i >= fullText.length) {
        setDisplayedText(fullText);
        setIsTyping(false);
        clearInterval(timer);
      } else {
        setDisplayedText(fullText.substring(0, i));
      }
    }, speed);
    return () => clearInterval(timer);
  }, [isTyping, latestAssistantMsg]);

  useEffect(() => {
    if (messagesEndRef.current && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [displayedText, messages]);

  const handleSearch = (q?: string) => {
    const searchQuery = q || query;
    if (!searchQuery.trim()) return;
    setMessages((prev) => [...prev, { role: "user", content: searchQuery.trim() }]);
    setQuery("");
    setDisplayedText("");
    searchMutation.mutate(searchQuery.trim());
  };

  const handleNewConversation = () => {
    setQuery("");
    setMessages([]);
    setError(null);
    setDisplayedText("");
    setIsTyping(false);
    inputRef.current?.focus();
  };

  const hasConversation = messages.length > 0;

  return (
    <div className="w-full" data-testid="ai-search-container">
      <div className="mx-auto max-w-3xl">
        <div className="overflow-hidden rounded-lg border border-border/60 bg-card">

          {hasConversation && (
            <div className="flex items-center justify-between border-b border-border/40 px-5 py-2.5">
              <span className="text-xs font-medium text-muted-foreground">
                Research Assistant
              </span>
              <button
                onClick={handleNewConversation}
                className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                data-testid="button-new-conversation"
              >
                <RotateCcw className="h-3 w-3" />
                New chat
              </button>
            </div>
          )}

          {hasConversation && (
            <div
              ref={scrollContainerRef}
              className="max-h-[28rem] overflow-y-auto"
            >
              <div className="divide-y divide-border/30">
                {messages.map((msg, idx) => {
                  const isLast = idx === messages.length - 1;
                  const isLastAssistant = msg.role === "assistant" && isLast;

                  if (msg.role === "user") {
                    return (
                      <div key={idx} className="px-5 py-3.5 bg-muted/30">
                        <p className="text-sm font-medium text-foreground" data-testid={`text-user-message-${idx}`}>
                          {msg.content}
                        </p>
                      </div>
                    );
                  }

                  const textToShow = isLastAssistant && isTyping ? displayedText : msg.content;

                  return (
                    <div key={idx} className="px-5 py-4">
                      <div className="prose prose-sm max-w-none text-foreground/90" data-testid={`text-ai-answer-${idx}`}>
                        {textToShow.split("\n").map((line, i) => {
                          if (!line.trim()) return <br key={i} />;
                          if (line.startsWith("###")) {
                            return <h4 key={i} className="mb-1 mt-3 text-sm font-semibold text-foreground">{line.replace(/^#+\s*/, "")}</h4>;
                          }
                          if (line.startsWith("**") && line.endsWith("**")) {
                            return <p key={i} className="mb-1 mt-2 text-sm font-semibold text-foreground">{line.replace(/\*\*/g, "")}</p>;
                          }
                          if (line.startsWith("- ") || line.startsWith("• ")) {
                            return <p key={i} className="mb-0.5 pl-4 text-sm text-foreground/85">{"• " + line.replace(/^[-•]\s*/, "")}</p>;
                          }
                          return <p key={i} className="mb-1.5 text-sm leading-relaxed text-foreground/85">{line}</p>;
                        })}
                        {isLastAssistant && isTyping && <span className="inline-block h-4 w-0.5 animate-pulse bg-foreground/40" />}
                      </div>

                      {msg.sources && msg.sources.length > 0 && !(isLastAssistant && isTyping) && (
                        <div className="mt-4 border-t border-border/30 pt-3">
                          <div className="mb-2 flex items-center gap-2">
                            <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
                            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Sources</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {msg.sources.map((source) => (
                              <button
                                key={source.id}
                                onClick={() => onSelectReport?.(source.id)}
                                className="group flex items-center gap-2 rounded-md border border-border/60 bg-background px-3 py-2 text-left transition-all hover:border-foreground/20"
                                data-testid={`button-ai-source-${source.id}`}
                              >
                                {source.imageUrl ? (
                                  <img src={source.imageUrl} alt="" className="h-8 w-8 rounded object-cover" />
                                ) : (
                                  <div className="flex h-8 w-8 items-center justify-center rounded bg-muted">
                                    <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-medium text-foreground">{source.title}</p>
                                  <p className="text-[10px] text-muted-foreground">{source.author} · {source.year}</p>
                                </div>
                                <ExternalLink className="ml-1 h-3 w-3 shrink-0 text-muted-foreground/50 transition-colors group-hover:text-foreground" />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {searchMutation.isPending && (
                  <div className="px-5 py-5">
                    <div className="flex items-center gap-3">
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Analyzing reports...</span>
                    </div>
                  </div>
                )}
              </div>
              <div ref={messagesEndRef} />
            </div>
          )}

          <div className={`flex items-center gap-3 px-5 py-3.5 ${hasConversation ? "border-t border-border/40" : ""}`}>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder={hasConversation ? "Ask a follow-up question..." : "Ask about Indian markets, sectors, VC trends..."}
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
              disabled={searchMutation.isPending}
              data-testid="input-ai-search"
            />
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleSearch()}
              disabled={searchMutation.isPending || !query.trim()}
              className="shrink-0 h-8 px-3"
              data-testid="button-ai-search-submit"
            >
              {searchMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ArrowRight className="h-3.5 w-3.5" />
              )}
            </Button>
          </div>

          {!hasConversation && !searchMutation.isPending && (
            <div className="border-t border-border/40 px-5 py-3">
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleSearch(s)}
                    className="rounded-full border border-border/60 bg-background px-3 py-1 text-xs text-muted-foreground transition-all hover:border-foreground/20 hover:text-foreground"
                    data-testid={`button-ai-suggestion-${s.substring(0, 20).replace(/\s/g, "-")}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && !searchMutation.isPending && (
            <div className="border-t border-border/40 px-5 py-4">
              <div className="flex items-center gap-2 text-sm text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
