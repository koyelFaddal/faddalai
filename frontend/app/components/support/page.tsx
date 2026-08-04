"use client";

import { ChangeEvent, FormEvent, useState } from "react";
import MaterialIcon from "../MaterialIcon";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

const initialForm = {
  name: "",
  email: "",
  subject: "",
  issue_category: "Website Bug",
  priority: "Medium",
  message: "",
};

type SupportForm = typeof initialForm;
type ValidationErrors = Record<string, string[] | undefined>;
type SupportStatus = {
  type: "" | "success" | "error";
  message: string;
  ticketKey: string;
};

type SupportApiResponse = {
  status?: string;
  message?: string;
  errors?: ValidationErrors;
  data?: {
    jira_ticket_key?: string;
  };
};

export default function SupportPage() {
  const [form, setForm] = useState<SupportForm>(initialForm);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [status, setStatus] = useState<SupportStatus>({ type: "", message: "", ticketKey: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);

  const updateField = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const updateAttachments = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);

    if (selectedFiles.length > 2) {
      event.target.value = "";
      setAttachments([]);
      setErrors((current) => ({
        ...current,
        attachments: ["You can upload a maximum of 2 files."],
      }));
      return;
    }

    setAttachments(selectedFiles);
    setErrors((current) => ({ ...current, attachments: undefined }));
  };

  const submitSupportTicket = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    setIsSubmitting(true);
    setErrors({});
    setStatus({ type: "", message: "", ticketKey: "" });

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => formData.append(key, value));
      attachments.forEach((file) => formData.append("attachments[]", file));

      const response = await fetch(`${API_BASE_URL}/api/support-tickets`, {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
        body: formData,
      });

      const json = (await response.json()) as SupportApiResponse;

      if (!response.ok || json.status === "error") {
        setErrors(json.errors || {});
        throw new Error(json.message || "Unable to create the support ticket.");
      }

      setForm(initialForm);
      setAttachments([]);
      formElement.reset();
      setStatus({
        type: "success",
        message: json.message || "Support ticket created successfully.",
        ticketKey: json.data?.jira_ticket_key || "",
      });
    } catch (error) {
      setStatus({
        type: "error",
        message: error instanceof Error ? error.message : "Unable to create the support ticket.",
        ticketKey: "",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldError = (name: string) => errors?.[name]?.[0];

  return (
    <section className="min-h-full px-4 pt-5 pb-10 sm:px-6 lg:px-16 lg:pt-8 lg:pb-16 animate-in fade-in duration-500">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-primary">Support</p>
          <h2 className="font-h2 text-4xl text-slate-950 lg:text-6xl">Create a support ticket</h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600 lg:text-lg">
            Send website issues, change requests, and support questions directly to the configured Jira Service Management queue.
          </p>
        </div>

        <form className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_24px_70px_-35px_rgba(15,23,42,0.35)] sm:p-7 lg:p-8" encType="multipart/form-data" onSubmit={submitSupportTicket}>
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Jira Service Management</p>
              <h3 className="mt-2 font-h1 text-2xl font-bold text-slate-950">Support request form</h3>
            </div>
            <p className="text-sm text-slate-500">Required fields are marked with *</p>
          </div>

          {status.message ? (
            <div className={`mb-5 rounded-xl border px-4 py-3 text-sm ${status.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-700"}`}>
              <p className="font-semibold">{status.message}</p>
              {status.ticketKey ? <p className="mt-1">Ticket number: {status.ticketKey}</p> : null}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field error={fieldError("name")} label="Full Name" name="name" onChange={updateField} required value={form.name} />
            <Field error={fieldError("email")} label="Email Address" name="email" onChange={updateField} required type="email" value={form.email} />
            <div className="md:col-span-2">
              <Field error={fieldError("subject")} label="Subject" name="subject" onChange={updateField} required value={form.subject} />
            </div>
            <SelectField error={fieldError("issue_category")} label="Issue Category" name="issue_category" onChange={updateField} options={["Website Bug", "Website Change", "General Support"]} required value={form.issue_category} />
            <SelectField error={fieldError("priority")} label="Priority" name="priority" onChange={updateField} options={["Low", "Medium", "High", "Urgent"]} required value={form.priority} />

            <div className="md:col-span-2">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-950">Message / Issue Details *</span>
                <textarea
                  className="min-h-40 w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                  name="message"
                  onChange={updateField}
                  placeholder="Include the page URL, what happened, what you expected, and any steps to reproduce the issue."
                  required
                  rows={7}
                  value={form.message}
                />
              </label>
              {fieldError("message") ? <p className="mt-2 text-sm text-red-600">{fieldError("message")}</p> : null}
            </div>

            <div className="md:col-span-2">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-950">Attachments</span>
                <input
                  accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.rtf,.zip"
                  className="block min-h-12 w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-800 file:mr-4 file:rounded-lg file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:bg-slate-100"
                  name="attachments"
                  onChange={updateAttachments}
                  type="file"
                />
              </label>
              <p className="mt-2 text-sm text-slate-500">images, videos, PDFs, documents, spreadsheets, text files, or ZIP files.</p>
              {attachments.length ? (
                <div className="mt-3 grid gap-2">
                  {attachments.map((file) => (
                    <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600" key={`${file.name}-${file.size}`}>
                      <span className="truncate">{file.name}</span>
                      <span className="shrink-0">{(file.size / 1024).toFixed(1)} KB</span>
                    </div>
                  ))}
                </div>
              ) : null}
              {fieldError("attachments") ? <p className="mt-2 text-sm text-red-600">{fieldError("attachments")}</p> : null}
              {errors?.["attachments.0"]?.[0] ? <p className="mt-2 text-sm text-red-600">{errors["attachments.0"]?.[0]}</p> : null}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">A Jira ticket and internal support alert will be created after submission.</p>
            <button className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold uppercase tracking-[0.16em] text-white transition hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60" disabled={isSubmitting} type="submit">
              {isSubmitting ? "Submitting..." : "Submit Ticket"}
              <MaterialIcon className="!text-[18px]" name="send" />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

type FieldProps = {
  label: string;
  name: keyof SupportForm;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  type?: string;
  required?: boolean;
};

function Field({ label, name, value, onChange, error, type = "text", required = false }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-950">
        {label}
        {required ? " *" : ""}
      </span>
      <input className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20" name={name} onChange={onChange} required={required} type={type} value={value} />
      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
    </label>
  );
}

type SelectFieldProps = {
  label: string;
  name: keyof SupportForm;
  value: string;
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  error?: string;
  options: string[];
  required?: boolean;
};

function SelectField({ label, name, value, onChange, error, options, required = false }: SelectFieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-950">
        {label}
        {required ? " *" : ""}
      </span>
      <select className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20" name={name} onChange={onChange} required={required} value={value}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
    </label>
  );
}
