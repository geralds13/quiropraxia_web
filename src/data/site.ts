import type { WellnessContact } from "@/types/wellness";

export const CONTACT: WellnessContact = {
  phone: "51992179042",
  phoneDisplay: "+51 992 179 042",
  phoneLocal: "992 179 042",
  whatsapp: "51992179042",
  email: "contacto@quiropraxiabienestar.pe",
  address: "Av. Ejército 269, Tarapoto - San Martín",
  addressShort: "Av. Ejército 269",
  addressReference:
    "Referencia: por la Clínica Trinidad, Tarapoto, San Martín.",
  hours: [
    { days: "Lunes a Viernes", time: "8:00 a.m. – 8:00 p.m." },
    { days: "Sábados", time: "6:00 p.m. – 11:00 p.m." },
    { days: "Domingos", time: "Cerrado" },
  ],
};

export const BRAND = {
  name: "Quiropraxia Bienestar",
  tagline: "Cuerpo alineado, vida en equilibrio",
};

export const SPECIALTIES = [
  "Ajuste quiropráctico",
  "Masaje terapéutico",
  "Descompresión espinal",
  "Rehabilitación postural",
];

export const NAV_LINKS = [
  { label: "Inicio", href: "/#inicio" },
  { label: "Servicios", href: "/#servicios" },
  { label: "Paquetes", href: "/servicios/paquetes" },
  { label: "Horarios", href: "/#horarios" },
  { label: "Nosotros", href: "/#nosotros" },
];