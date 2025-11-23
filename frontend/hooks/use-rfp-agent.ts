import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { ChatRequestOptions } from 'ai';
import { useQuery } from '@tanstack/react-query';
import { ChatMessage, AgentState } from '@/lib/types';
import { extractTextContent } from '@/lib/utils/content-extractor';

export function useRfpAgent({ id, initialMessages }: { id: string, initialMessages: ChatMessage[] }) {
    const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
    const [input, setInput] = useState('');
    const [threadId, setThreadId] = useState<string | null>(null);
    const [status, setStatus] = useState<'ready' | 'submitted' | 'streaming'>('ready');
    const [agentState, setAgentState] = useState<AgentState | null>(null);

    // Poll for updates
    useQuery({
        queryKey: ['agentState', threadId],
        queryFn: async () => {
            if (!threadId) return null;
            const rawState = await api.getState(threadId);

            console.log('Raw state from API:', rawState);

            // Normalize the state to ensure all content is strings
            const state: AgentState = {
                ...rawState,
                current_draft: extractTextContent(rawState.current_draft),
                critique_history: rawState.critique_history?.map((c: any) => extractTextContent(c)) || [],
            };

            console.log('Normalized state:', state);
            console.log('Score after normalization:', state.score, 'Type:', typeof state.score);

            setAgentState(state);

            // Convert state to messages (Simplified for Canvas UI)
            // We only want to show "System Events" in chat, not the full content
            const newMessages: ChatMessage[] = [];

            // 1. User Input
            if (state.input_rfp) {
                newMessages.push({
                    id: 'input',
                    role: 'user',
                    parts: [{ type: 'text', text: state.input_rfp }],
                    createdAt: new Date(),
                } as ChatMessage);
            }

            // 2. System Events (Drafts/Critiques)
            if (state.critique_history) {
                state.critique_history.forEach((critique, index) => {
                    // Draft Event
                    if (state.current_draft && index === state.critique_history.length - 1) {
                        newMessages.push({
                            id: `draft-event-${index}`,
                            role: 'assistant',
                            parts: [{ type: 'text', text: `📝 **Draft V${state.revision_count} Generated**\nCheck the canvas to view the proposal.` }],
                            createdAt: new Date(),
                        } as ChatMessage);
                    }

                    // Critique Event
                    newMessages.push({
                        id: `critique-event-${index}`,
                        role: 'assistant',
                        parts: [{ type: 'text', text: `🔍 **Critique Received**\nIssues found. Improving draft...` }],
                        createdAt: new Date(),
                    } as ChatMessage);
                });
            }

            // 3. Final Score
            if (state.score > 0) {
                newMessages.push({
                    id: `score-event-${state.score}`, // Include score in ID so it updates when score changes
                    role: 'assistant',
                    parts: [{ type: 'text', text: `🏆 **Final Score: ${state.score}/100**\nWaiting for approval.` }],
                    createdAt: new Date(),
                } as ChatMessage);
            }

            setMessages(prev => {
                // Improved merge strategy: compare by stringifying to detect content changes
                const prevStr = JSON.stringify(prev.map(m => ({ id: m.id, text: m.parts?.[0] })));
                const newStr = JSON.stringify(newMessages.map(m => ({ id: m.id, text: m.parts?.[0] })));

                if (prevStr !== newStr) {
                    return newMessages;
                }
                return prev;
            });

            return state;
        },
        enabled: !!threadId,
        refetchInterval: 2000,
    });

    const sendMessage = useCallback(async (message?: any, options?: ChatRequestOptions): Promise<void> => {
        if (!message) return;

        // Handle both string and object message formats
        const content = typeof message === 'string' ? message :
            (message.content || (message.parts && message.parts[0]?.text) || '');

        const newMessage: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            parts: [{ type: 'text', text: content }],
            createdAt: new Date(),
        } as ChatMessage;

        setMessages(prev => [...prev, newMessage]);
        setStatus('submitted');

        try {
            // Handle attachments if present in options (custom property or part of ChatRequestOptions if extended)
            // For now, we assume options might contain attachments if passed from MultimodalInput
            // casting to any to bypass strict type check for now as we adapt
            const attachments = (options as any)?.attachments;
            const files: File[] = attachments ? Array.from(attachments) : [];

            const response = await api.start(content, files);
            setThreadId(response.thread_id);
            setStatus('streaming');
        } catch (error) {
            console.error("Failed to start agent", error);
            setStatus('ready');
        }
    }, []);

    const stop = useCallback((): Promise<void> => { return Promise.resolve() }, []);
    const regenerate = useCallback(async (): Promise<void> => { }, []);

    return {
        messages,
        input,
        setInput,
        sendMessage,
        status,
        stop,
        regenerate,
        setMessages,
        agentState, // Expose state for Canvas
    };
}
