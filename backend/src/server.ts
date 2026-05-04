/**
 * Server Entry Point
 *
 * Loads environment variables, then starts the HTTP server.
 * Separated from app.ts so tests can import the app without binding a port.
 */
import "dotenv/config";
import app from "./app";

const PORT = parseInt(process.env.PORT || "3001", 10);

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || "development"}`);
});
