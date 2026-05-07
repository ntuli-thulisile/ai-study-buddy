'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, X, ArrowRight, RotateCcw, Award } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

interface QuizViewProps {
  quiz: Question[];
  onComplete?: (score: number) => void;
}

export const QuizView: React.FC<QuizViewProps> = ({ quiz, onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);

  const handleOptionSelect = (index: number) => {
    if (isSubmitted) return;
    setSelectedOption(index);
  };

  const handleSubmit = () => {
    if (selectedOption === null) return;
    
    const isCorrect = selectedOption === quiz[currentIndex].correctAnswer;
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
    setIsSubmitted(true);
  };

  const handleNext = () => {
    if (currentIndex < quiz.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
    } else {
      // Record progress
      fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activityType: 'quiz_complete', count: 1 })
      }).catch(console.error);

      setShowResults(true);
      if (onComplete) onComplete(score);
    }
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsSubmitted(false);
    setScore(0);
    setShowResults(false);
  };

  if (!quiz || quiz.length === 0) return null;

  if (showResults) {
    const percentage = Math.round((score / quiz.length) * 100);
    return (
      <div className="flex flex-col items-center justify-center space-y-8 py-12 px-4 text-center max-w-md mx-auto">
        <div className="p-6 bg-primary/10 rounded-full">
          <Award className="h-16 w-16 text-primary" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-text-primary">Quiz Complete!</h2>
          <p className="text-text-muted mt-2 text-lg">You scored {score} out of {quiz.length}</p>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
          <div 
            className={cn(
              "h-full transition-all duration-1000 ease-out",
              percentage >= 70 ? "bg-secondary" : percentage >= 40 ? "bg-accent" : "bg-error"
            )}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <div className="flex space-x-4 w-full pt-4">
          <Button variant="secondary" className="flex-1" onClick={handleReset}>
            <RotateCcw className="mr-2 h-4 w-4" /> Try Again
          </Button>
          <Link href="/dashboard" className="flex-1">
            <Button className="w-full">
              Finish
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const currentQuestion = quiz[currentIndex];

  return (
    <div className="w-full max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-sm font-medium text-text-muted">
          <span>Question {currentIndex + 1} of {quiz.length}</span>
          <span>Score: {score}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-300" 
            style={{ width: `${((currentIndex + 1) / quiz.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="bg-surface border rounded-xl p-8 shadow-sm">
        <h3 className="text-xl font-bold text-text-primary mb-8">{currentQuestion.question}</h3>
        
        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => {
            const isCorrect = index === currentQuestion.correctAnswer;
            const isSelected = index === selectedOption;
            
            let variant = "border-gray-200 hover:border-primary/50";
            if (isSubmitted) {
              if (isCorrect) variant = "border-secondary bg-secondary/5 text-secondary font-medium";
              else if (isSelected) variant = "border-error bg-error/5 text-error font-medium";
              else variant = "opacity-50 border-gray-100";
            } else if (isSelected) {
              variant = "border-primary bg-primary/5 ring-1 ring-primary";
            }

            return (
              <button
                key={index}
                onClick={() => handleOptionSelect(index)}
                disabled={isSubmitted}
                className={cn(
                  "w-full text-left p-4 rounded-lg border-2 transition-all flex items-center justify-between",
                  variant
                )}
              >
                <span>{option}</span>
                {isSubmitted && isCorrect && <Check className="h-5 w-5 text-secondary" />}
                {isSubmitted && isSelected && !isCorrect && <X className="h-5 w-5 text-error" />}
              </button>
            );
          })}
        </div>

        {isSubmitted && (
          <div className="mt-8 p-4 bg-gray-50 rounded-lg border animate-in fade-in slide-in-from-top-2">
            <p className="text-sm font-bold text-text-primary mb-1">Explanation:</p>
            <p className="text-sm text-text-muted leading-relaxed">{currentQuestion.explanation}</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex justify-end">
        {!isSubmitted ? (
          <Button 
            onClick={handleSubmit} 
            disabled={selectedOption === null}
            className="px-8"
          >
            Submit Answer
          </Button>
        ) : (
          <Button 
            onClick={handleNext}
            className="px-8"
          >
            {currentIndex === quiz.length - 1 ? 'Finish Quiz' : 'Next Question'}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
};
