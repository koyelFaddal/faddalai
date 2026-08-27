"use client";

import { useEffect, useRef } from "react";

type RawHtmlSectionProps = {
  html: string;
};

type PublicJob = {
  id: number | string;
  title?: string | null;
  job_title?: string | null;
  work_location?: string | null;
  overview?: string | null;
  responsibilities?: unknown;
  required_skills?: unknown;
  preferred_skills?: unknown;
  experience_required?: string | null;
  job_post_date_readable?: string | null;
  preview_image_url?: string | null;
  preview_image?: string | null;
};

type PublicResource = {
  id: number | string;
  title?: string | null;
  description?: string | null;
  file_name?: string | null;
  file_size_readable?: string | null;
  file_extension?: string | null;
  preview_image_url?: string | null;
  post_date_readable?: string | null;
};

type ResourceDownloadResponse = {
  message?: string;
  errors?: Record<string, string[]>;
  data?: {
    download_url?: string;
    file_name?: string | null;
  };
};

type CtaLeadResponse = {
  status?: string;
  message?: string;
  errors?: Record<string, string[]>;
};

type AdvancedCtaLeadResponse = {
  status?: string;
  message?: string;
  errors?: Record<string, string[]>;
};

const apiBaseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const publicBasePath = process.env.NODE_ENV === "production" ? "/faddalai" : "";

const withPublicBasePath = (path: string) => {
  if (!publicBasePath || !path.startsWith("/") || path.startsWith(`${publicBasePath}/`)) return path;
  if (!path.startsWith("/asset/") && !path.startsWith("/assets/")) return path;
  return `${publicBasePath}${path}`;
};

