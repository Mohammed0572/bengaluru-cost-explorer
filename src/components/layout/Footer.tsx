import { Link } from "react-router-dom";

export const Footer = () => (
  <footer className="border-t bg-card text-sm text-muted-foreground">
    <div className="mx-auto flex w-[90%] max-w-[1260px] flex-wrap items-center justify-between gap-4 py-6 [&_a:hover]:text-primary">
      <p>© {new Date().getFullYear()} Cost of Living in Bengaluru</p>
      <nav className="flex gap-5" aria-label="Policies">
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
        <Link to="/cookies">Cookies</Link>
      </nav>
      <a href="https://github.com/Mohammed0572/bengaluru-cost-explorer" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
    </div>
  </footer>
);
