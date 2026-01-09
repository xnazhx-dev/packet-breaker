'use client'

import { useState } from 'react'
import { Message } from '@/lib/api/client'
import Image from 'next/image'
import ReactMarkdown from 'react-markdown'
import { Copy, Check } from 'lucide-react'

interface ChatMessageProps {
  message: Message
}

function CodeBlock({ code, language = 'bash' }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="bg-slate-950 rounded-lg border border-slate-700/50 overflow-hidden my-3 shadow-lg">
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-800/50 border-b border-slate-700/50">
        <span className="text-xs text-slate-400 font-mono font-semibold">{language}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-all duration-200 active:scale-95"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy
            </>
          )}
        </button>
      </div>
      <div className="px-4 py-3 overflow-x-auto">
        <pre className="text-xs text-slate-100 font-mono whitespace-pre-wrap break-words">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  )
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex gap-3 sm:gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center flex-shrink-0 shadow-lg">
          <Image
            src="/New-Project.png"
            alt="Bot"
            width={36}
            height={36}
            className="w-9 h-9 rounded-full object-cover"
          />
        </div>
      )}
      <div
        className={`max-w-2xl rounded-2xl px-5 py-3 text-sm leading-relaxed transition-all duration-200 ${
          isUser
            ? 'bg-gradient-to-br from-emerald-600 to-emerald-500 text-white rounded-br-none shadow-lg'
            : 'bg-slate-800/60 text-slate-100 rounded-bl-none shadow-md'
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          <ReactMarkdown
            components={{
              code: ({ node, inline, className, children, ...props }: any) => {
                const match = /language-(\w+)/.exec(className || '')
                const language = match ? match[1] : 'bash'
                const codeString = String(children).replace(/\n$/, '')

                if (!inline) {
                  return <CodeBlock code={codeString} language={language} />
                }

                return (
                  <code className="bg-slate-900/50 px-2 py-1 rounded text-emerald-400 font-mono text-xs border border-slate-700/50" {...props}>
                    {children}
                  </code>
                )
              },
              p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
              strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
              em: ({ children }) => <em className="italic text-slate-200">{children}</em>,
              ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>,
              li: ({ children }) => <li className="ml-2">{children}</li>,
              blockquote: ({ children }) => (
                <blockquote className="border-l-4 border-emerald-500 pl-4 py-2 my-2 italic text-slate-300 bg-slate-900/30 rounded">
                  {children}
                </blockquote>
              ),
              a: ({ href, children }) => (
                <a href={href} target="_blank" rel="noopener noreferrer" className="text-emerald-300 hover:text-emerald-200 underline transition-colors">
                  {children}
                </a>
              ),
              h1: ({ children }) => <h1 className="text-xl font-bold mb-2 mt-3">{children}</h1>,
              h2: ({ children }) => <h2 className="text-lg font-bold mb-2 mt-3">{children}</h2>,
              h3: ({ children }) => <h3 className="text-base font-bold mb-2 mt-2">{children}</h3>,
            }}
          >
            {message.content}
          </ReactMarkdown>
        )}
      </div>
      {isUser && (
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0 text-white font-bold text-sm shadow-lg">
          U
        </div>
      )}
    </div>
  )
}

