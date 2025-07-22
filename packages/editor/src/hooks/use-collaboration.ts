'use client';

import { useCallback, useState, useEffect, useRef } from 'react';
import { usePlateEditorState } from '@platejs/react';

export interface User {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
  color: string;
  cursor?: {
    x: number;
    y: number;
    selection?: any;
  };
  isOnline: boolean;
  lastSeen?: Date;
}

export interface CollaborationOptions {
  roomId?: string;
  userId?: string;
  userName?: string;
  userColor?: string;
  enableCursors?: boolean;
  enablePresence?: boolean;
  enableComments?: boolean;
  enableChat?: boolean;
  autoSave?: boolean;
  autoSaveInterval?: number;
  onUserJoin?: (user: User) => void;
  onUserLeave?: (user: User) => void;
  onUserUpdate?: (user: User) => void;
  onSyncError?: (error: Error) => void;
  onConnectionChange?: (connected: boolean) => void;
}

export interface CollaborationState {
  isConnected: boolean;
  isConnecting: boolean;
  users: User[];
  currentUser: User | null;
  roomId: string | null;
  lastSyncTime: Date | null;
  syncStatus: 'idle' | 'syncing' | 'error';
}

export interface UseCollaborationReturn {
  // Collaboration state
  collaborationState: CollaborationState;
  
  // Connection management
  connect: (roomId: string) => Promise<void>;
  disconnect: () => void;
  reconnect: () => Promise<void>;
  
  // User management
  updateUser: (updates: Partial<User>) => void;
  setUserCursor: (x: number, y: number, selection?: any) => void;
  
  // Presence
  broadcastPresence: (data: any) => void;
  
  // Sync operations
  syncDocument: () => Promise<void>;
  saveDocument: () => Promise<void>;
  
  // Utilities
  getUserById: (id: string) => User | undefined;
  getOnlineUsers: () => User[];
  isUserOnline: (id: string) => boolean;
}

/**
 * Hook for managing real-time collaboration
 */
