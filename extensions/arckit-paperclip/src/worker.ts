import { definePlugin, runWorker } from "@paperclipai/plugin-sdk";
import { registerCommandTools } from "./tools/command-tools.js";
import { registerUtilityTools } from "./tools/utility-tools.js";

const plugin = definePlugin({
  async setup(ctx) {
    registerCommandTools(ctx);
    registerUtilityTools(ctx);
    ctx.logger.info("ArcKit plugin setup complete");
  },
  async onHealth() {
    return { status: "ok", message: "ArcKit plugin ready" };
  },
  // Every ArcKit tool finishes its work inside the call and leaves no timer,
  // socket or process running, so nothing is left once calls have finished.
  // Without this hook Paperclip can't let the server sleep while ArcKit is on.
  async onIdleDrain() {
    return "none";
  },
});

export default plugin;
runWorker(plugin, import.meta.url);
