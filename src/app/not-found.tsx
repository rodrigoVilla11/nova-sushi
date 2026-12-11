import Image from "next/image";
import Link from "next/link";
import BranchPicker from "src/components/BranchPicker";

export default function NotFound() {
  return (
    <main className="flex min-h-[80svh] bg-black flex-col items-center justify-center gap-6 px-6 text-center">
      <Image src="/hero/logo.png" alt="Nõva Sushi" width={160} height={81} className="h-auto w-36" />
      <h1 className="text-3xl font-semibold">Esta página no existe</h1>
      <p className="max-w-md text-white/70">
        Puede que el link esté mal o que la página se haya movido. La carta y los locales siguen en el inicio.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-outline px-6 py-3">
          Ir al inicio
        </Link>
        <BranchPicker action="menu" className="btn-primary px-6 py-3" label="Pedir online" />
      </div>
    </main>
  );
}
