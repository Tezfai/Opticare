import Brand from "../Brand";

export default function Footer() {
  return (
    <footer className="border-t bg-muted/50">
      <div className="site-width flex flex-wrap items-center justify-between gap-6 py-9">
        <Brand />
        <div className="flex gap-5 text-sm text-muted-foreground">
          <a href="#plan">Plan a visit</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
        </div>
        <span className="text-sm text-muted-foreground">© {new Date().getFullYear()} Opticare</span>
      </div>
    </footer>
  );
}
