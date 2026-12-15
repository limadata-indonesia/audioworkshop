import HomePage from "../components/HomePage";
import { getAllPosts } from "../lib/cms/wp";

export const metadata = {
  title: "Audio Workshop Indonesia — Premium Car Audio",
  description:
    "Indonesia's premier authorized distributor of premium car audio systems. Focal, Alpine, Audison, Hertz and more.",
};

export default async function Page() {
  const news = await getAllPosts();
  return <HomePage news={news} />;
}
