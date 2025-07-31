import React from 'react';

import { cn } from '@udecode/cn';
import { Plate } from '@udecode/plate-common/react';
import { useCreateEditor } from '../../hooks/use-create-editor';

export interface PlateEditorProps {
  className?: string;
  id?: string;
  initialValue?: any[];
  plugins?: any[];
  readOnly?: boolean;
  onChange?: (value: any[]) => void;
}

export function PlateEditor({
  className,
  id,
  initialValue,
  plugins,
  readOnly,
  onChange,
}: PlateEditorProps) {
  const editor = useCreateEditor({ plugins, initialValue });

  return (
    <Plate
      editor={editor}
      initialValue={initialValue}
      onChange={onChange}
      readOnly={readOnly}
    >
      <div className={cn('relative', className)}>
        {/* Editor content will be rendered here */}
      </div>
    </Plate>
  );
}