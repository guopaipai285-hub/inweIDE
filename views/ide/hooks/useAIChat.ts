import { useCallback, useState } from 'react';
import { IDEStage, IDEChatMessage } from '../../../types';
import { requestIDETextChat } from '../../../api';

export function useAIChat(
  projectId: string,
  stage: IDEStage,
  messages: IDEChatMessage[],
  onMessagesChange: (messages: IDEChatMessage[]) => void
) {
  const [isAsking, setIsAsking] = useState(false);

  const sendMessage = useCallback(async (userInput: string) => {
    if (!userInput.trim() || isAsking) return;

    const newMessages: IDEChatMessage[] = [...messages, { role: 'user', text: userInput }];
    onMessagesChange(newMessages);
    setIsAsking(true);

    try {
      const response = await requestIDETextChat({
        projectId,
        stage,
        messages: newMessages,
      });
      onMessagesChange([...newMessages, { role: 'ai', text: response.text }]);
    } catch (error) {
      console.error('AI chat error:', error);
      onMessagesChange([...newMessages, { role: 'ai', text: '抱歉，我遇到了一些问题。请稍后再试。' }]);
    } finally {
      setIsAsking(false);
    }
  }, [projectId, stage, messages, isAsking, onMessagesChange]);

  return { sendMessage, isAsking };
}
