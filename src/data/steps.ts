// data/storySteps.ts

import { StoryStep } from "src/components/Story";

export const STEPS: StoryStep[] = [
  {
    id: "inicio-2023",
    label: "2023",
    title: "El inicio del sueño",
    text:
      "A los 22 años decidimos emprender: trajimos una franquicia a Córdoba. Empujando con marketing y mucho esfuerzo, aprendimos a manejar un negocio.",
    media: { type: "image", src: "/hero/armando-sushi.jpg", alt: "Manos armando un roll de sushi" },
  },
  {
    id: "nace-nova-2025",
    label: "2025",
    title: "Nace Nõva Sushi",
    text:
      "Al ver que el valor lo construíamos nosotros, decidimos empezar algo propio. Nace Nõva con foco en innovación: piezas más grandes, Sushi Dog y Sushi Burger.",
    media: { type: "image", src: "/hero/armando-local.jpeg", alt: "Armando el primer local de Nõva Sushi" },
  },
  {
    id: "filosofia",
    label: "Filosofía",
    title: "Fresco, al día y con valor justo",
    text:
      "Todo se hace en el día, con piezas grandes y producto fresco. Buscamos que el cliente pague el precio que vale por calidad y cantidad.",
    media: { type: "image", src: "/hero/corte-salmon.jpg", alt: "Mise en place y producto fresco" },
  },
  {
    id: "presente",
    label: "Hoy",
    title: "Presente: tres sucursales",
    text:
      "Tres locales, en Nueva Córdoba, en el Centro y en Alta Gracia, presencia online fuerte y virales gracias a la Sushi Burger y el Sushi Dog.",
    media: { type: "image", src: "/us.jpg", alt: "Los fundadores de Nõva Sushi en el local", position: "50% 20%" },
  },
];
