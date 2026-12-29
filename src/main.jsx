import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Rayan Studio render error:", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <main style={{ minHeight: "100vh", padding: "48px 24px", display: "grid", placeContent: "center", background: "#f8f7f3", color: "#262722", fontFamily: "Arial, sans-serif", textAlign: "center" }}>
          <div style={{ maxWidth: 560 }}>
            <p style={{ letterSpacing: 3, fontSize: 11 }}>RAYAN STUDIO</p>
            <h1 style={{ fontFamily: "Georgia, serif", fontWeight: 400 }}>Something needs attention.</h1>
            <p style={{ fontSize: 14, lineHeight: 1.7 }}>The page could not finish loading. This diagnostic message will help us identify the issue.</p>
            <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", textAlign: "left", padding: 16, background: "#eeece5", fontSize: 12, lineHeight: 1.6 }}>{String(this.state.error?.message || this.state.error)}</pre>
            <button onClick={() => window.location.reload()} style={{ padding: "13px 20px", background: "#34372e", color: "white", border: 0, marginTop: 12 }}>Reload page</button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(
    <React.StrictMode>
      <AppErrorBoundary>
        <App />
      </AppErrorBoundary>
    </React.StrictMode>
  );
} else {
  document.body.innerHTML = "<p style='padding:24px;font-family:Arial'>Rayan Studio could not find its page root element.</p>";
}
