export const CONTACT = {
  whatsappAdmin: "5493547570006",
  email: "info@nova-sushi.com",
  siteUrl: "https://nova-sushi.com",
  instagramUrl: "https://www.instagram.com/novasushi.ok/",
  instagramHandle: "@novasushi.ok",
} as const;

// Nombres de día como los pide schema.org (datos para Google)
type Day =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export type OpeningHours = {
  label: string; // lo que se lee en la página
  days: readonly Day[]; // lo que se le informa a Google
  shifts: readonly { opens: string; closes: string }[];
};

export type Branch = {
  name: string;
  street: string;
  locality: string;
  phone: string; // el mismo número que `whatsapp`, escrito para leer
  whatsapp: string; // solo dígitos: se usa para llamar y para wa.me
  menuUrl: string;
  mapsUrl: string;
  mapsEmbed: string | null;
  hours: readonly OpeningHours[];
};

// Única fuente de teléfonos, direcciones y horarios: la usan el pie, Ubicación,
// los selectores de sucursal y los datos para Google.
// Horarios y teléfonos: los mismos que la carta de cada sucursal en Gourmetify
// (releídos el 2026-12-11). Si cambian allá, hay que cambiarlos acá.
export const BRANCHES: readonly Branch[] = [
  {
    name: "Nueva Córdoba",
    street: "Ambrosio Olmos 939",
    locality: "Córdoba",
    phone: "+54 9 351 682 7638",
    whatsapp: "5493516827638",
    menuUrl: "https://gourmetify.pro/menu/nova-sushi",
    mapsUrl: "https://maps.app.goo.gl/hhF6HzHDkayGUz338",
    mapsEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3404.3513947933784!2d-64.19434892468284!3d-31.431991697005405!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9432a3375f3deab1%3A0x96540e6d01fdbe4d!2sN%C3%95VA%20SUSHI%20NUEVA!5e0!3m2!1ses!2sar!4v1754881681784!5m2!1ses!2sar",
    hours: [
      {
        label: "Lunes, miércoles y jueves",
        days: ["Monday", "Wednesday", "Thursday"],
        shifts: [{ opens: "11:30", closes: "23:00" }],
      },
      {
        label: "Martes y domingo",
        days: ["Tuesday", "Sunday"],
        shifts: [{ opens: "19:00", closes: "23:00" }],
      },
      {
        label: "Viernes",
        days: ["Friday"],
        shifts: [{ opens: "11:30", closes: "23:59" }],
      },
      {
        label: "Sábado",
        days: ["Saturday"],
        shifts: [{ opens: "19:00", closes: "23:59" }],
      },
    ],
  },
  {
    name: "Alta Gracia",
    street: "Rafael Lozada 87",
    locality: "Alta Gracia",
    phone: "+54 9 3547 32-2240",
    whatsapp: "5493547322240",
    menuUrl: "https://gourmetify.pro/menu/nova-sushi-alta-gracia",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Rafael+Lozada+87+Alta+Gracia+C%C3%B3rdoba+Argentina",
    mapsEmbed: null,
    hours: [
      {
        label: "Lunes, miércoles y jueves",
        days: ["Monday", "Wednesday", "Thursday"],
        shifts: [
          { opens: "11:30", closes: "14:30" },
          { opens: "19:00", closes: "23:00" },
        ],
      },
      {
        label: "Martes y domingo",
        days: ["Tuesday", "Sunday"],
        shifts: [{ opens: "19:00", closes: "23:00" }],
      },
      {
        label: "Viernes",
        days: ["Friday"],
        shifts: [
          { opens: "11:30", closes: "14:30" },
          { opens: "19:00", closes: "23:59" },
        ],
      },
      {
        label: "Sábado",
        days: ["Saturday"],
        shifts: [{ opens: "19:00", closes: "23:59" }],
      },
    ],
  },
];

export const branchAddress = (b: Branch) => `${b.street}, ${b.locality}`;

export const formatShifts = (h: OpeningHours) =>
  h.shifts.map((s) => `${s.opens}–${s.closes}`).join(" / ");
