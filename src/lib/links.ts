import { site } from '@/content/site'

export const whatsappHref = (text: string) =>
  `https://wa.me/${site.contact.whatsappNumber}?text=${encodeURIComponent(text)}`

export const mailtoHref = () => `mailto:${site.contact.email}`
