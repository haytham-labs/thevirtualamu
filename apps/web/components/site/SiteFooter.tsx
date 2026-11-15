import Link from "next/link";
import { OSM_ATTRIBUTION } from "@amu/config";
import { FOOTER_COLUMNS, SITE } from "@/lib/site";

/**
 * Site footer: what this is, where to go next, and who to hold responsible.
 *
 * Server component — no JavaScript ships for it. External links open in a new
 * tab and carry `rel="noreferrer"`; internal ones go through `next/link`.
 */
export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container-page site-footer-inner">
        <div className="footer-grid">
          <div className="footer-brand">
            <p className="footer-wordmark">{SITE.name}</p>
            <p className="footer-tagline">{SITE.tagline}</p>
            <p className="footer-desc">{SITE.description}</p>
            <p className="footer-note">{SITE.disclaimer}</p>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <nav key={column.heading} aria-label={column.heading}>
              <p className="footer-heading">{column.heading}</p>
              <ul className="footer-links">
                {column.links.map((link) => (
                  <li key={`${column.heading}-${link.label}`}>
                    {link.external ? (
                      <a
                        href={link.href}
                        className="footer-link"
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        {link.label}
                        <span className="footer-external" aria-hidden>
                          ↗
                        </span>
                      </a>
                    ) : (
                      <Link href={link.href} className="footer-link">
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="footer-bottom">
          <p>
            © {year} {SITE.name}
            {" · "}
            built in the open by{" "}
            <a
              href={SITE.org.url}
              className="footer-inline-link"
              target="_blank"
              rel="noreferrer noopener"
            >
              {SITE.org.name}
            </a>
          </p>

          <p className="footer-attrib">
            <a
              href={SITE.osmCopyright}
              className="footer-inline-link"
              target="_blank"
              rel="noreferrer noopener"
            >
              {OSM_ATTRIBUTION}
            </a>
            <span>Coastlines: Natural Earth (public domain)</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
