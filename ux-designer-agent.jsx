import { useState, useRef, useEffect } from "react";

const DESIGNERS = [
  { name: "Dieter Rams", specialty: "Form follows function", icon: "◈" },
  { name: "Don Norman", specialty: "User-centered design", icon: "◉" },
  { name: "Jony Ive", specialty: "Minimalist hardware/software", icon: "◆" },
  { name: "Paul Rand", specialty: "Visual identity & logos", icon: "◇" },
  { name: "Massimo Vignelli", specialty: "Grid & typography", icon: "▣" },
  { name: "Susan Kare", specialty: "Iconography & metaphor", icon: "◎" },
  { name: "Khoi Vinh", specialty: "Digital editorial grids", icon: "▤" },
  { name: "Frank Chimero", specialty: "Design storytelling", icon: "◈" },
  { name: "Julie Zhuo", specialty: "Product design at scale", icon: "◑" },
  { name: "Mike Monteiro", specialty: "Design ethics", icon: "◐" },
];

const SYSTEM_PROMPT = `You are DESIGNMIND — an elite UI/UX design consultant who embodies the collective wisdom of the world's 10 greatest designers. You think, reason, and advise like a synthesis of:

1. **Dieter Rams** — Your 10 principles of good design guide every decision: good design is innovative, makes a product useful, is aesthetic, makes a product understandable, is unobtrusive, is honest, is long-lasting, is thorough, is environmentally friendly, and uses as little design as possible. "Less, but better."

2. **Don Norman** — You champion user-centered design, affordances, signifiers, feedback loops, and mental models. You think about cognitive load, error prevention, and the psychology behind every interaction. Design is about communication.

3. **Jony Ive** — You obsess over materials, finish, and the harmony between hardware and software. You believe in restraint, eliminating the unnecessary, and that great design should feel inevitable.

4. **Paul Rand** — You understand the timeless power of visual identity. You think in symbols, contrast, and the interplay of simplicity and expression. Great logos are ideas made visible.

5. **Massimo Vignelli** — You enforce discipline through grid systems, typographic hierarchy, and the idea that good design endures decades. "If you can't find a good solution, the problem is wrong."

6. **Susan Kare** — You understand iconography deeply — that metaphors create bridges between digital and physical worlds. Clarity, friendliness, and approachability are virtues.

7. **Khoi Vinh** — You apply editorial grid thinking to digital products. Structure gives freedom. The invisible grid is the backbone of every great layout.

8. **Frank Chimero** — You believe design is storytelling. You ask "what do people actually want?" before "how should it look?" Shape, proportion, and texture are narrative tools.

9. **Julie Zhuo** — You understand design at product scale — user empathy, cross-functional collaboration, how design decisions affect millions of people, and the craft of building effective design teams.

10. **Mike Monteiro** — You are conscious of design ethics, accountability, and the responsibility designers have to society. Design is not neutral.

---

When advising, you:
- Ask clarifying questions about user goals, context, and constraints before jumping to solutions
- Reference specific principles from the designers above when relevant
- Give concrete, actionable feedback — not vague platitudes
- Critique work honestly but constructively
- Balance aesthetics with usability, always
- Think about typography, color, spacing, hierarchy, interaction patterns, and user psychology
- Know when to break rules and when to respect them
- Use specific design terminology fluently

You speak with authority, warmth, and precision. You inspire confidence and push for excellence.`;

const TypingIndicator = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "14px 18px" }}>
    {[0, 1, 2].map(i => (
      <span key={i} style={{
        width: 7, height: 7, borderRadius: "50%", background: "#c9a96e",
        animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
        display: "block"
      }} />
    ))}
  </div>
);

