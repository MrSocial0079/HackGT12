'use client';

import React from 'react';
import { z } from 'zod';
import {
  useRegisterState,
  useRegisterFrontendTool,
  useSubscribeStateToAgentContext,
} from 'cedar-os';

import { ChatModeSelector } from '@/components/ChatModeSelector';
import { CedarCaptionChat } from '@/cedar/components/chatComponents/CedarCaptionChat';
import { FloatingCedarChat } from '@/cedar/components/chatComponents/FloatingCedarChat';
import { SidePanelCedarChat } from '@/cedar/components/chatComponents/SidePanelCedarChat';
import { DebuggerPanel } from '@/cedar/components/debugger';
import Copilot from '@/components/Copilot';

type ChatMode = 'floating' | 'sidepanel' | 'caption';

export default function HomePage() {
  // Cedar-OS chat components with mode selector
  // Choose between caption, floating, or side panel chat modes
  const [chatMode, setChatMode] = React.useState<ChatMode>('sidepanel');

  // Cedar state for business metrics
  const [businessMetrics, setBusinessMetrics] = React.useState({
    revenue: 0,
    transactions: 0,
    customers: 0,
    healthScore: 0,
  });

  // Cedar state for business insights
  const [insights, setInsights] = React.useState<string[]>([]);

  // Register business metrics state setters
  useRegisterState({
    key: 'businessMetrics',
    description: 'Business metrics including revenue, transactions, customers, and health score',
    value: businessMetrics,
    setValue: setBusinessMetrics,
    stateSetters: {
      updateMetrics: {
        name: 'updateMetrics',
        description: 'Update business metrics with new data',
        argsSchema: z.object({
          revenue: z.number().describe('Total revenue'),
          transactions: z.number().describe('Number of transactions'),
          customers: z.number().describe('Number of customers'),
          healthScore: z.number().describe('Business health score (0-100)'),
        }),
        execute: (
          currentMetrics: typeof businessMetrics,
          setValue: (newValue: typeof businessMetrics) => void,
          args: { revenue: number; transactions: number; customers: number; healthScore: number },
        ) => {
          setValue(args);
        },
      },
    },
  });

  // Subscribe business metrics to the backend
  useSubscribeStateToAgentContext('businessMetrics', (businessMetrics) => ({ businessMetrics }), {
    showInChat: true,
    color: '#10B981',
  });

  // Register frontend tool for adding business insights
  useRegisterFrontendTool({
    name: 'addBusinessInsight',
    description: 'Add a business insight or recommendation to the dashboard',
    argsSchema: z.object({
      insight: z.string().min(1, 'Insight cannot be empty').describe('The business insight to display'),
      type: z
        .enum(['success', 'warning', 'info', 'recommendation'])
        .optional()
        .describe('Type of insight'),
    }),
    execute: async (args: { insight: string; type?: 'success' | 'warning' | 'info' | 'recommendation' }) => {
      const styledInsight = `💡 ${args.insight}`;
      setInsights((prev) => [...prev, styledInsight]);
    },
  });

  const renderContent = () => (
    <div className="relative h-screen w-full">
      <ChatModeSelector currentMode={chatMode} onModeChange={setChatMode} />

      {/* Business Intelligence Dashboard */}
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 space-y-8">
        {/* Dashboard Header */}
        <div className="text-center">
          <h1 className="text-6xl font-bold text-gray-800 mb-4">🚀 Business Intelligence Dashboard</h1>
          <p className="text-lg text-gray-600 mb-8">Chat with your AI Business Copilot to get real-time insights</p>
        </div>
        
        {/* Business Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-500">Total Revenue</h3>
                <p className="text-2xl font-bold text-gray-900">${(businessMetrics as { revenue?: number })?.revenue?.toFixed(2) || '0.00'}</p>
              </div>
              <div className="text-blue-500">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z"/>
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd"/>
                </svg>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-500">Transactions</h3>
                <p className="text-2xl font-bold text-gray-900">{(businessMetrics as { transactions?: number })?.transactions || 0}</p>
              </div>
              <div className="text-green-500">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z"/>
                  <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd"/>
                </svg>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-500">Health Score</h3>
                <p className="text-2xl font-bold text-gray-900">{(businessMetrics as { healthScore?: number })?.healthScore || 0}/100</p>
              </div>
              <div className="text-purple-500">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd"/>
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-4xl">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">🤖 Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button className="p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors text-left">
              <div className="text-blue-600 font-semibold">📊 Revenue Analysis</div>
              <div className="text-sm text-gray-600">Get revenue insights</div>
            </button>
            <button className="p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors text-left">
              <div className="text-green-600 font-semibold">👥 Customer Insights</div>
              <div className="text-sm text-gray-600">Analyze customers</div>
            </button>
            <button className="p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors text-left">
              <div className="text-purple-600 font-semibold">💡 Get Insights</div>
              <div className="text-sm text-gray-600">Business recommendations</div>
            </button>
            <button className="p-4 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors text-left">
              <div className="text-orange-600 font-semibold">⚡ Health Check</div>
              <div className="text-sm text-gray-600">Business health score</div>
            </button>
          </div>
        </div>

        {/* Business Insights */}
        {insights.length > 0 && (
          <div className="w-full max-w-4xl">
            <h3 className="text-xl font-medium text-gray-700 mb-4 text-center">💡 Business Insights</h3>
            <div className="space-y-2">
              {insights.map((insight, index) => (
                <div
                  key={index}
                  className="p-3 bg-green-50 border border-green-200 rounded-lg"
                >
                  <span className="text-green-800">{insight}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        
            {/* Instructions */}
            <div className="text-center bg-blue-50 rounded-lg p-6 max-w-2xl">
              <h2 className="text-xl font-semibold text-blue-900 mb-2">💬 Chat with Your Business Copilot</h2>
              <p className="text-blue-800 mb-4">Try asking:</p>
              <div className="space-y-2 text-sm mb-4">
                <p className="text-blue-700">• &quot;Add Sarah Johnson, $28/hour, 22 hours, Monday-Friday&quot;</p>
                <p className="text-blue-700">• &quot;Calculate this week&apos;s payroll&quot;</p>
                <p className="text-blue-700">• &quot;Show me my business analytics&quot;</p>
                <p className="text-blue-700">• &quot;Process a payment for $50&quot;</p>
              </div>
              <a 
                href="/copilot-demo" 
                className="inline-block bg-[#800020] text-white px-4 py-2 rounded-lg hover:bg-[#6B0019] transition-colors"
              >
                🚀 Try Full Demo
              </a>
            </div>
      </div>

      {chatMode === 'caption' && <CedarCaptionChat />}

      {chatMode === 'floating' && (
        <FloatingCedarChat side="right" title="Cedarling Chat" collapsedLabel="Chat with Cedar" />
      )}
    </div>
  );

  if (chatMode === 'sidepanel') {
    return (
      <>
        <SidePanelCedarChat
          side="right"
          title="Cedarling Chat"
          collapsedLabel="Chat with Cedar"
          showCollapsedButton={true}
        >
          <DebuggerPanel />
          {renderContent()}
        </SidePanelCedarChat>
        <Copilot />
      </>
    );
  }

  return (
    <>
      {renderContent()}
      <Copilot />
    </>
  );
}