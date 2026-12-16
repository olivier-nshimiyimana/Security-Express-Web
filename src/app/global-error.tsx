"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f2f3f5",
          color: "#152033",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <section
          style={{
            width: "min(100% - 2rem, 26rem)",
            padding: "1.5rem",
            borderRadius: "16px",
            background: "#fff",
            boxShadow: "0 12px 32px rgba(21,32,51,0.1)",
            textAlign: "center",
          }}
        >
          <h1 style={{ margin: 0, fontSize: "1.15rem" }}>Something went wrong</h1>
          <p style={{ margin: "0.75rem 0 1.25rem", color: "#5c6b82", fontSize: "0.9rem" }}>
            Please try again. If the problem continues, contact your administrator.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              border: 0,
              borderRadius: "10px",
              background: "#c1121f",
              color: "#fff",
              fontWeight: 600,
              padding: "0.7rem 1.1rem",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </section>
      </body>
    </html>
  );
}
