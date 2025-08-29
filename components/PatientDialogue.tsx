import React, { useState, useRef, useEffect } from 'react';
import { Patient } from '../types';
import { DialogueMessage } from '../types-extended';
import { MessageCircle, Send, User, Stethoscope, AlertCircle } from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";

interface PatientDialogueProps {
  patient: Patient;
  onClose: () => void;
  onInsightGained?: (insight: string) => void;
}

const PatientDialogue: React.FC<PatientDialogueProps> = ({ patient, onClose, onInsightGained }) => {
  const [messages, setMessages] = useState<DialogueMessage[]>([
    {
      role: 'system',
      content: `You can ask ${patient.name} questions about their symptoms, medical history, and current condition to better understand their case.`,
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generatePatientResponse = async (question: string) => {
    setIsLoading(true);
    try {
      const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || '');

      const prompt = `You are playing the role of a patient named ${patient.name}. 
      
Patient Details:
- Age: ${patient.age} years
- Gender: ${patient.gender}
- Weight: ${patient.weight} kg
- Medical History: ${patient.backstory}
- Current Symptoms: ${patient.presentingSymptoms}
- Serum Creatinine: ${patient.labs.serumCreatinine} mg/dL
${patient.hiddenConditions ? `- Additional conditions (reveal if asked specifically): ${patient.hiddenConditions.join(', ')}` : ''}
${patient.allergies ? `- Allergies (reveal if asked): ${patient.allergies.join(', ')}` : ''}
${patient.currentMedications ? `- Current medications (reveal if asked): ${patient.currentMedications.join(', ')}` : ''}

The medical student asked: "${question}"

Respond as the patient would, in first person. Be realistic and only reveal information if specifically asked. Keep responses concise (2-3 sentences). If asked about symptoms, describe how you feel. If asked about medical history, share relevant details. Don't volunteer information about hidden conditions, allergies, or medications unless directly asked.`;

      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      const patientMessage: DialogueMessage = {
        role: 'patient',
        content: text,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, patientMessage]);

      // Check if important information was revealed
      if (text.toLowerCase().includes('allerg') || 
          text.toLowerCase().includes('medication') || 
          text.toLowerCase().includes('kidney') ||
          text.toLowerCase().includes('hearing')) {
        onInsightGained?.('Important patient information discovered');
      }

    } catch (error) {
      console.error('Error generating patient response:', error);
      const errorMessage: DialogueMessage = {
        role: 'system',
        content: 'The patient seems unable to respond right now. Try asking another question.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const studentMessage: DialogueMessage = {
      role: 'student',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, studentMessage]);
    setInput('');

    await generatePatientResponse(input);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl h-[600px] flex flex-col">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Stethoscope className="w-6 h-6" />
              <div>
                <h3 className="text-lg font-semibold">Patient Interview: {patient.name}</h3>
                <p className="text-sm text-blue-100">Ask questions to learn more about the patient</p>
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

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.role === 'student' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-3 ${
                  message.role === 'student'
                    ? 'bg-blue-500 text-white'
                    : message.role === 'patient'
                    ? 'bg-gray-100 text-gray-800'
                    : 'bg-yellow-50 text-yellow-800 border border-yellow-200'
                }`}
              >
                <div className="flex items-start space-x-2">
                  {message.role === 'student' && <User className="w-4 h-4 mt-0.5" />}
                  {message.role === 'patient' && <MessageCircle className="w-4 h-4 mt-0.5" />}
                  {message.role === 'system' && <AlertCircle className="w-4 h-4 mt-0.5" />}
                  <div className="flex-1">
                    <p className="text-sm">{message.content}</p>
                    <p className="text-xs opacity-60 mt-1">
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                  <span className="text-sm text-gray-500">Patient is thinking...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="border-t p-4">
          <div className="flex space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask the patient a question..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={!input.trim() || isLoading}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Tip: Ask about allergies, current medications, previous kidney issues, or hearing problems
          </p>
        </div>
      </div>
    </div>
  );
};

export default PatientDialogue;