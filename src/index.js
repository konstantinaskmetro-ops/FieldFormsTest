export default {
  async fetch(request, env) {
    const allowedOrigin = "https://konstantinaskmetro-ops.github.io";
    const corsHeaders = {
      "Access-Control-Allow-Origin": allowedOrigin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const url = new URL(request.url);
    if (request.method === "POST" && url.pathname === "/submit") {
      try {
        const data = await request.json();

        const emailBody = [
          `FORM_TYPE: ${data.formType || ""}`,
          `STAFF: ${data.staffName || ""}`,
          `JOB_REF: ${data.jobRef || ""}`,
          `TIME_LEAVE_TYPE: ${data.rateType || ""}`,
          `NOTES: ${data.notes || ""}`
        ].join("\n");

        const resendRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${env.RESEND_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            from: env.FROM_EMAIL || "onboarding@resend.dev",
            to: [env.TO_EMAIL],
            subject: `[${data.formType || "FORM"}] ${data.staffName || ""} - ${data.jobRef || ""}`,
            text: emailBody
          })
        });

        const resultText = await resendRes.text();
        return new Response(resultText, {
          status: resendRes.status,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: "Invalid request" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }
    }

    return new Response("Worker running", { status: 200 });
  }
};
