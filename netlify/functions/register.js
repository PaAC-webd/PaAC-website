export const handler = async (event) => {
  const appsScriptUrl =
    process.env.APPS_SCRIPT_URL || process.env.VITE_APPS_SCRIPT_URL;

  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
      body: "",
    };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ok: false, error: "Method not allowed." }),
    };
  }

  if (!appsScriptUrl) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ok: false,
        error: "Server registration endpoint is not configured.",
      }),
    };
  }

  try {
    const upstreamResponse = await fetch(appsScriptUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: event.body || "{}",
      redirect: "follow",
    });

    const responseText = await upstreamResponse.text();
    let parsed;
    try {
      parsed = JSON.parse(responseText);
    } catch {
      return {
        statusCode: 502,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ok: false,
          error: "Received an invalid response from Google Apps Script.",
        }),
      };
    }

    const responsePayload = {
      ...parsed,
      ...(parsed && typeof parsed === "object"
        ? {
            assignmentUrl: parsed.assignmentUrl ?? "",
            assignmentRequired: Boolean(parsed.assignmentRequired),
          }
        : {}),
    };

    return {
      statusCode: upstreamResponse.ok ? 200 : upstreamResponse.status,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(responsePayload),
    };
  } catch (error) {
    return {
      statusCode: 502,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ok: false,
        error: error.message || "Failed to reach Google Apps Script.",
      }),
    };
  }
};
