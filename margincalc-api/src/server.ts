import app from "./app";
import { env } from "./config/env";

// 0.0.0.0 để Docker định tuyến được traffic vào container
app.listen(env.port, "0.0.0.0", () => {
  console.log(`Backend is running on port ${env.port}`);
});
