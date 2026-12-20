const SPREADSHEET_ID = ""; // Optional: set explicit Spreadsheet ID if not container-bound
const SHEET_NAME = "Registrations";
const HEADERS = [
  "Timestamp",
  "Name",
  "Email",
  "College / Institute",
  "Roll Number",
  "Branch",
  "Year",
  "Project",
];

const VALID_YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Other"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_SUBJECT = "PaAC Open Projects — Registration Confirmation";

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatTimestamp(date) {
  const tz = Session.getScriptTimeZone() || "Asia/Kolkata";
  return Utilities.formatDate(date, tz, "dd MMM yyyy, hh:mm:ss a z");
}

function buildConfirmationEmail(details) {
  const formattedTime = formatTimestamp(details.timestamp);

  const plainLines = [
    "Hello " + details.name + ",",
    "",
    "Thank you for registering for the PaAC Open Projects programme.",
    "",
    "Your registration has been successfully received.",
    "",
    "Registration Details",
    "- Name: " + details.name,
    "- Email: " + details.email,
    "- College: " + details.college,
  ];

  if (details.rollNumber) {
    plainLines.push("- Roll Number: " + details.rollNumber);
  }

  plainLines.push(
    "- Branch: " + details.branch,
    "- Year: " + details.year,
    "- Project Applied For: " + details.project,
    "- Registration Timestamp: " + formattedTime,
    "",
    "We appreciate your interest in the project.",
    "",
    "Thank you,",
    "Programming and Algorithms Club (PaAC)",
    "IIT Roorkee"
  );

  const rollRow = details.rollNumber
    ? '<tr><td style="padding:8px 12px;color:#eca674;font-weight:600;border-bottom:1px solid rgba(236,166,116,0.2);">Roll Number</td><td style="padding:8px 12px;color:#ffffff;border-bottom:1px solid rgba(236,166,116,0.2);">' +
      escapeHtml(details.rollNumber) +
      "</td></tr>"
    : "";

  const htmlBody =
    '<div style="margin:0;padding:24px 12px;background-color:#07072f;font-family:\'Josefin Sans\',Arial,sans-serif;color:#f9ede9;">' +
    '<div style="max-width:600px;margin:0 auto;background-color:#050528;border:1px solid rgba(236,166,116,0.45);border-radius:16px;overflow:hidden;">' +
    '<div style="padding:24px 28px;background-color:#2d3787;border-bottom:2px solid #eca674;">' +
    '<h1 style="margin:0;font-size:22px;color:#eca674;font-family:Arial,sans-serif;">PaAC Open Projects</h1>' +
    '<p style="margin:6px 0 0;font-size:14px;color:#f9ede9;">Registration Confirmation</p>' +
    "</div>" +
    '<div style="padding:24px 28px;line-height:1.6;font-size:15px;">' +
    '<p style="margin:0 0 14px;">Hello <strong style="color:#ffffff;">' +
    escapeHtml(details.name) +
    "</strong>,</p>" +
    '<p style="margin:0 0 12px;">Thank you for registering for the PaAC Open Projects programme.</p>' +
    '<p style="margin:0 0 20px;">Your registration has been successfully received.</p>' +
    '<h2 style="margin:0 0 12px;font-size:16px;color:#eca674;">Registration Details</h2>' +
    '<table style="width:100%;border-collapse:collapse;background-color:#07072f;border:1px solid rgba(236,166,116,0.35);border-radius:8px;">' +
    '<tr><td style="padding:8px 12px;color:#eca674;font-weight:600;border-bottom:1px solid rgba(236,166,116,0.2);width:40%;">Name</td><td style="padding:8px 12px;color:#ffffff;border-bottom:1px solid rgba(236,166,116,0.2);">' +
    escapeHtml(details.name) +
    "</td></tr>" +
    '<tr><td style="padding:8px 12px;color:#eca674;font-weight:600;border-bottom:1px solid rgba(236,166,116,0.2);">Email</td><td style="padding:8px 12px;color:#ffffff;border-bottom:1px solid rgba(236,166,116,0.2);">' +
    escapeHtml(details.email) +
    "</td></tr>" +
    '<tr><td style="padding:8px 12px;color:#eca674;font-weight:600;border-bottom:1px solid rgba(236,166,116,0.2);">College</td><td style="padding:8px 12px;color:#ffffff;border-bottom:1px solid rgba(236,166,116,0.2);">' +
    escapeHtml(details.college) +
    "</td></tr>" +
    rollRow +
    '<tr><td style="padding:8px 12px;color:#eca674;font-weight:600;border-bottom:1px solid rgba(236,166,116,0.2);">Branch</td><td style="padding:8px 12px;color:#ffffff;border-bottom:1px solid rgba(236,166,116,0.2);">' +
    escapeHtml(details.branch) +
    "</td></tr>" +
    '<tr><td style="padding:8px 12px;color:#eca674;font-weight:600;border-bottom:1px solid rgba(236,166,116,0.2);">Year</td><td style="padding:8px 12px;color:#ffffff;border-bottom:1px solid rgba(236,166,116,0.2);">' +
    escapeHtml(details.year) +
    "</td></tr>" +
    '<tr><td style="padding:8px 12px;color:#eca674;font-weight:600;border-bottom:1px solid rgba(236,166,116,0.2);">Project Applied For</td><td style="padding:8px 12px;color:#ffffff;border-bottom:1px solid rgba(236,166,116,0.2);">' +
    escapeHtml(details.project) +
    "</td></tr>" +
    '<tr><td style="padding:8px 12px;color:#eca674;font-weight:600;">Registration Timestamp</td><td style="padding:8px 12px;color:#ffffff;">' +
    escapeHtml(formattedTime) +
    "</td></tr>" +
    "</table>" +
    '<p style="margin:20px 0 14px;">We appreciate your interest in the project.</p>' +
    '<p style="margin:0;">Thank you,<br/><strong style="color:#eca674;">Programming and Algorithms Club (PaAC)</strong><br/>IIT Roorkee</p>' +
    "</div>" +
    "</div>" +
    "</div>";

  return {
    body: plainLines.join("\n"),
    htmlBody: htmlBody,
  };
}

