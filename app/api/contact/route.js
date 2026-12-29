import { Resend } from "resend";
import { createContactHandler } from "@/shared/contact.server.mjs";

export const runtime = "nodejs";

export const POST = createContactHandler({
  send: (message) => {
    if (!process.env.RESEND_API_KEY) throw new Error("Missing mail configuration");
    return new Resend(process.env.RESEND_API_KEY).emails.send(message);
  },
});
