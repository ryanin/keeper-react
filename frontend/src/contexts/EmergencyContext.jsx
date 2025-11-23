import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const EmergencyContext = createContext();

export const useEmergency = () => {
  const context = useContext(EmergencyContext);
  if (!context) {
    throw new Error('useEmergency must be used within an EmergencyProvider');
  }
  return context;
};

export const EmergencyProvider = ({ children }) => {
  const [state, setState] = useState({
    earthquakes: [],
    alerts: [],
    userLocation: null,
    isOnline: navigator.onLine,
    isServiceWorkerActive: false,
    isSending: false,
    messageStatus: null,
    cacheStatus: 'idle'
  });

  // Online/offline detection
  useEffect(() => {
    const handleOnline = () => {
      setState(prev => ({ ...prev, isOnline: true }));
    };

    const handleOffline = () => {
      setState(prev => ({ ...prev, isOnline: false }));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Check service worker status
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(registration => {
        setState(prev => ({ ...prev, isServiceWorkerActive: !!registration }));
      });
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const updateState = useCallback((updates) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  const sendSafeStatus = useCallback(async (userData) => {
    updateState({ isSending: true, messageStatus: 'sending' });
    
    // Simulate API call with potential failure
    return new Promise((resolve) => {
      setTimeout(() => {
        const success = Math.random() > 0.2; // 80% success rate
        if (success) {
          updateState({ isSending: false, messageStatus: 'sent' });
          // Reset status after 3 seconds
          setTimeout(() => updateState({ messageStatus: null }), 3000);
        } else {
          updateState({ isSending: false, messageStatus: 'failed' });
          setTimeout(() => updateState({ messageStatus: null }), 5000);
        }
        resolve(success);
      }, 2000);
    });
  }, [updateState]);

  const sendHelpRequest = useCallback(async (userData) => {
    updateState({ isSending: true, messageStatus: 'sending' });
    
    return new Promise((resolve) => {
      setTimeout(() => {
        const success = Math.random() > 0.2; // 80% success rate
        if (success) {
          updateState({ isSending: false, messageStatus: 'sent' });
          setTimeout(() => updateState({ messageStatus: null }), 3000);
        } else {
          updateState({ isSending: false, messageStatus: 'failed' });
          setTimeout(() => updateState({ messageStatus: null }), 5000);
        }
        resolve(success);
      }, 2000);
    });
  }, [updateState]);

  const value = {
    state,
    setState: updateState,
    sendSafeStatus,
    sendHelpRequest
  };

  return (
    <EmergencyContext.Provider value={value}>
      {children}
    </EmergencyContext.Provider>
  );
};