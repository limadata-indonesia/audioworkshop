import HomePage from "../components/HomePage";
import { getAllPosts } from "../lib/cms/wp";

export const metadata = {
  title: { absolute: "Audio Workshop Indonesia — Authorized Premium Car Audio Distributor" },
  description:
    "Authorized distributor of premium car audio in Indonesia: Focal, Alpine, Audison, Hertz and more. Products, installation, training and dealer network.",
  alternates: { canonical: "/" },
};

export default async function Page() {
  const news = await getAllPosts();
  return <HomePage news={news} />;
}
