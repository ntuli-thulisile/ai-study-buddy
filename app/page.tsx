import Link from 'next/link';
import { BookOpen, Zap, CheckCircle, GraduationCap, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-text-primary">
      {/* Header */}
      <header className="px-4 lg:px-6 h-16 flex items-center border-b bg-surface">
        <Link className="flex items-center justify-center" href="/">
          <GraduationCap className="h-6 w-6 text-primary" />
          <span className="ml-2 text-xl font-bold text-primary">EasyStudy</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link className="text-sm font-medium hover:text-primary transition-colors" href="#features">
            Features
          </Link>
          <Link className="text-sm font-medium hover:text-primary transition-colors" href="/login">
            Login
          </Link>
          <Link className="text-sm font-medium bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-light transition-colors" href="/register">
            Get Started
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none text-text-primary">
                  AI Study Buddy — Your Personal Learning Assistant
                </h1>
                <p className="mx-auto max-w-[700px] text-text-muted md:text-xl">
                  Transform your lecture notes, slides, and textbooks into interactive flashcards, quizzes, and summaries in seconds.
                </p>
              </div>
              <div className="space-x-4">
                <Link
                  className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium text-white shadow transition-colors hover:bg-primary-light focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-50"
                  href="/register"
                >
                  Start Studying Smarter
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-white">
          <div className="container px-4 md:px-6 mx-auto">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl text-center mb-12">
              Everything you need to ace your exams
            </h2>
            <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-3">
              <div className="flex flex-col items-center space-y-2 border p-6 rounded-lg bg-background hover:shadow-md transition-shadow">
                <div className="p-3 bg-primary/10 rounded-full">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold">Instant Summaries</h3>
                <p className="text-sm text-text-muted text-center">
                  Get concise summaries of your materials, highlighting key concepts and main takeaways.
                </p>
              </div>
              <div className="flex flex-col items-center space-y-2 border p-6 rounded-lg bg-background hover:shadow-md transition-shadow">
                <div className="p-3 bg-secondary/10 rounded-full">
                  <BookOpen className="h-6 w-6 text-secondary" />
                </div>
                <h3 className="text-xl font-bold">AI Flashcards</h3>
                <p className="text-sm text-text-muted text-center">
                  Automatically generate flashcards from your notes to help you memorize efficiently.
                </p>
              </div>
              <div className="flex flex-col items-center space-y-2 border p-6 rounded-lg bg-background hover:shadow-md transition-shadow">
                <div className="p-3 bg-accent/10 rounded-full">
                  <CheckCircle className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-xl font-bold">Smart Quizzes</h3>
                <p className="text-sm text-text-muted text-center">
                  Test your knowledge with multiple-choice and true/false questions generated from your content.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 bg-background">
          <div className="container px-4 md:px-6 mx-auto">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl text-center mb-12">How It Works</h2>
            <div className="flex flex-col md:flex-row justify-center items-center gap-8 lg:gap-12">
              <div className="flex flex-col items-center space-y-4 max-w-xs text-center">
                <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center text-xl font-bold">1</div>
                <h3 className="text-xl font-bold">Upload Materials</h3>
                <p className="text-text-muted">Upload your lecture slides, notes, or textbook PDFs.</p>
              </div>
              <div className="hidden md:block w-12 border-t-2 border-dashed border-text-muted"></div>
              <div className="flex flex-col items-center space-y-4 max-w-xs text-center">
                <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center text-xl font-bold">2</div>
                <h3 className="text-xl font-bold">AI Processing</h3>
                <p className="text-text-muted">Our AI analyzes your content and generates study materials.</p>
              </div>
              <div className="hidden md:block w-12 border-t-2 border-dashed border-text-muted"></div>
              <div className="flex flex-col items-center space-y-4 max-w-xs text-center">
                <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center text-xl font-bold">3</div>
                <h3 className="text-xl font-bold">Study & Track</h3>
                <p className="text-text-muted">Start studying and track your progress over time.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t bg-surface">
        <p className="text-xs text-text-muted">© 2024 EasyStudy AI. All rights reserved.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link className="text-xs hover:underline underline-offset-4" href="#">
            Terms of Service
          </Link>
          <Link className="text-xs hover:underline underline-offset-4" href="#">
            Privacy
          </Link>
        </nav>
      </footer>
    </div>
  );
}
