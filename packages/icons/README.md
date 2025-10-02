# @gsnjs/icons

统一图标系统，提供跨组件库的图标管理和使用方案。

## 特性

- 🎯 **统一接口**: 通过 `<AppSvgIcon name="type:name" />` 统一调用所有图标
- 📦 **按需加载**: 只打包实际使用的图标，优化产物体积
- 🔧 **类型安全**: 完整的 TypeScript 类型定义
- 🎨 **多种图标**: 支持 Lucide、自定义、App、Social 等多种图标类型
- ⚡ **高性能**: 基于 SVG Sprite 技术，减少网络请求

## 安装

```bash
pnpm add @gsnjs/icons
```

## 使用方法

### 基础用法

```tsx
import { AppSvgIcon } from '@gsnjs/icons';

// Lucide 图标
<AppSvgIcon name="lucide:home" size={24} />

// 自定义图标
<AppSvgIcon name="custom:logo" className="text-blue-500" />

// App 图标
<AppSvgIcon name="app:add" onClick={() => console.log('clicked')} />

// Social 图标
<AppSvgIcon name="social:github" size={20} />
```

### 属性说明

| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| name | string | - | 图标名称，格式为 "type:name" |
| size | number \| string | 16 | 图标大小 |
| className | string | - | 自定义类名 |
| color | string | - | 图标颜色 |
| onClick | () => void | - | 点击事件 |

### 图标类型

#### Lucide 图标
```tsx
<AppSvgIcon name="lucide:home" />
<AppSvgIcon name="lucide:user" />
<AppSvgIcon name="lucide:settings" />
```

#### 自定义图标
```tsx
<AppSvgIcon name="custom:logo" />
<AppSvgIcon name="custom:user" />
```

#### App 图标
```tsx
<AppSvgIcon name="app:add" />
<AppSvgIcon name="app:edit" />
<AppSvgIcon name="app:delete" />
```

#### Social 图标
```tsx
<AppSvgIcon name="social:github" />
```

## 工具函数

### 图标检查

```tsx
import { isIconExists, getAvailableIcons } from '@gsnjs/icons';

// 检查图标是否存在
if (isIconExists('lucide:home')) {
  // 图标存在
}

// 获取所有可用图标
const icons = getAvailableIcons();
console.log(icons); // ['lucide:home', 'custom:logo', ...]
```

### 图标预加载

```tsx
import { preloadIcons } from '@gsnjs/icons';

// 预加载指定图标
preloadIcons(['lucide:home', 'app:add', 'custom:logo']);
```

### 初始化

```tsx
import { initIcons, isIconsInitialized } from '@gsnjs/icons';

// 手动初始化图标系统
if (!isIconsInitialized()) {
  initIcons();
}
```

## 开发指南

### 添加新图标

1. 将 SVG 文件放入对应的图标目录：
   - Lucide: `icons/lucide/`
   - 自定义: `icons/custom/`
   - App: `icons/app/`
   - Social: `icons/social/`

2. 运行图标同步脚本：
   ```bash
   pnpm run sync:icons
   ```

3. 更新类型定义（如需要）：
   编辑 `src/types.ts` 中的相应类型定义

### 图标命名规范

- 使用 kebab-case 命名：`user-avatar.svg`
- 避免特殊字符和空格
- 保持语义化和一致性

## 构建

```bash
# 开发模式
pnpm dev

# 构建
pnpm build

# 类型检查
pnpm typecheck

# 代码检查
pnpm lint
```

## 许可证

MIT