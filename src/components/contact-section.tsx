import { ArrowUpRight, Mail } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { site } from '@/lib/site';
import { ContactForm } from './contact-form';
import { GitHubIcon, LinkedInIcon, WhatsAppIcon } from './icons';

const channels = [
  { href: site.linkedin, label: 'LinkedIn', Icon: LinkedInIcon },
  { href: site.github, label: 'GitHub', Icon: GitHubIcon },
  { href: site.whatsapp, label: 'WhatsApp', Icon: WhatsAppIcon },
];

export function ContactSection() {
  const t = useTranslations('contact');
  return (
    <section id="contato" className="bg-surface border-t">
      <div className="wrap section-space grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-[9%]">
        <div>
          <h2 className="text-title font-semibold">{t('title')}</h2>
          <p className="text-lede text-muted mt-6 max-w-md">{t('intro')}</p>
          <a
            href={'mailto:' + site.email}
            className="text-primary mt-9 inline-flex items-center gap-3 text-lg font-medium hover:underline"
          >
            <Mail size={20} aria-hidden />
            {site.email}
          </a>
          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
            {channels.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary inline-flex items-center gap-2 font-medium"
                >
                  <Icon className="size-4" aria-hidden />
                  {label}
                  <ArrowUpRight className="text-muted size-3.5" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
