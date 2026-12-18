import type { PageContent } from "@/lib/content/types";

export const PRICING_PAGE_CONTENT: PageContent = {
  title: "Gratis para empezar. Premium para más IA.",
  description:
    "Premium mensual incluye estilos y hasta 1000 mensajes de IA. Si se venden aparte, un pago único te da los estilos para siempre sin subir el límite. En la app tienes 3 mensajes al mes (UTC) como invitado y 7 en total al iniciar sesión.",
  slug: "pricing",
  sections: [
    {
      type: "pricing_tiers",
      title: "Gratis para empezar. Premium para más IA.",
      intro:
        "Repasa y sincroniza gratis sin tarjeta de crédito. Elige la suscripción mensual a Premium o compra solo los estilos si se ofrece esa opción. Si alojas Nibomo en tu cuenta de AWS, pagas los servicios de AWS y de IA.",
      tiers: [
        {
          type: "auth_tier",
          name: "Gratis",
          price: "Gratis",
          highlighted: true,
          bullets: [
            "En la app, los 3 mensajes de IA al mes (UTC) como invitado cuentan para el total de 7 al iniciar sesión. Los invitados en la web tienen una prueba aparte.",
            "Usa tu propia clave de la API de OpenAI; su uso no cuenta para el límite mensual",
            "Sincronización incluida entre web, iOS y Android",
            "Sin cuotas por plan para tarjetas, archivos o almacenamiento total; se aplican los límites técnicos normales por archivo y operación",
            "Importa y exporta tarjetas, etiquetas y archivos multimedia entre instalaciones alojadas y autoalojadas",
            "Inicio de sesión sin contraseña mediante un código de un solo uso por correo electrónico",
          ],
          cta: {
            label: "Usar la aplicación gratis",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "auth_tier",
          name: "Premium",
          price: "Suscripción mensual",
          highlighted: false,
          bullets: [
            "Los nuevos suscriptores de Premium que cumplan los requisitos pueden probarlo gratis 7 días. Se requiere un método de pago",
            "Hasta 1000 mensajes de chat con IA al mes",
            "Temas, colores, animaciones y pistas",
            "Todo lo del plan Gratis",
            "Una sola suscripción para tu cuenta en web, iOS y Android",
            "El precio web estándar incluye impuestos. Las ofertas regionales y de las tiendas pueden variar; el precio final se muestra antes de comprar.",
            "Se renueva cada mes; cancela cuando quieras y conserva el acceso hasta el final del período",
          ],
          cta: {
            label: "Abrir app",
            href: "https://app.nibomo.com",
          },
        },
        {
          type: "link_tier",
          name: "Autoalojado",
          price: "Gratis",
          highlighted: false,
          bullets: [
            "La aplicación y la infraestructura de AWS CDK son de código abierto",
            "Ruta completa de despliegue en AWS y entorno de desarrollo local con Docker/Postgres",
            "Tú proporcionas y mantienes la infraestructura y las credenciales de correo, monitorización e IA",
            "Los costes de infraestructura y proveedores externos corren por tu cuenta",
            "Importa y exporta tarjetas, etiquetas y archivos multimedia entre instalaciones alojadas y autoalojadas",
          ],
          cta: {
            label: "Autoalojar desde GitHub",
            href: "https://github.com/kirill-markin/flashcards-open-source-app",
          },
        },
      ],
    },
  ],
  body: "",
} as const;
