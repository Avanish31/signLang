import { Link } from 'react-router-dom';
import { Accessibility, ArrowRight, Camera, Hand, Mic, Sparkles } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    title: 'Sign in to your classroom',
    description:
      'Create a free ClassAssist account or log in to open your private accessibility dashboard.',
  },
  {
    number: '02',
    title: 'Enable live speech captions',
    description:
      'Turn on your microphone to transcribe instructor lectures into clear, real-time text.',
  },
  {
    number: '03',
    title: 'Activate sign recognition',
    description:
      'Enable your webcam to detect 7 key classroom hand gestures directly in your browser.',
  },
  {
    number: '04',
    title: 'Participate effortlessly',
    description:
      'Follow every spoken word and communicate responses without missing a beat.',
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              Accessibility Platform
            </span>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Making Every Classroom{' '}
              <span className="text-blue-600">Accessible</span>
            </h1>

            <p className="mt-6 text-lg leading-relaxed text-slate-600 sm:text-xl">
              ClassAssist empowers deaf and hard-of-hearing students with instant browser-based
              speech-to-text captions and real-time classroom sign gesture recognition.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/classroom"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                Start Classroom
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-base font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                How it works
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Mic className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Live Speech-to-Text</h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Powered by the Web Speech API, ClassAssist continuously captures spoken lectures and
              displays high-contrast finalised text alongside live interim captions with automatic
              restart on silence.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Hand className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Sign Language Recognition</h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Using TensorFlow.js and MediaPipe Hands right in your browser, your webcam recognizes
              7 essential classroom gestures—Hello, Good, No, Question, Repeat, I understand, and I
              love you—with zero video leaving your device.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-t border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">How It Works</h2>
            <p className="mt-3 text-base text-slate-600">
              Get set up in seconds with any modern browser, microphone, and webcam.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white">
                  {step.number}
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dark Footer */}
      <footer className="mt-auto bg-slate-900 text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-10 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5 text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
              <Accessibility className="h-4 w-4" />
            </span>
            <span className="font-bold">ClassAssist</span>
          </div>
          <p className="text-center text-sm text-slate-400">
            Accessible classrooms powered by Web Speech API &amp; TensorFlow.js.
          </p>
          <div className="flex items-center gap-5 text-sm">
            <Link to="/classroom" className="transition hover:text-white">
              Dashboard
            </Link>
            <Link to="/login" className="transition hover:text-white">
              Log in
            </Link>
            <Link to="/signup" className="transition hover:text-white">
              Sign up
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
