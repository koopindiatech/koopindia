import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { addEnquiry } from "@/lib/enquiryService";

/**
 * Shared client lead submission pipeline for city-wise service landing pages.
 * Runs spam/math validation, creates the primary enquiry record, mirrors to CRM leads,
 * and fires Meta Pixel + GA4 lead events when available.
 */
export async function submitCityServiceLead({
  payload,
  shield,
  city,
  serviceName,
  categoryName,
  selectedType,
  sourcePrefix,
  companyLabel,
  defaultNote,
}) {
  const check = shield.verifyBeforeSubmit(payload);
  if (!check.ok) {
    if (check.silentDrop) {
      return { id: "KI-RECEIVED", silentBlocked: true };
    }
    alert(check.reason);
    return null;
  }

  const cleanPhone = check.cleanedPhone || payload.phone;
  const cleanEmail = check.cleanedEmail || payload.email || "";
  const cityName = payload.city || city.name;
  const requirements = `City: ${city.name} | Type: ${selectedType} | Notes: ${payload.message || defaultNote}`;
  const source = `${sourcePrefix}_${city.slug}`;

  const id = await addEnquiry(
    shield.attachMeta({
      name: payload.name,
      phone: cleanPhone,
      mobile: cleanPhone,
      email: cleanEmail,
      company: companyLabel,
      city: cityName,
      state: city.state,
      service: serviceName,
      category: categoryName,
      requirements,
      source,
    })
  );

  try {
    await addDoc(collection(db, "leads"), {
      profileId: id,
      name: payload.name,
      displayName: payload.name,
      company: companyLabel,
      phone: cleanPhone,
      mobile: cleanPhone,
      email: cleanEmail,
      city: cityName,
      state: city.state,
      service: serviceName,
      requirements: `City: ${city.name} | Type: ${selectedType}`,
      source,
      status: "New",
      createdAt: serverTimestamp(),
      assignedTo: null,
    });
  } catch (leadErr) {
    console.warn("Dual save to leads collection failed:", leadErr);
  }

  if (typeof window !== "undefined" && window.fbq) {
    window.fbq("track", "Lead", { content_name: `${categoryName} ${city.name}` });
  }
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", "generate_lead", {
      service: serviceName,
      city: city.name,
    });
  }

  return { id, silentBlocked: false };
}
