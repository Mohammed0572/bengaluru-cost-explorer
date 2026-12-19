import { Link } from "react-router-dom";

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
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
  {
    name: "GitHub repository",
    href: "https://github.com/Mohammed0572/bengaluru-cost-explorer",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]">
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
      </svg>
    ),
  },
];

export const Footer = () => {
  return (
    <footer className="w-full bg-card border-t mt-8 py-8 px-4 md:px-8">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 md:grid-cols-12 lg:gap-12">
        <div className="space-y-5 md:col-span-5 lg:col-span-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Cost of Living</h3>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              A practical guide to Bengaluru prices, built from neighborhood-level contributions.
            </p>
          </div>
          <div className="text-sm leading-6 text-muted-foreground">
            Compare rent, food, transport, utilities, restaurants, property listings, and monthly budgets in one place.
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7 md:flex md:flex-wrap md:justify-end md:gap-x-10 lg:col-span-8 lg:gap-x-14">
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
                <Link to="/explore" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  Rent map
                </Link>
              </li>
              <li>
                <Link to="/area-battle" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  Area Battle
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
            <h4 className="text-sm font-medium">Project</h4>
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

      <div className="mx-auto mt-8 flex max-w-7xl flex-col items-center justify-between gap-4 border-t pt-8 md:flex-row">
        <p className="text-sm text-muted-foreground text-center md:text-left">
          © {new Date().getFullYear()} Cost of Living in Bengaluru. All rights reserved.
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
