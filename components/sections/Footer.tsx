import { AnareusLink } from "@/components/AnareusLink";
import { DistributorBadge } from "@/components/DistributorBadge";
import { SoundToggle } from "@/components/SoundToggle";
import { cs } from "@/lib/content";

export function Footer() {
  return (
    <footer className="relative border-t border-line bg-gunmetal">
      <div className="mx-auto grid max-w-[1680px] gap-12 px-5 py-16 md:px-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="jp text-sm tracking-[0.28em] text-muted">{cs.brand.jpKatakana}</p>
          <p className="mt-3 font-display text-3xl tracking-tight text-text uppercase">{cs.brand.wordmark}</p>
          <div className="mt-5">
            <DistributorBadge />
          </div>
          <div className="mt-6">
            <SoundToggle />
          </div>
        </div>
        <div className="lg:col-span-3">
          <p className="font-mono text-[11px] tracking-[0.22em] text-muted uppercase">Kontakt</p>
          <ul className="mt-4 space-y-3">
            {cs.footer.contacts.map((contact) => (
              <li key={contact.label} className="font-mono text-[12px] tracking-[0.08em] text-text">
                <span className="mr-2 text-[10px] tracking-[0.2em] text-muted uppercase">{contact.label}</span>
                {"href" in contact && contact.href ? (
                  <AnareusLink href={contact.href} campaign={cs.footer.campaign} className="hover:text-signal">
                    {contact.value}
                  </AnareusLink>
                ) : "tel" in contact && contact.tel ? (
                  <a href={contact.tel} className="hover:text-signal">
                    {contact.value}
                  </a>
                ) : "mail" in contact && contact.mail ? (
                  <a href={contact.mail} className="hover:text-signal">
                    {contact.value}
                  </a>
                ) : (
                  <span>{contact.value}</span>
                )}
              </li>
            ))}
          </ul>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
            {cs.footer.socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  rel="noopener"
                  className="inline-flex min-h-11 items-center font-mono text-[11px] tracking-[0.18em] text-muted uppercase hover:text-signal"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col items-start text-left lg:col-span-4">
          <AnareusLink
            href={cs.links.home}
            campaign={cs.footer.campaign}
            className="flex flex-col items-start gap-3"
          >
            <img
              src="/brand/anareus.svg"
              alt="ANAREUS"
              width={1848}
              height={358}
              className="block h-9 w-auto md:h-11"
            />
            <span className="font-mono text-[12px] tracking-[0.18em] text-text uppercase hover:text-signal">
              {cs.footer.homeLabel}
            </span>
          </AnareusLink>
          <p className="mt-6 max-w-[42ch] text-left text-sm leading-relaxed text-muted">{cs.footer.age}</p>
          <p className="mt-4 max-w-[48ch] font-mono text-[10px] leading-relaxed tracking-[0.08em] text-muted">
            {cs.footer.company}
          </p>
        </div>
      </div>
    </footer>
  );
}
