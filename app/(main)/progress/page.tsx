'use client';

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Files, 
  Brain, 
  Trophy, 
  Flame, 
  Calendar as CalendarIcon,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ProgressPage() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const res = await fetch('/api/progress');
        if (res.ok) {
          const result = await res.json();
          setData(result);
        }
      } catch (error) {
        console.error('Failed to fetch progress:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProgress();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-10 w-48 bg-gray-200 rounded" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-gray-100 rounded-lg" />)}
        </div>
        <div className="h-64 bg-gray-100 rounded-lg" />
      </div>
    );
  }

  const getStat = (type: string) => {
    return data?.stats?.find((s: any) => s.activity_type === type)?.total || 0;
  };

  const cardReviews = getStat('card_review');
  const quizzesCompleted = getStat('quiz_complete');
  
  // Mock data for materials studied if not tracked directly
  const materialsStudied = data?.stats?.length || 0;

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Your Progress</h1>
        <p className="text-text-muted mt-1">Track your learning journey and stay motivated.</p>
      </div>

      {/* Streak and Key Stats */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-surface border rounded-xl p-6 flex items-center space-x-4">
          <div className="p-3 rounded-full bg-error/10">
            <Flame className="h-6 w-6 text-error" />
          </div>
          <div>
            <p className="text-sm font-medium text-text-muted">Current Streak</p>
            <p className="text-2xl font-bold text-text-primary">{data?.streak || 0} Days</p>
          </div>
        </div>
        
        <div className="bg-surface border rounded-xl p-6 flex items-center space-x-4">
          <div className="p-3 rounded-full bg-primary/10">
            <Brain className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium text-text-muted">Cards Reviewed</p>
            <p className="text-2xl font-bold text-text-primary">{cardReviews}</p>
          </div>
        </div>

        <div className="bg-surface border rounded-xl p-6 flex items-center space-x-4">
          <div className="p-3 rounded-full bg-secondary/10">
            <Trophy className="h-6 w-6 text-secondary" />
          </div>
          <div>
            <p className="text-sm font-medium text-text-muted">Quizzes Won</p>
            <p className="text-2xl font-bold text-text-primary">{quizzesCompleted}</p>
          </div>
        </div>

        <div className="bg-surface border rounded-xl p-6 flex items-center space-x-4">
          <div className="p-3 rounded-full bg-accent/10">
            <Files className="h-6 w-6 text-accent" />
          </div>
          <div>
            <p className="text-sm font-medium text-text-muted">Subjects Studied</p>
            <p className="text-2xl font-bold text-text-primary">{materialsStudied}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Activity Chart (Simplified CSS Bars) */}
        <div className="bg-surface border rounded-xl p-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-text-primary">Recent Activity</h2>
            <span className="text-sm text-text-muted flex items-center">
              Last 14 days <ChevronRight className="h-4 w-4 ml-1" />
            </span>
          </div>
          
          <div className="flex items-end justify-between h-48 gap-2 px-2">
            {data?.history?.length > 0 ? (
              [...Array(14)].map((_, i) => {
                const date = new Date();
                date.setDate(date.getDate() - (13 - i));
                const dateStr = date.toISOString().split('T')[0];
                const dayData = data.history.find((h: any) => h.date === dateStr);
                const value = dayData?.total || 0;
                const maxValue = Math.max(...data.history.map((h: any) => h.total), 5);
                const height = (value / maxValue) * 100;

                return (
                  <div key={i} className="flex-1 flex flex-col items-center group relative">
                    <div 
                      className="w-full bg-primary/20 rounded-t-sm group-hover:bg-primary transition-all duration-300 relative"
                      style={{ height: `${height}%`, minHeight: value > 0 ? '4px' : '0' }}
                    >
                      {value > 0 && (
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-text-primary text-white text-[10px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                          {value}
                        </div>
                      )}
                    </div>
                    <div className="text-[10px] text-text-muted mt-2 rotate-45 sm:rotate-0 origin-left">
                      {date.toLocaleDateString('en-US', { weekday: 'narrow' })}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="w-full h-full flex items-center justify-center text-text-muted text-sm italic">
                No recent activity recorded.
              </div>
            )}
          </div>
        </div>

        {/* Goals / Achievements */}
        <div className="bg-surface border rounded-xl p-8 space-y-6">
          <h2 className="text-xl font-bold text-text-primary">Achievements</h2>
          
          <div className="space-y-4">
            <AchievementItem 
              title="Quick Starter" 
              description="Upload your first study material" 
              completed={materialsStudied > 0} 
            />
            <AchievementItem 
              title="Memory Master" 
              description="Review 50 flashcards" 
              completed={cardReviews >= 50}
              progress={Math.min((cardReviews / 50) * 100, 100)}
            />
            <AchievementItem 
              title="Quiz Whiz" 
              description="Complete 5 quizzes" 
              completed={quizzesCompleted >= 5}
              progress={Math.min((quizzesCompleted / 5) * 100, 100)}
            />
            <AchievementItem 
              title="Consistent Learner" 
              description="Maintain a 3-day streak" 
              completed={(data?.streak || 0) >= 3}
              progress={Math.min(((data?.streak || 0) / 3) * 100, 100)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function AchievementItem({ title, description, completed, progress }: any) {
  return (
    <div className={cn(
      "flex items-start space-x-4 p-4 rounded-lg border transition-all",
      completed ? "bg-secondary/5 border-secondary/20" : "bg-gray-50 border-gray-100"
    )}>
      <div className={cn(
        "mt-1 p-2 rounded-full",
        completed ? "bg-secondary text-white" : "bg-gray-200 text-gray-400"
      )}>
        <Trophy className="h-4 w-4" />
      </div>
      <div className="flex-1 space-y-1">
        <div className="flex items-center justify-between">
          <h3 className={cn("text-sm font-bold", completed ? "text-secondary" : "text-text-primary")}>
            {title}
          </h3>
          {completed && <span className="text-[10px] font-bold text-secondary uppercase">Unlocked</span>}
        </div>
        <p className="text-xs text-text-muted">{description}</p>
        {!completed && typeof progress === 'number' && (
          <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
            <div className="bg-primary h-1.5 rounded-full" style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>
    </div>
  );
}
