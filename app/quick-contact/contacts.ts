export const contacts = [
  { id: "aditi", name: "Aditi", role: "Primary contact" },
  { id: "kabir", name: "Kabir", role: "Backup contact" },
] as const;

export type ContactId = typeof contacts[number]["id"];

export function contactNames(ids: readonly ContactId[]) {
  return contacts.filter(contact => ids.includes(contact.id)).map(contact => contact.name).join(" and ");
}
