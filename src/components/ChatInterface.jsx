import React, { useState, useEffect, useRef } from 'react';
import { Send, RotateCcw, MessageSquare, Newspaper } from 'lucide-react';
import axios from 'axios';
import Message from './Message';
import TypingIndicator from './TypingIndicator';

const ChatInterface = () => {
    const API_URL = import.meta.env.VITE_API_URL;
  const [messages, setMessages] = useState([]);
  const [sessionId, setSessionId] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
    
  const createNewSession = async()=>{
    try{
        const url = API_URL + '/session/create';
        const response = await axios({
            method : 'POST',
            url
        });

        const responseData = response.data;

        const message = responseData.message;
        const data = responseData.data;
        sessionStorage.setItem("sessionId", data);
        setSessionId(data);
        alert(message);

        return data;
    }
    catch(error){
        console.error('Error in creating new session :', error);
        const errorMessage = error.response?.data?.message || error.message;
        alert(errorMessage);
    }
  }

  const getExistingMessages = async(id)=>{
    try{
        const url = API_URL + `/chats/${id}`;
        const response = await axios({
            method : 'GET',
            url
        });

        const responseData = response.data;

        let data = responseData?.data || [];

        data = data.map((message, index)=>{
            return {
                id: index,
                content: message.content,
                type: message.role
            }
        });
        setMessages(data);
    }
    catch(error){
        console.error('Error in fetching existing chats :', error);
        const errorMessage = error.response?.data?.message || error.message;
        alert(errorMessage);
    }
  }

  useEffect(() => {
    const initializeSession = async()=>{
        let id = sessionStorage.getItem("sessionId");
        if(!id){
            id = await createNewSession();
        }
        else{
            setSessionId(id);
        }
        if(id) getExistingMessages(id);
    }
    initializeSession();
  }, []);

  useEffect(() => {
    // Auto-scroll to bottom when new messages are added
    scrollToBottom();
  }, [messages, isLoading]);
  

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage = {
      id: Date.now().toString(),
      content: inputValue,
      type: 'user'
    };

    const botId = (Date.now()+Date.now()).toString();
    let botMessage = { id: botId, content: "", type: "chatbot" };
    setMessages(prev => [...prev, userMessage, botMessage]);

    setInputValue('');
    setIsLoading(true);

    try {
    const url = API_URL + `/chats/${sessionId}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: inputValue }),
    });

    if (!response.body) {
      throw new Error("No response body");
    }

    // 3. Stream chunks from backend
    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });

        // SSE can deliver multiple lines at once
        const lines = chunk.split("\n");
        for (const line of lines) {
            const jsonStr = line.replace("data: ", "").trim();

            if (!jsonStr || jsonStr === "[DONE]") continue;

            try {
                const parsed = JSON.parse(jsonStr);
                const text = parsed.response || "";

                // 4. Update chatbot message progressively
                setMessages((prev) =>
                    prev.map((msg) =>
                        msg.id === botId
                        ? { ...msg, content: msg.content + text }
                        : msg
                    )
                );
            } catch (err) {
                console.warn("Skipping invalid JSON:", line);
            }
        }
    }

  } catch (error) {
    console.error("Error sending message:", error);

    const errorMessage = {
      id: (Date.now() + 1).toString(),
      content:
        "I'm sorry, but I'm currently experiencing technical difficulties. Please try again later.",
      type: "chatbot",
    };

    setMessages((prev) => [...prev, errorMessage]);
  } finally {
    setIsLoading(false);
  }
};

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleResetSession = async()=>{
    try{
        const url = API_URL + `/session/${sessionId}`;
        const response = await axios({
            method : 'DELETE',
            url
        });;

        const responseData = response.data;

        const message = responseData.message;
        alert(message);

        setShowResetConfirm(false);
        setMessages([]);
        setInputValue('');
        setIsLoading(false);
        sessionStorage.removeItem("sessionId")
    }
    catch(error){
        console.error('Error in deleting session :', error);
        const errorMessage = error.response?.data?.message || error.message;
        alert(errorMessage);
        throw error;
    }
  }

  const confirmReset = () => {
    setShowResetConfirm(true);
  };

  return (
    <div className="flex flex-col h-screen max-w-5xl mx-auto bg-white border-l border-r border-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-6">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gray-50 rounded-full">
              <Newspaper className="h-6 w-6 text-gray-700" />
            </div>
            <div>
              <h1 className="text-2xl font-medium text-gray-900">NewsBot</h1>
              <p className="text-sm text-gray-500">Ask me about recent news and events</p>
            </div>
          </div>
          <button
            onClick={confirmReset}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 px-4 py-2 rounded-lg transition-colors duration-200"
            title="Reset Session"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="text-sm">New Chat</span>
          </button>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto bg-white">
        <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-96 text-center">
            <div className="p-4 bg-gray-50 rounded-full mb-6">
              <MessageSquare className="h-12 w-12 text-gray-400" />
            </div>
            <h2 className="text-xl font-medium text-gray-900 mb-2">Welcome to NewsBot</h2>
            <p className="text-gray-600 max-w-md">
              I can help you find information about recent news, current events, and trending topics. 
              What would you like to know?
            </p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <Message key={message.id} message={message} />
            ))}
            {isLoading && <TypingIndicator />}
          </>
        )}
        </div>
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 p-6">
        <div className="max-w-4xl mx-auto flex space-x-4">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your question here..."
              className="w-full px-5 py-4 border border-gray-200 rounded-full focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none transition-all duration-200 text-gray-900 placeholder-gray-500"
              disabled={isLoading}
            />
          </div>
          <button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isLoading}
            className="px-6 py-4 bg-gray-900 text-white rounded-full hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors duration-200 flex items-center space-x-2"
          >
            <Send className="h-4 w-4" />
            <span>Send</span>
          </button>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-xl">
            <h3 className="text-xl font-medium text-gray-900 mb-4">Start New Chat?</h3>
            <p className="text-gray-600 mb-6">
              This will clear your current conversation. You can always start fresh with new questions.
            </p>
            <div className="flex space-x-4">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 px-6 py-3 border border-gray-200 rounded-full hover:bg-gray-50 transition-colors duration-200 text-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleResetSession}
                className="flex-1 px-6 py-3 bg-gray-900 text-white rounded-full hover:bg-gray-800 transition-colors duration-200"
              >
                New Chat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatInterface;