'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  FileText, 
  Brain, 
  Trophy, 
  Lightbulb, 
  ChevronLeft,
  Loader2,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FlashcardView } from '@/components/features/FlashcardView';
import { QuizView } from '@/components/features/QuizView';
import { cn } from '@/lib/utils';

export default function StudyPage() {
  const { id } = useParams();
  const router = useRouter();
  const [material, setMaterial] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'summary' | 'flashcards' | 'quiz' | 'explain'>('summary');
  const [generatedContent, setGeneratedContent] = useState<any>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<{message: string, code?: string} | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/materials');
        if (res.ok) {
          const materials = await res.json();
          const current = materials.find((m: any) => m.id === id);
          if (current) {
            setMaterial(current);
            // Fetch existing generated content
            await fetchExistingContent(id as string);
          } else {
            router.push('/dashboard');
          }
        }
      } catch (error) {
        console.error('Study page fetch error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id, router]);

  const fetchExistingContent = async (materialId: string) => {
    const types = ['summary', 'flashcards', 'quiz', 'explain'];
    const content: any = {};
    
    await Promise.all(types.map(async (type) => {
      const res = await fetch(`/api/generate/${type}?materialId=${materialId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.length > 0) {
          content[type] = data[0].content;
        }
      }
    }));
    
    setGeneratedContent(content);
  };

  const handleGenerate = async (type: string) => {
    setIsGenerating(true);
    setError(null);
    try {
      const res = await fetch(`/api/generate/${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ materialId: id })
      });
      
      const data = await res.json();

      if (!res.ok) {
        setError({ message: data.error || 'Generation failed', code: data.code });
        return;
      }
      
      setGeneratedContent((prev: any) => ({ ...prev, [type]: data.content }));
    } catch (error) {
      console.error('Generation error:', error);
      setError({ message: 'Internal server error' });
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-12 w-12 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20 max-w-5xl mx-auto">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={() => router.push('/materials')} className="p-2 h-auto hover:bg-gray-100 rounded-full">
          <ChevronLeft className="h-6 w-6" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-text-primary truncate max-w-md md:max-w-xl" title={material?.filename}>
            {material?.filename}
          </h1>
          <p className="text-text-muted">Interactive Study Session</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 overflow-x-auto no-scrollbar">
        <TabButton 
          active={activeTab === 'summary'} 
          onClick={() => setActiveTab('summary')}
          icon={FileText}
          label="Summary"
        />
        <TabButton 
          active={activeTab === 'flashcards'} 
          onClick={() => setActiveTab('flashcards')}
          icon={Brain}
          label="Flashcards"
        />
        <TabButton 
          active={activeTab === 'quiz'} 
          onClick={() => setActiveTab('quiz')}
          icon={Trophy}
          label="Quiz"
        />
        <TabButton 
          active={activeTab === 'explain'} 
          onClick={() => setActiveTab('explain')}
          icon={Lightbulb}
          label="Explain"
        />
      </div>

      {/* Content Area */}
      <div className="min-h-[400px]">
        {generatedContent[activeTab] ? (
          <div className="animate-in fade-in duration-500">
            {activeTab === 'summary' && (
              <div className="bg-surface border rounded-xl p-8 shadow-sm">
                <div className="whitespace-pre-wrap text-text-primary leading-relaxed text-lg">
                  {generatedContent.summary}
                </div>
              </div>
            )}
            
            {activeTab === 'flashcards' && (
              <FlashcardView cards={generatedContent.flashcards.flashcards || []} />
            )}
            
            {activeTab === 'quiz' && (
              <QuizView quiz={generatedContent.quiz.quiz || []} />
            )}
            
            {activeTab === 'explain' && (
              <div className="grid gap-6">
                <ExplanationCard 
                  title="Explain Like I'm 5" 
                  content={generatedContent.explain.simple} 
                  level="Easy"
                />
                <ExplanationCard 
                  title="Medium Complexity" 
                  content={generatedContent.explain.medium} 
                  level="Intermediate"
                />
                <ExplanationCard 
                  title="Technical Deep-dive" 
                  content={generatedContent.explain.technical} 
                  level="Advanced"
                />
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-6 bg-surface border-2 border-dashed rounded-xl">
            <div className="p-4 bg-primary/5 rounded-full">
              <Sparkles className="h-12 w-12 text-primary" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-text-primary capitalize">No {activeTab} yet</h3>
              <p className="text-text-muted max-w-md mt-2">
                Click the button below to have our AI generate {activeTab} for this material.
              </p>
            </div>

            {error && (
              <div className={cn(
                "p-4 rounded-lg flex items-center justify-between max-w-md w-full",
                error.code === 'LIMIT_REACHED' ? "bg-accent/10 border border-accent/20" : "bg-error/10 border border-error/20"
              )}>
                <p className={cn("text-sm font-medium", error.code === 'LIMIT_REACHED' ? "text-text-primary" : "text-error")}>
                  {error.message}
                </p>
                {error.code === 'LIMIT_REACHED' && (
                  <Button variant="secondary" onClick={() => router.push('/premium')} className="h-8 py-0 px-3 text-xs ml-4">
                    Upgrade
                  </Button>
                )}
              </div>
            )}

            <Button 
              onClick={() => handleGenerate(activeTab)} 
              isLoading={isGenerating}
              className="px-8"
              disabled={error?.code === 'LIMIT_REACHED'}
            >
              Generate {activeTab}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label }: any) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center space-x-2 px-6 py-4 border-b-2 transition-all whitespace-nowrap",
        active 
          ? "border-primary text-primary font-bold bg-primary/5" 
          : "border-transparent text-text-muted hover:text-text-primary hover:bg-gray-50"
      )}
    >
      <Icon className="h-5 w-5" />
      <span>{label}</span>
    </button>
  );
}

function ExplanationCard({ title, content, level }: any) {
  return (
    <div className="bg-surface border rounded-xl p-8 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-text-primary">{title}</h3>
        <span className={cn(
          "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider",
          level === 'Easy' ? "bg-secondary/10 text-secondary" : 
          level === 'Intermediate' ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"
        )}>
          {level}
        </span>
      </div>
      <p className="text-text-primary leading-relaxed whitespace-pre-wrap">{content}</p>
    </div>
  );
}
