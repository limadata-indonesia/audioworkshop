import { NotFoundGlitch } from "@/components/ui/not-found-glitch";

export const metadata = {
  title: "Page not found",
  description: "The page you are looking for does not exist or has been moved.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <NotFoundGlitch
      description="This page doesn't exist or has moved. Try our products, brands or the dealer finder."
      homeLabel="Back to home"
      browseHref="/products"
      browseLabel="Browse products"
    />
  );
}
