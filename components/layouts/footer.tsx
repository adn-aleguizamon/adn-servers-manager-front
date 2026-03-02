export function Footer() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="mt-auto border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 py-6 px-4 md:px-6">
      <div className="container mx-auto">
        <p className="text-center text-sm text-muted-foreground">
          © {currentYear} <span className="font-medium">ADN Software</span> · Todos los derechos reservados
        </p>
      </div>
    </footer>
  );
}
