import type { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactSchema } from "./contact-schema";
import { useState } from "react";
import { useForm } from "react-hook-form";

type ContactValues = z.input<typeof contactSchema>;

export async function sendContact(values: z.output<typeof contactSchema>) {
  // Application contract: POST /api/contact validates and accepts the message
  // before returning 2xx. Provide this endpoint in your server application.
  const response = await fetch("/api/contact", { method: "POST",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
  if (!response.ok) throw new Error("Message could not be sent.");
}

export default function ContactForm({ send = sendContact }: {
  send?: (values: z.output<typeof contactSchema>) => Promise<void>;
}) {
  const [result, setResult] = useState<ContactValues | null>(null);
  const {
    register, handleSubmit, reset, setError, clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", message: "" },
    mode: "onBlur",
  });

  async function save(values: ContactValues) {
    clearErrors("root.server"); setResult(null);
    try { await send(values); setResult(values); }
    catch { setError("root.server", { type: "server", message: "Message could not be sent. Please try again." }); }
  }

  return (
    <form noValidate onSubmit={handleSubmit(save)}>
      <label htmlFor="name">Name</label>
      <input id="name" autoComplete="name" readOnly={isSubmitting}
        {...register("name")}
        aria-invalid={!!errors.name}
        aria-describedby={errors.name ? "name-error" : undefined} />
      {errors.name && <p id="name-error" role="alert">{errors.name.message}</p>}

      <label htmlFor="email">Email</label>
      <input id="email" type="email" autoComplete="email" readOnly={isSubmitting}
        {...register("email")}
        aria-invalid={!!errors.email}
        aria-describedby={errors.email ? "email-error" : undefined} />
      {errors.email && <p id="email-error" role="alert">{errors.email.message}</p>}

      <label htmlFor="message">Message</label>
      <textarea id="message" readOnly={isSubmitting} {...register("message")} aria-invalid={!!errors.message}
        aria-describedby={errors.message ? "message-error" : undefined} />
      {errors.message && <p id="message-error" role="alert">{errors.message.message}</p>}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send message"}
      </button>
      <button type="button" disabled={isSubmitting}
        onClick={() => { reset(); setResult(null); }}>Reset</button>
      {errors.root?.server && <p role="alert">{errors.root.server.message}</p>}
      {result && <p role="status">Message sent for {result.name}.</p>}
    </form>
  );
}
