import { useEffect, useState } from "react";
import {
  MessageSquare,
  PanelLeftClose,
  Plus,
  Send,
  Sparkles
} from "lucide-react";

const SCENES = [
  {
    id: "rate-limit",
    thread: "Express rate limiter",
    prompt: "Write a sliding window limiter middleware for /api/chat",
    intro: "Track request timestamps per IP and trim entries outside the active window:",
    codeTitle: "rateLimit.js",
    code: `const hits = new Map();

export function rateLimit(req, res, next) {
  const cutoff = Date.now() - 60000;
  const log = (hits.get(req.ip) || [])
    .filter((t) => t > cutoff);
  if (log.length >= 30) return res.sendStatus(429);
  hits.set(req.ip, [...log, Date.now()]);
  next();
}`,
    bullets: [],
    outro: ""
  },
  {
    id: "sql-plan",
    thread: "Postgres query plan",
    prompt: "Why is orders_by_user hitting a sequential scan?",
    intro: "A single-column index misses the status filter and sort order. Add a matching composite index:",
    codeTitle: "migration.sql",
    code: `CREATE INDEX CONCURRENTLY idx_orders_user_status
ON orders (user_id, status, created_at DESC);`,
    bullets: [],
    outro: "Building with CONCURRENTLY avoids locking table writes in production."
  },
  {
    id: "deploy-check",
    thread: "Release checklist",
    prompt: "What do we need before shipping auth cookies?",
    intro: "Confirm these three settings across the client and API service:",
    codeTitle: "",
    code: "",
    bullets: [
      "Send credentials: include on session requests",
      "Use SameSite=None and Secure in production",
      "Rewrite /login and /chat routes to index.html"
    ],
    outro: ""
  }
];

const SCENE_DURATION = 6800;
const TOTAL_DURATION = SCENES.length * SCENE_DURATION;

function sliceStreamedContent(scene, charBudget) {
  let left = charBudget;

  const intro = scene.intro.slice(0, left);
  left = Math.max(0, left - scene.intro.length);

  const code = scene.code.slice(0, left);
  left = Math.max(0, left - scene.code.length);

  const bullets = [];
  for (const item of scene.bullets) {
    if (left > 0) {
      bullets.push(item.slice(0, left));
    }
    left = Math.max(0, left - item.length);
  }

  const outro = scene.outro.slice(0, left);

  return { intro, code, bullets, outro };
}

function AuthShowcase() {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const intervalId = setInterval(() => {
      setElapsedMs((prev) => (prev + 40) % TOTAL_DURATION);
    }, 40);
    return () => clearInterval(intervalId);
  }, [paused]);

  const sceneIndex = Math.floor(elapsedMs / SCENE_DURATION);
  const localMs = elapsedMs % SCENE_DURATION;
  const scene = SCENES[sceneIndex];

  const isTypingPrompt = localMs < 1700;
  const promptSubmitted = localMs >= 1700;
  const isThinking = localMs >= 1850 && localMs < 2650;
  const showResponse = localMs >= 2650;

  const typedPromptCount = isTypingPrompt
    ? Math.floor((Math.min(localMs, 1480) / 1480) * scene.prompt.length)
    : 0;
  const composerText = isTypingPrompt
    ? scene.prompt.slice(0, typedPromptCount)
    : "";

  const bulletText = scene.bullets.join("\n");
  const totalStreamChars =
    scene.intro.length +
    scene.code.length +
    bulletText.length +
    scene.outro.length;

  const streamProgress = showResponse
    ? Math.min(1, (localMs - 2650) / 2900)
    : 0;
  const {
    intro: visibleIntro,
    code: visibleCode,
    bullets: visibleBullets,
    outro: visibleOutro
  } = sliceStreamedContent(scene, Math.floor(totalStreamChars * streamProgress));

  const selectThread = (index) => {
    setElapsedMs(index * SCENE_DURATION + 2750);
  };

  return (
    <div className="auth-showcase">
      <div
        className="showcase-window"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <aside className="showcase-sidebar">
          <div className="showcase-sidebar-header">
            <div className="showcase-brand">
              <Sparkles size={15} />
              <span>Aether GPT</span>
            </div>
            <span className="showcase-collapse-icon">
              <PanelLeftClose size={13} />
            </span>
          </div>

          <div className="showcase-new-chat">
            <Plus size={12} />
            <span>New Chat</span>
          </div>

          <div className="showcase-threads-label">Your Conversations</div>

          <div className="showcase-threads">
            {SCENES.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectThread(index)}
                className={`showcase-thread ${
                  index === sceneIndex ? "active" : ""
                }`}
              >
                <MessageSquare size={12} />
                <span>{item.thread}</span>
              </button>
            ))}
          </div>
        </aside>

        <div className="showcase-main">
          <div className="showcase-topbar">
            <span className="showcase-model-name">
              Aether GPT <span>3.6</span>
            </span>
          </div>

          <div className="showcase-messages">
            {!promptSubmitted ? (
              <div className="showcase-idle">
                <div className="showcase-idle-icon">
                  <Sparkles size={22} />
                </div>
                <h3>What can I help you with?</h3>
                <p>Ask anything. Explore ideas. Create something amazing.</p>
              </div>
            ) : (
              <>
                <div className="showcase-row showcase-user-enter">
                  <div className="showcase-avatar user">U</div>
                  <div className="showcase-bubble">{scene.prompt}</div>
                </div>

                {isThinking && (
                  <div className="showcase-row showcase-user-enter">
                    <div className="showcase-avatar assistant">
                      <Sparkles size={13} />
                    </div>
                    <div className="showcase-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                )}

                {showResponse && (
                  <div className="showcase-row">
                    <div className="showcase-avatar assistant">
                      <Sparkles size={13} />
                    </div>
                    <div className="showcase-response">
                      {visibleIntro && (
                        <p className="showcase-text">
                          {visibleIntro}
                          {streamProgress < 1 &&
                            !visibleCode &&
                            visibleBullets.length === 0 && (
                              <span className="showcase-cursor"></span>
                            )}
                        </p>
                      )}

                      {visibleCode && (
                        <div className="showcase-code-block">
                          <div className="showcase-code-head">
                            <span>{scene.codeTitle}</span>
                          </div>
                          <pre>
                            <code>
                              {visibleCode}
                              {streamProgress < 1 && !visibleOutro && (
                                <span className="showcase-cursor"></span>
                              )}
                            </code>
                          </pre>
                        </div>
                      )}

                      {visibleBullets.length > 0 && (
                        <ul className="showcase-list">
                          {visibleBullets.map((item, idx) => (
                            <li key={idx}>
                              {item}
                              {idx === visibleBullets.length - 1 &&
                                streamProgress < 1 && (
                                  <span className="showcase-cursor"></span>
                                )}
                            </li>
                          ))}
                        </ul>
                      )}

                      {visibleOutro && (
                        <p className="showcase-text showcase-outro">
                          {visibleOutro}
                          {streamProgress < 1 && (
                            <span className="showcase-cursor"></span>
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="showcase-composer">
            <div className="showcase-input">
              <span className={composerText ? "typed" : "placeholder"}>
                {composerText || "What's the plan?"}
                {isTypingPrompt && <span className="showcase-cursor"></span>}
              </span>
              <div
                className={`showcase-send ${
                  composerText.length > 0 ? "ready" : ""
                } ${localMs >= 1620 && localMs < 1780 ? "pulse" : ""}`}
              >
                <Send size={13} />
              </div>
            </div>
            <p className="showcase-disclaimer">
              Aether GPT can make mistakes. Verify important information.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthShowcase;
