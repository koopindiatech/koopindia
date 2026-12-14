import ContactContent from "./ContactContent";

export const metadata = {
  title: "Contact Us | Koop India - Talk to Business Experts",
  description: "Get in touch with Koop India for expert business consulting, company registration, and marketing support. Reach us via phone, email, or request a callback.",
  keywords: "contact koop india, business consultation call, startup help india, koop india phone number",
  alternates: {
    canonical: "https://www.koopindia.com/contactus",
  },
  openGraph: {
    title: "Contact Koop India",
    description: "Ready to launch your business? Let's talk.",
    type: "website",
  },
};

export default function Page() {
  return <ContactContent />;
}