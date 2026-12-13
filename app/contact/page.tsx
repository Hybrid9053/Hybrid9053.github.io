import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { Contact } from "@/components/sections/Contact";
import { JsonLd } from "@/components/seo/JsonLd";
import { company, contact, profile } from "@/data/profile";
import { simplePageGraph, type Crumb } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

const path = "/contact";
const title = `Contact ${profile.name}`;
const description = `Contact ${profile.name} at ${contact.email} for software, AI and security work, or ${company.name} at ${company.email} for company services.`;
const crumbs: Crumb[] = [
  { name: "Home", path: "/" },
  { name: "Contact", path },
];

export const metadata = pageMetadata({ title, description, path });

export default function ContactPage() {
  return (
    <>
      <JsonLd data={simplePageGraph("ContactPage", path, title, description, crumbs)} />
      <div className="container-x pt-10 md:pt-14">
        <Breadcrumbs items={crumbs} />
      </div>
      <Contact asPage />
    </>
  );
}
