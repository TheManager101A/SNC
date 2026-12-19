import Link from "next/link";
import { Monogram } from "@/components/Monogram";
import { getT } from "@/lib/lang-server";

export default async function NotFound() {
  const { T } = await getT();
  return (
    <div className="mx-auto grid min-h-screen max-w-xl place-items-center px-5 py-28 text-center">
      <div>
        <Monogram className="mx-auto w-28" />
        <h1 className="mt-8 font-display text-4xl">{T("notFound")}</h1>
        <Link href="/" className="btn-gold mt-8">{T("home")}</Link>
      </div>
    </div>
  );
}
