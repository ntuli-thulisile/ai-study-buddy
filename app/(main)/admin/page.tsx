'use client';

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Files, 
  Sparkles, 
  DollarSign, 
  TrendingUp, 
  PieChart as PieChartIcon,
  Activity,
  ShieldCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(res => res.json())
      .then(data => {
        setData(data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error(err);
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-[60vh]">Loading analytics...</div>;
  }

  if (!data) return <div>Failed to load data.</div>;

  return (
    <div className="space-y-8 pb-12">
      <div className="flex items-center space-x-3 text-primary">
        <ShieldCheck className="h-8 w-8" />
        <h1 className="text-3xl font-bold text-text-primary tracking-tight">Platform Analytics</h1>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard 
          title="Total Users" 
          value={data.overview.totalUsers} 
          subValue={`${data.overview.premiumUsers} Premium`}
          icon={Users} 
          color="text-blue-600" 
          bgColor="bg-blue-50" 
        />
        <AdminStatCard 
          title="Total Uploads" 
          value={data.overview.totalUploads} 
          icon={Files} 
          color="text-green-600" 
          bgColor="bg-green-50" 
        />
        <AdminStatCard 
          title="Generations" 
          value={data.overview.totalGenerations} 
          icon={Sparkles} 
          color="text-purple-600" 
          bgColor="bg-purple-50" 
        />
        <AdminStatCard 
          title="Est. API Costs" 
          value={`$${data.overview.estimatedCosts}`} 
          icon={DollarSign} 
          color="text-amber-600" 
          bgColor="bg-amber-50" 
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Uploads Trend */}
        <div className="bg-surface border rounded-xl p-8 space-y-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg flex items-center">
              <TrendingUp className="h-5 w-5 mr-2 text-primary" />
              Recent Uploads (7 Days)
            </h3>
          </div>
          
          <div className="flex items-end justify-between h-48 gap-4 px-2">
            {data.uploadsHistory.map((h: any, i: number) => {
              const maxValue = Math.max(...data.uploadsHistory.map((h: any) => h.count), 5);
              const height = (h.count / maxValue) * 100;
              return (
                <div key={i} className="flex-1 flex flex-col items-center group relative">
                  <div 
                    className="w-full bg-primary/40 rounded-t-sm group-hover:bg-primary transition-all relative"
                    style={{ height: `${height}%` }}
                  >
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-text-primary text-white text-[10px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                      {h.count}
                    </div>
                  </div>
                  <div className="text-[10px] text-text-muted mt-2">
                    {new Date(h.date).toLocaleDateString('en-US', { weekday: 'narrow' })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Content Type Popularity */}
        <div className="bg-surface border rounded-xl p-8 space-y-6 shadow-sm">
          <h3 className="font-bold text-lg flex items-center">
            <PieChartIcon className="h-5 w-5 mr-2 text-primary" />
            Content Distribution
          </h3>
          
          <div className="space-y-4 pt-4">
            {data.contentTypes.map((ct: any) => {
              const percentage = Math.round((ct.count / data.overview.totalGenerations) * 100);
              return (
                <div key={ct.type} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="capitalize font-medium">{ct.type}</span>
                    <span className="text-text-muted">{ct.count} ({percentage}%)</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-primary h-full rounded-full" 
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminStatCard({ title, value, subValue, icon: Icon, color, bgColor }: any) {
  return (
    <div className="bg-surface border rounded-xl p-6 flex items-start justify-between shadow-sm">
      <div className="space-y-1">
        <p className="text-sm font-medium text-text-muted">{title}</p>
        <p className="text-3xl font-bold text-text-primary">{value}</p>
        {subValue && <p className="text-xs text-text-muted mt-1">{subValue}</p>}
      </div>
      <div className={cn("p-3 rounded-xl", bgColor)}>
        <Icon className={cn("h-6 w-6", color)} />
      </div>
    </div>
  );
}
