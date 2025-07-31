import { AIPlugin } from '@udecode/plate-ai/react';
import { AlignPlugin } from '@udecode/plate-alignment/react';
import { AutoformatPlugin } from '@udecode/plate-autoformat/react';
import { BasicElementsPlugin } from '@udecode/plate-basic-elements/react';
import { BasicMarksPlugin } from '@udecode/plate-basic-marks/react';
import { BlockquotePlugin } from '@udecode/plate-block-quote/react';
import { CodeBlockPlugin } from '@udecode/plate-code-block/react';
import { CommentsPlugin } from '@udecode/plate-comments/react';
import { DndPlugin } from '@udecode/plate-dnd/react';
import { EmojiPlugin } from '@udecode/plate-emoji/react';
import { EquationPlugin } from '@udecode/plate-math/react';
import { ExitBreakPlugin } from '@udecode/plate-break/react';
import { HeadingPlugin } from '@udecode/plate-heading/react';
import { HighlightPlugin } from '@udecode/plate-highlight/react';
import { HorizontalRulePlugin } from '@udecode/plate-horizontal-rule/react';
import { IndentListPlugin } from '@udecode/plate-indent-list/react';
import { IndentPlugin } from '@udecode/plate-indent/react';
import { LineHeightPlugin } from '@udecode/plate-line-height/react';
import { LinkPlugin } from '@udecode/plate-link/react';
import { ListPlugin } from '@udecode/plate-list/react';
import { MarkdownPlugin } from '@udecode/plate-markdown/react';
import { MediaPlugin } from '@udecode/plate-media/react';
import { MentionPlugin } from '@udecode/plate-mention/react';
import { ResetNodePlugin } from '@udecode/plate-reset-node/react';
import { SingleLinePlugin } from '@udecode/plate-single-line/react';
import { SoftBreakPlugin } from '@udecode/plate-break/react';
import { SuggestionPlugin } from '@udecode/plate-suggestion/react';
import { TabbablePlugin } from '@udecode/plate-tabbable/react';
import { TablePlugin } from '@udecode/plate-table/react';
import { TocPlugin } from '@udecode/plate-toc/react';
import { TogglePlugin } from '@udecode/plate-toggle/react';
import { ParagraphPlugin } from '@udecode/plate-paragraph/react';

// Basic plugins configuration
export const basicNodesPlugins = [
  BasicElementsPlugin,
  BasicMarksPlugin,
  BlockquotePlugin,
  CodeBlockPlugin,
  HeadingPlugin,
  HorizontalRulePlugin,
  ListPlugin,
  ParagraphPlugin,
];

// Formatting plugins
export const formattingPlugins = [
  AlignPlugin,
  IndentPlugin,
  IndentListPlugin,
  LineHeightPlugin,
  LinkPlugin,
  TogglePlugin,
];

// Advanced features
export const advancedPlugins = [
  AIPlugin,
  CommentsPlugin,
  DndPlugin,
  EmojiPlugin,
  EquationPlugin,
  MediaPlugin,
  MentionPlugin,
  SuggestionPlugin,
  TablePlugin,
  TocPlugin,
];

// Utility plugins
export const utilityPlugins = [
  AutoformatPlugin,
  ExitBreakPlugin,
  MarkdownPlugin,
  ResetNodePlugin,
  SingleLinePlugin,
  SoftBreakPlugin,
  TabbablePlugin,
];

// Complete editor plugins
export const editorPlugins = [
  ...basicNodesPlugins,
  ...formattingPlugins,
  ...advancedPlugins,
  ...utilityPlugins,
];

// Classic editor plugins (minimal)
export const classicEditorPlugins = [
  BasicElementsPlugin,
  BasicMarksPlugin,
  BlockquotePlugin,
  CodeBlockPlugin,
  HeadingPlugin,
  ListPlugin,
  LinkPlugin,
  AutoformatPlugin,
  SoftBreakPlugin,
];

// Comment editor plugins
export const commentEditorPlugins = [
  ...classicEditorPlugins,
  CommentsPlugin,
  MentionPlugin,
  EmojiPlugin,
];

// Document editor plugins (full features)
export const documentEditorPlugins = [
  ...editorPlugins,
];

// Markdown editor plugins
export const markdownEditorPlugins = [
  ...classicEditorPlugins,
  MarkdownPlugin,
];