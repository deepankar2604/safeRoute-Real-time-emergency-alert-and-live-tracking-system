import { app, server } from "./app.js";
import dotenv from "dotenv";

dotenv.config({ path: ".env" });

const PORT = process.env.PORT || 4000;

server.listen(PORT, () => {
  console.log(`✅ SafeRoute backend running at http://localhost:${PORT}`);
});
