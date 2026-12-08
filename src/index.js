const corsHeaders = {
  "Access-Control-Allow-Origin": "https://konstantinaskmetro-ops.github.io",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export default {
  async fetch(request, env) {
    // Handle browser CORS preflight check
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: corsHeaders,
      });
    }

    try {
      const data = await request.json();

      // Support both the new Timesheet payload and simple text/JSON payloads
      const subject = data.subject
        || `[${(data.formType || "FORM").toUpperCase()}] ${data.technicianName || data.technicianId || "Submission"}`;
      const text = data.summaryText || JSON.stringify(data, null, 2);

      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: env.FROM_EMAIL,
          to: [env.TO_EMAIL],
          subject,
          text,
        }),
      });

      const resendBody = await resendRes.text();

      if (!resendRes.ok) {
        return new Response(`Resend error (${resendRes.status}): ${resendBody}`, {
          status: 502,
          headers: corsHeaders,
        });
      }

      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      });
    } catch (err) {
      return new Response(`Worker error: ${err.message}`, {
        status: 500,
        headers: corsHeaders,
      });
    }
  },
};
