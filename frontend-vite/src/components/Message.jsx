import { Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function Message({ role, content, userName }) {
  const initial = userName ? userName.charAt(0).toUpperCase() : "U";

  return (
    <div className={`message-row ${role}`}>
      <div className="message-avatar">
        {role === "user" ? initial : <Sparkles size={17} />}
      </div>

      <div className="message-content">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
      </div>
    </div>
  );
}

export default Message;
