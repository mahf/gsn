'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePlateEditorState } from '@platejs/react';
import { useFormatting } from '../../hooks/use-formatting';
import { cn } from '../../lib/utils';

export interface FloatingToolbarProps {
  className?: string;
  children?: React.ReactNode;
  placement?: 'top' | 'bottom' | 'auto';
  offset?: number;
  showWhenEmpty?: boolean;
  hideDelay?: number;
  showDelay?: number;
  portal?: boolean;
  portalContainer?: Element;
}

export interface FloatingToolbarButtonProps {
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  tooltip?: string;
  className?: string;
}

/**
 * Floating toolbar button component
 */
export function FloatingToolbarButton({
  onClick,
  active = false,
  disabled = false,
  children,
  tooltip,
  className,
}: FloatingToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={tooltip}
      className={cn(
        'flex items-center justify-center w-8 h-8 rounded border border-gray-300 bg-white hover:bg-gray-50 transition-colors',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        active && 'bg-blue-100 border-blue-300 text-blue-700',
        className
      )}
    >
      {children}
    </button>
  );
}

/**
 * Floating toolbar separator
 */
export function FloatingToolbarSeparator({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'w-px h-6 bg-gray-300',
        className
      )}
    />
  );
}

/**
 * Default floating toolbar with common formatting buttons
 */
export function DefaultFloatingToolbar() {
  const {
    toggleBold,
    toggleItalic,
    toggleUnderline,
    toggleStrikethrough,
    toggleCode,
    isBold,
    isItalic,
    isUnderline,
    isStrikethrough,
    isCode,
  } = useFormatting();

  return (
    <div className="flex items-center gap-1 p-1">
      <FloatingToolbarButton
        onClick={toggleBold}
        active={isBold}
        tooltip="Bold (Ctrl+B)"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M5 3v14h5.5c2.5 0 4.5-2 4.5-4.5 0-1.5-.8-2.8-2-3.5 1.2-.7 2-2 2-3.5C15 3 13 1 10.5 1H5v2zm2 2h3.5c1.4 0 2.5 1.1 2.5 2.5S11.9 10 10.5 10H7V5zm0 7h4c1.7 0 3 1.3 3 3s-1.3 3-3 3H7v-6z"/>
        </svg>
      </FloatingToolbarButton>
      
      <FloatingToolbarButton
        onClick={toggleItalic}
        active={isItalic}
        tooltip="Italic (Ctrl+I)"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M8 1h8v2h-2.5l-3 12H13v2H5v-2h2.5l3-12H8V1z"/>
        </svg>
      </FloatingToolbarButton>
      
      <FloatingToolbarButton
        onClick={toggleUnderline}
        active={isUnderline}
        tooltip="Underline (Ctrl+U)"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M4 18h12v2H4v-2zM6 2v8c0 2.2 1.8 4 4 4s4-1.8 4-4V2h2v8c0 3.3-2.7 6-6 6s-6-2.7-6-6V2h2z"/>
        </svg>
      </FloatingToolbarButton>
      
      <FloatingToolbarButton
        onClick={toggleStrikethrough}
        active={isStrikethrough}
        tooltip="Strikethrough"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M2 10h16v2H2v-2zm3-6h10v2H5V4zm0 12h10v-2H5v2z"/>
        </svg>
      </FloatingToolbarButton>
      
      <FloatingToolbarSeparator />
      
      <FloatingToolbarButton
        onClick={toggleCode}
        active={isCode}
        tooltip="Code (Ctrl+E)"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M6.5 8L4 10.5 6.5 13l1-1L5.5 10.5 7.5 9l-1-1zm7 0l-1 1 2 1.5L12.5 12l1 1L16 10.5 13.5 8z"/>
        </svg>
      </FloatingToolbarButton>
    </div>
  );
}

/**
 * Main floating toolbar component
 */
