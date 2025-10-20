export const Footer = () => {
  return (
    <footer className="border-t py-10 text-sm">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-muted-foreground">© {new Date().getFullYear()} AGSAQ Inc.</p>
        <div className="flex items-center gap-6 text-muted-foreground">
          <a href="#" className="hover:text-foreground transition-colors">
            Privacy
          </a>
          <a href="#" className="hover:text-foreground transition-colors">
            Terms
          </a>
          <a href="#" className="hover:text-foreground transition-colors">
            Security
          </a>
        </div>
      </div>
    </footer>
  );
};
