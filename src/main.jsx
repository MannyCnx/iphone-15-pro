import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "https://3af80d29fade261faa323c02539919d4@o4507141675220992.ingest.de.sentry.io/4507141677645904",
  integrations: [
    Sentry.browserTracingIntegration(),
    // Replay masks all text and blocks all media by default.
    Sentry.replayIntegration(),
  ],
  // Don't send visitors' IP addresses or other personal data.
  sendDefaultPii: false,
  tracesSampleRate: 1.0,
  tracePropagationTargets: ["localhost"],
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Sentry.ErrorBoundary
      fallback={({ error }) => (
        <div style={{ color: "#fff", padding: "2rem", fontFamily: "sans-serif" }}>
          <p>Sorry, this page couldn&apos;t load in your browser.</p>
          <p style={{ opacity: 0.6, fontSize: "0.8rem" }}>
            {String(error?.message || error)}
          </p>
        </div>
      )}
    >
      <App />
    </Sentry.ErrorBoundary>
  </React.StrictMode>,
);
