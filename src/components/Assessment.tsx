'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Loader2, Sparkles } from 'lucide-react';
import { AssessmentAnswers } from '@/types';

const HOBBIES_OPTIONS = [
  'Writing', 'Design', 'Photography', 'Video/Film', 'Music',
  'Cooking/Baking', 'Fitness/Sports', 'Gaming', 'Reading',
  'Gardening', 'Crafts/DIY', 'Travel', 'Teaching', 'Podcasting',
];

const SKILLS_OPTIONS = [
  'Writing/Content', 'Graphic Design', 'Web Development', 'Marketing',
  'Sales', 'Project Management', 'Data Analysis', 'Customer Service',
  'Photography/Video', 'Social Media', 'Public Speaking', 'Consulting',
  'Coaching/Training', 'Financial Planning', 'Event Planning', 'Research',
];

const BUDGET_OPTIONS = [
  { value: 'under-1k', label: 'Under $1,000' },
  { value: '1k-5k', label: '$1,000 - $5,000' },
  { value: '5k-10k', label: '$5,000 - $10,000' },
  { value: 'over-10k', label: 'Over $10,000' },
];

const WORK_STYLE_OPTIONS = [
  { value: 'solo', label: 'Working alone' },
  { value: 'team', label: 'Working with a team' },
  { value: 'customer-facing', label: 'Direct customer interaction' },
  { value: 'behind-the-scenes', label: 'Behind the scenes work' },
];

interface StepProps {
  answers: Partial<AssessmentAnswers>;
  setAnswers: (answers: Partial<AssessmentAnswers>) => void;
}

function Step1Hobbies({ answers, setAnswers }: StepProps) {
  const toggleHobby = (hobby: string) => {
    const current = answers.hobbies || [];
    const updated = current.includes(hobby)
      ? current.filter(h => h !== hobby)
      : [...current, hobby];
    setAnswers({ ...answers, hobbies: updated });
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">What are your hobbies and passions?</h2>
      <p className="text-gray-600 mb-6">Select all that apply. What do you enjoy doing in your free time?</p>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {HOBBIES_OPTIONS.map(hobby => (
          <button
            key={hobby}
            onClick={() => toggleHobby(hobby)}
            className={`p-3 rounded-lg border-2 text-left transition-all ${
              (answers.hobbies || []).includes(hobby)
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            {hobby}
          </button>
        ))}
      </div>

      <div className="mt-4">
        <input
          type="text"
          placeholder="Other hobbies (press Enter to add)"
          className="w-full p-3 border rounded-lg"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.currentTarget.value.trim()) {
              toggleHobby(e.currentTarget.value.trim());
              e.currentTarget.value = '';
            }
          }}
        />
      </div>
    </div>
  );
}

function Step2Skills({ answers, setAnswers }: StepProps) {
  const toggleSkill = (skill: string) => {
    const current = answers.skills || [];
    const updated = current.includes(skill)
      ? current.filter(s => s !== skill)
      : [...current, skill];
    setAnswers({ ...answers, skills: updated });
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">What skills are you good at?</h2>
      <p className="text-gray-600 mb-6">Select both professional and personal skills you could leverage.</p>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {SKILLS_OPTIONS.map(skill => (
          <button
            key={skill}
            onClick={() => toggleSkill(skill)}
            className={`p-3 rounded-lg border-2 text-left transition-all ${
              (answers.skills || []).includes(skill)
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            {skill}
          </button>
        ))}
      </div>

      <div className="mt-4">
        <input
          type="text"
          placeholder="Other skills (press Enter to add)"
          className="w-full p-3 border rounded-lg"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.currentTarget.value.trim()) {
              toggleSkill(e.currentTarget.value.trim());
              e.currentTarget.value = '';
            }
          }}
        />
      </div>
    </div>
  );
}

function Step3Time({ answers, setAnswers }: StepProps) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">How much time can you commit weekly?</h2>
      <p className="text-gray-600 mb-6">Be realistic about your availability alongside other commitments.</p>

      <div className="max-w-md">
        <input
          type="range"
          min="5"
          max="40"
          step="5"
          value={answers.weeklyHours || 10}
          onChange={(e) => setAnswers({ ...answers, weeklyHours: parseInt(e.target.value) })}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
        />
        <div className="flex justify-between text-sm text-gray-500 mt-2">
          <span>5 hrs</span>
          <span>20 hrs</span>
          <span>40 hrs</span>
        </div>
        <div className="text-center mt-4">
          <span className="text-4xl font-bold text-blue-600">{answers.weeklyHours || 10}</span>
          <span className="text-xl text-gray-600"> hours/week</span>
        </div>
      </div>
    </div>
  );
}

