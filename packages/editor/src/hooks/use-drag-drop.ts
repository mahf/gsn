'use client';

import { useCallback, useState, useRef, useEffect } from 'react';
import { usePlateEditorState } from '@platejs/react';

export interface DragDropOptions {
  enableFileDrop?: boolean;
  enableTextDrop?: boolean;
  enableImageDrop?: boolean;
  enableBlockDrag?: boolean;
  acceptedFileTypes?: string[];
  maxFileSize?: number;
  onFileDrop?: (files: File[]) => void;
  onTextDrop?: (text: string) => void;
  onImageDrop?: (file: File) => void;
  onDragStart?: (event: DragEvent) => void;
  onDragEnd?: (event: DragEvent) => void;
  onDropError?: (error: Error) => void;
}

export interface DragDropState {
  isDragging: boolean;
  isDragOver: boolean;
  draggedElement: Element | null;
  dropTarget: Element | null;
}

export interface UseDragDropReturn {
  // Drag and drop state
  dragDropState: DragDropState;
  
  // Drag handlers
  handleDragStart: (event: DragEvent) => void;
  handleDragEnd: (event: DragEvent) => void;
  handleDragOver: (event: DragEvent) => void;
  handleDragEnter: (event: DragEvent) => void;
  handleDragLeave: (event: DragEvent) => void;
  handleDrop: (event: DragEvent) => void;
  
  // File upload utilities
  uploadFiles: (files: File[]) => Promise<void>;
  insertImage: (file: File) => Promise<void>;
  insertText: (text: string) => void;
  
  // Drag utilities
  setDraggable: (element: Element, draggable: boolean) => void;
  createDragImage: (element: Element) => HTMLElement;
  
  // Drop zone utilities
  isValidDrop: (event: DragEvent) => boolean;
  getDropPosition: (event: DragEvent) => { x: number; y: number };
}

/**
 * Hook for managing drag and drop functionality
 */
