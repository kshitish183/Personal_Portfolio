const app = require("./app");
const { env } = require("./config/env");

app.listen(env.port || 5000, () => {
  console.log(`Portfolio API running on port ${env.port || 5000}`);
});