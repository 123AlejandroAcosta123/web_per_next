import type { Metadata } from "next";
import { ContactExperience } from "../../components/ContactExperience";

export const metadata: Metadata = {
  title: "Contacto | Construyamos algo extraordinario",
  description:
    "Pagina de contacto para iniciar proyectos de diseno, desarrollo web y experiencias digitales.",
  alternates: {
    canonical: "/contacto"
  }
};

export default function ContactPage() {
  return <ContactExperience />;
}
