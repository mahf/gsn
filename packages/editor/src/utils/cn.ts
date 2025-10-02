import { clsx, twMerge } from '@gsnjs/design';
import type { ClassValue } from 'clsx';

/**
 * Utility function to merge class names using clsx and tailwind-merge
 * This function combines clsx for conditional classes and tailwind-merge for Tailwind CSS class deduplication
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}