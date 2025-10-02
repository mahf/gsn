'use client';

import type { Value } from 'platejs';

import { withProps } from '@udecode/cn';
import {
  BoldPlugin,
  CodePlugin,
  ItalicPlugin,
  StrikethroughPlugin,
  SubscriptPlugin,
  SuperscriptPlugin,
  UnderlinePlugin,
} from 'platejs/react';
import { BlockquotePlugin } from 'platejs/react';
import {
  CodeBlockPlugin,
  CodeLinePlugin,
  CodeSyntaxPlugin,
} from 'platejs/react';
import { CommentsPlugin } from 'platejs/react';
import { DatePlugin } from 'platejs/react';
import { EmojiInputPlugin } from 'platejs/react';
import { ExcalidrawPlugin } from 'platejs/react';
import { HEADING_KEYS } from 'platejs';
import { TocPlugin } from 'platejs/react';
import { HighlightPlugin } from 'platejs/react';
import { HorizontalRulePlugin } from 'platejs/react';
import { KbdPlugin } from 'platejs/react';
import { ColumnItemPlugin, ColumnPlugin } from 'platejs/react';
import { LinkPlugin } from 'platejs/react';
import {
  EquationPlugin,
  InlineEquationPlugin,
} from 'platejs/react';
import {
  AudioPlugin,
  FilePlugin,
  ImagePlugin,
  MediaEmbedPlugin,
  PlaceholderPlugin,
  VideoPlugin,
} from 'platejs/react';
import {
  MentionInputPlugin,
  MentionPlugin,
} from 'platejs/react';
import { SlashInputPlugin } from 'platejs/react';
import { SuggestionPlugin } from 'platejs/react';
import {
  TableCellHeaderPlugin,
  TableCellPlugin,
  TablePlugin,
  TableRowPlugin,
} from 'platejs/react';
import { TogglePlugin } from 'platejs/react';
import {
  type CreatePlateEditorOptions,
  ParagraphPlugin,
  PlateLeaf,
  usePlateEditor,
} from 'platejs/react';

import { editorPlugins } from '../plugins/editor-plugins';
import { FixedToolbarPlugin } from '../plugins/fixed-toolbar-plugin';
import { FloatingToolbarPlugin } from '../plugins/floating-toolbar-plugin';

// Import UI components
import { BlockquoteElement } from '../ui/blockquote-element';
import { CodeBlockElement } from '../ui/code-block-element';
import { CodeLeaf } from '../ui/code-leaf';
import { CodeLineElement } from '../ui/code-line-element';
import { CodeSyntaxLeaf } from '../ui/code-syntax-leaf';
import { ColumnElement } from '../ui/column-element';
import { ColumnGroupElement } from '../ui/column-group-element';
import { CommentLeaf } from '../ui/comment-leaf';
import { DateElement } from '../ui/date-element';
import { EmojiInputElement } from '../ui/emoji-input-element';
import { EquationElement } from '../ui/equation-element';
import { ExcalidrawElement } from '../ui/excalidraw-element';
import { HeadingElement } from '../ui/heading-element';
import { HighlightLeaf } from '../ui/highlight-leaf';
import { HrElement } from '../ui/hr-element';
import { ImageElement } from '../ui/image-element';
import { InlineEquationElement } from '../ui/inline-equation-element';
import { KbdLeaf } from '../ui/kbd-leaf';
import { LinkElement } from '../ui/link-element';
import { MediaAudioElement } from '../ui/media-audio-element';
import { MediaEmbedElement } from '../ui/media-embed-element';
import { MediaFileElement } from '../ui/media-file-element';
import { MediaPlaceholderElement } from '../ui/media-placeholder-element';
import { MediaVideoElement } from '../ui/media-video-element';
import { MentionElement } from '../ui/mention-element';
import { MentionInputElement } from '../ui/mention-input-element';
import { ParagraphElement } from '../ui/paragraph-element';
import { withPlaceholders } from '../ui/placeholder';
import { SlashInputElement } from '../ui/slash-input-element';
import { SuggestionLeaf } from '../ui/suggestion-leaf';
import {
  TableCellElement,
  TableCellHeaderElement,
} from '../ui/table-cell-element';
import { TableElement } from '../ui/table-element';
import { TableRowElement } from '../ui/table-row-element';
import { TocElement } from '../ui/toc-element';
import { ToggleElement } from '../ui/toggle-element';

