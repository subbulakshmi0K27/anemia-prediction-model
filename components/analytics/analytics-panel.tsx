'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Activity, HeartPulse, TrendingUp, BarChart2, PieChart as PieChartIcon, LineChart as LineChartIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// Type definitions
interface ChartDataItem {
  [key: string]: string | number;
}

interface BarChartProps {
  data: ChartDataItem[];
  xAxisKey: string;
  dataKeys: string[];
  colors: string[];
  height?: number;
}

interface PieChartProps {
  data: ChartDataItem[];
  nameKey: string;
  dataKey: string;
  colors: string[];
  height?: number;
  width?: number;
}

interface LineChartProps {
  data: ChartDataItem[];
  xAxisKey: string;
  dataKeys: string[];
  colors: string[];
  height?: number;
}

// Simple chart components
const BarChart = ({ data, xAxisKey, dataKeys, colors, height = 300 }: BarChartProps) => {
  const maxValue = Math.max(...data.map(item => Math.max(...dataKeys.map(key => Number(item[key]) || 0))));
  
  return (
    <div className="w-full" style={{ height: `${height}px` }}>
      <div className="flex items-end h-full gap-2 px-4">
        {data.map((item: ChartDataItem, i: number) => (
          <div key={i} className="flex-1 flex items-end gap-0.5">
            {dataKeys.map((key: string, j: number) => {
              const value = Number(item[key]) || 0;
              const height = `${(value / maxValue) * 90}%`;
              return (
                <div 
                  key={`${i}-${j}`}
                  className="w-full flex items-end"
                  style={{ height: '100%' }}
                >
                  <div 
                    className="w-full rounded-t-sm"
                    style={{
                      height,
                      backgroundColor: colors[j % colors.length],
                      opacity: 0.8,
                      transition: 'height 0.5s ease-in-out'
                    }}
                    title={`${key}: ${value}`}
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex justify-between mt-2 px-4 text-xs text-muted-foreground">
        {data.map((item: ChartDataItem, i: number) => (
          <div key={i} className="text-center">
            {item[xAxisKey]}
          </div>
        ))}
      </div>
    </div>
  );
};

const PieChart = ({ data, nameKey, dataKey, colors, height = 200, width = 200 }: PieChartProps) => {
  const total = data.reduce((sum: number, item: ChartDataItem) => sum + (Number(item[dataKey]) || 0), 0);
  let accumulated = 0;
  
  return (
    <div className="relative" style={{ width, height }}>
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {data.map((item: ChartDataItem, i: number) => {
          const value = Number(item[dataKey]) || 0;
          const percentage = (value / total) * 100;
          const startAngle = (accumulated / 100) * 360;
          const endAngle = startAngle + (percentage / 100) * 360;
          accumulated += percentage;
          
          const startX = 50 + 50 * Math.cos((startAngle - 90) * (Math.PI / 180));
          const startY = 50 + 50 * Math.sin((startAngle - 90) * (Math.PI / 180));
          const endX = 50 + 50 * Math.cos((endAngle - 90) * (Math.PI / 180));
          const endY = 50 + 50 * Math.sin((endAngle - 90) * (Math.PI / 180));
          
          const largeArcFlag = percentage > 50 ? 1 : 0;
          
          return (
            <path
              key={i}
              d={`M 50 50 L ${startX} ${startY} A 50 50 0 ${largeArcFlag} 1 ${endX} ${endY} Z`}
              fill={colors[i % colors.length]}
              fillOpacity={0.8}
              stroke="#fff"
              strokeWidth="0.5"
              className="transition-all duration-500"
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-bold">{total}</div>
          <div className="text-xs text-muted-foreground">Total</div>
        </div>
      </div>
    </div>
  );
};

const LineChart = ({ data, xAxisKey, dataKeys, colors, height = 300 }: LineChartProps) => {
  const maxValue = Math.max(...data.map(item => Math.max(...dataKeys.map(key => Number(item[key]) || 0))));
  const points = data.map((item: ChartDataItem, i: number) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - ((Number(item[dataKeys[0]]) || 0) / maxValue) * 100;
    return `${x},${y}`;
  }).join(' ');
  
  return (
    <div className="w-full relative" style={{ height: `${height}px` }}>
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {/* Grid lines */}
        {[0, 25, 50, 75, 100].map((y, i) => (
          <line 
            key={i}
            x1="0" 
            y1={y} 
            x2="100" 
            y2={y} 
            stroke="#e2e8f0" 
            strokeWidth="0.5"
          />
        ))}
        
        {/* Line */}
        <polyline
          fill="none"
          stroke={colors[0]}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={points}
          className="transition-all duration-500"
        />
        
        {/* Points */}
        {data.map((item: ChartDataItem, i: number) => {
          const x = (i / (data.length - 1)) * 100;
          const y = 100 - ((Number(item[dataKeys[0]]) || 0) / maxValue) * 100;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="2"
              fill={colors[0]}
              stroke="#fff"
              strokeWidth="1"
              className="transition-all duration-500"
            />
          );
        })}
      </svg>
      
      {/* X-axis labels */}
      <div className="flex justify-between mt-2 px-4 text-xs text-muted-foreground">
        {data.map((item: ChartDataItem, i: number) => (
          <div key={i} className="text-center">
            {item[xAxisKey]}
          </div>
        ))}
      </div>
    </div>
  );
};

// Interfaces for mock data
interface MonthlyData extends ChartDataItem {
  month: string;
  users: number;
  predictions: number;
  positive: number;
}

interface AnemiaType extends ChartDataItem {
  name: string;
  value: number;
}

interface AnalyticsData {
  totalUsers: number;
  totalPredictions: number;
  anemiaPositive: number;
  avgAccuracy: number;
  monthlyData: MonthlyData[];
  anemiaTypes: AnemiaType[];
}

// Mock data with proper type safety and fallbacks
const mockAnalyticsData: AnalyticsData = {
  totalUsers: 1245,
  totalPredictions: 2890,
  anemiaPositive: 42,
  avgAccuracy: 92.5,
  monthlyData: [
    { month: 'Jan', users: 120, predictions: 180, positive: 15 },
    { month: 'Feb', users: 150, predictions: 210, positive: 18 },
    { month: 'Mar', users: 180, predictions: 250, positive: 20 },
    { month: 'Apr', users: 210, predictions: 280, positive: 22 },
    { month: 'May', users: 240, predictions: 310, positive: 25 },
    { month: 'Jun', users: 280, predictions: 350, positive: 30 },
  ],
  anemiaTypes: [
    { name: 'Iron Deficiency', value: 45 },
    { name: 'Vitamin B12 Deficiency', value: 25 },
    { name: 'Folate Deficiency', value: 15 },
    { name: 'Chronic Disease', value: 10 },
    { name: 'Other', value: 5 },
  ]
};

import { useState, useEffect } from 'react';

export const AnalyticsPanel = () => {
  // Add error boundary and loading state
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);

  // Fetch data on component mount
  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const response = await fetch('/api/analytics');
        if (!response.ok) {
          throw new Error('Failed to fetch analytics data');
        }
        const data = await response.json();
        
        // Transform the data to match the frontend's expected format
        const transformedData = {
          totalUsers: data.totalAssessments || 0,
          totalPredictions: data.totalAssessments || 0,
          anemiaPositive: data.totalAssessments > 0 
            ? Math.round((data.positiveCases / data.totalAssessments) * 100) 
            : 0,
          avgAccuracy: 92.5, // You might want to calculate this from your data
          monthlyData: data.ageGroups?.map((group: any) => ({
            month: group.age_group,
            users: group.count,
            predictions: group.count,
            positive: group.anemic_count
          })) || [],
          anemiaTypes: data.genderStats?.map((stat: any) => ({
            name: stat.gender,
            value: stat._count?._all || 0
          })) || []
        };
        
        setAnalyticsData(transformedData);
      } catch (err) {
        console.error('Error fetching analytics data:', err);
        setError('Failed to load analytics data. Using sample data instead.');
        // Fallback to mock data
        setAnalyticsData(mockAnalyticsData);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalyticsData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4 text-destructive">
        <p>{error}</p>
      </div>
    );
  }

  if (!analyticsData) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.totalUsers.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+20.1% from last month</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Predictions</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.totalPredictions.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+45.1% from last month</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Anemia Positive</CardTitle>
            <HeartPulse className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.anemiaPositive}%</div>
            <p className="text-xs text-muted-foreground">of total predictions</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Model Accuracy</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.avgAccuracy}%</div>
            <p className="text-xs text-muted-foreground">Average prediction accuracy</p>
          </CardContent>
        </Card>
      </div>
      
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Monthly Activity</CardTitle>
              </CardHeader>
              <CardContent className="pl-2">
                <BarChart
                  data={analyticsData.monthlyData}
                  xAxisKey="month"
                  dataKeys={['users', 'predictions']}
                  colors={['#3b82f6', '#10b981']}
                  height={300}
                />
              </CardContent>
            </Card>
            
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Anemia Types</CardTitle>
              </CardHeader>
              <CardContent className="flex justify-center">
                <PieChart
                  data={analyticsData.anemiaTypes}
                  nameKey="name"
                  dataKey="value"
                  colors={['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']}
                  height={300}
                  width={300}
                />
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Prediction Trends</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
              <LineChart
                data={mockAnalyticsData.monthlyData}
                xAxisKey="month"
                dataKeys={['positive']}
                colors={['#ef4444']}
                height={400}
              />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <CardTitle>Reports</CardTitle>
            </CardHeader>
            <CardContent className="h-[400px] flex items-center justify-center">
              <p className="text-muted-foreground">Generate and view detailed reports here</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
