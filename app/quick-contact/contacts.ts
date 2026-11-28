export const relationships = [
  "Parent", "Guardian", "Family member", "Friend", "Partner", "Roommate", "Colleague", "Other",
] as const;

export type ContactId = string;
export type ContactPriority = "primary" | "secondary";
export type ContactRelationship = typeof relationships[number];
export type TrustedContact = {
  id: ContactId;
  name: string;
  phone?: string;
  relationship?: ContactRelationship;
  priority: ContactPriority;
};

export const contacts: readonly TrustedContact[] = [
  { id: "aditi", name: "Aditi", priority: "primary" },
  { id: "kabir", name: "Kabir", priority: "secondary" },
];

export function contactRole(priority: ContactPriority) {
  return priority === "primary" ? "Primary contact" : "Secondary contact";
}

export function primaryContacts(entries: readonly TrustedContact[]) {
  return entries.filter(contact => contact.priority === "primary");
}

export function formatContactNames(entries: readonly TrustedContact[]) {
  return new Intl.ListFormat("en", { style: "long", type: "conjunction" }).format(entries.map(contact => contact.name));
}

export function contactNames(ids: readonly ContactId[], entries: readonly TrustedContact[] = contacts) {
  return formatContactNames(entries.filter(contact => ids.includes(contact.id)));
}
