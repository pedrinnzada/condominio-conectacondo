import { useEffect } from 'react';
import { supabase } from '../supabase';

export function useSocket(userId, callbacks = {}) {
  useEffect(() => {
    if (!userId || !supabase) return;

    // Escutar notificações especificamente para este usuário
    const notificacoesChannel = supabase
      .channel(`notificacoes_${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notificacoes',
          filter: `id_usuario=eq.${userId}`
        },
        (payload) => {
          if (callbacks.onNotification) {
            callbacks.onNotification(payload.new);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(notificacoesChannel);
    };
  }, [userId, callbacks]);
}