export const viewComponents = {
  [AudioPlugin.key]: MediaAudioElement,
  [BlockquotePlugin.key]: BlockquoteElement,
  [BoldPlugin.key]: withProps(PlateLeaf, { as: 'strong' }),
  [CodeBlockPlugin.key]: CodeBlockElement,
  [CodeLinePlugin.key]: CodeLineElement,
  [CodePlugin.key]: CodeLeaf,
  [CodeSyntaxPlugin.key]: CodeSyntaxLeaf,
  [ColumnItemPlugin.key]: ColumnElement,
  [ColumnPlugin.key]: ColumnGroupElement,
  [CommentsPlugin.key]: CommentLeaf,
  [DatePlugin.key]: DateElement,
  [EquationPlugin.key]: EquationElement,
  [ExcalidrawPlugin.key]: ExcalidrawElement,
  [FilePlugin.key]: MediaFileElement,
  [HEADING_KEYS.h1]: withProps(HeadingElement, { variant: 'h1' }),
  [HEADING_KEYS.h2]: withProps(HeadingElement, { variant: 'h2' }),
  [HEADING_KEYS.h3]: withProps(HeadingElement, { variant: 'h3' }),
  [HEADING_KEYS.h4]: withProps(HeadingElement, { variant: 'h4' }),
  [HEADING_KEYS.h5]: withProps(HeadingElement, { variant: 'h5' }),
  [HEADING_KEYS.h6]: withProps(HeadingElement, { variant: 'h6' }),
  [HighlightPlugin.key]: HighlightLeaf,
  [HorizontalRulePlugin.key]: HrElement,
  [ImagePlugin.key]: ImageElement,
  [InlineEquationPlugin.key]: InlineEquationElement,
  [ItalicPlugin.key]: withProps(PlateLeaf, { as: 'em' }),
  [KbdPlugin.key]: KbdLeaf,
  [LinkPlugin.key]: LinkElement,
  [MediaEmbedPlugin.key]: MediaEmbedElement,
  [MentionPlugin.key]: MentionElement,
  [ParagraphPlugin.key]: ParagraphElement,
  [PlaceholderPlugin.key]: MediaPlaceholderElement,
  [StrikethroughPlugin.key]: withProps(PlateLeaf, { as: 's' }),
  [SubscriptPlugin.key]: withProps(PlateLeaf, { as: 'sub' }),
  [SuggestionPlugin.key]: SuggestionLeaf,
  [SuperscriptPlugin.key]: withProps(PlateLeaf, { as: 'sup' }),
  [TableCellHeaderPlugin.key]: TableCellHeaderElement,
  [TableCellPlugin.key]: TableCellElement,
  [TablePlugin.key]: TableElement,
  [TableRowPlugin.key]: TableRowElement,
  [TocPlugin.key]: TocElement,
  [TogglePlugin.key]: ToggleElement,
  [UnderlinePlugin.key]: withProps(PlateLeaf, { as: 'u' }),
  [VideoPlugin.key]: MediaVideoElement,
};

export const editorComponents = {
  ...viewComponents,
  [EmojiInputPlugin.key]: EmojiInputElement,
  [MentionInputPlugin.key]: MentionInputElement,
  [SlashInputPlugin.key]: SlashInputElement,
};

export const useCreateEditor = (
  {
    components,
    override,
    readOnly,
    ...options
  }: {
    components?: Record<string, any>;
    plugins?: any[];
    readOnly?: boolean;
  } & Omit<CreatePlateEditorOptions, 'plugins'> = {},
  deps: any[] = []
) => {
  return usePlateEditor<Value>(
    {
      override: {
        components: {
          ...(readOnly ? viewComponents : editorComponents),
          ...components,
        },
        ...override,
      },
      plugins: [
        ...editorPlugins,
        FixedToolbarPlugin,
        FloatingToolbarPlugin,
      ],
      ...options,
    },
    deps
  );
};