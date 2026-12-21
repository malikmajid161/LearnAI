const config = require("./electron-builder.json");

module.exports = {
  ...config,
  extraResources: [
    ...config.extraResources,
    { from: "server-dist/training-server", to: "training-server" },
  ],
};
