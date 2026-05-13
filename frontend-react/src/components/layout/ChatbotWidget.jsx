import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../../contexts/AuthContext'

const ChatbotWidget = () => {
  const { user, loading } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([])
  const [sessionId, setSessionId] = useState(null)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    const storedSession = localStorage.getItem('krishiChatSessionId')
    if (storedSession) {
      setSessionId(storedSession)
    }
  }, [])

  useEffect(() => {
    if (!isOpen) return
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    inputRef.current?.focus()

    if (user && sessionId && messages.length === 0) {
      loadMessageHistory(sessionId)
    }
  }, [isOpen, messages, sessionId, user])

  useEffect(() => {
    if (sessionId) {
      localStorage.setItem('krishiChatSessionId', sessionId)
    }
  }, [sessionId])

  const loadMessageHistory = async (session) => {
    try {
      const response = await axios.get(`/api/chatbot/history/${session}`)
      if (response.data?.success) {
        const history = response.data.data.messages.map((message) => ({
          id: message._id,
          sender: message.sender,
          text: message.message,
          timestamp: message.timestamp
        }))
        setMessages(history)
      }
    } catch (fetchError) {
      console.error('Failed to load chat history:', fetchError)
    }
  }

  const toggleOpen = () => {
    setIsOpen(prev => !prev)
    setError('')
  }

  const handleSend = async () => {
    if (!input.trim()) {
      return
    }

    if (!user) {
      setError('Please login to ask the AI assistant.')
      return
    }

    setSending(true)
    setError('')

    const outgoingMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: input.trim(),
      timestamp: new Date().toISOString()
    }

    setMessages(prev => [...prev, outgoingMessage])

    try {
      const response = await axios.post('/api/chatbot/ask', {
        message: input.trim(),
        sessionId
      })

      if (response.data?.success) {
        const data = response.data.data
        const newSessionId = data.sessionId || sessionId
        setSessionId(newSessionId)

        const botMessage = {
          id: data.message?.id || `bot-${Date.now()}`,
          sender: 'bot',
          text: data.message?.text || 'Sorry, I could not generate a response.',
          timestamp: new Date().toISOString()
        }

        setMessages(prev => [...prev, botMessage])
        setSuggestions(data.suggestions || [])
      } else {
        setError(response.data?.message || 'Unable to send message.')
      }
    } catch (sendError) {
      console.error('Chatbot send error:', sendError)
      setError(sendError.response?.data?.message || 'Unable to reach chatbot server.')
    } finally {
      setSending(false)
      setInput('')
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSend()
    }
  }

  const canChat = user && !loading

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      <div className={`w-80 sm:w-96 transform transition-all duration-300 ${isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
        <div className="rounded-3xl border border-green-200 bg-white shadow-2xl overflow-hidden ring-1 ring-black/5">
          <div className="flex items-center justify-between gap-3 bg-green-600 px-4 py-3 text-white">
            <div>
              <p className="text-sm font-semibold">KrishiMitra AI Assistant</p>
              <p className="text-xs text-green-100">Ask farming questions in English, Hindi, or local context.</p>
            </div>
            <button
              type="button"
              onClick={toggleOpen}
              className="rounded-full bg-white/20 px-3 py-1 text-sm font-semibold text-white hover:bg-white/30"
            >
              Close
            </button>
          </div>

          <div className="h-[340px] overflow-y-auto px-4 py-4 bg-slate-50">
            {messages.length === 0 ? (
              <div className="space-y-3 text-sm text-slate-600">
                <p className="font-medium text-slate-900">Welcome to the AI assistant.</p>
                <p>Ask about crops, weather, irrigation, market prices, subsidies, or pest guidance.</p>
                <p className="text-xs text-slate-500">Your chat stays private and is saved to your session when signed in.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map(message => (
                  <div key={message.id} className={`rounded-2xl p-3 max-w-full ${message.sender === 'bot' ? 'bg-green-100 text-slate-900 self-start' : 'bg-green-600 text-white self-end'}`}>
                    <div className="text-sm leading-6 whitespace-pre-line">{message.text}</div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          <div className="border-t border-green-100 bg-white px-4 py-4">
            {!canChat ? (
              <div className="space-y-3 text-sm text-slate-700">
                <p className="font-semibold text-slate-900">Sign in to chat</p>
                <p>Only authenticated users can access the chatbot and save sessions.</p>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-full bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
                  onClick={() => setIsOpen(false)}
                >
                  Login to continue
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={3}
                  placeholder="Type your question here..."
                  className="w-full rounded-2xl border border-slate-200 p-3 text-sm text-slate-900 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                  disabled={sending}
                />
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleSend}
                    disabled={sending || !input.trim()}
                    className="inline-flex items-center justify-center rounded-full bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {sending ? 'Sending…' : 'Send'}
                  </button>
                  <span className="text-xs text-slate-500">Press Enter to send</span>
                </div>
                {suggestions.length > 0 && (
                  <div className="rounded-2xl border border-green-100 bg-green-50 p-3 text-sm text-slate-700">
                    <p className="font-semibold text-slate-900 mb-2">Suggested follow-ups</p>
                    <ul className="space-y-2">
                      {suggestions.map((suggestion, index) => (
                        <li key={index} className="rounded-lg bg-white px-3 py-2 text-slate-700">{suggestion}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={toggleOpen}
        className="inline-flex items-center gap-2 rounded-full bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-2xl shadow-green-500/20 transition hover:bg-green-700"
      >
        <span>AI Assistant</span>
      </button>
    </div>
  )
}

export default ChatbotWidget
