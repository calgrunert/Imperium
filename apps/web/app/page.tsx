import Link from "next/link";

export default function Home() {
  return (
    <section className="space-y-6">
      <h1 className="font-display text-4xl tracking-wider">Imperium</h1>
      <p className="max-w-2xl text-lg">
        Build your town, raise legions, join a family and fight for the throne. The game is under construction: this
        first version shows the building art and lets testers sign in.
      </p>
      <div className="flex gap-4">
        <Link href="/buildings" className="rounded bg-imperial px-5 py-2 text-parchment shadow hover:bg-imperial/90">
          See the buildings
        </Link>
        <Link href="/login" className="rounded border border-imperial px-5 py-2 text-imperial hover:bg-parchment-dark">
          Sign in
        </Link>
      </div>
    </section>
  );
}
