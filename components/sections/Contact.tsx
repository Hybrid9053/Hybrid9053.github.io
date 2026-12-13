import { ContactForm } from "@/components/contact/ContactForm";
import { EmailLinks } from "@/components/identity/EmailLinks";
import { ProfileLinks } from "@/components/identity/ProfileLinks";
import { company, contact } from "@/data/profile";
import { collaborationCta } from "@/data/services";

export function Contact({ asPage = false }: { asPage?: boolean }) {
  const HeadingTag = asPage ? "h1" : "h2";
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden py-20 md:py-28">
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10 rotate-180" aria-hidden="true" />
      <div className="container-x grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="label flex items-center gap-3">
            {!asPage && <span className="text-accent">07</span>}
            <span className="h-px w-8 bg-line-strong" aria-hidden="true" />
            Contact
          </p>
          <HeadingTag id="contact-title" className="mt-4 font-display text-3xl font-semibold tracking-tight text-balance md:text-5xl md:leading-[1.08]">
            {collaborationCta.split("? ")[0]}?{" "}
            <span className="text-gradient">{collaborationCta.split("? ")[1]}</span>
          </HeadingTag>

          <EmailLinks className="mt-10" />
          <ProfileLinks className="mt-4" />
          <p className="mt-6 text-xs leading-relaxed text-subtle">
            Personal and professional enquiries reach me at {contact.email}. For ZanHybrid services, quotes and client projects, use{" "}
            {company.email} or choose “ZanHybrid company services” in the form.
          </p>
        </div>

        <div>
          <ContactForm />
          <noscript>
            <p className="mt-4 text-sm text-muted">
              The form needs JavaScript. Email{" "}
              <a href={`mailto:${contact.email}`} className="text-accent">{contact.email}</a> instead.
            </p>
          </noscript>
        </div>
      </div>
    </section>
  );
}