function getTargetSpreadsheet() {
  const ss = SPREADSHEET_ID
    ? SpreadsheetApp.openById(SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();

  if (!ss) {
    throw new Error(
      "Target spreadsheet not found. Bind this script to a Google Sheet or set SPREADSHEET_ID."
    );
  }
  return ss;
}

function getOrCreateSheet() {
  const ss = getTargetSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    console.log("Creating missing sheet tab:", SHEET_NAME);
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    SpreadsheetApp.flush();
  }
  return sheet;
}

function isDuplicateRegistration(sheet, email, project) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return false;

  const data = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
  const targetEmail = email.trim().toLowerCase();
  const targetProject = project.trim().toLowerCase();

  for (let i = 0; i < data.length; i++) {
    const rowEmail = String(data[i][2] || "").trim().toLowerCase();
    const rowProject = String(data[i][7] || "").trim().toLowerCase();
    if (rowEmail === targetEmail && rowProject === targetProject) {
      return true;
    }
  }
  return false;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch (err) {
    console.error("Lock acquisition failed:", err);
    return jsonResponse({
      ok: false,
      error: "Server is busy. Please try again in a moment.",
    });
  }

  try {
    if (!e || !e.postData || !e.postData.contents) {
      console.error("Empty request body received.");
      return jsonResponse({ ok: false, error: "Empty request body." });
    }

    let body;
    try {
      body = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      console.error("Invalid JSON payload:", parseErr);
      return jsonResponse({ ok: false, error: "Invalid JSON payload." });
    }

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const college = String(body.college || "").trim();
    const isIITR = college.toLowerCase() === "iit roorkee";
    const rollNumber = isIITR ? String(body.rollNumber || "").trim() : "";
    const branch = String(body.branch || "").trim();
    const year = String(body.year || "").trim();
    const project = String(body.project || "").trim();

    if (!name) {
      return jsonResponse({ ok: false, error: "Full Name is required." });
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      return jsonResponse({ ok: false, error: "A valid Email is required." });
    }
    if (!college) {
      return jsonResponse({
        ok: false,
        error: "College / Institute is required.",
      });
    }
    if (isIITR && !rollNumber) {
      return jsonResponse({
        ok: false,
        error: "Roll Number is required for IIT Roorkee students.",
      });
    }
    if (!branch) {
      return jsonResponse({
        ok: false,
        error: "Branch / Department is required.",
      });
    }
    if (!year || VALID_YEARS.indexOf(year) === -1) {
      return jsonResponse({ ok: false, error: "Please select a valid Year." });
    }
    if (!project) {
      return jsonResponse({ ok: false, error: "Project is required." });
    }

    const sheet = getOrCreateSheet();

    if (isDuplicateRegistration(sheet, email, project)) {
      console.log("Duplicate registration blocked for:", email, project);
      return jsonResponse({
        ok: false,
        error:
          "You have already registered for this project with this email address.",
      });
    }

    const timestamp = new Date();
    sheet.appendRow([
      timestamp,
      name,
      email,
      college,
      rollNumber,
      branch,
      year,
      project,
    ]);
    SpreadsheetApp.flush();

    console.log(
      "Saved registration at row",
      sheet.getLastRow(),
      "for:",
      email,
      project
    );

    let emailSent = false;
    try {
      const emailContent = buildConfirmationEmail({
        name: name,
        email: email,
        college: college,
        rollNumber: rollNumber,
        branch: branch,
        year: year,
        project: project,
        timestamp: timestamp,
      });

      MailApp.sendEmail({
        to: email,
        subject: EMAIL_SUBJECT,
        body: emailContent.body,
        htmlBody: emailContent.htmlBody,
      });
      emailSent = true;
      console.log("Confirmation email sent to:", email);
    } catch (emailErr) {
      console.error(
        "Registration saved, but failed to send confirmation email to",
        email,
        emailErr
      );
    }

    return jsonResponse({
      ok: true,
      emailSent: emailSent,
      message: "Successfully registered for " + project + ".",
    });
  } catch (err) {
    console.error("Unexpected error in doPost:", err);
    return jsonResponse({
      ok: false,
      error: "An unexpected error occurred while saving your registration.",
    });
  } finally {
    lock.releaseLock();
  }
}