export function useDragDrop(options: DragDropOptions = {}): UseDragDropReturn {
  const {
    enableFileDrop = true,
    enableTextDrop = true,
    enableImageDrop = true,
    enableBlockDrag = true,
    acceptedFileTypes = ['image/*', 'text/*', '.pdf', '.doc', '.docx'],
    maxFileSize = 10 * 1024 * 1024, // 10MB
    onFileDrop,
    onTextDrop,
    onImageDrop,
    onDragStart,
    onDragEnd,
    onDropError,
  } = options;

  const editor = usePlateEditorState();
  const dragCounterRef = useRef(0);
  
  const [dragDropState, setDragDropState] = useState<DragDropState>({
    isDragging: false,
    isDragOver: false,
    draggedElement: null,
    dropTarget: null,
  });

  // Handle drag start
  const handleDragStart = useCallback((event: DragEvent) => {
    if (!enableBlockDrag) return;
    
    const target = event.target as Element;
    
    setDragDropState(prev => ({
      ...prev,
      isDragging: true,
      draggedElement: target,
    }));
    
    // Set drag data
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      
      // Store element data
      const elementData = {
        type: 'editor-element',
        elementType: target.getAttribute('data-slate-node'),
        content: target.textContent || '',
      };
      
      event.dataTransfer.setData('application/json', JSON.stringify(elementData));
      event.dataTransfer.setData('text/plain', target.textContent || '');
      
      // Create custom drag image
      const dragImage = createDragImage(target);
      event.dataTransfer.setDragImage(dragImage, 0, 0);
    }
    
    onDragStart?.(event);
  }, [enableBlockDrag, onDragStart]);

  // Handle drag end
  const handleDragEnd = useCallback((event: DragEvent) => {
    setDragDropState(prev => ({
      ...prev,
      isDragging: false,
      draggedElement: null,
      dropTarget: null,
    }));
    
    dragCounterRef.current = 0;
    
    onDragEnd?.(event);
  }, [onDragEnd]);

  // Handle drag over
  const handleDragOver = useCallback((event: DragEvent) => {
    event.preventDefault();
    
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy';
    }
  }, []);

  // Handle drag enter
  const handleDragEnter = useCallback((event: DragEvent) => {
    event.preventDefault();
    
    dragCounterRef.current++;
    
    if (dragCounterRef.current === 1) {
      setDragDropState(prev => ({
        ...prev,
        isDragOver: true,
        dropTarget: event.target as Element,
      }));
    }
  }, []);

  // Handle drag leave
  const handleDragLeave = useCallback((event: DragEvent) => {
    event.preventDefault();
    
    dragCounterRef.current--;
    
    if (dragCounterRef.current === 0) {
      setDragDropState(prev => ({
        ...prev,
        isDragOver: false,
        dropTarget: null,
      }));
    }
  }, []);

  // Handle drop
  const handleDrop = useCallback(async (event: DragEvent) => {
    event.preventDefault();
    
    dragCounterRef.current = 0;
    
    setDragDropState(prev => ({
      ...prev,
      isDragOver: false,
      dropTarget: null,
    }));
    
    if (!event.dataTransfer) return;
    
    try {
      // Handle file drops
      if (enableFileDrop && event.dataTransfer.files.length > 0) {
        const files = Array.from(event.dataTransfer.files);
        await uploadFiles(files);
        return;
      }
      
      // Handle text drops
      if (enableTextDrop) {
        const text = event.dataTransfer.getData('text/plain');
        if (text) {
          insertText(text);
          onTextDrop?.(text);
          return;
        }
      }
      
      // Handle HTML drops
      const html = event.dataTransfer.getData('text/html');
      if (html && editor) {
        editor.insertHtml(html);
        return;
      }
      
      // Handle JSON data (internal drag and drop)
      const jsonData = event.dataTransfer.getData('application/json');
      if (jsonData) {
        const data = JSON.parse(jsonData);
        if (data.type === 'editor-element') {
          // Handle internal element movement
          insertText(data.content);
        }
      }
      
    } catch (error) {
      console.error('Drop failed:', error);
      onDropError?.(error as Error);
    }
  }, [enableFileDrop, enableTextDrop, editor, onTextDrop, onDropError]);

  // Upload files
  const uploadFiles = useCallback(async (files: File[]) => {
    if (!enableFileDrop) return;
    
    const validFiles = files.filter(file => {
      // Check file size
      if (file.size > maxFileSize) {
        console.warn(`File ${file.name} is too large (${file.size} bytes)`);
        return false;
      }
      
      // Check file type
      const isValidType = acceptedFileTypes.some(type => {
        if (type.endsWith('/*')) {
          return file.type.startsWith(type.slice(0, -1));
        }
        return file.type === type || file.name.endsWith(type);
      });
      
      if (!isValidType) {
        console.warn(`File ${file.name} has unsupported type (${file.type})`);
        return false;
      }
      
      return true;
    });
    
    if (validFiles.length === 0) return;
    
    // Handle image files
    const imageFiles = validFiles.filter(file => file.type.startsWith('image/'));
    for (const imageFile of imageFiles) {
      if (enableImageDrop) {
        await insertImage(imageFile);
        onImageDrop?.(imageFile);
      }
    }
    
    // Handle other files
    const otherFiles = validFiles.filter(file => !file.type.startsWith('image/'));
    if (otherFiles.length > 0) {
      onFileDrop?.(otherFiles);
    }
  }, [enableFileDrop, enableImageDrop, maxFileSize, acceptedFileTypes, onFileDrop, onImageDrop]);

  // Insert image
  const insertImage = useCallback(async (file: File) => {
    if (!editor || !file.type.startsWith('image/')) return;
    
    try {
      // Create object URL for preview
      const url = URL.createObjectURL(file);
      
      // Insert image node
      editor.insertNode({
        type: 'image',
        url,
        alt: file.name,
        width: null,
        height: null,
        children: [{ text: '' }],
      });
      
      // TODO: Upload file to server and update URL
      // This would typically involve calling an upload API
      
    } catch (error) {
      console.error('Failed to insert image:', error);
      onDropError?.(error as Error);
    }
  }, [editor, onDropError]);

  // Insert text
  const insertText = useCallback((text: string) => {
    if (!editor) return;
    
    editor.insertText(text);
  }, [editor]);

  // Set element draggable
  const setDraggable = useCallback((element: Element, draggable: boolean) => {
    if (element instanceof HTMLElement) {
      element.draggable = draggable;
      
      if (draggable) {
        element.addEventListener('dragstart', handleDragStart as EventListener);
        element.addEventListener('dragend', handleDragEnd as EventListener);
      } else {
        element.removeEventListener('dragstart', handleDragStart as EventListener);
        element.removeEventListener('dragend', handleDragEnd as EventListener);
      }
    }
  }, [handleDragStart, handleDragEnd]);

  // Create drag image
  const createDragImage = useCallback((element: Element) => {
    const dragImage = element.cloneNode(true) as HTMLElement;
    
    // Style the drag image
    dragImage.style.position = 'absolute';
    dragImage.style.top = '-1000px';
    dragImage.style.left = '-1000px';
    dragImage.style.opacity = '0.8';
    dragImage.style.transform = 'rotate(5deg)';
    dragImage.style.pointerEvents = 'none';
    
    // Add to document temporarily
    document.body.appendChild(dragImage);
    
    // Remove after drag
    setTimeout(() => {
      if (dragImage.parentNode) {
        dragImage.parentNode.removeChild(dragImage);
      }
    }, 0);
    
    return dragImage;
  }, []);

  // Check if drop is valid
  const isValidDrop = useCallback((event: DragEvent) => {
    if (!event.dataTransfer) return false;
    
    // Check for files
    if (enableFileDrop && event.dataTransfer.files.length > 0) {
      return true;
    }
    
    // Check for text
    if (enableTextDrop && event.dataTransfer.types.includes('text/plain')) {
      return true;
    }
    
    // Check for HTML
    if (event.dataTransfer.types.includes('text/html')) {
      return true;
    }
    
    // Check for JSON data
    if (event.dataTransfer.types.includes('application/json')) {
      return true;
    }
    
    return false;
  }, [enableFileDrop, enableTextDrop]);

  // Get drop position
  const getDropPosition = useCallback((event: DragEvent) => {
    return {
      x: event.clientX,
      y: event.clientY,
    };
  }, []);

  // Setup global drag and drop listeners
  useEffect(() => {
    const handleGlobalDragOver = (event: DragEvent) => {
      if (isValidDrop(event)) {
        event.preventDefault();
      }
    };
    
    const handleGlobalDrop = (event: DragEvent) => {
      if (isValidDrop(event)) {
        event.preventDefault();
      }
    };
    
    document.addEventListener('dragover', handleGlobalDragOver);
    document.addEventListener('drop', handleGlobalDrop);
    
    return () => {
      document.removeEventListener('dragover', handleGlobalDragOver);
      document.removeEventListener('drop', handleGlobalDrop);
    };
  }, [isValidDrop]);

  return {
    // Drag and drop state
    dragDropState,
    
    // Drag handlers
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDragEnter,
    handleDragLeave,
    handleDrop,
    
    // File upload utilities
    uploadFiles,
    insertImage,
    insertText,
    
    // Drag utilities
    setDraggable,
    createDragImage,
    
    // Drop zone utilities
    isValidDrop,
    getDropPosition,
  };
}