export function useCollaboration(options: CollaborationOptions = {}): UseCollaborationReturn {
  const {
    roomId: initialRoomId,
    userId = generateUserId(),
    userName = 'Anonymous',
    userColor = generateUserColor(),
    enableCursors = true,
    enablePresence = true,
    enableComments = true,
    enableChat = false,
    autoSave = true,
    autoSaveInterval = 5000,
    onUserJoin,
    onUserLeave,
    onUserUpdate,
    onSyncError,
    onConnectionChange,
  } = options;

  const editor = usePlateEditorState();
  const wsRef = useRef<WebSocket | null>(null);
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectTimerRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  
  const [collaborationState, setCollaborationState] = useState<CollaborationState>({
    isConnected: false,
    isConnecting: false,
    users: [],
    currentUser: null,
    roomId: initialRoomId || null,
    lastSyncTime: null,
    syncStatus: 'idle',
  });

  // Generate current user
  const currentUser: User = {
    id: userId,
    name: userName,
    color: userColor,
    isOnline: true,
  };

  // Connect to collaboration server
  const connect = useCallback(async (roomId: string) => {
    if (collaborationState.isConnected || collaborationState.isConnecting) {
      return;
    }
    
    setCollaborationState(prev => ({
      ...prev,
      isConnecting: true,
      roomId,
    }));
    
    try {
      // TODO: Replace with actual WebSocket URL
      const wsUrl = `ws://localhost:3001/collaboration/${roomId}`;
      const ws = new WebSocket(wsUrl);
      
      ws.onopen = () => {
        console.log('Connected to collaboration server');
        
        setCollaborationState(prev => ({
          ...prev,
          isConnected: true,
          isConnecting: false,
          currentUser,
        }));
        
        // Send user join message
        ws.send(JSON.stringify({
          type: 'user-join',
          user: currentUser,
        }));
        
        reconnectAttemptsRef.current = 0;
        onConnectionChange?.(true);
      };
      
      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          handleCollaborationMessage(message);
        } catch (error) {
          console.error('Failed to parse collaboration message:', error);
        }
      };
      
      ws.onclose = () => {
        console.log('Disconnected from collaboration server');
        
        setCollaborationState(prev => ({
          ...prev,
          isConnected: false,
          isConnecting: false,
        }));
        
        onConnectionChange?.(false);
        
        // Attempt to reconnect
        if (reconnectAttemptsRef.current < 5) {
          reconnectAttemptsRef.current++;
          const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000);
          
          reconnectTimerRef.current = setTimeout(() => {
            reconnect();
          }, delay);
        }
      };
      
      ws.onerror = (error) => {
        console.error('Collaboration WebSocket error:', error);
        onSyncError?.(new Error('WebSocket connection failed'));
      };
      
      wsRef.current = ws;
      
    } catch (error) {
      console.error('Failed to connect to collaboration server:', error);
      
      setCollaborationState(prev => ({
        ...prev,
        isConnecting: false,
      }));
      
      onSyncError?.(error as Error);
    }
  }, [collaborationState.isConnected, collaborationState.isConnecting, currentUser, onConnectionChange, onSyncError]);

  // Disconnect from collaboration server
  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    
    if (autoSaveTimerRef.current) {
      clearInterval(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    
    setCollaborationState(prev => ({
      ...prev,
      isConnected: false,
      isConnecting: false,
      users: [],
      currentUser: null,
    }));
  }, []);

  // Reconnect to collaboration server
  const reconnect = useCallback(async () => {
    if (collaborationState.roomId) {
      await connect(collaborationState.roomId);
    }
  }, [collaborationState.roomId, connect]);

  // Handle collaboration messages
  const handleCollaborationMessage = useCallback((message: any) => {
    switch (message.type) {
      case 'user-join':
        setCollaborationState(prev => ({
          ...prev,
          users: [...prev.users.filter(u => u.id !== message.user.id), message.user],
        }));
        onUserJoin?.(message.user);
        break;
        
      case 'user-leave':
        setCollaborationState(prev => ({
          ...prev,
          users: prev.users.filter(u => u.id !== message.userId),
        }));
        const leavingUser = collaborationState.users.find(u => u.id === message.userId);
        if (leavingUser) {
          onUserLeave?.(leavingUser);
        }
        break;
        
      case 'user-update':
        setCollaborationState(prev => ({
          ...prev,
          users: prev.users.map(u => 
            u.id === message.user.id ? { ...u, ...message.user } : u
          ),
        }));
        onUserUpdate?.(message.user);
        break;
        
      case 'cursor-update':
        if (enableCursors) {
          setCollaborationState(prev => ({
            ...prev,
            users: prev.users.map(u => 
              u.id === message.userId 
                ? { ...u, cursor: message.cursor }
                : u
            ),
          }));
        }
        break;
        
      case 'document-update':
        if (editor && message.operations) {
          // Apply remote operations to the editor
          // TODO: Implement operational transformation
          console.log('Received document update:', message.operations);
        }
        break;
        
      case 'presence-update':
        if (enablePresence) {
          // Handle presence updates
          console.log('Received presence update:', message.data);
        }
        break;
        
      case 'sync-complete':
        setCollaborationState(prev => ({
          ...prev,
          lastSyncTime: new Date(),
          syncStatus: 'idle',
        }));
        break;
        
      case 'sync-error':
        setCollaborationState(prev => ({
          ...prev,
          syncStatus: 'error',
        }));
        onSyncError?.(new Error(message.error));
        break;
        
      default:
        console.log('Unknown collaboration message type:', message.type);
    }
  }, [editor, enableCursors, enablePresence, collaborationState.users, onUserJoin, onUserLeave, onUserUpdate, onSyncError]);

  // Update user information
  const updateUser = useCallback((updates: Partial<User>) => {
    if (!wsRef.current || !collaborationState.isConnected) return;
    
    const updatedUser = { ...currentUser, ...updates };
    
    wsRef.current.send(JSON.stringify({
      type: 'user-update',
      user: updatedUser,
    }));
  }, [collaborationState.isConnected, currentUser]);

  // Set user cursor position
  const setUserCursor = useCallback((x: number, y: number, selection?: any) => {
    if (!wsRef.current || !collaborationState.isConnected || !enableCursors) return;
    
    wsRef.current.send(JSON.stringify({
      type: 'cursor-update',
      cursor: { x, y, selection },
    }));
  }, [collaborationState.isConnected, enableCursors]);

  // Broadcast presence data
  const broadcastPresence = useCallback((data: any) => {
    if (!wsRef.current || !collaborationState.isConnected || !enablePresence) return;
    
    wsRef.current.send(JSON.stringify({
      type: 'presence-update',
      data,
    }));
  }, [collaborationState.isConnected, enablePresence]);

  // Sync document
  const syncDocument = useCallback(async () => {
    if (!wsRef.current || !collaborationState.isConnected || !editor) return;
    
    setCollaborationState(prev => ({
      ...prev,
      syncStatus: 'syncing',
    }));
    
    try {
      const content = editor.children;
      
      wsRef.current.send(JSON.stringify({
        type: 'document-sync',
        content,
        timestamp: new Date().toISOString(),
      }));
      
    } catch (error) {
      console.error('Failed to sync document:', error);
      
      setCollaborationState(prev => ({
        ...prev,
        syncStatus: 'error',
      }));
      
      onSyncError?.(error as Error);
    }
  }, [collaborationState.isConnected, editor, onSyncError]);

  // Save document
  const saveDocument = useCallback(async () => {
    if (!editor) return;
    
    try {
      const content = editor.children;
      
      // TODO: Implement actual save to server
      console.log('Saving document:', content);
      
      setCollaborationState(prev => ({
        ...prev,
        lastSyncTime: new Date(),
      }));
      
    } catch (error) {
      console.error('Failed to save document:', error);
      onSyncError?.(error as Error);
    }
  }, [editor, onSyncError]);

  // Get user by ID
  const getUserById = useCallback((id: string) => {
    return collaborationState.users.find(user => user.id === id);
  }, [collaborationState.users]);

  // Get online users
  const getOnlineUsers = useCallback(() => {
    return collaborationState.users.filter(user => user.isOnline);
  }, [collaborationState.users]);

  // Check if user is online
  const isUserOnline = useCallback((id: string) => {
    const user = getUserById(id);
    return user?.isOnline ?? false;
  }, [getUserById]);

  // Setup auto-save
  useEffect(() => {
    if (autoSave && collaborationState.isConnected) {
      autoSaveTimerRef.current = setInterval(() => {
        saveDocument();
      }, autoSaveInterval);
      
      return () => {
        if (autoSaveTimerRef.current) {
          clearInterval(autoSaveTimerRef.current);
        }
      };
    }
  }, [autoSave, collaborationState.isConnected, autoSaveInterval, saveDocument]);

  // Setup editor change listener for real-time sync
  useEffect(() => {
    if (!editor || !collaborationState.isConnected) return;
    
    const handleEditorChange = () => {
      // TODO: Implement operational transformation
      // This would send incremental changes to other users
      console.log('Editor changed, should sync operations');
    };
    
    // TODO: Add editor change listener
    // editor.onChange(handleEditorChange);
    
    return () => {
      // TODO: Remove editor change listener
    };
  }, [editor, collaborationState.isConnected]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    // Collaboration state
    collaborationState,
    
    // Connection management
    connect,
    disconnect,
    reconnect,
    
    // User management
    updateUser,
    setUserCursor,
    
    // Presence
    broadcastPresence,
    
    // Sync operations
    syncDocument,
    saveDocument,
    
    // Utilities
    getUserById,
    getOnlineUsers,
    isUserOnline,
  };
}

// Utility functions
function generateUserId(): string {
  return `user_${Math.random().toString(36).substr(2, 9)}`;
}

function generateUserColor(): string {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

/**
 * Hook for simple presence functionality
 */
export function usePresence(roomId?: string) {
  const collaboration = useCollaboration({
    roomId,
    enableCursors: true,
    enablePresence: true,
    enableComments: false,
    enableChat: false,
    autoSave: false,
  });
  
  return {
    isConnected: collaboration.collaborationState.isConnected,
    users: collaboration.collaborationState.users,
    currentUser: collaboration.collaborationState.currentUser,
    connect: collaboration.connect,
    disconnect: collaboration.disconnect,
    setUserCursor: collaboration.setUserCursor,
    broadcastPresence: collaboration.broadcastPresence,
    getOnlineUsers: collaboration.getOnlineUsers,
  };
}