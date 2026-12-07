export const initials = (name: string) =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

export const rupiah = (n: number) => "Rp " + n.toLocaleString("id-ID");

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });

export const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();

export const yearsSince = (iso: string) => (Date.now() - new Date(iso).getTime()) / (365 * 86400000);

export const waLink = (phone: string, text = "") =>
  `https://wa.me/${phone.replace(/\D/g, "").replace(/^0/, "62")}?text=${encodeURIComponent(text)}`;