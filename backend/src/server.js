import app from "./app.js";
import connectDB from "./config/db.js";
import env, { validateEnv } from "./config/env.js";

const startServer = async () => {
  try {
    validateEnv();
    await connectDB();

    app.listen(env.port, () => {
      console.log(`snapspace server running on port ${env.port} (${env.nodeEnv})`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
