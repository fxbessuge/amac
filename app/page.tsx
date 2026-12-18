import Image from "next/image";
import Link from "next/link";

export default function HomePage() {
  return (
    <>
      <main>        <section className="bg-white py-16">
          <div className="container mx-auto px-6 text-center">

            <Image
              src="/logo-amac.png"
              alt="AMAC"
              width={320}
              height={320}
              className="mx-auto mb-8"
            />

            <h1 className="text-5xl font-bold text-slate-800 mb-4">
              Association Miréenne Artistique et Culturelle
            </h1>

            <p className="text-xl text-slate-600 max-w-3xl mx-auto mb-8">
          L’AMAC favorise la pratique artistique, la découverte culturelle
          et le partage créatif au sein de la commune de Miré et de ses
          environs.
</p>

            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/inscription"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
              >
                Rejoindre l'association
              </Link>

              <Link
                href="/connexion"
                className="bg-slate-200 hover:bg-slate-300 text-slate-800 px-6 py-3 rounded-lg"
              >
                Connexion
              </Link>
            </div>
          </div>
        </section>

        <section className="bg-slate-50 py-16">
          <div className="container mx-auto px-6">

            <h2 className="text-3xl font-bold text-center mb-12">
              Nos activités
            </h2>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">

              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="text-4xl mb-4">🎨</div>
                <h3 className="font-bold text-xl mb-2">
                  Atelier Aquarelle
                </h3>
                <p>
                  Développez votre créativité dans une ambiance conviviale.
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="text-4xl mb-4">📅</div>
                <h3 className="font-bold text-xl mb-2">
                  Agenda
                </h3>
                <p>
                  Découvrez les prochains événements de l'association.
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="text-4xl mb-4">🖼️</div>
                <h3 className="font-bold text-xl mb-2">
                  Galerie
                </h3>
                <p>
                  Les réalisations et œuvres des adhérents.
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="text-4xl mb-4">👥</div>
                <h3 className="font-bold text-xl mb-2">
                  Vie associative
                </h3>
                <p>
                  Participez à la dynamique culturelle locale.
                </p>
              </div>

            </div>
          </div>
        </section>

      </main>
    </>
  );}