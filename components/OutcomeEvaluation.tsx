import React from 'react';
import { SimulationOutcome } from '../types-extended';
import { CheckCircle, XCircle, AlertTriangle, TrendingUp, Activity, Award } from 'lucide-react';

interface OutcomeEvaluationProps {
  outcome: SimulationOutcome;
  onClose: () => void;
  onRetry: () => void;
}

const OutcomeEvaluation: React.FC<OutcomeEvaluationProps> = ({ outcome, onClose, onRetry }) => {
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreMessage = (score: number) => {
    if (score >= 90) return 'Excellent dosing strategy!';
    if (score >= 70) return 'Good attempt, but there\'s room for improvement.';
    return 'This dosing strategy needs significant adjustment.';
  };

  const getToxicityIcon = () => {
    switch (outcome.toxicityRisk) {
      case 'low':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'moderate':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'high':
        return <XCircle className="w-5 h-5 text-red-500" />;
    }
  };

  const getEfficacyIcon = () => {
    switch (outcome.efficacy) {
      case 'therapeutic':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'subtherapeutic':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'supratherapeutic':
        return <XCircle className="w-5 h-5 text-red-500" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className={`p-6 ${outcome.success ? 'bg-gradient-to-r from-green-500 to-green-600' : 'bg-gradient-to-r from-red-500 to-red-600'} text-white rounded-t-xl`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Award className="w-8 h-8" />
              <div>
                <h2 className="text-2xl font-bold">Prescription Outcome</h2>
                <p className="text-sm opacity-90">Patient treatment simulation complete</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 rounded-lg p-2 transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Score Section */}
          <div className="text-center">
            <div className={`text-6xl font-bold ${getScoreColor(outcome.score)}`}>
              {outcome.score}%
            </div>
            <p className="text-lg font-semibold mt-2">{getScoreMessage(outcome.score)}</p>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-gray-700">Toxicity Risk</span>
                {getToxicityIcon()}
              </div>
              <p className="text-sm text-gray-600 capitalize">{outcome.toxicityRisk} risk</p>
              {outcome.troughLevels.length > 0 && (
                <p className="text-xs text-gray-500 mt-1">
                  Avg trough: {(outcome.troughLevels.reduce((a, b) => a + b, 0) / outcome.troughLevels.length).toFixed(1)} mg/L
                </p>
              )}
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-gray-700">Therapeutic Efficacy</span>
                {getEfficacyIcon()}
              </div>
              <p className="text-sm text-gray-600 capitalize">{outcome.efficacy}</p>
              {outcome.peakLevels.length > 0 && (
                <p className="text-xs text-gray-500 mt-1">
                  Avg peak: {(outcome.peakLevels.reduce((a, b) => a + b, 0) / outcome.peakLevels.length).toFixed(1)} mg/L
                </p>
              )}
            </div>
          </div>

          {/* Detailed Feedback */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-3 flex items-center">
              <Activity className="w-5 h-5 mr-2" />
              Clinical Feedback
            </h3>
            <ul className="space-y-2">
              {outcome.feedback.map((item, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  <span className="text-sm text-gray-700">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Target Ranges Reference */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-700 mb-2">Target Therapeutic Ranges</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Peak levels:</p>
                <p className="font-mono">5-10 mg/L</p>
              </div>
              <div>
                <p className="text-gray-600">Trough levels:</p>
                <p className="font-mono">&lt; 2 mg/L</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3">
              Note: Gentamicin requires careful monitoring to maintain efficacy while avoiding nephrotoxicity and ototoxicity.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              onClick={onRetry}
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-semibold"
            >
              Try Again
            </button>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-semibold"
            >
              Continue Learning
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OutcomeEvaluation;