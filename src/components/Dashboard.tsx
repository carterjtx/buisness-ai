'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2, Circle, ChevronDown, ChevronUp,
  ExternalLink, Download, RefreshCw, TrendingUp,
  Target, DollarSign, Calendar, AlertCircle,
  BookOpen, Users, FileText, Loader2
} from 'lucide-react';
import { BusinessPlan, Notification } from '@/types';
import { format, parseISO, isPast } from 'date-fns';

export default function Dashboard() {
  const router = useRouter();
  const [plan, setPlan] = useState<BusinessPlan | null>(null);
  const [allPlans, setAllPlans] = useState<BusinessPlan[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedWeeks, setExpandedWeeks] = useState<number[]>([1]);
  const [showCompetitors, setShowCompetitors] = useState(false);
  const [generatingAlt, setGeneratingAlt] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [planRes, notifRes] = await Promise.all([
        fetch('/api/business-plan'),
        fetch('/api/notifications'),
      ]);

      const planData = await planRes.json();
      const notifData = await notifRes.json();

      setPlan(planData.activePlan);
      setAllPlans(planData.plans || []);
      setNotifications(notifData.notifications || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = async (taskId: string, completed: boolean) => {
    try {
      await fetch('/api/tasks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId, completed }),
      });

      setPlan(prev => {
        if (!prev) return null;
        return {
          ...prev,
          tasks: prev.tasks.map(t =>
            t.id === taskId ? { ...t, completed } : t
          ),
        };
      });
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const generateAlternative = async () => {
    setGeneratingAlt(true);
    try {
      const res = await fetch('/api/business-plan/alternative', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keepCurrent: true }),
      });

      if (res.ok) {
        await fetchData();
      }
    } catch (error) {
      console.error('Error generating alternative:', error);
    } finally {
      setGeneratingAlt(false);
    }
  };

  const switchPlan = async (planId: string) => {
    try {
      await fetch('/api/business-plan/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId }),
      });
      await fetchData();
    } catch (error) {
      console.error('Error switching plan:', error);
    }
  };

  const exportPlan = async (format: 'html' | 'pdf') => {
    setExporting(true);
    try {
      const res = await fetch(`/api/export?format=${format}`);
      if (format === 'html') {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${plan?.businessName.replace(/\s+/g, '_')}_Business_Plan.html`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const data = await res.json();
        // Open HTML in new window for printing
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(data.html);
          printWindow.document.close();
          printWindow.onload = () => {
            printWindow.print();
          };
        }
      }
    } catch (error) {
      console.error('Error exporting:', error);
    } finally {
      setExporting(false);
    }
  };

  const markNotificationRead = async (id: string) => {
    try {
      await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      setNotifications(prev => prev.map(n =>
        n.id === id ? { ...n, read: true } : n
      ));
    } catch (error) {
      console.error('Error marking notification read:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto" />
          <p className="mt-4 text-gray-600">Loading your business plan...</p>
        </div>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <Target className="h-16 w-16 text-blue-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Business Plan Yet</h2>
          <p className="text-gray-600 mb-6">
            Complete the assessment to generate your personalized business plan.
          </p>
          <button
            onClick={() => router.push('/assessment')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Start Assessment
          </button>
        </div>
      </div>
    );
  }

  const completedTasks = plan.tasks.filter(t => t.completed).length;
  const totalTasks = plan.tasks.length;
  const progressPercent = Math.round((completedTasks / totalTasks) * 100);

  const tasksByWeek = plan.tasks.reduce((acc, task) => {
    if (!acc[task.week]) acc[task.week] = [];
    acc[task.week].push(task);
    return acc;
  }, {} as Record<number, typeof plan.tasks>);

  const unreadNotifications = notifications.filter(n => !n.read);

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{plan.businessName}</h1>
            <p className="text-gray-600 mt-1">{plan.businessIdea}</p>
          </div>
          <div className="flex gap-2 mt-4 md:mt-0">
            <button
              onClick={generateAlternative}
              disabled={generatingAlt}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              {generatingAlt ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Generate Alternative
            </button>
            <button
              onClick={() => exportPlan('html')}
              disabled={exporting}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {exporting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Export
            </button>
          </div>
        </div>

        {/* Notifications */}
        {unreadNotifications.length > 0 && (
          <div id="notifications" className="mb-6 space-y-2">
            {unreadNotifications.slice(0, 3).map(notif => (
              <div
                key={notif.id}
                className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <AlertCircle className="h-5 w-5 text-yellow-600" />
                  <span className="text-yellow-800">{notif.message}</span>
                </div>
                <button
                  onClick={() => markNotificationRead(notif.id)}
                  className="text-yellow-600 hover:text-yellow-800 text-sm"
                >
                  Dismiss
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Plan Switcher (if multiple plans) */}
        {allPlans.length > 1 && (
          <div className="mb-6 p-4 bg-white rounded-xl shadow-sm">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Your Business Plans</h3>
            <div className="flex flex-wrap gap-2">
              {allPlans.map(p => (
                <button
                  key={p.id}
                  onClick={() => switchPlan(p.id)}
                  className={`px-4 py-2 rounded-lg text-sm ${
                    p.isActive
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {p.businessName}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Progress</p>
                <p className="text-2xl font-bold text-gray-900">{progressPercent}%</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{completedTasks}/{totalTasks}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Est. Cost</p>
                <p className="text-2xl font-bold text-gray-900">${plan.totalEstimatedCost}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Calendar className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Timeline</p>
                <p className="text-2xl font-bold text-gray-900">90 Days</p>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-white p-6 rounded-xl shadow-sm mb-8">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-semibold text-gray-900">Launch Progress</h3>
            <span className="text-sm text-gray-600">{progressPercent}% complete</span>
          </div>
          <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Tasks */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">90-Day Roadmap</h2>

            {Object.entries(tasksByWeek).map(([week, tasks]) => (
              <div key={week} className="bg-white rounded-xl shadow-sm overflow-hidden">
                <button
                  onClick={() => setExpandedWeeks(prev =>
                    prev.includes(Number(week))
                      ? prev.filter(w => w !== Number(week))
                      : [...prev, Number(week)]
                  )}
                  className="w-full p-4 flex items-center justify-between hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-gray-900">Week {week}</span>
                    <span className="text-sm text-gray-500">
                      {tasks.filter(t => t.completed).length}/{tasks.length} completed
                    </span>
                  </div>
                  {expandedWeeks.includes(Number(week)) ? (
                    <ChevronUp className="h-5 w-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-400" />
                  )}
                </button>

                {expandedWeeks.includes(Number(week)) && (
                  <div className="border-t">
                    {tasks.map(task => (
                      <div key={task.id} className="p-4 border-b last:border-b-0">
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => toggleTask(task.id, !task.completed)}
                            className="mt-1 flex-shrink-0"
                          >
                            {task.completed ? (
                              <CheckCircle2 className="h-5 w-5 text-green-600" />
                            ) : (
                              <Circle className="h-5 w-5 text-gray-300 hover:text-gray-400" />
                            )}
                          </button>
                          <div className="flex-1">
                            <h4 className={`font-medium ${task.completed ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                              {task.title}
                            </h4>
                            <p className="text-sm text-gray-600 mt-1">{task.description}</p>

                            <div className="flex items-center gap-4 mt-2">
                              <span className={`text-xs ${
                                isPast(parseISO(task.dueDate)) && !task.completed
                                  ? 'text-red-600'
                                  : 'text-gray-500'
                              }`}>
                                Due: {format(parseISO(task.dueDate), 'MMM d, yyyy')}
                              </span>
                            </div>

                            {/* Resources */}
                            {task.resources.length > 0 && (
                              <div className="mt-3 pt-3 border-t">
                                <p className="text-xs font-medium text-gray-500 mb-2">Resources:</p>
                                <div className="flex flex-wrap gap-2">
                                  {task.resources.map((resource, idx) => (
                                    <a
                                      key={idx}
                                      href={resource.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-700"
                                    >
                                      {resource.type === 'video' && '🎬'}
                                      {resource.type === 'article' && '📄'}
                                      {resource.type === 'template' && '📋'}
                                      {resource.type === 'tool' && '🛠️'}
                                      {resource.title}
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Right Column - Plan Details */}
          <div className="space-y-6">
            {/* Why It Fits */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-600" />
                Why This Fits You
              </h3>
              <p className="text-gray-600 text-sm">{plan.whyItFits}</p>
            </div>

            {/* Executive Summary */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                Executive Summary
              </h3>
              <p className="text-gray-600 text-sm">{plan.executiveSummary}</p>
            </div>

            {/* Target Market */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                Target Market
              </h3>
              <p className="text-gray-600 text-sm">{plan.targetMarket}</p>
            </div>

            {/* Revenue Model */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-blue-600" />
                Revenue Model
              </h3>
              <ul className="space-y-2">
                {plan.revenueModel.map((item, idx) => (
                  <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                    <span className="text-blue-600">•</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Startup Costs */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-3">Estimated Startup Costs</h3>
              <div className="space-y-2">
                {plan.startupCosts.map((cost, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span className="text-gray-600">{cost.category}</span>
                    <span className="font-medium">${cost.estimatedAmount}</span>
                  </div>
                ))}
                <div className="flex justify-between text-sm pt-2 border-t font-semibold">
                  <span>Total</span>
                  <span>${plan.totalEstimatedCost}</span>
                </div>
              </div>
            </div>

            {/* Challenges */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-orange-600" />
                Challenges & Solutions
              </h3>
              <div className="space-y-4">
                {plan.challenges.slice(0, 3).map((item, idx) => (
                  <div key={idx} className="text-sm">
                    <p className="font-medium text-gray-900">{item.challenge}</p>
                    <p className="text-gray-600 mt-1">{item.solution}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Competitors */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <button
                onClick={() => setShowCompetitors(!showCompetitors)}
                className="w-full flex items-center justify-between"
              >
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-blue-600" />
                  Competitor Analysis
                </h3>
                {showCompetitors ? (
                  <ChevronUp className="h-5 w-5 text-gray-400" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-gray-400" />
                )}
              </button>

              {showCompetitors && (
                <div className="mt-4 space-y-4">
                  {plan.competitors.map((comp, idx) => (
                    <div key={idx} className="p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-medium text-gray-900">{comp.name}</h4>
                      <p className="text-sm text-gray-600 mt-1">{comp.description}</p>
                      <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <p className="font-medium text-green-700">Strengths:</p>
                          <p className="text-gray-600">{comp.strengths.join(', ')}</p>
                        </div>
                        <div>
                          <p className="font-medium text-red-700">Weaknesses:</p>
                          <p className="text-gray-600">{comp.weaknesses.join(', ')}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
