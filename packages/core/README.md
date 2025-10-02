# @gsnjs/core

> Core utilities and infrastructure for GSN.js ecosystem

## Overview

This package provides essential utilities and infrastructure that serve as the foundation for the GSN.js ecosystem. It contains commonly used libraries, version information, and default configurations.

**Note**: Graph-specific functionality (types, models, layout engines, hooks, and utilities) has been migrated to the `@gsnjs/graph` package for better modularity and maintainability.

## What's Included

### Utility Libraries
- **clsx**: Conditional CSS class names
- **lodash**: Utility functions for JavaScript
- **nanoid**: Unique ID generator
- **zod**: TypeScript-first schema validation
- **date-fns**: Modern JavaScript date utility library

### Core Infrastructure
- **VERSION**: Package version information
- **DEFAULT_LAYOUT_CONFIG**: Default layout configuration
- **DEFAULT_VIEW_CONFIG**: Default view configuration

## Installation

```bash
npm install @gsnjs/core
# or
yarn add @gsnjs/core
# or
pnpm add @gsnjs/core
```

## Usage

```typescript
import { 
  clsx, 
  lodash, 
  nanoid, 
  zod, 
  dateFns,
  VERSION,
  DEFAULT_LAYOUT_CONFIG,
  DEFAULT_VIEW_CONFIG 
} from '@gsnjs/core';

// Use utility libraries
const className = clsx('base', { active: true });
const uniqueId = nanoid();
const schema = zod.string();

// Access configuration
console.log('Version:', VERSION);
console.log('Default layout config:', DEFAULT_LAYOUT_CONFIG);
```

## Migration Notice

If you were previously using graph-related functionality from `@gsnjs/core`, please migrate to `@gsnjs/graph`:

```typescript
// Before (deprecated)
import { GraphModel, GraphLayoutEngine, GraphNode } from '@gsnjs/core';

// After (recommended)
import { GraphModel, GraphLayoutEngine, GraphNode } from '@gsnjs/graph';
```

## License

MIT