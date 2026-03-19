import React, { useState, useEffect } from 'react';

export const ApiSettings = () => {
  const [chatbotKey, setChatbotKey] = useState('');
  const [imageGenKey, setImageGenKey] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    // Check localStorage first
    const localChatbotKey = localStorage.getItem('gemini_api_key');
    const localImageGenKey = localStorage.getItem('image_gen_api_key');

    if (localChatbotKey) setChatbotKey('********');
    if (localImageGenKey) setImageGenKey('********');

    // Then check backend for system keys or other persisted keys
    fetch('/api/keys')
      .then(res => res.json())
      .then(data => {
        if (data.chatbotKey && !localChatbotKey) setChatbotKey('********');
        if (data.imageGenKey && !localImageGenKey) setImageGenKey('********');
      });
  }, []);

  const saveKeys = async () => {
    const payload: any = {};
    if (chatbotKey && chatbotKey !== '********') {
      payload.chatbotKey = chatbotKey;
      localStorage.setItem('gemini_api_key', chatbotKey);
    }
    if (imageGenKey && imageGenKey !== '********') {
      payload.imageGenKey = imageGenKey;
      localStorage.setItem('image_gen_api_key', imageGenKey);
    }

    if (Object.keys(payload).length === 0) {
      setStatus('No changes to save');
      setTimeout(() => setStatus(''), 3000);
      return;
    }

    const response = await fetch('/api/keys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (response.ok) {
      setStatus('Keys updated successfully');
      setTimeout(() => setStatus(''), 3000);
    } else {
      setStatus('Failed to update keys');
    }
  };

  return (
    <div className="p-6 bg-zinc-900 text-white rounded-xl shadow-md">
      <h2 className="text-xl font-semibold mb-4">API Settings</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-zinc-400">Chatbot API Key</label>
          <input
            type="password"
            value={chatbotKey}
            onChange={(e) => setChatbotKey(e.target.value)}
            className="w-full p-2 mt-1 bg-zinc-800 border border-zinc-700 rounded-md"
            placeholder="Paste Chatbot API Key..."
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-400">Image Gen API Key</label>
          <input
            type="password"
            value={imageGenKey}
            onChange={(e) => setImageGenKey(e.target.value)}
            className="w-full p-2 mt-1 bg-zinc-800 border border-zinc-700 rounded-md"
            placeholder="Paste Image Gen API Key..."
          />
        </div>
        <button
          onClick={saveKeys}
          className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700"
        >
          Save Keys
        </button>
        {status && <p className="text-sm text-emerald-400">{status}</p>}
      </div>
    </div>
  );
};