function Step4Budget({ answers, setAnswers }: StepProps) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">What&apos;s your budget for starting?</h2>
      <p className="text-gray-600 mb-6">How much can you invest to get your business off the ground?</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
        {BUDGET_OPTIONS.map(option => (
          <button
            key={option.value}
            onClick={() => setAnswers({ ...answers, budgetRange: option.value })}
            className={`p-4 rounded-lg border-2 text-left transition-all ${
              answers.budgetRange === option.value
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <span className="text-lg font-medium">{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Step5Risk({ answers, setAnswers }: StepProps) {
  const riskOptions = [
    { value: 'low' as const, label: 'Low Risk', description: 'I prefer safe, proven approaches' },
    { value: 'medium' as const, label: 'Medium Risk', description: 'I\'m open to some calculated risks' },
    { value: 'high' as const, label: 'High Risk', description: 'I\'m willing to take big chances for big rewards' },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">What&apos;s your risk tolerance?</h2>
      <p className="text-gray-600 mb-6">How comfortable are you with uncertainty and potential setbacks?</p>

      <div className="space-y-4 max-w-xl">
        {riskOptions.map(option => (
          <button
            key={option.value}
            onClick={() => setAnswers({ ...answers, riskTolerance: option.value })}
            className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
              answers.riskTolerance === option.value
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <span className="text-lg font-medium text-gray-900">{option.label}</span>
            <p className="text-gray-600 text-sm mt-1">{option.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

function Step6WorkStyle({ answers, setAnswers }: StepProps) {
  const toggleStyle = (style: string) => {
    const current = answers.workStyle || [];
    const updated = current.includes(style)
      ? current.filter(s => s !== style)
      : [...current, style];
    setAnswers({ ...answers, workStyle: updated });
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">What&apos;s your preferred work style?</h2>
      <p className="text-gray-600 mb-6">Select all that describe how you like to work.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
        {WORK_STYLE_OPTIONS.map(option => (
          <button
            key={option.value}
            onClick={() => toggleStyle(option.value)}
            className={`p-4 rounded-lg border-2 text-left transition-all ${
              (answers.workStyle || []).includes(option.value)
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <span className="text-lg font-medium">{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Assessment() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState<Partial<AssessmentAnswers>>({
    hobbies: [],
    skills: [],
    weeklyHours: 10,
    budgetRange: '',
    riskTolerance: undefined,
    workStyle: [],
  });

  const totalSteps = 6;

  const canProceed = () => {
    switch (step) {
      case 1: return (answers.hobbies?.length || 0) > 0;
      case 2: return (answers.skills?.length || 0) > 0;
      case 3: return true;
      case 4: return !!answers.budgetRange;
      case 5: return !!answers.riskTolerance;
      case 6: return (answers.workStyle?.length || 0) > 0;
      default: return false;
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(answers),
      });

      if (response.ok) {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Error submitting assessment:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1: return <Step1Hobbies answers={answers} setAnswers={setAnswers} />;
      case 2: return <Step2Skills answers={answers} setAnswers={setAnswers} />;
      case 3: return <Step3Time answers={answers} setAnswers={setAnswers} />;
      case 4: return <Step4Budget answers={answers} setAnswers={setAnswers} />;
      case 5: return <Step5Risk answers={answers} setAnswers={setAnswers} />;
      case 6: return <Step6WorkStyle answers={answers} setAnswers={setAnswers} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Step {step} of {totalSteps}</span>
            <span>{Math.round((step / totalSteps) * 100)}% complete</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-300"
              style={{ width: `${(step / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        {/* Step content */}
        <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8 mb-6">
          {renderStep()}
        </div>

        {/* Navigation */}
        <div className="flex justify-between">
          <button
            onClick={() => setStep(s => s - 1)}
            disabled={step === 1}
            className="flex items-center gap-2 px-6 py-3 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-5 w-5" />
            Back
          </button>

          {step < totalSteps ? (
            <button
              onClick={() => setStep(s => s + 1)}
              disabled={!canProceed()}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue
              <ChevronRight className="h-5 w-5" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!canProceed() || loading}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Generating Your Plan...
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  Generate My Business Plan
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
