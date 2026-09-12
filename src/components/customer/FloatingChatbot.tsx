'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wand2, 
  X, 
  Send, 
  Plus, 
  Trash2, 
  Bot, 
  Flame, 
  Check, 
  Loader2,
  ChevronDown
} from 'lucide-react';
import { CustomerDishItem, useCustomerStore } from "@/stores/useCustomerStore";
import { useCartStore } from "@/stores/useCartStore";
import { useUiStore } from "@/stores/useUiStore";

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  suggestedDishIds?: string[];
}

interface FloatingChatbotProps {
  currentDishes?: CustomerDishItem[];
  onAddToCart?: (dish: CustomerDishItem, event?: React.MouseEvent) => void;
  isLocked?: boolean;
  userFullName?: string;
  selectedDate?: string;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

export function FloatingChatbot({
  currentDishes: propDishes,
  onAddToCart: propOnAddToCart,
  isLocked = false,
  userFullName: propFullName,
  selectedDate
}: FloatingChatbotProps) {
  const storeDishes = useCustomerStore((s) => s.todayDishes);
  const storeProfile = useCustomerStore((s) => s.userProfile);
  const storeAddItem = useCartStore((s) => s.addItem);

  const isCartOpen = useUiStore((s) => s.isCartOpen);
  const activeManagementView = useUiStore((s) => s.activeManagementView);
  const storeAiChatOpen = useUiStore((s) => s.isAiChatOpen);
  const setStoreAiChatOpen = useUiStore((s) => s.setAiChatOpen);

  const currentDishes = propDishes !== undefined ? propDishes : storeDishes;
  const userFullName = propFullName !== undefined ? propFullName : storeProfile?.fullName;
  const onAddToCart = propOnAddToCart || ((d) => storeAddItem({ id: d.id, name: d.name, price: d.price, imageUrl: d.imageUrl }, 1));

  const [isOpen, setIsOpen] = useState(storeAiChatOpen);

  useEffect(() => {
    setIsOpen(storeAiChatOpen);
  }, [storeAiChatOpen]);

  const handleSetOpen = (open: boolean) => {
    setIsOpen(open);
    setStoreAiChatOpen(open);
  };

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-msg',
      role: 'model',
      content: `Xin chào${userFullName ? ` ${userFullName}` : ''}! 👋 Tôi là **Trợ lý Ẩm Thực AI** của Tiệm Ăn Smart. Hôm nay bạn muốn tìm món gì? (ít dầu mỡ, nhiều đạm, chay, hay trong tầm giá nào?), tôi sẽ tư vấn ngay nhé!`
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [addedDishIds, setAddedDishIds] = useState<Record<string, boolean>>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      inputRef.current?.focus();
    }
  }, [isOpen, messages, isStreaming]);

  // Extract dish IDs tag from text: [DISH_IDS: id1, id2]
  const parseDishIdsFromText = (text: string): { cleanText: string; dishIds: string[] } => {
    const regex = /\[DISH_IDS:\s*([^\]]+)\]/i;
    const match = text.match(regex);
    if (!match) {
      return { cleanText: text, dishIds: [] };
    }

    const dishIds = match[1]
      .split(',')
      .map(id => id.trim())
      .filter(Boolean);

    const cleanText = text.replace(regex, '').trim();
    return { cleanText, dishIds };
  };

  const handleSendMessage = async (textToSend: string) => {
    const text = textToSend.trim();
    if (!text || isStreaming) return;

    // 1. Add User Message
    const userMsgId = 'user-' + Date.now();
    const newHistory = [
      ...messages,
      { id: userMsgId, role: 'user' as const, content: text }
    ];
    setMessages(newHistory);
    setInputValue('');
    setIsStreaming(true);

    // 2. Prepare Placeholder Model Message
    const modelMsgId = 'model-' + Date.now();
    setMessages(prev => [
      ...prev,
      { id: modelMsgId, role: 'model', content: '' }
    ]);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newHistory.map(m => ({
            role: m.role,
            content: m.content
          })),
          date: selectedDate
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      if (!response.body) {
        throw new Error('No readable stream in response');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullAccumulatedText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunkText = decoder.decode(value, { stream: true });
        fullAccumulatedText += chunkText;

        const { cleanText, dishIds } = parseDishIdsFromText(fullAccumulatedText);

        setMessages(prev =>
          prev.map(m =>
            m.id === modelMsgId
              ? { ...m, content: cleanText, suggestedDishIds: dishIds }
              : m
          )
        );
      }

      // Final pass to ensure all dish IDs are captured
      const { cleanText, dishIds } = parseDishIdsFromText(fullAccumulatedText);
      setMessages(prev =>
        prev.map(m =>
          m.id === modelMsgId
            ? { ...m, content: cleanText, suggestedDishIds: dishIds }
            : m
        )
      );
    } catch (err: any) {
      console.error('Chat error:', err);
      setMessages(prev =>
        prev.map(m =>
          m.id === modelMsgId
            ? {
                ...m,
                content:
                  'Xin lỗi bạn, kết nối tới Trợ lý AI đang bị gián đoạn. Bạn vui lòng thử lại hoặc chọn món trực tiếp từ thực đơn nhé!'
              }
            : m
        )
      );
    } finally {
      setIsStreaming(false);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    handleSendMessage(prompt);
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: 'welcome-msg',
        role: 'model',
        content: `Đã làm mới cuộc trò chuyện! Bạn muốn tìm món gì cho bữa trưa hôm nay?`
      }
    ]);
  };

  const handleAddSuggestedDish = (dishId: string, event: React.MouseEvent) => {
    const dish = currentDishes.find(d => d.id === dishId);
    if (!dish) return;

    onAddToCart(dish, event);

    setAddedDishIds(prev => ({ ...prev, [dishId]: true }));
    setTimeout(() => {
      setAddedDishIds(prev => ({ ...prev, [dishId]: false }));
    }, 1500);
  };

  // Render markdown bold and line breaks safely
  const renderMessageContent = (content: string) => {
    const lines = content.split('\n');
    return lines.map((line, lineIdx) => {
      // Split bold formatting **text**
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <p key={lineIdx} className={lineIdx > 0 ? 'mt-1.5' : ''}>
          {parts.map((part, partIdx) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <strong key={partIdx} className="font-bold text-primary-dark">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            return part;
          })}
        </p>
      );
    });
  };

  return (
    <>
      {/* 1. FLOATING ACTION BUTTON (Corner Trigger) */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center gap-3">
        <AnimatePresence>
          {!isOpen && !isCartOpen && !activeManagementView && (
            <motion.button
              initial={{ scale: 0.8, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 10 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleSetOpen(true)}
              className="relative group bg-gradient-to-r from-emerald-600 via-primary to-emerald-700 text-white p-3.5 md:px-5 md:py-3.5 rounded-full shadow-xl shadow-primary/25 border-2 border-white/80 flex items-center gap-2.5 cursor-pointer backdrop-blur-md"
              aria-label="Mở Trợ lý Cơm Trưa AI"
            >
              {/* Pulse effect */}
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-amber-500 border border-white"></span>
              </span>

              <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                <Wand2 className="w-4 h-4 text-amber-300 animate-pulse" />
              </div>

              <span className="hidden md:inline font-bold text-xs tracking-wide">
                Hỏi AI Chọn Món
              </span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* 2. CHAT WINDOW MODAL / POPUP */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.94 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-3 bottom-3 top-auto md:inset-auto md:bottom-6 md:right-6 w-auto md:w-[420px] h-[85vh] md:h-[620px] max-h-[92vh] bg-white/95 backdrop-blur-xl border border-slate-200/80 rounded-3xl shadow-2xl flex flex-col z-[55] overflow-hidden font-sans"
          >
            {/* A. Header */}
            <div className="px-4 py-3.5 bg-gradient-to-r from-emerald-700 via-primary to-emerald-800 text-white flex items-center justify-between shadow-md shrink-0">
              <div className="flex items-center gap-3">
                <div className="relative w-9 h-9 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shadow-inner">
                  <Bot className="w-5 h-5 text-amber-300" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-emerald-900" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-bold leading-tight">Trợ Lý Ẩm Thực AI</h3>
                    <span className="text-[9px] bg-white/20 text-white font-semibold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                      Gemini
                    </span>
                  </div>
                  <p className="text-[10px] text-emerald-100/80">Tư vấn dinh dưỡng & thực đơn hôm nay</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleClearHistory}
                  title="Làm mới đoạn chat"
                  aria-label="Làm mới đoạn hội thoại chat AI"
                  className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleSetOpen(false)}
                  title="Thu nhỏ"
                  aria-label="Thu nhỏ cửa sổ trợ lý AI"
                  className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                >
                  <ChevronDown className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* B. Message Log */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/60 text-slate-800 text-xs leading-relaxed">
              {messages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'model' && (
                    <div className="w-6 h-6 rounded-full bg-emerald-100 border border-emerald-300/40 flex items-center justify-center shrink-0 mt-0.5 text-emerald-800">
                      <Wand2 className="w-3.5 h-3.5 text-primary" />
                    </div>
                  )}

                  <div className="space-y-2 max-w-[85%]">
                    {/* Bubble */}
                    <div
                      className={`p-3 rounded-2xl ${
                        msg.role === 'user'
                          ? 'bg-primary text-white rounded-tr-xs shadow-md shadow-primary/10'
                          : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs shadow-sm'
                      }`}
                    >
                      {renderMessageContent(msg.content)}
                    </div>

                    {/* Interactive Dish Cards attached to AI message */}
                    {msg.suggestedDishIds && msg.suggestedDishIds.length > 0 && (
                      <div className="space-y-2 pt-1">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          Món ăn gợi ý:
                        </p>
                        <div className="grid grid-cols-1 gap-2">
                          {msg.suggestedDishIds.map(dishId => {
                            const dish = currentDishes.find(d => d.id === dishId);
                            if (!dish) return null;

                            const isAdded = !!addedDishIds[dishId];

                            return (
                              <div
                                key={dishId}
                                className="bg-white border border-emerald-100 rounded-2xl p-2.5 flex items-center gap-3 shadow-sm hover:border-primary/40 transition-all"
                              >
                                <img
                                  src={dish.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'}
                                  alt={dish.name}
                                  className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-100"
                                />
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-bold text-slate-900 text-xs truncate">
                                    {dish.name}
                                  </h4>
                                  <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-500">
                                    <span className="font-bold text-primary text-xs">
                                      {formatPrice(dish.price)}đ
                                    </span>
                                    {dish.calories && (
                                      <span className="flex items-center gap-0.5 text-amber-600 font-medium">
                                        <Flame className="w-2.5 h-2.5" />
                                        {dish.calories} kcal
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={e => handleAddSuggestedDish(dish.id, e)}
                                  disabled={isLocked || !dish.isAvailable}
                                  className={`px-2.5 py-1.5 rounded-xl font-bold text-[11px] flex items-center gap-1 transition-all shrink-0 cursor-pointer ${
                                    isAdded
                                      ? 'bg-emerald-600 text-white'
                                      : isLocked || !dish.isAvailable
                                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                      : 'bg-primary text-white hover:bg-emerald-700 shadow-sm'
                                  }`}
                                >
                                  {isAdded ? (
                                    <>
                                      <Check className="w-3 h-3" />
                                      Đã thêm
                                    </>
                                  ) : (
                                    <>
                                      <Plus className="w-3 h-3" />
                                      Chọn món
                                    </>
                                  )}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isStreaming && (
                <div className="flex gap-2.5 justify-start">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 border border-emerald-300/40 flex items-center justify-center shrink-0 text-primary">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  </div>
                  <div className="bg-white border border-slate-200/80 p-3 rounded-2xl rounded-tl-xs text-slate-400 italic">
                    AI đang suy nghĩ câu trả lời...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* C. Quick Suggestions Pills */}
            <div className="px-3.5 pt-2 pb-1 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto hide-scrollbar shrink-0">
              {[
                { label: '🥦 Món ít dầu mỡ', prompt: 'Tìm giúp tôi các món thanh đạm, ít dầu mỡ hôm nay' },
                { label: '🥩 Giàu protein (>30g)', prompt: 'Hôm nay có món nào giàu protein để nạp năng lượng không?' },
                { label: '💰 Dưới 45k', prompt: 'Có những món nào giá dưới 45k hôm nay?' },
                { label: '🥗 Món chay', prompt: 'Hôm nay tiệm có món chay nào không?' },
                { label: '🌟 Món ngon nhất', prompt: 'Gợi ý cho tôi món bán chạy hoặc đặc sắc nhất hôm nay!' }
              ].map((pill, idx) => (
                <button
                  key={idx}
                  onClick={() => handleQuickPrompt(pill.prompt)}
                  disabled={isStreaming}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-primary text-slate-600 border border-slate-200/60 rounded-full text-[10px] font-semibold transition-all shrink-0 cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  {pill.label}
                </button>
              ))}
            </div>

            {/* D. Input Bar */}
            <div className="p-3 bg-white border-t border-slate-100 shrink-0">
              <form
                onSubmit={e => {
                  e.preventDefault();
                  handleSendMessage(inputValue);
                }}
                className="relative flex items-center"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={e => setInputValue(e.target.value)}
                  placeholder="Hỏi AI về món ăn, dinh dưỡng..."
                  disabled={isStreaming}
                  className="w-full bg-slate-100/80 border border-slate-200 focus:border-primary focus:bg-white rounded-full py-2.5 pl-4 pr-11 text-xs text-slate-800 focus:outline-none transition-all placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  aria-label="Gửi câu hỏi cho trợ lý AI"
                  disabled={!inputValue.trim() || isStreaming}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-primary hover:bg-emerald-700 disabled:opacity-40 disabled:hover:bg-primary text-white flex items-center justify-center transition-all cursor-pointer shadow-sm"
                >
                  {isStreaming ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