export function FloatingToolbar({
  className,
  children,
  placement = 'auto',
  offset = 8,
  showWhenEmpty = false,
  hideDelay = 200,
  showDelay = 0,
  portal = true,
  portalContainer,
}: FloatingToolbarProps) {
  const editor = usePlateEditorState();
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const showTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Calculate toolbar position
  const calculatePosition = useCallback(() => {
    if (!editor || !toolbarRef.current) return;

    const selection = editor.selection;
    if (!selection) return;

    // Get the DOM range for the selection
    const domSelection = window.getSelection();
    if (!domSelection || domSelection.rangeCount === 0) return;

    const range = domSelection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    const toolbarRect = toolbarRef.current.getBoundingClientRect();
    
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    
    let top = rect.top - toolbarRect.height - offset;
    let left = rect.left + (rect.width - toolbarRect.width) / 2;
    
    // Auto placement logic
    if (placement === 'auto') {
      // If toolbar would be above viewport, place it below
      if (top < 0) {
        top = rect.bottom + offset;
      }
      // If toolbar would be below viewport, place it above
      else if (top + toolbarRect.height > viewportHeight) {
        top = rect.top - toolbarRect.height - offset;
      }
    } else if (placement === 'bottom') {
      top = rect.bottom + offset;
    }
    
    // Ensure toolbar stays within horizontal viewport
    if (left < 0) {
      left = 8;
    } else if (left + toolbarRect.width > viewportWidth) {
      left = viewportWidth - toolbarRect.width - 8;
    }
    
    setPosition({ top, left });
  }, [editor, placement, offset]);

  // Show/hide toolbar based on selection
  const updateVisibility = useCallback(() => {
    if (!editor) return;

    const selection = editor.selection;
    const hasSelection = selection && !editor.selection?.isCollapsed;
    const shouldShow = hasSelection || showWhenEmpty;

    // Clear existing timeouts
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
    if (showTimeoutRef.current) {
      clearTimeout(showTimeoutRef.current);
      showTimeoutRef.current = null;
    }

    if (shouldShow) {
      if (showDelay > 0) {
        showTimeoutRef.current = setTimeout(() => {
          setIsVisible(true);
          calculatePosition();
        }, showDelay);
      } else {
        setIsVisible(true);
        calculatePosition();
      }
    } else {
      if (hideDelay > 0) {
        hideTimeoutRef.current = setTimeout(() => {
          setIsVisible(false);
        }, hideDelay);
      } else {
        setIsVisible(false);
      }
    }
  }, [editor, showWhenEmpty, hideDelay, showDelay, calculatePosition]);

  // Listen to editor selection changes
  useEffect(() => {
    if (!editor) return;

    const handleSelectionChange = () => {
      updateVisibility();
    };

    // TODO: Add proper Plate editor selection change listener
    // This is a placeholder - actual implementation would depend on Plate's API
    document.addEventListener('selectionchange', handleSelectionChange);

    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
      
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
      if (showTimeoutRef.current) {
        clearTimeout(showTimeoutRef.current);
      }
    };
  }, [editor, updateVisibility]);

  // Update position on scroll/resize
  useEffect(() => {
    if (!isVisible) return;

    const handleUpdate = () => {
      calculatePosition();
    };

    window.addEventListener('scroll', handleUpdate, true);
    window.addEventListener('resize', handleUpdate);

    return () => {
      window.removeEventListener('scroll', handleUpdate, true);
      window.removeEventListener('resize', handleUpdate);
    };
  }, [isVisible, calculatePosition]);

  if (!isVisible) return null;

  const toolbarElement = (
    <div
      ref={toolbarRef}
      className={cn(
        'fixed z-50 bg-white border border-gray-300 rounded-lg shadow-lg',
        'animate-in fade-in-0 zoom-in-95 duration-200',
        className
      )}
      style={{
        top: position.top,
        left: position.left,
      }}
      onMouseDown={(e) => {
        // Prevent toolbar from stealing focus from editor
        e.preventDefault();
      }}
    >
      {children || <DefaultFloatingToolbar />}
    </div>
  );

  if (portal) {
    const container = portalContainer || document.body;
    return createPortal(toolbarElement, container);
  }

  return toolbarElement;
}

// Export default toolbar for convenience
export default FloatingToolbar;