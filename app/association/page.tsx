import Image from "next/image";
import Link from "next/link";

export default function AssociationPage() {
  return (
    <main className="min-h-screen bg-white">

      {/* =====================================================
          EN-TÊTE
      ===================================================== */}

      <section className="bg-gradient-to-r from-blue-50 via-white to-pink-50 py-16">
        <div className="max-w-6xl mx-auto px-6 text-center">

          <Image
            src="/logo-amac.png"
            alt="Logo de l'AMAC"
            width={220}
            height={220}
            className="mx-auto mb-8"
          />

          <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-6">
            Notre association
          </h1>

          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Association Miréenne Artistique et Culturelle
          </p>

          <div className="w-24 h-1 bg-pink-500 mx-auto mt-8 rounded-full" />

        </div>
      </section>


      {/* =====================================================
          PRÉSENTATION
      ===================================================== */}

      <section className="py-20">
        <div className="max-w-5xl mx-auto px-6">

          <h2 className="text-3xl font-bold text-slate-800 mb-8">
            Bienvenue à l'AMAC
          </h2>

          <div className="space-y-6 text-lg text-slate-600 leading-relaxed">

            <p>
              L'Association Miréenne Artistique et Culturelle
              (AMAC) est une association dédiée à la pratique
              artistique, à la créativité et au partage culturel.
            </p>

            <p>
              Notre ambition est de favoriser les rencontres
              autour des arts, de permettre à chacun de développer
              sa créativité et de partager le plaisir de créer.
            </p>

            <p>
              Que vous souhaitiez découvrir une activité
              artistique, pratiquer régulièrement ou simplement
              échanger autour de vos créations, l'AMAC souhaite
              proposer un cadre convivial et accueillant.
            </p>

          </div>


          {/* =================================================
              NOTRE AMBITION
          ================================================= */}

          <div className="mt-12 bg-blue-50 rounded-2xl p-8 md:p-10 border-l-4 border-blue-500">

            <h3 className="text-2xl md:text-3xl font-bold text-slate-800 mb-6">
              Notre ambition
            </h3>

            <div className="space-y-5 text-lg text-slate-700 leading-relaxed">

              <p>
                L'ambition de l'Association Miréenne Artistique
                et Culturelle est de révéler et de mettre
                en lumière les talents de ses membres.
              </p>

              <p>
                Nous souhaitons notamment organiser des
                expositions annuelles dans des lieux prestigieux,
                comme le château de Vaux, afin de permettre
                à nos artistes de présenter leurs créations
                au public.
              </p>

              <p>
                Mais notre vocation ne se limite pas aux
                arts picturaux. L'AMAC souhaite également
                encourager et promouvoir d'autres formes
                d'expression artistique, notamment la musique,
                avec des instruments tels que le piano
                et le saxophone.
              </p>

              <p>
                Notre objectif est de faire de l'AMAC
                un espace de rencontres, de découverte
                et de partage autour des arts et de la culture.
              </p>

            </div>

          </div>

        </div>
      </section>


      {/* =====================================================
          NOS VALEURS
      ===================================================== */}

      <section className="bg-slate-50 py-20">
        <div className="max-w-6xl mx-auto px-6">

          <h2 className="text-3xl font-bold text-center text-slate-800 mb-12">
            L'esprit de l'AMAC
          </h2>

          <div className="grid md:grid-cols-3 gap-8">

            {/* Créativité */}

            <div className="bg-white rounded-2xl p-8 shadow-sm text-center">

              <div className="text-5xl mb-5">
                🎨
              </div>

              <h3 className="text-xl font-bold mb-4 text-slate-800">
                Créativité
              </h3>

              <p className="text-slate-600">
                Encourager l'expression artistique et
                permettre à chacun de développer son imagination.
              </p>

            </div>


            {/* Partage */}

            <div className="bg-white rounded-2xl p-8 shadow-sm text-center">

              <div className="text-5xl mb-5">
                🤝
              </div>

              <h3 className="text-xl font-bold mb-4 text-slate-800">
                Partage
              </h3>

              <p className="text-slate-600">
                Échanger des idées, des techniques
                et des expériences dans un esprit convivial.
              </p>

            </div>


            {/* Découverte */}

            <div className="bg-white rounded-2xl p-8 shadow-sm text-center">

              <div className="text-5xl mb-5">
                🌈
              </div>

              <h3 className="text-xl font-bold mb-4 text-slate-800">
                Découverte
              </h3>

              <p className="text-slate-600">
                Découvrir différentes approches artistiques
                et enrichir sa pratique au contact des autres.
              </p>

            </div>

          </div>
        </div>
      </section>


      {/* =====================================================
          NOS ACTIVITÉS
      ===================================================== */}

      <section className="py-20">
        <div className="max-w-6xl mx-auto px-6">

          <h2 className="text-3xl font-bold text-center text-slate-800 mb-12">
            Nos activités artistiques
          </h2>

          <div className="grid md:grid-cols-3 gap-8">

            {/* Aquarelle */}

            <div className="bg-blue-50 rounded-2xl p-8">

              <div className="text-5xl mb-5">
                🖌️
              </div>

              <span className="inline-block bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold mb-4">
                Activité actuelle
              </span>

              <h3 className="text-2xl font-bold text-slate-800 mb-4">
                Aquarelle
              </h3>

              <p className="text-slate-600">
                Un atelier régulier consacré à la pratique
                de l'aquarelle et au partage des techniques
                artistiques.
              </p>

            </div>


            {/* Expositions */}

            <div className="bg-pink-50 rounded-2xl p-8">

              <div className="text-5xl mb-5">
                🖼️
              </div>

              <span className="inline-block bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-semibold mb-4">
                Notre ambition
              </span>

              <h3 className="text-2xl font-bold text-slate-800 mb-4">
                Expositions
              </h3>

              <p className="text-slate-600">
                Mettre en valeur les créations de nos membres
                à travers des expositions annuelles
                dans des lieux remarquables.
              </p>

            </div>


            {/* Musique */}

            <div className="bg-purple-50 rounded-2xl p-8">

              <div className="text-5xl mb-5">
                🎷
              </div>

              <span className="inline-block bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-semibold mb-4">
                Projet de développement
              </span>

              <h3 className="text-2xl font-bold text-slate-800 mb-4">
                Musique
              </h3>

              <p className="text-slate-600">
                Développer progressivement des activités
                musicales autour du piano, du saxophone
                et d'autres instruments.
              </p>

            </div>

          </div>
        </div>
      </section>


      {/* =====================================================
          ATELIER AQUARELLE
      ===================================================== */}

      <section className="bg-slate-50 py-20">
        <div className="max-w-6xl mx-auto px-6">

          <div className="bg-gradient-to-br from-blue-50 to-pink-50 rounded-3xl p-8 md:p-12">

            <div className="grid md:grid-cols-2 gap-12 items-center">

              <div>

                <span className="inline-block bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
                  Notre activité actuelle
                </span>

                <h2 className="text-3xl font-bold text-slate-800 mb-6">
                  Atelier Aquarelle
                </h2>

                <p className="text-lg text-slate-600 mb-8">
                  L'AMAC propose un atelier d'aquarelle
                  permettant aux participants de pratiquer
                  leur passion artistique dans un cadre convivial.
                </p>

                <div className="space-y-5">

                  {/* Jour */}

                  <div className="flex items-start gap-4">

                    <span className="text-2xl">
                      📅
                    </span>

                    <div>

                      <h3 className="font-semibold text-slate-800">
                        Quand ?
                      </h3>

                      <p className="text-slate-600">
                        Tous les lundis
                      </p>

                    </div>
                  </div>


                  {/* Horaires */}

                  <div className="flex items-start gap-4">

                    <span className="text-2xl">
                      🕒
                    </span>

                    <div>

                      <h3 className="font-semibold text-slate-800">
                        Horaires
                      </h3>

                      <p className="text-slate-600">
                        De 19h30 à 21h30
                      </p>

                    </div>
                  </div>


                  {/* Lieu */}

                  <div className="flex items-start gap-4">

                    <span className="text-2xl">
                      📍
                    </span>

                    <div>

                      <h3 className="font-semibold text-slate-800">
                        Lieu
                      </h3>

                      <p className="text-slate-600">
                        Salle de la Boule de Fort
                      </p>

                    </div>
                  </div>

                </div>

              </div>


              {/* Encadré artistique */}

              <div className="bg-white rounded-2xl shadow-lg p-10 text-center">

                <div className="text-7xl mb-6">
                  🎨
                </div>

                <h3 className="text-2xl font-bold text-slate-800 mb-4">
                  L'art de l'aquarelle
                </h3>

                <p className="text-slate-600 leading-relaxed">
                  Couleurs, transparence et créativité
                  se rencontrent autour de cette technique
                  artistique riche en possibilités.
                </p>

              </div>

            </div>

          </div>
        </div>
      </section>


      {/* =====================================================
          REJOINDRE L'ASSOCIATION
      ===================================================== */}

      <section className="bg-blue-700 text-white py-20">
        <div className="max-w-4xl mx-auto px-6 text-center">

          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Envie de rejoindre l'AMAC ?
          </h2>

          <p className="text-xl text-blue-100 mb-10">
            Venez partager votre intérêt pour l'art,
            découvrir nos activités et participer
            à la vie de l'association.
          </p>

          <div className="flex flex-wrap justify-center gap-4">

            <Link
              href="/inscription"
              className="bg-white text-blue-700 px-8 py-3 rounded-xl font-semibold hover:bg-blue-50 transition"
            >
              Demander mon inscription
            </Link>

            <Link
              href="/"
              className="border border-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-600 transition"
            >
              Retour à l'accueil
            </Link>

          </div>

        </div>
      </section>

    </main>
  );
}
