import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { MessageSquare, Send, Loader2 } from 'lucide-react';
import { formatDate } from '@/components/utils/creditUtils';

export default function CommentsDialog({ open, onOpenChange, creditId }) {
  const [newComment, setNewComment] = useState('');
  const queryClient = useQueryClient();

  const { data: comments = [], isLoading } = useQuery({
    queryKey: ['creditComments', creditId],
    queryFn: () => base44.entities.CreditComment.filter({ credit_id: creditId }, '-created_date'),
    enabled: !!creditId && open
  });

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const createCommentMutation = useMutation({
    mutationFn: (data) => base44.entities.CreditComment.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['creditComments', creditId] });
      setNewComment('');
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    await createCommentMutation.mutateAsync({
      credit_id: creditId,
      comment: newComment,
      user_name: currentUser?.full_name || currentUser?.email || 'Usuario'
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-emerald-600" />
            Bitácora de Comentarios
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto space-y-3 py-4 min-h-[200px]">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </div>
          ) : comments.length === 0 ? (
            <p className="text-slate-500 text-center py-8">
              No hay comentarios aún
            </p>
          ) : (
            comments.map(comment => (
              <div key={comment.id} className="p-3 bg-slate-50 rounded-lg">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-medium text-sm text-slate-700">
                    {comment.user_name || 'Usuario'}
                  </span>
                  <span className="text-xs text-slate-400">
                    {formatDate(comment.created_date)}
                  </span>
                </div>
                <p className="text-sm text-slate-600">{comment.comment}</p>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSubmit} className="border-t pt-4">
          <div className="flex gap-2">
            <Textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Escribe un comentario..."
              className="min-h-[60px]"
            />
            <Button 
              type="submit" 
              disabled={createCommentMutation.isPending || !newComment.trim()}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {createCommentMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}