/**
 * Hook for simple file drop functionality
 */
export function useFileDrop(options: Pick<DragDropOptions, 'acceptedFileTypes' | 'maxFileSize' | 'onFileDrop' | 'onDropError'> = {}) {
  const dragDrop = useDragDrop({
    enableFileDrop: true,
    enableTextDrop: false,
    enableImageDrop: false,
    enableBlockDrag: false,
    ...options,
  });
  
  return {
    isDragOver: dragDrop.dragDropState.isDragOver,
    handleDragOver: dragDrop.handleDragOver,
    handleDragEnter: dragDrop.handleDragEnter,
    handleDragLeave: dragDrop.handleDragLeave,
    handleDrop: dragDrop.handleDrop,
    uploadFiles: dragDrop.uploadFiles,
  };
}

/**
 * Hook for image drop functionality
 */
export function useImageDrop(options: Pick<DragDropOptions, 'maxFileSize' | 'onImageDrop' | 'onDropError'> = {}) {
  const dragDrop = useDragDrop({
    enableFileDrop: false,
    enableTextDrop: false,
    enableImageDrop: true,
    enableBlockDrag: false,
    acceptedFileTypes: ['image/*'],
    ...options,
  });
  
  return {
    isDragOver: dragDrop.dragDropState.isDragOver,
    handleDragOver: dragDrop.handleDragOver,
    handleDragEnter: dragDrop.handleDragEnter,
    handleDragLeave: dragDrop.handleDragLeave,
    handleDrop: dragDrop.handleDrop,
    insertImage: dragDrop.insertImage,
  };
}