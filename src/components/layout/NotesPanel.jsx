import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { 
  StickyNote, 
  X, 
  Send, 
  Loader2, 
  Sparkles,
  Trash2,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function NotesPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAI, setShowAI] = useState(false);

  // Load notes from localStorage
  useEffect(() => {
    const savedNotes = localStorage.getItem('portal_notes');
    if (savedNotes) setNotes(savedNotes);
  }, []);

  // Save notes to localStorage
  useEffect(() => {
    localStorage.setItem('portal_notes', notes);
  }, [notes]);

  const handleAIQuery = async () => {
    if (!aiQuery.trim()) return;
    
    setLoading(true);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: aiQuery,
        add_context_from_internet: true
      });
      setAiResponse(response);
    } catch (error) {
      setAiResponse('Error al procesar la consulta. Intenta de nuevo.');
    }
    setLoading(false);
  };

  const addToNotes = () => {
    if (aiResponse) {
      setNotes(prev => prev + '\n\n---\n' + aiResponse);
      setAiResponse('');
      setAiQuery('');
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 z-50 bg-amber-500 hover:bg-amber-600 text-white p-3 rounded-full shadow-lg transition-all hover:scale-110"
      >
        <StickyNote className="h-5 w-5" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-80 bg-white dark:bg-slate-800 rounded-lg shadow-2xl border dark:border-slate-700 overflow-hidden">
      {/* Header */}
      <div className="bg-amber-500 text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <StickyNote className="h-4 w-4" />
          <span className="font-medium">Bloc de Notas</span>
        </div>
        <button onClick={() => setIsOpen(false)}>
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Content */}
      <div className="p-3 space-y-3">
        {/* Notes Area */}
        <Textarea
          placeholder="Escribe tus notas aquí..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="h-32 resize-none text-sm dark:bg-slate-700 dark:text-white dark:border-slate-600"
        />

        {/* AI Section Toggle */}
        <button
          onClick={() => setShowAI(!showAI)}
          className="w-full flex items-center justify-between px-3 py-2 bg-slate-100 dark:bg-slate-700 rounded-lg text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-purple-500" />
            <span>Asistente IA</span>
          </div>
          {showAI ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {/* AI Section */}
        {showAI && (
          <div className="space-y-2 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Pregunta algo o haz cálculos..."
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAIQuery()}
                className="flex-1 px-3 py-2 text-sm border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white"
              />
              <Button 
                size="sm" 
                onClick={handleAIQuery}
                disabled={loading || !aiQuery.trim()}
                className="bg-purple-600 hover:bg-purple-700"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>

            {aiResponse && (
              <div className="bg-white dark:bg-slate-800 rounded-lg p-3 text-sm">
                <ScrollArea className="h-24">
                  <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{aiResponse}</p>
                </ScrollArea>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={addToNotes}
                  className="mt-2 w-full text-xs"
                >
                  Agregar a notas
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Clear Notes */}
        {notes && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setNotes('')}
            className="w-full text-red-500 hover:text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Limpiar notas
          </Button>
        )}
      </div>
    </div>
  );
}