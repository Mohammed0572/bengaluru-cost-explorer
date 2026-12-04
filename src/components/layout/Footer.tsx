import { Link } from "react-router-dom";
import { Github, Instagram, Linkedin } from "lucide-react";

const socialLinks = [
  {
    name: "X",
    href: "https://x.com/",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]">
        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.835L0 1.154h7.594l5.243 6.932zm-1.29 19.49h2.039L6.487 3.24H4.3z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/",
    icon: <Instagram aria-hidden="true" size={18} strokeWidth={1.5} />,
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/",
    icon: <Linkedin aria-hidden="true" size={18} strokeWidth={1.5} />,
  },
  {
    name: "GitHub repository",
    href: "https://github.com/Mohammed0572/bengaluru-cost-explorer",
    icon: <Github aria-hidden="true" size={18} strokeWidth={1.5} />,
  },
];

export const Footer = () => {
  return (
    <footer className="w-full bg-card border-t mt-12 py-12 px-4 md:px-8">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 md:grid-cols-12 lg:gap-12">
        <div className="space-y-5 md:col-span-5 lg:col-span-4">
          <div>
            <h3 className="text-lg font-semibold tracking-tight text-foreground">Cost Explorer</h3>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              A practical guide to Bengaluru prices, built from neighborhood-level contributions.
            </p>
          </div>
          <div className="border-l-2 border-primary/60 pl-3 text-sm leading-6 text-muted-foreground">
            Compare rent, food, transport, utilities, restaurants, property listings, and monthly budgets in one place.
          </div>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 md:col-span-7 lg:grid-cols-3">
          <div className="space-y-4">
            <h4 className="text-sm font-medium">Explore</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/analytics" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  Analytics
                </Link>
              </li>
              <li>
                <Link to="/restaurants" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  Restaurants
                </Link>
              </li>
              <li>
                <Link to="/real-estate" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  Real estate
                </Link>
              </li>
              <li>
                <Link to="/lifestyle" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  Lifestyle calculator
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-medium">Company</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/about" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  About us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-medium">Legal</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/privacy" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  Terms & conditions
                </Link>
              </li>
              <li>
                <Link to="/cookies" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  Cookie policy
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-12 flex max-w-7xl flex-col items-center justify-between gap-4 border-t pt-8 md:flex-row">
        <p className="text-sm text-muted-foreground text-center md:text-left">
          © {new Date().getFullYear()} Bengaluru Cost Explorer. All rights reserved.
        </p>
        <nav aria-label="Social media" className="flex items-center gap-3">
          {socialLinks.map(({ name, href, icon }) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${name} (opens in a new tab)`}
              title={`${name} (opens in a new tab)`}
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              {icon}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
};