const prefixPublicAssetUrls = (value: string) => {
  if (!publicBasePath) return value;

  return value
    .replace(/(src|href)=(["'])\/(asset|assets)\//g, `$1=$2${publicBasePath}/$3/`)
    .replace(/url\((["']?)\/(asset|assets)\//g, `url($1${publicBasePath}/$2/`);
};

const optimizeImageLoading = (value: string) => {
  let imageIndex = 0;

  return value.replace(/<img\b[^>]*>/gi, (originalTag) => {
    let tag = originalTag;
    const isPrimaryImage = imageIndex === 0;
    imageIndex += 1;

    if (!/\salt\s*=/i.test(tag)) tag = tag.replace(/^<img\b/i, '<img alt=""');
    if (!/\sdecoding\s*=/i.test(tag)) tag = tag.replace(/^<img\b/i, '<img decoding="async"');
    if (!/\sloading\s*=/i.test(tag)) {
      tag = tag.replace(/^<img\b/i, `<img loading="${isPrimaryImage ? "eager" : "lazy"}"`);
    }
    if (isPrimaryImage && !/\sfetchpriority\s*=/i.test(tag)) {
      tag = tag.replace(/^<img\b/i, '<img fetchpriority="high"');
    }

    return tag;
  });
};

const fallbackJobImage = withPublicBasePath("/asset/about/career/5.webp");
const fallbackResourceImage = withPublicBasePath("/asset/ai_resource_3.webp");

const escapeHtml = (value: unknown) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const normalizeList = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  if (typeof value !== "string") return [];

  const trimmed = value.trim();
  if (!trimmed) return [];

  try {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) return parsed.map((item) => String(item).trim()).filter(Boolean);
  } catch {
    return trimmed
      .split(/\r?\n|,/)
      .map((item) => item.replace(/^[-*]\s*/, "").trim())
      .filter(Boolean);
  }

  return [];
};

const resolveJobImage = (job: PublicJob) => {
  if (job.preview_image_url) return job.preview_image_url;
  if (!job.preview_image) return fallbackJobImage;
  if (/^https?:\/\//i.test(job.preview_image)) return job.preview_image;
  return `${apiBaseUrl}/${String(job.preview_image).replace(/^\/+/, "")}`;
};

const resolveResourceImage = (resource: PublicResource) => resource.preview_image_url || fallbackResourceImage;

const renderResourceCard = (resource: PublicResource) => {
  const title = resource.title || "AI Resource";
  const description = resource.description || "Download this AI resource for practical guidance from the Faddal AI team.";
  const fileSize = resource.file_size_readable || "Download";

  return `<div
                            class="group bg-white p-6 rounded-3xl border border-slate-200/60 hover:shadow-[0_20px_50px_rgba(0,0,0,0.05)] transition-all cursor-pointer">
                            <div
                                class="w-12 h-12 bg-surface-container-low rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform overflow-hidden bg-white border border-[#B2EBF2] shadow-xl">
                                <img alt="${escapeHtml(title)}"
                                    class="w-full h-full object-cover"
                                    src="${escapeHtml(resolveResourceImage(resource))}" />
                            </div>
                            <h5 class="font-bold text-slate-900 mb-2 font-space-grotesk-local">${escapeHtml(title)}</h5>
                            <p class="text-xs text-slate-500 mb-6 leading-relaxed">${escapeHtml(description)}</p>
                            <div
                                class="pt-4 border-t border-slate-100 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                <span>${escapeHtml(fileSize)}</span>
                                <span
                                    class="text-primary group-hover:translate-x-1 transition-transform material-symbols-outlined download-btn-popup" data-resource-id="${escapeHtml(resource.id)}" data-resource-title="${escapeHtml(title)}">download</span>
                            </div>
                        </div>`;
};
const renderJobCard = (job: PublicJob) => {
  const title = job.job_title || "Open Role";
  const workLocation = job.work_location || "";
  const overview = job.overview || "More information about this role is available in the full job details.";
  const skills = [...normalizeList(job.required_skills), ...normalizeList(job.preferred_skills)].slice(0, 2);

  return `<div class="p-8 bg-white border border-slate-100 rounded-[2.5rem] hover:border-primary/20 hover:shadow-2xl transition-all group">
                            <div class="flex justify-between items-start mb-6">
                                <div>
                                    <h4 class="text-2xl font-bold text-slate-900 font-space-grotesk-local">${escapeHtml(title)}</h4>
                                    <p class="text-xs text-primary font-bold uppercase tracking-widest mt-1">${escapeHtml(workLocation)}</p>
                                </div>
                                <span class="px-3 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded-full">ACTIVE</span>
                            </div>
                            <p class="text-sm text-slate-500 mb-8 leading-relaxed">${escapeHtml(overview)}</p>
                            <div class="grid grid-cols-3 gap-4 mb-8 text-[10px] font-bold text-slate-400 uppercase">
                                <div class="flex items-center gap-2"><span class="material-symbols-outlined text-sm">history</span> ${escapeHtml(job.job_post_date_readable || "Recently posted")}</div>
                                <div class="flex items-center gap-2"><span class="material-symbols-outlined text-sm">workspace_premium</span> Exp: ${escapeHtml(job.experience_required || "Not specified")}</div>
                                <div class="flex items-center gap-2"><span class="material-symbols-outlined text-sm">location_on</span> ${escapeHtml(workLocation)}</div>
                            </div>
                            <div class="pt-6 border-t border-slate-50 flex justify-between items-center">
                                <div class="flex gap-2">${skills.map((skill) => `<span class="px-2 py-1 bg-slate-50 rounded text-[9px] font-bold text-slate-400">${escapeHtml(skill)}</span>`).join("")}</div>
                                <div class="flex items-center gap-4">
                                    <button class="text-slate-400 hover:text-primary font-bold text-sm transition-colors" data-job-id="${escapeHtml(job.id)}">View Details</button>
                                    <a class="text-primary font-bold text-sm flex items-center gap-2 group-hover:translate-x-1 transition-transform" href="#application-form" data-apply-job-id="${escapeHtml(job.id)}">Apply Now <span class="material-symbols-outlined text-sm">arrow_forward</span></a>
                                </div>
                            </div>
                        </div>`;
};

const populateJobSelect = (select: HTMLSelectElement, jobs: PublicJob[]) => {
  select.replaceChildren();

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Select Position";
  placeholder.disabled = true;
  placeholder.selected = true;
  select.appendChild(placeholder);

  jobs.forEach((job) => {
    const option = document.createElement("option");
    option.value = String(job.id);
    option.textContent = job.job_title || job.title || "Open Role";
    select.appendChild(option);
  });
};

const toFieldName = (value: string, fallback: string) => {
  const name = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

  return name || fallback;
};

export default function RawHtmlSection({ html }: RawHtmlSectionProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const preparedHtml = optimizeImageLoading(prefixPublicAssetUrls(html));

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const setModal = (selector: string, active: boolean, bodyClass?: string) => {
      const modal = root.querySelector<HTMLElement>(selector);
      if (!modal) return;
      modal.classList.toggle("active", active);
      modal.classList.toggle("hidden", !active && selector === "#job-details-modal");
      modal.setAttribute("aria-hidden", active ? "false" : "true");
      if (bodyClass) document.body.classList.toggle(bodyClass, active);
    };

    const fillList = (selector: string, items: string[]) => {
      const list = root.querySelector<HTMLElement>(selector);
      if (!list) return;
      list.replaceChildren(
        ...(items.length ? items : ["Not specified"]).map((item) => {
          const element = document.createElement("li");
          element.textContent = item;
          return element;
        }),
      );
    };

    const setText = (selector: string, value: string) => {
      const element = root.querySelector<HTMLElement>(selector);
      if (element) element.textContent = value;
    };

    const setFormMessage = (form: HTMLFormElement, message: string, tone: "success" | "error") => {
      let messageEl = form.querySelector<HTMLElement>("[data-application-message]");
      if (!messageEl) {
        messageEl = document.createElement("p");
        messageEl.setAttribute("data-application-message", "true");
        messageEl.className = "text-xs font-bold tracking-wide";
        form.appendChild(messageEl);
      }

      messageEl.textContent = message;
      messageEl.classList.toggle("text-red-500", tone === "error");
      messageEl.classList.toggle("text-emerald-600", tone === "success");
    };
    let selectedCta: { sourceType: string; button: string } | null = null;
    let ctaSubmitting = false;
    let selectedAdvancedCta: { menuType: string; menuLabel: string; subtitle: string } | null = null;
    let advancedCtaSubmitting = false;
    let selectedResource: PublicResource | null = null;
    let resourceSubmitting = false;

    const resourcesGrid = root.querySelector<HTMLElement>("#recent-resources-grid");

    const loadResources = async () => {
      if (!resourcesGrid) return;

      resourcesGrid.innerHTML = '<div class="col-span-full rounded-3xl border border-slate-100 bg-white p-8 text-center text-sm text-slate-400">Loading resources...</div>';

      try {
        const response = await fetch(`${apiBaseUrl}/api/resources`, { headers: { Accept: "application/json" } });
        const payload = (await response.json()) as { data?: PublicResource[]; message?: string };

        if (!response.ok) throw new Error(payload.message || "Unable to load resources.");

        const resources = payload.data || [];
        resourcesGrid.innerHTML = resources.length
          ? resources.map((resource) => renderResourceCard(resource)).join("")
          : '<div class="col-span-full rounded-3xl border border-slate-100 bg-white p-8 text-center text-sm text-slate-400">No resources are available right now.</div>';
      } catch (error) {
        resourcesGrid.innerHTML = `<div class="col-span-full rounded-3xl border border-red-100 bg-red-50 p-8 text-center text-sm text-red-500">${escapeHtml(error instanceof Error ? error.message : "Unable to load resources.")}</div>`;
      }
    };

    const triggerResourceDownload = (url: string) => {
      window.open(url, "_blank", "noopener,noreferrer");
    };

    const submitResourceLeadForm = async (form: HTMLFormElement) => {
      if (resourceSubmitting) return;

      if (!selectedResource) {
        setFormMessage(form, "Please choose a resource to download.", "error");
        return;
      }

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const submitButton = form.querySelector<HTMLButtonElement>('button[type="submit"]');
      resourceSubmitting = true;
      submitButton?.setAttribute("disabled", "true");
      submitButton?.classList.add("opacity-60", "cursor-not-allowed");

      try {
        const response = await fetch(`${apiBaseUrl}/api/resources/${encodeURIComponent(String(selectedResource.id))}/download`, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(form),
        });
        const payload = (await response.json()) as ResourceDownloadResponse;

        if (!response.ok) {
          const firstError = payload.errors ? Object.values(payload.errors).flat()[0] : "";
          throw new Error(firstError || payload.message || "Unable to start download.");
        }

        const downloadUrl = payload.data?.download_url;
        if (!downloadUrl) throw new Error("Resource file is unavailable.");

        setFormMessage(form, payload.message || "Resource download started.", "success");
        triggerResourceDownload(downloadUrl);
        form.reset();
        window.setTimeout(() => setModal("#resource-lead-modal", false, "resource-modal-open"), 700);
      } catch (error) {
        setFormMessage(form, error instanceof Error ? error.message : "Unable to start download.", "error");
      } finally {
        resourceSubmitting = false;
        submitButton?.removeAttribute("disabled");
        submitButton?.classList.remove("opacity-60", "cursor-not-allowed");
      }
    };

    const getOrCreateCtaModal = () => {
      let modal = root.querySelector<HTMLElement>("#cta-lead-modal");
      if (modal) return modal;

      modal = document.createElement("div");
      modal.id = "cta-lead-modal";
      modal.className = "fixed inset-0 z-[120] hidden items-center justify-center p-4 sm:p-6";
      modal.setAttribute("aria-hidden", "true");
      modal.innerHTML = `
        <div class="absolute inset-0 bg-slate-950/60 backdrop-blur-sm opacity-0 transition-opacity duration-300" data-cta-lead-close="true"></div>
        <div class="relative z-10 w-full max-w-lg translate-y-4 scale-95 rounded-[2rem] bg-white shadow-[0_30px_90px_rgba(15,23,42,0.35)] opacity-0 transition-all duration-300 sm:rounded-[2.25rem]" role="dialog" aria-modal="true" aria-labelledby="cta-lead-modal-title">
          <button type="button" class="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" data-cta-lead-close="true" aria-label="Close lead form">
            <span class="material-symbols-outlined">close</span>
          </button>
          <div class="px-5 pb-6 pt-8 sm:px-8 sm:pb-8">
            <p class="mb-2 text-[10px] font-bold uppercase tracking-[0.28em] text-primary">Faddal AI</p>
            <h3 class="font-h2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl" id="cta-lead-modal-title">Tell us where to reach you</h3>
            <p class="mt-3 text-sm leading-6 text-slate-500">Share a few details and our team will contact you shortly.</p>
            <form class="mt-6 space-y-4" id="cta-lead-form" novalidate>
              <div>
                <label class="mb-2 block text-[10px] font-bold uppercase tracking-widest text-slate-400" for="cta-lead-name">Name *</label>
                <input id="cta-lead-name" name="name" class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20" placeholder="Your full name" type="text" autocomplete="name" />
                <p class="mt-1 hidden text-xs text-red-500" data-cta-error-for="name"></p>
              </div>
              <div>
                <label class="mb-2 block text-[10px] font-bold uppercase tracking-widest text-slate-400" for="cta-lead-email">Email *</label>
                <input id="cta-lead-email" name="email" class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20" placeholder="you@company.com" type="email" autocomplete="email" />
                <p class="mt-1 hidden text-xs text-red-500" data-cta-error-for="email"></p>
              </div>
              <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label class="mb-2 block text-[10px] font-bold uppercase tracking-widest text-slate-400" for="cta-lead-phone">Phone</label>
                  <input id="cta-lead-phone" name="phone" class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20" placeholder="+1 000 000 0000" type="tel" autocomplete="tel" />
                </div>
                <div>
                  <label class="mb-2 block text-[10px] font-bold uppercase tracking-widest text-slate-400" for="cta-lead-city">City</label>
                  <input id="cta-lead-city" name="city" class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20" placeholder="Your city" type="text" autocomplete="address-level2" />
                </div>
              </div>
              <p class="hidden rounded-2xl px-4 py-3 text-sm font-semibold" data-cta-lead-message></p>
              <button type="submit" class="flex w-full items-center justify-center rounded-2xl bg-primary px-6 py-4 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-primary/90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60">Submit</button>
            </form>
          </div>
        </div>
      `;
      root.appendChild(modal);
      return modal;
    };

    const setCtaModal = (active: boolean) => {
      const modal = getOrCreateCtaModal();
      const overlay = modal.firstElementChild as HTMLElement | null;
      const panel = modal.querySelector<HTMLElement>("[role='dialog']");

      modal.classList.toggle("hidden", !active);
      modal.classList.toggle("flex", active);
      modal.setAttribute("aria-hidden", active ? "false" : "true");
      document.body.classList.toggle("cta-lead-modal-open", active);

      window.requestAnimationFrame(() => {
        overlay?.classList.toggle("opacity-0", !active);
        panel?.classList.toggle("opacity-0", !active);
        panel?.classList.toggle("translate-y-4", !active);
        panel?.classList.toggle("scale-95", !active);
      });

      if (active) {
        modal.querySelector<HTMLInputElement>("#cta-lead-name")?.focus();
      }
    };

    const setCtaFieldError = (field: "name" | "email", message = "") => {
      const modal = getOrCreateCtaModal();
      const error = modal.querySelector<HTMLElement>(`[data-cta-error-for="${field}"]`);
      if (!error) return;
      error.textContent = message;
      error.classList.toggle("hidden", !message);
    };

    const setCtaMessage = (message: string, tone: "success" | "error" | "info") => {
      const modal = getOrCreateCtaModal();
      const messageEl = modal.querySelector<HTMLElement>("[data-cta-lead-message]");
      if (!messageEl) return;
      messageEl.textContent = message;
      messageEl.classList.remove("hidden", "bg-red-50", "text-red-600", "bg-emerald-50", "text-emerald-700", "bg-sky-50", "text-sky-700");
      if (tone === "info") {
        messageEl.classList.add("bg-sky-50", "text-sky-700");
        return;
      }
      messageEl.classList.add(tone === "success" ? "bg-emerald-50" : "bg-red-50", tone === "success" ? "text-emerald-700" : "text-red-600");
    };

    const clearCtaMessages = () => {
      setCtaFieldError("name");
      setCtaFieldError("email");
      getOrCreateCtaModal().querySelector<HTMLElement>("[data-cta-lead-message]")?.classList.add("hidden");
    };

    const submitCtaLeadForm = async (form: HTMLFormElement) => {
      if (ctaSubmitting) return;

      const name = form.querySelector<HTMLInputElement>("[name='name']")?.value.trim() || "";
      const email = form.querySelector<HTMLInputElement>("[name='email']")?.value.trim() || "";
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      clearCtaMessages();

      if (!name) setCtaFieldError("name", "Please enter your name.");
      if (!email) setCtaFieldError("email", "Please enter your email address.");
      else if (!emailValid) setCtaFieldError("email", "Please enter a valid email address.");
      if (!name || !email || !emailValid) return;
      if (!selectedCta) {
        setCtaMessage("Please choose a CTA again.", "error");
        return;
      }

      const submitButton = form.querySelector<HTMLButtonElement>('button[type="submit"]');
      ctaSubmitting = true;
      submitButton?.setAttribute("disabled", "true");
      if (submitButton) submitButton.textContent = "Submitting...";

      try {
        const payload = {
          name,
          email,
          phone: form.querySelector<HTMLInputElement>("[name='phone']")?.value.trim() || "",
          city: form.querySelector<HTMLInputElement>("[name='city']")?.value.trim() || "",
          source_type: Number(selectedCta.sourceType),
          cta_button: selectedCta.button,
        };

        const response = await fetch(`${apiBaseUrl}/api/cta-leads`, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
        const result = (await response.json()) as CtaLeadResponse;

        if (!response.ok) {
          const firstError = result.errors ? Object.values(result.errors).flat()[0] : "";
          throw new Error(firstError || result.message || "Unable to submit your request.");
        }

        if (result.status === "duplicate") {
          setCtaMessage(result.message || "You have already submitted this form. Our team will contact you shortly.", "info");
          return;
        }

        form.reset();
        setCtaMessage(result.message || "Thank you for your interest. Our team will contact you shortly.", "success");
        window.setTimeout(() => setCtaModal(false), 2800);
      } catch (error) {
        setCtaMessage(error instanceof Error ? error.message : "Unable to submit your request.", "error");
      } finally {
        ctaSubmitting = false;
        submitButton?.removeAttribute("disabled");
        if (submitButton) submitButton.textContent = "Submit";
      }
    };

    const advancedTabs = [
      { id: "schedule", label: "Schedule Meeting With Us", icon: "calendar_month" },
      { id: "requirement", label: "Post Your Requirement", icon: "assignment_add" },
      { id: "talk", label: "Talk To Us", icon: "support_agent" },
    ];

    const getOrCreateAdvancedCtaModal = () => {
      let modal = root.querySelector<HTMLElement>("#advanced-cta-modal");
      if (modal) return modal;

      modal = document.createElement("div");
      modal.id = "advanced-cta-modal";
      modal.className = "fixed inset-0 z-[130] hidden items-center justify-center p-3 sm:p-6";
      modal.setAttribute("aria-hidden", "true");
      modal.innerHTML = `
        <div class="absolute inset-0 bg-slate-950/65 backdrop-blur-md opacity-0 transition-opacity duration-300" data-advanced-cta-close="true"></div>
        <div class="relative z-10 flex h-[97vh] w-full max-w-6xl translate-y-5 scale-[0.98] flex-col overflow-hidden rounded-[1.25rem] bg-white shadow-[0_35px_110px_rgba(15,23,42,0.38)] opacity-0 transition-all duration-300 sm:rounded-[1.75rem]" role="dialog" aria-modal="true" aria-labelledby="advanced-cta-title">
          <div class="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-2.5 sm:px-6 sm:py-3">
            <div class="min-w-0">
              <p class="text-[10px] font-bold uppercase tracking-[0.28em] text-primary">Faddal AI</p>
              <h3 class="mt-1 font-h2 text-lg font-bold tracking-tight text-slate-950 sm:text-2xl" id="advanced-cta-title">Plan Your AI Next Step</h3>
              <p class="mt-0.5 text-xs leading-5 text-slate-500 sm:text-sm" id="advanced-cta-menu-label"></p>
            </div>
            <button type="button" class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" data-advanced-cta-close="true" aria-label="Close modal">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <div class="min-h-0 flex-1 overflow-hidden px-3 py-3 sm:px-6">
            <div class="grid h-full min-h-0 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-3 lg:grid-cols-[250px_minmax(0,1fr)] lg:grid-rows-1">
              <div class="h-fit shrink-0 rounded-[1.25rem] border border-slate-100 bg-slate-50/70 p-1.5 lg:sticky lg:top-0">
                ${advancedTabs.map((tab, index) => `
                  <button type="button" class="advanced-cta-tab-button ${index === 0 ? "is-active" : ""}" data-advanced-cta-tab="${tab.id}">
                    <span class="material-symbols-outlined !text-[20px]">${tab.icon}</span>
                    <span>${tab.label}</span>
                  </button>
                `).join("")}
              </div>

              <div class="min-h-0 min-w-0 overflow-hidden">
                <section class="advanced-cta-panel h-full" data-advanced-cta-panel="schedule">
                  <div class="flex h-full min-h-0 flex-col rounded-[1.25rem] border border-slate-100 bg-gradient-to-br from-slate-50 to-white p-3 sm:p-4">
                    <div class="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                      <div class="max-w-xl">
                        <p class="text-[10px] font-bold uppercase tracking-[0.24em] text-primary">Scheduling</p>
                        <h4 class="mt-1 font-h2 text-lg font-bold text-slate-950 sm:text-xl">Schedule Meeting With Us</h4>
                        <p class="mt-0.5 text-xs leading-5 text-slate-500" id="advanced-cta-schedule-subtitle"></p>
                      </div>
                      <div class="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <span class="material-symbols-outlined !text-[22px]">event_available</span>
                      </div>
                    </div>
                    <div class="mt-3 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[1.25rem] border border-slate-200 bg-white [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" id="google-calendly-container">
                      <div class="flex items-center justify-end border-b border-slate-100 px-3 py-2">
                        <a class="inline-flex items-center gap-1 text-xs font-bold text-primary transition hover:text-primary/80" href="https://calendly.com/koyelp210/30min" target="_blank" rel="noopener noreferrer">
                          Open Calendly
                          <span class="material-symbols-outlined !text-[15px]">open_in_new</span>
                        </a>
                      </div>
                      <div class="relative min-h-0 flex-1 overflow-hidden">
                      <iframe
                        title="Schedule a meeting with Faddal AI"
                        class="absolute left-0 top-0 h-[118%] w-[118%] origin-top-left scale-[0.85] border-0"
                        src="https://calendly.com/koyelp210/30min?hide_gdpr_banner=1&hide_event_type_details=1&hide_landing_page_details=1"
                        loading="lazy"
                        scrolling="no"
                      ></iframe>
                      </div>
                    </div>
                  </div>
                </section>

                <section class="advanced-cta-panel hidden h-auto" data-advanced-cta-panel="requirement">
                  <form class="flex h-auto flex-col gap-2 rounded-[1.25rem] border border-slate-100 bg-white p-3 shadow-sm sm:p-4" id="advanced-cta-form" novalidate>
                    <div>
                      <h4 class="mt-1 font-h2 text-lg font-bold text-slate-950 sm:text-xl">Post Your Requirement</h4>
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                      <div>
                        <label class="mb-1 block text-[10px] font-bold uppercase tracking-widest text-slate-400" for="advanced-cta-name">Name *</label>
                        <input id="advanced-cta-name" name="name" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 sm:text-sm lg:py-1.5" type="text" autocomplete="name" />
                        <p class="mt-1 hidden text-xs text-red-500" data-advanced-cta-error-for="name"></p>
                      </div>
                      <div>
                        <label class="mb-1 block text-[10px] font-bold uppercase tracking-widest text-slate-400" for="advanced-cta-email">Email *</label>
                        <input id="advanced-cta-email" name="email" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 sm:text-sm lg:py-1.5" type="email" autocomplete="email" />
                        <p class="mt-1 hidden text-xs text-red-500" data-advanced-cta-error-for="email"></p>
                      </div>
                      <div>
                        <label class="mb-1 block text-[10px] font-bold uppercase tracking-widest text-slate-400" for="advanced-cta-phone">Phone</label>
                        <input id="advanced-cta-phone" name="phone" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 sm:text-sm lg:py-1.5" type="tel" autocomplete="tel" />
                      </div>
                      <div>
                        <label class="mb-1 block text-[10px] font-bold uppercase tracking-widest text-slate-400" for="advanced-cta-city">City</label>
                        <input id="advanced-cta-city" name="city" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 sm:text-sm lg:py-1.5" type="text" autocomplete="address-level2" />
                      </div>
                    </div>
                    <div>
                      <label class="mb-1 block text-[10px] font-bold uppercase tracking-widest text-slate-400" for="advanced-cta-company">Company Name</label>
                      <input id="advanced-cta-company" name="company_name" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 sm:text-sm lg:py-1.5" type="text" autocomplete="organization" />
                    </div>
                    <div>
                      <label class="mb-1 block text-[10px] font-bold uppercase tracking-widest text-slate-400" for="advanced-cta-message">Message</label>
                      <textarea id="advanced-cta-message" name="message" class="min-h-[48px] w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 sm:text-sm" rows="2"></textarea>
                    </div>
                    <label class="flex cursor-pointer flex-col items-center justify-center rounded-[1rem] border border-dashed border-slate-200 bg-slate-50 px-3 py-1.5 text-center transition hover:border-primary/40 hover:bg-primary/5">
                      <span class="material-symbols-outlined text-slate-400 !text-[22px]">upload_file</span>
                      <span class="text-xs font-semibold text-slate-700 sm:text-sm" id="advanced-cta-file-label">Upload Document</span>
                      <input class="hidden" id="advanced-cta-document" name="uploaded_document" type="file" />
                    </label>
                    <div class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                      <div class="min-w-0 flex-1">
                        <p class="hidden rounded-xl px-2.5 py-3 text-[14px] font-semibold leading-4 sm:max-w-[80%]" data-advanced-cta-message></p>
                      </div>
                      <button type="submit" class="inline-flex w-full min-w-[120px] items-center justify-center rounded-xl bg-primary px-6 py-2.5 mt-1 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-[0_12px_28px_-18px_rgba(93,92,255,0.9)] transition hover:bg-primary/90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">Submit Requirement</button>
                    </div>
                  </form>
                </section>

                <section class="advanced-cta-panel hidden h-full" data-advanced-cta-panel="talk">
                  <div class="h-full rounded-[1.25rem] border border-slate-100 bg-white p-3 shadow-sm sm:p-4">
                    <p class="text-[10px] font-bold uppercase tracking-[0.24em] text-primary">Direct Support</p>
                    <h4 class="mt-1 font-h2 text-lg font-bold text-slate-950 sm:text-xl">Talk To Us</h4>
                    <div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div class="rounded-[1.25rem] border border-slate-100 bg-slate-50 p-3 sm:p-4">
                        <span class="material-symbols-outlined mb-1 text-primary !text-[26px]">call</span>
                        <h5 class="font-h2 text-base font-bold text-slate-950 sm:text-lg">Call Us</h5>
                        <p class="mt-1 text-lg font-bold text-primary sm:text-xl">98743 80897</p>
                        <button type="button" class="mt-2 inline-flex min-h-[42px] w-full items-center justify-center whitespace-nowrap rounded-xl bg-white px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-700 shadow-sm ring-1 ring-slate-200 sm:text-xs sm:tracking-widest">Call Us</button>
                      </div>
                      <div class="rounded-[1.25rem] border border-slate-100 bg-slate-50 p-3 sm:p-4">
                        <span class="material-symbols-outlined mb-1 text-primary !text-[26px]">chat</span>
                        <h5 class="font-h2 text-base font-bold text-slate-950 sm:text-lg">WhatsApp Chat</h5>
                        <p class="mt-1 text-xs leading-5 text-slate-500">Connect with our team through a guided chat experience.</p>
                        <button type="button" class="mt-2 inline-flex min-h-[42px] w-full items-center justify-center whitespace-nowrap rounded-xl bg-white px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-700 shadow-sm ring-1 ring-slate-200 sm:text-xs sm:tracking-widest">WhatsApp Chat</button>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      `;
      root.appendChild(modal);
      return modal;
    };

    const setAdvancedCtaModal = (active: boolean) => {
      const modal = getOrCreateAdvancedCtaModal();
      const overlay = modal.firstElementChild as HTMLElement | null;
      const panel = modal.querySelector<HTMLElement>("[role='dialog']");

      modal.classList.toggle("hidden", !active);
      modal.classList.toggle("flex", active);
      modal.setAttribute("aria-hidden", active ? "false" : "true");
      document.body.classList.toggle("advanced-cta-modal-open", active);

      window.requestAnimationFrame(() => {
        overlay?.classList.toggle("opacity-0", !active);
        panel?.classList.toggle("opacity-0", !active);
        panel?.classList.toggle("translate-y-5", !active);
        panel?.classList.toggle("scale-[0.98]", !active);
      });
    };

    const setAdvancedCtaTab = (tabId: string) => {
      const modal = getOrCreateAdvancedCtaModal();
      modal.querySelectorAll<HTMLElement>("[data-advanced-cta-tab]").forEach((button) => {
        button.classList.toggle("is-active", button.dataset.advancedCtaTab === tabId);
      });
      modal.querySelectorAll<HTMLElement>("[data-advanced-cta-panel]").forEach((panel) => {
        panel.classList.toggle("hidden", panel.dataset.advancedCtaPanel !== tabId);
      });
    };

    const setAdvancedCtaFieldError = (field: "name" | "email", message = "") => {
      const error = getOrCreateAdvancedCtaModal().querySelector<HTMLElement>(`[data-advanced-cta-error-for="${field}"]`);
      if (!error) return;
      error.textContent = message;
      error.classList.toggle("hidden", !message);
    };

    const setAdvancedCtaMessage = (message: string, tone: "success" | "error" | "info") => {
      const messageEl = getOrCreateAdvancedCtaModal().querySelector<HTMLElement>("[data-advanced-cta-message]");
      if (!messageEl) return;
      messageEl.textContent = message;
      messageEl.classList.remove("hidden", "bg-red-50", "text-red-600", "bg-emerald-50", "text-emerald-700", "bg-sky-50", "text-sky-700");
      if (tone === "info") {
        messageEl.classList.add("bg-sky-50", "text-sky-700");
        return;
      }
      messageEl.classList.add(tone === "success" ? "bg-emerald-50" : "bg-red-50", tone === "success" ? "text-emerald-700" : "text-red-600");
    };

    const clearAdvancedCtaMessages = () => {
      setAdvancedCtaFieldError("name");
      setAdvancedCtaFieldError("email");
      getOrCreateAdvancedCtaModal().querySelector<HTMLElement>("[data-advanced-cta-message]")?.classList.add("hidden");
    };

    const submitAdvancedCtaForm = async (form: HTMLFormElement) => {
      if (advancedCtaSubmitting) return;

      const name = form.querySelector<HTMLInputElement>("[name='name']")?.value.trim() || "";
      const email = form.querySelector<HTMLInputElement>("[name='email']")?.value.trim() || "";
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      clearAdvancedCtaMessages();

      if (!name) setAdvancedCtaFieldError("name", "Please enter your name.");
      if (!email) setAdvancedCtaFieldError("email", "Please enter your email address.");
      else if (!emailValid) setAdvancedCtaFieldError("email", "Please enter a valid email address.");
      if (!name || !email || !emailValid) return;
      if (!selectedAdvancedCta) {
        setAdvancedCtaMessage("Please choose a CTA again.", "error");
        return;
      }

      const submitButton = form.querySelector<HTMLButtonElement>('button[type="submit"]');
      const formData = new FormData(form);
      formData.set("menu_type", selectedAdvancedCta.menuType);
      advancedCtaSubmitting = true;
      submitButton?.setAttribute("disabled", "true");
      if (submitButton) submitButton.textContent = "Submitting...";

      try {
        const response = await fetch(`${apiBaseUrl}/api/advanced-cta-leads`, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: formData,
        });
        const result = (await response.json()) as AdvancedCtaLeadResponse;

        if (!response.ok) {
          const firstError = result.errors ? Object.values(result.errors).flat()[0] : "";
          throw new Error(firstError || result.message || "Unable to submit your requirement.");
        }

        if (result.status === "duplicate") {
          setAdvancedCtaMessage(result.message || "Already registered. Our team will contact you shortly.", "info");
          return;
        }

        form.reset();
        const fileLabel = getOrCreateAdvancedCtaModal().querySelector<HTMLElement>("#advanced-cta-file-label");
        if (fileLabel) fileLabel.textContent = "Upload Document";
        setAdvancedCtaMessage(result.message || "Thank you for your interest. Our team will contact you shortly.", "success");
      } catch (error) {
        setAdvancedCtaMessage(error instanceof Error ? error.message : "Unable to submit your requirement.", "error");
      } finally {
        advancedCtaSubmitting = false;
        submitButton?.removeAttribute("disabled");
        if (submitButton) submitButton.textContent = "Submit Requirement";
      }
    };

    const submitApplicationForm = async (form: HTMLFormElement, endpoint: string, successMessage: string, closeModalSelector?: string) => {
      const submitButton = form.querySelector<HTMLButtonElement>('button[type="submit"]');
      submitButton?.setAttribute("disabled", "true");
      submitButton?.classList.add("opacity-60", "cursor-not-allowed");

      try {
        const response = await fetch(`${apiBaseUrl}${endpoint}`, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(form),
        });
        const payload = (await response.json()) as { message?: string; errors?: Record<string, string[]> };

        if (!response.ok) {
          const firstError = payload.errors ? Object.values(payload.errors).flat()[0] : "";
          throw new Error(firstError || payload.message || "Unable to submit application.");
        }

        form.reset();
        const resumeLabel = form.querySelector<HTMLElement>("[data-resume-upload-label]");
        if (resumeLabel) resumeLabel.textContent = "Click or drag and drop to upload Resume (PDF)";
        const futureResumeLabel = form.querySelector<HTMLElement>("#future-opening-file-name");
        if (futureResumeLabel) futureResumeLabel.textContent = "Upload PDF";
        setFormMessage(form, payload.message || successMessage, "success");
        if (closeModalSelector) window.setTimeout(() => setModal(closeModalSelector, false, "future-opening-modal-open"), 900);
      } catch (error) {
        setFormMessage(form, error instanceof Error ? error.message : "Unable to submit application.", "error");
      } finally {
        submitButton?.removeAttribute("disabled");
        submitButton?.classList.remove("opacity-60", "cursor-not-allowed");
      }
    };

    const submitContactForm = async (form: HTMLFormElement) => {
      const email = form.querySelector<HTMLInputElement>('input[type="email"]')?.value.trim() || "";
      const phone = form.querySelector<HTMLInputElement>('input[type="tel"]')?.value.trim() || "";

      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setFormMessage(form, "Please enter a valid email address.", "error");
        return;
      }

      if (phone && !/^[0-9+\-().\s]{7,40}$/.test(phone)) {
        setFormMessage(form, "Please enter a valid phone number.", "error");
        return;
      }

      const submitButton = form.querySelector<HTMLButtonElement>('button[type="submit"]');
      submitButton?.setAttribute("disabled", "true");
      submitButton?.classList.add("opacity-60", "cursor-not-allowed");

      try {
        const response = await fetch(`${apiBaseUrl}/api/contact`, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(form),
        });
        const payload = (await response.json()) as { message?: string; errors?: Record<string, string[]> };

        if (!response.ok) {
          const firstError = payload.errors ? Object.values(payload.errors).flat()[0] : "";
          throw new Error(firstError || payload.message || "Unable to submit contact form.");
        }

        form.reset();
        const uploadText = form.querySelector<HTMLElement>("[data-contact-file-label]");
        if (uploadText) uploadText.textContent = "Click or drag and drop to upload a brief, proposal, or relevant document (PDF)";
        setFormMessage(form, payload.message || "Contact message submitted successfully.", "success");
      } catch (error) {
        setFormMessage(form, error instanceof Error ? error.message : "Unable to submit contact form.", "error");
      } finally {
        submitButton?.removeAttribute("disabled");
        submitButton?.classList.remove("opacity-60", "cursor-not-allowed");
      }
    };

    const setJobModalLoading = () => {
      setText("#modal-job-tag", "Loading");
      setText("#modal-job-title", "Loading role details...");
      setText("#modal-job-meta", "");
      setText("#modal-job-overview", "");
      fillList("#modal-job-responsibilities", []);
      fillList("#modal-job-qualifications", []);
      fillList("#modal-job-preferred", []);
    };

    const fillJobModal = (job: PublicJob) => {
      const image = root.querySelector<HTMLImageElement>("#modal-job-image img");
      if (image) image.src = resolveJobImage(job);

      setText("#modal-job-tag", job.work_location || "Open Role");
      setText("#modal-job-title", job.job_title || "Open Role");
      setText(
        "#modal-job-meta",
        [job.work_location ? `${job.work_location}` : "", job.experience_required ? `Exp: ${job.experience_required}` : ""].filter(Boolean).join(" - "),
      );
      setText("#modal-job-overview", job.overview || "More information about this role will be shared soon.");
      fillList("#modal-job-responsibilities", normalizeList(job.responsibilities));
      fillList("#modal-job-qualifications", normalizeList(job.required_skills));
      fillList("#modal-job-preferred", normalizeList(job.preferred_skills));
      const applyButton = root.querySelector<HTMLElement>("[data-scroll-application]");
      if (applyButton) {
        applyButton.setAttribute("data-apply-job-id", String(job.id));
      }
      const process = root.querySelector<HTMLElement>("#modal-job-process");
      if (process) {
        process.innerHTML = ["Application review", "Interview with hiring team", "Final role discussion"]
          .map((step, index) => `<div class="flex gap-3"><span class="text-primary font-bold text-xs">0${index + 1}</span><p class="text-xs text-slate-500 font-medium">${step}</p></div>`)
          .join("");
      }
    };

    const loadJobDetails = async (jobId: string) => {
      setJobModalLoading();
      setModal("#job-details-modal", true);

      try {
        const response = await fetch(`${apiBaseUrl}/api/jobs/${encodeURIComponent(jobId)}`, { headers: { Accept: "application/json" } });
        if (!response.ok) throw new Error("Unable to load job details");
        const payload = (await response.json()) as { data?: PublicJob };
        if (payload.data) fillJobModal(payload.data);
      } catch {
        setText("#modal-job-tag", "Unavailable");
        setText("#modal-job-title", "Role details unavailable");
        setText("#modal-job-overview", "We could not load this job right now. Please try again later.");
      }
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const resourceOpen = target.closest(".download-btn-popup");
      const resourceClose = target.closest("[data-resource-modal-close]");
      const futureOpen = target.closest("#future-opening-open-btn");
      const futureClose = target.closest("[data-future-opening-close]");
      const jobOpen = target.closest<HTMLElement>("[data-job-id]");
      const jobClose = target.closest("[data-job-close]");
      const scrollApplication = target.closest("[data-scroll-application]");
      const applyButton = target.closest<HTMLElement>("[data-apply-job-id]");
      const ctaButton = target.closest<HTMLElement>("[data-cta-lead-source]");
      const ctaClose = target.closest("[data-cta-lead-close]");
      const advancedCtaButton = target.closest<HTMLElement>("[data-advanced-cta-menu]");
      const advancedCtaClose = target.closest("[data-advanced-cta-close]");
      const advancedCtaTab = target.closest<HTMLElement>("[data-advanced-cta-tab]");
      if (advancedCtaButton) {
        event.preventDefault();
        selectedAdvancedCta = {
          menuType: advancedCtaButton.dataset.advancedCtaMenu || "",
          menuLabel: advancedCtaButton.dataset.advancedCtaLabel || "",
          subtitle: advancedCtaButton.dataset.advancedCtaSubtitle || "",
        };
        const modal = getOrCreateAdvancedCtaModal();
        const form = modal.querySelector<HTMLFormElement>("#advanced-cta-form");
        const fileLabel = modal.querySelector<HTMLElement>("#advanced-cta-file-label");
        const menuLabel = modal.querySelector<HTMLElement>("#advanced-cta-menu-label");
        const scheduleSubtitle = modal.querySelector<HTMLElement>("#advanced-cta-schedule-subtitle");
        if (form) form.reset();
        if (fileLabel) fileLabel.textContent = "Upload Document";
        if (menuLabel) menuLabel.textContent = selectedAdvancedCta.menuLabel;
        if (scheduleSubtitle) {
          scheduleSubtitle.textContent = selectedAdvancedCta.subtitle;
          scheduleSubtitle.classList.toggle("hidden", selectedAdvancedCta.subtitle === "");
        }
        clearAdvancedCtaMessages();
        setAdvancedCtaTab("schedule");
        setAdvancedCtaModal(true);
      }
      if (advancedCtaClose) setAdvancedCtaModal(false);
      if (advancedCtaTab) setAdvancedCtaTab(advancedCtaTab.dataset.advancedCtaTab || "schedule");
      if (ctaButton) {
        event.preventDefault();
        selectedCta = {
          sourceType: ctaButton.dataset.ctaLeadSource || "",
          button: (ctaButton.dataset.ctaLeadButton || ctaButton.textContent || "").trim(),
        };
        clearCtaMessages();
        getOrCreateCtaModal().querySelector<HTMLFormElement>("#cta-lead-form")?.reset();
        setCtaModal(true);
      }
      if (ctaClose) setCtaModal(false);
      if (resourceOpen) {
        event.preventDefault();
        const resourceButton = resourceOpen as HTMLElement;
        const resourceId = resourceButton.dataset.resourceId || "";
        selectedResource = resourceId ? { id: resourceId, title: resourceButton.dataset.resourceTitle || "AI Resource" } : null;
        setText("#resource-lead-modal-title", selectedResource?.title ? `Download ${selectedResource.title}` : "Get Instant Access");
        setModal("#resource-lead-modal", true, "resource-modal-open");
      }
      if (resourceClose) setModal("#resource-lead-modal", false, "resource-modal-open");
      if (futureOpen) setModal("#future-opening-modal", true, "future-opening-modal-open");
      if (futureClose) setModal("#future-opening-modal", false, "future-opening-modal-open");
      if (jobOpen) {
        event.preventDefault();
        void loadJobDetails(jobOpen.dataset.jobId || "");
      }
      if (jobClose) setModal("#job-details-modal", false);
      if (scrollApplication) {
        root.querySelector("#application-form")?.scrollIntoView({ behavior: "smooth" });
        setModal("#job-details-modal", false);
      }
      if (applyButton) {

        event.preventDefault();

        const jobId = applyButton.dataset.applyJobId;

        const applicationForm = root.querySelector<HTMLFormElement>("#job-application-form");

        const jobSelect = applicationForm?.querySelector<HTMLSelectElement>("select[name='job_id']");

        if (jobSelect && jobId) {

          jobSelect.value = jobId;

          jobSelect.dispatchEvent(new Event("change", { bubbles: true }));

        }

        root.querySelector("#application-form")?.scrollIntoView({
          behavior: "smooth",
        });

      }
    };

    const onChange = (event: Event) => {
      const target = event.target as HTMLElement;
      const advancedFileInput = target.closest<HTMLInputElement>("#advanced-cta-document");
      if (!advancedFileInput) return;
      const fileLabel = getOrCreateAdvancedCtaModal().querySelector<HTMLElement>("#advanced-cta-file-label");
      if (fileLabel) fileLabel.textContent = advancedFileInput.files?.[0]?.name || "Upload Document";
    };

    const onSubmit = (event: SubmitEvent) => {
      const form = event.target as HTMLFormElement;
      if (form.closest("#job-application-form")) {
        event.preventDefault();
        void submitApplicationForm(form, "/api/job-applications", "Application submitted successfully.");
        return;
      }
      if (form.closest("#future-opening-form")) {
        event.preventDefault();
        void submitApplicationForm(form, "/api/future-opening-applications", "Resume submitted successfully.", "#future-opening-modal");
        return;
      }
      if (form.closest("#contact-form")) {
        event.preventDefault();
        void submitContactForm(form);
        return;
      }
      if (form.closest("#cta-lead-form")) {
        event.preventDefault();
        void submitCtaLeadForm(form);
        return;
      }
      if (form.closest("#advanced-cta-form")) {
        event.preventDefault();
        void submitAdvancedCtaForm(form);
        return;
      }
      if (form.closest("#resource-lead-modal")) {
        event.preventDefault();
        void submitResourceLeadForm(form);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setModal("#resource-lead-modal", false, "resource-modal-open");
      setModal("#future-opening-modal", false, "future-opening-modal-open");
      setModal("#job-details-modal", false);
      setCtaModal(false);
      setAdvancedCtaModal(false);
    };

    void loadResources();

    root.addEventListener("click", onClick);
    root.addEventListener("change", onChange);
    root.addEventListener("submit", onSubmit);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      root.removeEventListener("click", onClick);
      root.removeEventListener("change", onChange);
      root.removeEventListener("submit", onSubmit);
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("resource-modal-open", "future-opening-modal-open");
      document.body.classList.remove("cta-lead-modal-open");
      document.body.classList.remove("advanced-cta-modal-open");
    };
  }, [preparedHtml]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const contactForm = root.querySelector<HTMLFormElement>("#contact-form") || root.querySelector<HTMLFormElement>("#contact-page form");
    if (!contactForm) return;

    contactForm.id = "contact-form";
    contactForm.setAttribute("enctype", "multipart/form-data");

    contactForm.querySelector<HTMLInputElement>('input[placeholder="Your full name"]')?.setAttribute("name", "name");
    contactForm.querySelector<HTMLInputElement>('input[placeholder="you@yourcompany.com"]')?.setAttribute("name", "email");
    contactForm.querySelector<HTMLInputElement>('input[placeholder="Your company name"]')?.setAttribute("name", "company");
    contactForm.querySelector<HTMLInputElement>('input[placeholder="+1 000 000 0000"]')?.setAttribute("name", "phone");
    Array.from(contactForm.querySelectorAll<HTMLInputElement>("input")).find((input) => input.placeholder === "What's this about?")?.setAttribute("name", "subject");
    contactForm.querySelector<HTMLSelectElement>("select")?.setAttribute("name", "services");
    contactForm.querySelector<HTMLTextAreaElement>("textarea")?.setAttribute("name", "message");

    Array.from(contactForm.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea")).forEach((field, index) => {
      if (field.name || field.type === "file") return;
      const label = field.closest(".space-y-2")?.querySelector("label")?.textContent || "";
      field.name = toFieldName(field.getAttribute("placeholder") || label, `field_${index + 1}`);
    });

    contactForm.querySelector<HTMLInputElement>('input[name="email"]')?.setAttribute("required", "true");
    contactForm.querySelector<HTMLInputElement>('input[name="phone"]')?.setAttribute("required", "true");

    const uploadBox = Array.from(contactForm.querySelectorAll<HTMLElement>(".border-dashed")).find((element) => element.textContent?.includes("upload"));
    const uploadText = uploadBox?.querySelector<HTMLElement>("p");
    uploadText?.setAttribute("data-contact-file-label", "true");

    if (uploadBox && !contactForm.querySelector<HTMLInputElement>('input[name="file"]')) {
      const fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.name = "file";
      fileInput.className = "hidden";
      uploadBox.appendChild(fileInput);
      uploadBox.addEventListener("click", (event) => {
        if (event.target !== fileInput) fileInput.click();
      });
      uploadBox.addEventListener("dragover", (event) => {
        event.preventDefault();
        uploadBox.classList.add("bg-slate-50");
      });
      uploadBox.addEventListener("dragleave", () => uploadBox.classList.remove("bg-slate-50"));
      uploadBox.addEventListener("drop", (event) => {
        event.preventDefault();
        uploadBox.classList.remove("bg-slate-50");
        if (event.dataTransfer?.files.length) {
          fileInput.files = event.dataTransfer.files;
          fileInput.dispatchEvent(new Event("change", { bubbles: true }));
        }
      });
      fileInput.addEventListener("change", () => {
        if (uploadText) uploadText.textContent = fileInput.files?.[0]?.name || "Click or drag and drop to upload a brief, proposal, or relevant document (PDF)";
      });
    }
  }, [html]);

  useEffect(() => {
    const root = rootRef.current;
    const rolesSection = root?.querySelector("#open-roles");
    const rolesGrid = rolesSection?.querySelector<HTMLElement>(".grid.grid-cols-1");
    if (!root || !rolesGrid) return;
    const applicationForm = root.querySelector<HTMLFormElement>("#job-application-form");
    const jobSelect = applicationForm?.querySelector<HTMLSelectElement>("select");

    let isMounted = true;
    rolesGrid.innerHTML = `<div class="lg:col-span-2 p-8 bg-white border border-slate-100 rounded-[2.5rem] text-slate-500 text-sm">Loading open positions...</div>`;

    if (applicationForm) {
      applicationForm.querySelector<HTMLInputElement>('input[placeholder="Full Name"]')?.setAttribute("name", "full_name");
      applicationForm.querySelector<HTMLInputElement>('input[placeholder="Full Name"]')?.setAttribute("required", "true");
      applicationForm.querySelector<HTMLInputElement>('input[placeholder="Email Address"]')?.setAttribute("name", "email");
      applicationForm.querySelector<HTMLInputElement>('input[placeholder="Email Address"]')?.setAttribute("required", "true");
      applicationForm.querySelector<HTMLInputElement>('input[placeholder="Phone Number"]')?.setAttribute("name", "phone_number");
      applicationForm.querySelector<HTMLInputElement>('input[placeholder="City"]')?.setAttribute("name", "city");
      applicationForm.querySelector<HTMLTextAreaElement>('textarea[placeholder="Description"]')?.setAttribute("name", "description");
      const majorExperienceInput = applicationForm.querySelector<HTMLInputElement>('input[name="major_experience"]')
        || applicationForm.querySelector<HTMLInputElement>('input[placeholder="Major Experience"]')
        || applicationForm.querySelector<HTMLInputElement>('input[placeholder="Enter your major expertise domain"]');
      majorExperienceInput?.setAttribute("name", "major_experience");
      majorExperienceInput?.setAttribute("required", "true");
      applicationForm.querySelector<HTMLInputElement>('input[placeholder="Present Salary"]')?.setAttribute("name", "present_salary");
      applicationForm.querySelector<HTMLInputElement>('input[placeholder="Notice Period"]')?.setAttribute("name", "notice_period");
      applicationForm.querySelector<HTMLInputElement>('input[placeholder="Phone Number"]')?.setAttribute("required", "true");
      applicationForm.querySelector<HTMLInputElement>('input[placeholder="Portfolio / LinkedIn"]')?.setAttribute("name", "portfolio_url");
      applicationForm.querySelector<HTMLInputElement>('input[placeholder="Portfolio / LinkedIn"]')?.setAttribute("type", "url");
      applicationForm.querySelector<HTMLInputElement>('input[placeholder="Years of Experience"]')?.setAttribute("name", "years_of_experience");
      applicationForm.querySelector<HTMLInputElement>('input[placeholder="Years of Experience"]')?.setAttribute("required", "true");
      applicationForm.querySelector<HTMLTextAreaElement>("textarea")?.setAttribute("name", "ai_challenge");
      applicationForm.querySelector<HTMLTextAreaElement>("textarea")?.setAttribute("required", "true");
      jobSelect?.setAttribute("name", "job_id");
      jobSelect?.setAttribute("required", "true");

      const uploadBox = applicationForm.querySelector<HTMLElement>(".border-dashed");
      const uploadLabel = uploadBox?.querySelector<HTMLElement>("p");
      uploadLabel?.setAttribute("data-resume-upload-label", "true");

      if (uploadBox && !applicationForm.querySelector<HTMLInputElement>('input[name="resume"]')) {
        const resumeInput = document.createElement("input");
        resumeInput.type = "file";
        resumeInput.name = "resume";
        resumeInput.accept = "application/pdf,.pdf";
        resumeInput.required = true;
        resumeInput.className = "hidden";
        uploadBox.appendChild(resumeInput);
        uploadBox.addEventListener("click", (event) => {
          if (event.target !== resumeInput) resumeInput.click();
        });
        uploadBox.addEventListener("dragover", (event) => {
          event.preventDefault();
          uploadBox.classList.add("bg-slate-50");
        });
        uploadBox.addEventListener("dragleave", () => uploadBox.classList.remove("bg-slate-50"));
        uploadBox.addEventListener("drop", (event) => {
          event.preventDefault();
          uploadBox.classList.remove("bg-slate-50");
          if (event.dataTransfer?.files.length) {
            resumeInput.files = event.dataTransfer.files;
            resumeInput.dispatchEvent(new Event("change", { bubbles: true }));
          }
        });
        resumeInput.addEventListener("change", () => {
          if (uploadLabel) uploadLabel.textContent = resumeInput.files?.[0]?.name || "Click or drag and drop to upload Resume (PDF)";
        });
      }
    }

    const futureOpeningForm = root.querySelector<HTMLFormElement>("#future-opening-form");
    if (futureOpeningForm) {
      futureOpeningForm.setAttribute("enctype", "multipart/form-data");
      const resumeInput = futureOpeningForm.querySelector<HTMLInputElement>("#future-opening-resume");
      const resumeName = futureOpeningForm.querySelector<HTMLElement>("#future-opening-file-name");
      const resumeError = futureOpeningForm.querySelector<HTMLElement>("#future-opening-file-error");

      if (resumeInput) {
        resumeInput.accept = "application/pdf,.pdf";
        resumeInput.addEventListener("change", () => {
          const file = resumeInput.files?.[0];
          const isPdf = Boolean(file && file.type === "application/pdf" && file.name.toLowerCase().endsWith(".pdf"));

          if (resumeName) resumeName.textContent = file?.name || "Upload PDF";
          if (resumeError) resumeError.textContent = file && !isPdf ? "Only PDF resumes are allowed." : "";

          if (file && !isPdf) {
            resumeInput.value = "";
            if (resumeName) resumeName.textContent = "Upload PDF";
          }
        });
      }
    }

    const contactForm = root.querySelector<HTMLFormElement>("#contact-form") || root.querySelector<HTMLFormElement>("#contact-page form");
    if (contactForm) {
      contactForm.id = "contact-form";
      contactForm.setAttribute("enctype", "multipart/form-data");

      contactForm.querySelector<HTMLInputElement>('input[placeholder="Your full name"]')?.setAttribute("name", "name");
      contactForm.querySelector<HTMLInputElement>('input[placeholder="you@yourcompany.com"]')?.setAttribute("name", "email");
      contactForm.querySelector<HTMLInputElement>('input[placeholder="Your company name"]')?.setAttribute("name", "company");
      contactForm.querySelector<HTMLInputElement>('input[placeholder="+1 000 000 0000"]')?.setAttribute("name", "phone");
      Array.from(contactForm.querySelectorAll<HTMLInputElement>("input")).find((input) => input.placeholder === "What's this about?")?.setAttribute("name", "subject");
      contactForm.querySelector<HTMLSelectElement>("select")?.setAttribute("name", "services");
      contactForm.querySelector<HTMLTextAreaElement>("textarea")?.setAttribute("name", "message");

      Array.from(contactForm.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea")).forEach((field, index) => {
        if (field.name || field.type === "file") return;
        const label = field.closest(".space-y-2")?.querySelector("label")?.textContent || "";
        field.name = toFieldName(field.getAttribute("placeholder") || label, `field_${index + 1}`);
      });

      contactForm.querySelector<HTMLInputElement>('input[name="email"]')?.setAttribute("required", "true");
      contactForm.querySelector<HTMLInputElement>('input[name="phone"]')?.setAttribute("required", "true");

      const uploadBox = Array.from(contactForm.querySelectorAll<HTMLElement>(".border-dashed")).find((element) => element.textContent?.includes("upload"));
      const uploadText = uploadBox?.querySelector<HTMLElement>("p");
      uploadText?.setAttribute("data-contact-file-label", "true");

      if (uploadBox && !contactForm.querySelector<HTMLInputElement>('input[name="file"]')) {
        const fileInput = document.createElement("input");
        fileInput.type = "file";
        fileInput.name = "file";
        fileInput.className = "hidden";
        uploadBox.appendChild(fileInput);
        uploadBox.addEventListener("click", (event) => {
          if (event.target !== fileInput) fileInput.click();
        });
        uploadBox.addEventListener("dragover", (event) => {
          event.preventDefault();
          uploadBox.classList.add("bg-slate-50");
        });
        uploadBox.addEventListener("dragleave", () => uploadBox.classList.remove("bg-slate-50"));
        uploadBox.addEventListener("drop", (event) => {
          event.preventDefault();
          uploadBox.classList.remove("bg-slate-50");
          if (event.dataTransfer?.files.length) {
            fileInput.files = event.dataTransfer.files;
            fileInput.dispatchEvent(new Event("change", { bubbles: true }));
          }
        });
        fileInput.addEventListener("change", () => {
          if (uploadText) uploadText.textContent = fileInput.files?.[0]?.name || "Click or drag and drop to upload a brief, proposal, or relevant document (PDF)";
        });
      }
    }

    const loadJobs = async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/api/jobs`, { headers: { Accept: "application/json" } });
        if (!response.ok) throw new Error("Unable to load jobs");
        const payload = (await response.json()) as { data?: PublicJob[] };
        const jobs = Array.isArray(payload.data) ? payload.data : [];
        if (!isMounted) return;

        rolesGrid.innerHTML = jobs.length
          ? jobs.map(renderJobCard).join("")
          : `<div class="lg:col-span-2 p-8 bg-white border border-slate-100 rounded-[2.5rem] text-slate-500 text-sm">No open positions are available right now.</div>`;
        if (jobSelect) populateJobSelect(jobSelect, jobs);
      } catch {
        if (!isMounted) return;
        rolesGrid.innerHTML = `<div class="lg:col-span-2 p-8 bg-white border border-slate-100 rounded-[2.5rem] text-slate-500 text-sm">Open positions could not be loaded right now.</div>`;
        if (jobSelect) populateJobSelect(jobSelect, []);
      }
    };

    void loadJobs();

    return () => {
      isMounted = false;
    };
  }, [preparedHtml]);

  return <div className="raw-html-section" ref={rootRef} dangerouslySetInnerHTML={{ __html: preparedHtml }} />;
}
