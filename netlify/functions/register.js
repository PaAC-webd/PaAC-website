import { forwardRegistration } from "../../server/registerHandler.js";

export const handler = async (event) => {
  const appsScriptUrl =
    process.env.APPS_SCRIPT_URL || process.env.VITE_APPS_SCRIPT_URL;

  return forwardRegistration({
    method: event.httpMethod,
    rawBody: event.body || "{}",
    appsScriptUrl,
  });
};
