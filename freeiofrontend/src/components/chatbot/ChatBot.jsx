import { useState, useRef, useEffect } from "react";
import "./chatBot.css";

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! 👋 How can I help you today?",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const quickReplies = [
    "How it works?",
    "Pricing",
    "Contact support",
    "FAQs",
  ];

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!inputValue.trim()) return;

    // Add user message
    const userMessage = {
      id: messages.length + 1,
      text: inputValue,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    // Simulate bot response (replace with actual API call)
    setTimeout(() => {
      const botMessage = {
        id: messages.length + 2,
        text: generateBotResponse(inputValue),
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
      setIsLoading(false);
    }, 1000);
  };

  const generateBotResponse = (userInput) => {
    const input = userInput.toLowerCase();

    if (
      input.includes("how") ||
      input.includes("work") ||
      input.includes("start")
    ) {
      return "🚀 Freeio makes it easy to find skilled freelancers or post projects. Simply create an account, post your project, and start receiving bids from talented professionals!";
    } else if (input.includes("price") || input.includes("cost")) {
      return "💰 Our pricing is flexible and competitive. We charge a small commission on successful projects. No upfront fees! Visit our pricing page for detailed information.";
    } else if (input.includes("contact") || input.includes("support")) {
      return "📞 You can reach our support team at support@Freeio.com or contact us through our contact form. We're available 24/7!";
    } else if (input.includes("payment") || input.includes("withdraw")) {
      return "💳 We support multiple payment methods including bank transfers, PayPal, and more. Earnings are securely transferred to your account.";
    } else if (input.includes("safe") || input.includes("secure")) {
      return "🔒 Your data and payments are 100% secure with encryption and fraud protection. We verify all users for safety.";
    } else if (input.includes("skill") || input.includes("category")) {
      return "🎯 We cover 50+ categories including Web Development, Design, Writing, Marketing, and much more!";
    } else {
      return "Thanks for your question! 😊 For more detailed assistance, please visit our help center or contact our support team. Is there anything else I can help with?";
    }
  };

  const handleQuickReply = (reply) => {
    setInputValue(reply);
    const userMessage = {
      id: messages.length + 1,
      text: reply,
      sender: "user",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    setTimeout(() => {
      const botMessage = {
        id: messages.length + 2,
        text: generateBotResponse(reply),
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="chatbot-container">
      {/* Chat Widget Button */}
      <button
        className={`chatbot-toggle ${isOpen ? "active" : ""}`}
        onClick={() => setIsOpen(!isOpen)}
        title="Chat with us"
      >
        {isOpen ? (
          <span className="icon" aria-hidden="true">
            <i className="fal fa-xmark" />
          </span>
        ) : (
          <span className="icon" aria-hidden="true">
            <i className="fal fa-comments" />
          </span>
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="chatbot-window">
          {/* Header */}
          <div className="chatbot-header">
            <div className="header-content">
              <h3>Freelancepivot Support</h3>
              <p className="status">Typically replies in minutes</p>
            </div>
            <button
              className="close-btn"
              onClick={() => setIsOpen(false)}
              title="Close chat"
            >
              <i className="fal fa-xmark" aria-hidden="true" />
            </button>
          </div>

          {/* Messages */}
          <div className="chatbot-messages">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`message ${message.sender === "user" ? "user-message" : "bot-message"}`}
              >
                <div className="message-content">
                  <p>{message.text}</p>
                  <span className="message-time">
                    {message.timestamp.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="message bot-message">
                <div className="message-content">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Replies */}
          {messages.length <= 1 && (
            <div className="quick-replies">
              <p className="quick-label">Quick replies:</p>
              <div className="replies-grid">
                {quickReplies.map((reply, index) => (
                  <button
                    key={index}
                    className="quick-reply-btn"
                    onClick={() => handleQuickReply(reply)}
                  >
                    {reply}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <form className="chatbot-input-form" onSubmit={handleSendMessage}>
            <div className="input-wrapper">
              <input
                type="text"
                placeholder="Type your message..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isLoading}
                className="message-input"
              />
              <button
                type="submit"
                disabled={isLoading || !inputValue.trim()}
                className="send-btn"
                title="Send message"
              >
                <i className="fal fa-paper-plane" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
