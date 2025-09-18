import React from 'react';
import { User, Sparkles } from 'lucide-react';

const Message = ({ message }) => {
  const isUser = message.type === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-6`}>
      <div className={`flex max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'} items-start space-x-3`}>
        {/* Avatar */}
        <div className={`flex-shrink-0 ${isUser ? 'ml-3' : 'mr-3'} mt-1`}>
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center ${
              isUser
                ? 'bg-gray-900 text-white'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            {isUser ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
          </div>
        </div>

        {/* Message Content */}
        <div className="flex flex-col">
          <div
            className={`px-5 py-4 ${
              isUser
                ? 'bg-gray-900 text-white rounded-3xl rounded-br-lg'
                : 'bg-gray-50 text-gray-900 rounded-3xl rounded-bl-lg'
            }`}
          >
            <p className="text-base leading-relaxed whitespace-pre-wrap break-words">
              {message.content}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Message;