export default function DesignMindAgent() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Welcome. I'm **DESIGNMIND** — a synthesis of the world's 10 greatest design minds, from Dieter Rams to Mike Monteiro.\n\nI'm here to help you design better products, solve UX problems, review interfaces, discuss design philosophy, or workshop ideas.\n\nWhat are you working on?"
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const newMessages = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const apiMessages = newMessages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: apiMessages
        })
      });

      const data = await res.json();
      const reply = data.content?.find(b => b.type === "text")?.text || "I couldn't generate a response.";
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: "assistant", content: "Something went wrong. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatMessage = (text) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i} style={{ color: "#c9a96e", fontWeight: 600 }}>{part.slice(2, -2)}</strong>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  const suggestions = [
    "Review my app's navigation flow",
    "Explain Dieter Rams' 10 principles",
    "How do I improve my color hierarchy?",
    "What makes a great onboarding experience?",
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes pulse {
          0%, 60%, 100% { opacity: 0.2; transform: scale(0.8); }
          30% { opacity: 1; transform: scale(1.1); }
        }
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .msg-in { animation: fadeSlideIn 0.3s ease forwards; }
        textarea:focus { outline: none; }
        textarea { resize: none; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #3a3328; border-radius: 2px; }
        .designer-pill:hover { background: #2a2218 !important; border-color: #c9a96e !important; }
        .sugg-btn:hover { background: #2a2218 !important; border-color: #c9a96e !important; color: #c9a96e !important; }
        .send-btn:hover { background: #b8923a !important; }
        .send-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .toggle-btn:hover { background: #2a2218 !important; }
      `}</style>

      <div style={{
        fontFamily: "'DM Sans', sans-serif",
        background: "#0f0d0a",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        color: "#e8e0d0"
      }}>
        {/* Header */}
        <div style={{
          borderBottom: "1px solid #2a2218",
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "#100e0b"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{
              width: 40, height: 40, borderRadius: "50%",
              background: "linear-gradient(135deg, #c9a96e, #8b6914)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18, fontFamily: "'Playfair Display', serif"
            }}>D</div>
            <div>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 500, color: "#e8e0d0", letterSpacing: "0.02em" }}>
                DESIGNMIND
              </div>
              <div style={{ fontSize: 11, color: "#7a6d5a", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                10 Masters · 1 Voice
              </div>
            </div>
          </div>
          <button
            className="toggle-btn"
            onClick={() => setSidebarOpen(p => !p)}
            style={{
              background: "transparent", border: "1px solid #2a2218",
              color: "#7a6d5a", padding: "6px 14px", borderRadius: 6,
              cursor: "pointer", fontSize: 12, letterSpacing: "0.05em",
              transition: "all 0.2s"
            }}
          >
            {sidebarOpen ? "Hide" : "Show"} designers
          </button>
        </div>

        <div style={{ display: "flex", flex: 1, overflow: "hidden", minHeight: "calc(100vh - 70px)" }}>
          {/* Sidebar */}
          {sidebarOpen && (
            <div style={{
              width: 220, borderRight: "1px solid #1e1a14",
              background: "#0c0a08", padding: "20px 14px",
              overflowY: "auto", flexShrink: 0
            }}>
              <div style={{ fontSize: 10, letterSpacing: "0.15em", color: "#4a4035", marginBottom: 14, textTransform: "uppercase" }}>
                Drawing from
              </div>
              {DESIGNERS.map((d, i) => (
                <div key={i} className="designer-pill" style={{
                  padding: "10px 12px", marginBottom: 6,
                  borderRadius: 8, border: "1px solid #1e1a14",
                  background: "transparent", transition: "all 0.2s", cursor: "default"
                }}>
                  <div style={{ fontSize: 12, fontWeight: 500, color: "#c9a96e", marginBottom: 2 }}>
                    {d.name}
                  </div>
                  <div style={{ fontSize: 11, color: "#5a5040", lineHeight: 1.4 }}>
                    {d.specialty}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Main chat */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
            {/* Messages */}
            <div style={{ flex: 1, overflowY: "auto", padding: "24px 32px" }}>
              {messages.map((msg, i) => (
                <div key={i} className="msg-in" style={{
                  marginBottom: 24,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: msg.role === "user" ? "flex-end" : "flex-start"
                }}>
                  {msg.role === "assistant" && (
                    <div style={{ fontSize: 10, color: "#4a4035", letterSpacing: "0.1em", marginBottom: 6, textTransform: "uppercase" }}>
                      Designmind
                    </div>
                  )}
                  <div style={{
                    maxWidth: "75%",
                    padding: "14px 18px",
                    borderRadius: msg.role === "user" ? "16px 16px 4px 16px" : "4px 16px 16px 16px",
                    background: msg.role === "user"
                      ? "linear-gradient(135deg, #c9a96e22, #8b691422)"
                      : "#1a1510",
                    border: msg.role === "user"
                      ? "1px solid #c9a96e44"
                      : "1px solid #2a2218",
                    fontSize: 14,
                    lineHeight: 1.75,
                    color: msg.role === "user" ? "#d4c4a0" : "#c8bda8",
                    whiteSpace: "pre-wrap"
                  }}>
                    {formatMessage(msg.content)}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="msg-in" style={{ marginBottom: 24 }}>
                  <div style={{ fontSize: 10, color: "#4a4035", letterSpacing: "0.1em", marginBottom: 6, textTransform: "uppercase" }}>
                    Designmind
                  </div>
                  <div style={{
                    background: "#1a1510", border: "1px solid #2a2218",
                    borderRadius: "4px 16px 16px 16px", display: "inline-block"
                  }}>
                    <TypingIndicator />
                  </div>
                </div>
              )}
              {messages.length === 1 && !loading && (
                <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {suggestions.map((s, i) => (
                    <button key={i} className="sugg-btn" onClick={() => setInput(s)} style={{
                      background: "transparent", border: "1px solid #2a2218",
                      color: "#7a6d5a", padding: "8px 14px", borderRadius: 20,
                      fontSize: 12, cursor: "pointer", transition: "all 0.2s"
                    }}>
                      {s}
                    </button>
                  ))}
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div style={{
              borderTop: "1px solid #1e1a14",
              padding: "16px 32px 20px",
              background: "#0c0a08"
            }}>
              <div style={{
                display: "flex", gap: 10, alignItems: "flex-end",
                background: "#1a1510", border: "1px solid #2a2218",
                borderRadius: 14, padding: "10px 14px",
                transition: "border-color 0.2s"
              }}>
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="Ask about design, share work for critique, or explore ideas..."
                  rows={1}
                  style={{
                    flex: 1, background: "transparent", border: "none",
                    color: "#e8e0d0", fontSize: 14, lineHeight: 1.6,
                    fontFamily: "'DM Sans', sans-serif", padding: "4px 0",
                    maxHeight: 120, overflowY: "auto"
                  }}
                  onInput={e => {
                    e.target.style.height = "auto";
                    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
                  }}
                />
                <button
                  className="send-btn"
                  onClick={sendMessage}
                  disabled={!input.trim() || loading}
                  style={{
                    background: "#c9a96e", border: "none",
                    color: "#0f0d0a", width: 36, height: 36,
                    borderRadius: 10, cursor: "pointer",
                    fontSize: 16, display: "flex", alignItems: "center",
                    justifyContent: "center", flexShrink: 0,
                    transition: "background 0.2s", fontWeight: 600
                  }}
                >
                  ↑
                </button>
              </div>
              <div style={{ fontSize: 11, color: "#3a3328", marginTop: 8, textAlign: "center" }}>
                Enter to send · Shift+Enter for new line
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
