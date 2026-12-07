import { LearningLibrary } from "@/components/learning-library";
import { LearningPath } from "@/components/learning-path";
import { VocabularyQuiz } from "@/components/vocabulary-quiz";

function LeafIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 4c-8 0-14 3-14 10a6 6 0 0 0 6 6c7 0 10-6 8-16Z" />
      <path d="M4 21c3-5 7-8 13-11" />
    </svg>
  );
}

function ForestIllustration() {
  return (
    <div aria-hidden="true" className="relative mx-auto h-[310px] w-full max-w-[410px] sm:h-[390px]">
      <div className="absolute inset-x-7 bottom-5 top-6 rounded-[48%_52%_50%_50%] bg-forest-100/70" />
      <div className="absolute bottom-8 left-4 right-3 h-28 rounded-[50%] bg-[#dce8d9]" />
      <div className="absolute bottom-14 left-14 h-40 w-40 rounded-full bg-[#c4d7bf]" />
      <div className="absolute bottom-16 right-10 h-48 w-48 rounded-full bg-[#d0dfca]" />
      <div className="absolute bottom-10 left-1/2 h-52 w-24 -translate-x-1/2 rounded-t-[48%] bg-[#f7f5eb]" />
      <div className="absolute bottom-[114px] left-[18%] h-28 w-5 rounded-full bg-[#8a684b]" />
      <div className="absolute bottom-[152px] left-[12%] h-20 w-20 rotate-45 rounded-[8px] bg-forest-600" />
      <div className="absolute bottom-[190px] left-[15%] h-16 w-16 rotate-45 rounded-[6px] bg-forest-700" />
      <div className="absolute bottom-[230px] left-[20%] h-11 w-11 rotate-45 rounded-[4px] bg-forest-800" />
      <div className="absolute bottom-[114px] right-[17%] h-36 w-6 rounded-full bg-[#8a684b]" />
      <div className="absolute bottom-[166px] right-[9%] h-24 w-24 rotate-45 rounded-[10px] bg-forest-500" />
      <div className="absolute bottom-[210px] right-[14%] h-16 w-16 rotate-45 rounded-[7px] bg-forest-700" />
      <div className="absolute bottom-[248px] right-[19%] h-11 w-11 rotate-45 rounded-[5px] bg-forest-800" />
      <div className="absolute bottom-8 left-[38%] h-24 w-4 rotate-[-8deg] rounded-full bg-[#957353]" />
      <div className="absolute bottom-[78px] left-[29%] h-14 w-14 rotate-45 rounded-[7px] bg-forest-700" />
      <div className="absolute bottom-[108px] left-[33%] h-10 w-10 rotate-45 rounded-[5px] bg-forest-800" />
      <div className="absolute right-[20%] top-12 h-12 w-12 rounded-full bg-[#f3d982]" />
      <div className="absolute left-[24%] top-[22%] h-2.5 w-2.5 rounded-full bg-white" />
      <div className="absolute right-[30%] top-[31%] h-2 w-2 rounded-full bg-white" />
      <div className="absolute left-[17%] top-[42%] h-2 w-2 rounded-full bg-forest-300" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full border border-white bg-white/90 px-4 py-2 text-xs font-medium text-forest-800 shadow-sm">
        Opi kieltä, jota työssäsi tarvitset
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <section className="hero-wash overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-3 px-5 pb-16 pt-12 sm:px-8 sm:pb-20 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:pb-24 lg:pt-20">
          <div className="relative z-[1]">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-forest-200 bg-white/75 px-3.5 py-2 text-xs font-semibold text-forest-800 shadow-sm">
              <LeafIcon />
              Ruotsia sinne, missä työ tapahtuu
            </div>
            <h1 className="max-w-2xl font-display text-[2.65rem] font-semibold leading-[1.1] tracking-[-0.045em] text-forest-950 sm:text-6xl lg:text-[4.25rem]">
              Opi maa- ja metsätalouden{" "}
              <span className="text-forest-700">työelämäruotsia.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              Harjoittele alan tärkeimpiä sanoja ja lauseita muutamassa minuutissa
              päivässä.
            </p>
            <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <a
                href="#oppimispolku"
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-forest-900 px-7 text-base font-semibold text-white shadow-lg shadow-forest-900/15 transition hover:-translate-y-0.5 hover:bg-forest-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-700"
              >
                Valitse oppimispolkusi
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
                  viewBox="0 0 20 20"
                  fill="none"
                >
                  <path
                    d="M4 10h12m-5-5 5 5-5 5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
              <span className="text-sm text-slate-500">Polut tilanteisiin · A2–B2</span>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-forest-200/80 pt-6 text-sm text-slate-600">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-forest-600" />
                Metsätalous
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#b58b50]" />
                Maatalous
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-forest-300" />
                Ääntämisohjeet mukana
              </span>
            </div>
          </div>
          <ForestIllustration />
        </div>
      </section>
      <div className="border-y border-forest-100 bg-white">
        <div className="mx-auto grid max-w-7xl gap-5 px-5 py-6 sm:grid-cols-3 sm:px-8">
          {[
            ["01", "Lue suomeksi", "Tutut työtilanteet ensin."],
            ["02", "Näytä ruotsiksi", "Opi alan sanat asiayhteydessä."],
            ["03", "Sano ääneen", "Harjoittele ääntämistä esimerkeillä."],
          ].map(([number, title, description]) => (
            <div key={number} className="flex items-center gap-4">
              <span className="font-display text-xl font-semibold text-forest-300">{number}</span>
              <div>
                <p className="text-sm font-semibold text-forest-950">{title}</p>
                <p className="mt-0.5 text-sm text-slate-500">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <LearningPath />
      <VocabularyQuiz />
      <LearningLibrary />
    </main>
  );
}
