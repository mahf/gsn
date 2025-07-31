import { useMemo } from 'react';

import { createPlateEditor } from '@udecode/plate-common/react';
import type { Value } from '@udecode/plate-common';

export interface UseCreateEditorProps {
  plugins?: any[];
  initialValue?: Value;
}

export function useCreateEditor({ plugins = [], initialValue }: UseCreateEditorProps) {
  return useMemo(() => {
    return createPlateEditor({
      plugins,
      value: initialValue,
    });
  }, [plugins, initialValue]);
}