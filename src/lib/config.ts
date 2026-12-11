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
  days: readonly Day[]; // lo que se le informa a Google; vacío en feriados, que no son un día fijo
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
  /** Mapa embebido de Google Maps (sin clave). */
  mapsEmbed: string;
  hours: readonly OpeningHours[];
};

// Nueva Córdoba y Centro tienen el mismo horario
const CORDOBA_HOURS: readonly OpeningHours[] = [
  {
    label: "Lun a jue",
    days: ["Monday", "Tuesday", "Wednesday", "Thursday"],
    shifts: [{ opens: "11:30", closes: "23:00" }],
  },
  {
    label: "Vie",
    days: ["Friday"],
    shifts: [{ opens: "11:30", closes: "00:00" }],
  },
  {
    label: "Sáb",
    days: ["Saturday"],
    shifts: [{ opens: "19:00", closes: "00:00" }],
  },
  {
    label: "Dom",
    days: ["Sunday"],
    shifts: [{ opens: "19:00", closes: "23:00" }],
  },
  {
    label: "Feriados",
    days: [],
    shifts: [{ opens: "19:00", closes: "23:00" }],
  },
];

// Única fuente de teléfonos, direcciones y horarios: la usan el pie, Ubicación,
// los selectores de sucursal y los datos para Google.
// Tienen que coincidir con la carta de cada sucursal en Gourmetify: si cambian
// en un lado, hay que cambiarlos en el otro.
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
    hours: CORDOBA_HOURS,
  },
  {
    name: "Centro",
    street: "27 de Abril 217",
    locality: "Córdoba",
    phone: "+54 9 351 258 3838",
    whatsapp: "5493512583838",
    menuUrl: "https://gourmetify.pro/menu/nova-sushi-centro",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=27+de+Abril+217+C%C3%B3rdoba+Argentina",
    mapsEmbed: "https://maps.google.com/maps?q=27%20de%20Abril%20217%2C%20C%C3%B3rdoba%2C%20Argentina&z=16&output=embed",
    hours: CORDOBA_HOURS,
  },
  {
    name: "Alta Gracia",
    street: "Rafael Lozada 87",
    locality: "Alta Gracia",
    phone: "+54 9 3547 32-2240",
    whatsapp: "5493547322240",
    menuUrl: "https://gourmetify.pro/menu/nova-sushi-alta-gracia",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Rafael+Lozada+87+Alta+Gracia+C%C3%B3rdoba+Argentina",
    mapsEmbed: "https://maps.google.com/maps?q=Rafael%20Lozada%2087%2C%20Alta%20Gracia%2C%20C%C3%B3rdoba%2C%20Argentina&z=16&output=embed",
    hours: [
      {
        label: "Lun, mié y jue",
        days: ["Monday", "Wednesday", "Thursday"],
        shifts: [
          { opens: "11:30", closes: "14:30" },
          { opens: "19:00", closes: "23:00" },
        ],
      },
      {
        label: "Mar y dom",
        days: ["Tuesday", "Sunday"],
        shifts: [{ opens: "19:00", closes: "23:00" }],
      },
      {
        label: "Vie",
        days: ["Friday"],
        shifts: [
          { opens: "11:30", closes: "14:30" },
          { opens: "19:00", closes: "23:59" },
        ],
      },
      {
        label: "Sáb",
        days: ["Saturday"],
        shifts: [{ opens: "19:00", closes: "23:59" }],
      },
    ],
  },
];

export const branchAddress = (b: Branch) => `${b.street}, ${b.locality}`;

export const formatShifts = (h: OpeningHours) =>
  h.shifts.map((s) => `${s.opens}–${s.closes}`).join(" / ");
