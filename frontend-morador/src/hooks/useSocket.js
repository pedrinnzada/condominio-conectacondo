import { useEffect, useRef, useCallback } from 'react';
import { supabase } from '../supabase';

export function useSocket(userId, callbacks = {}) {
  const channelRef = useRef(null);
  const isSubscribedRef = useRef(false);

  const onNotification = useCallback((payload) => {
    if (callbacks.onNotification) {
      try {
        callbacks.onNotification(payload.new);
      } catch (error) {
        console.error('Erro ao processar notificação:', error);
      }
    }
  }, [callbacks.onNotification]);

  useEffect(() => {
    if (!userId || !supabase) {
      // Cleanup if no user
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
        isSubscribedRef.current = false;
      }
      return;
    }

    // Cleanup existing channel first
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
    }

    // Create new channel
    const channelName = `notificacoes_${userId}`;
    const channel = supabase.channel(channelName);

    // Subscribe FIRST, then add postgres_changes listener
    channel
      .subscribe((status) => {
        console.log(`Notificações channel status for ${userId}:`, status);
        isSubscribedRef.current = status === 'SUBSCRIBED';
        
        if (status === 'SUBSCRIBED' && !channelRef.current?.alreadySubscribed) {
          // Add listener only once after successful subscribe
          channel
            .on(
              'postgres_changes',
              {
                event: 'INSERT',
                schema: 'public',
                table: 'notificacoes',
                filter: `id_usuario=eq.${userId}`
              },
              onNotification
            )
            .subscribe(); // Re-subscribe after adding listener
          
          channelRef.current.alreadySubscribed = true;
        } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR') {
          console.warn(`Channel ${channelName} errored:`, status);
          isSubscribedRef.current = false;
        }
      })
      .subscribe();

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
        isSubscribedRef.current = false;
      }
    };
  }, [userId, onNotification]);
}
