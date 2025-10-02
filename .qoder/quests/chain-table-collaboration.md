# ChainTable 协同编辑解决方案

## 概述

ChainTable 是构建在节点关系数据模型之上的类 Excel 表格界面。系统根据节点数据源类型和约束条件将数据组织成链条，并以熟悉的表格形式展示这些链条。本文档概述了实现协同编辑功能的设计方案，通过完整的前端数据同步来提升性能。

### 核心挑战
- **链条依赖关系**: 单个单元格的编辑可能触发链条重新计算，影响整个表格结构
- **实时同步**: 多用户同时编辑需要冲突解决机制
- **性能优化**: 大数据集的完整前端数据同步
- **数据一致性**: 在节点关系模型和表格表示之间保持完整性

## 架构设计

### 系统组件

```mermaid
graph TB
    subgraph "前端层"
        CT[ChainTable 组件]
        CS[链条状态管理器]
        CE[协作引擎]
        DS[数据同步器]
    end
    
    subgraph "数据层"
        NM[节点模型]
        RM[关系模型]
        CM[链条模型]
        TS[表格状态]
    end
    
    subgraph "协作基础设施"
        WS[WebSocket 服务器]
        OP[操作处理器]
        CR[冲突解决器]
        PS[在线状态服务]
    end
    
    subgraph "后端服务"
        API[图形 API]
        DB[(图形数据库)]
        Cache[(Redis 缓存)]
    end
    
    CT --> CS
    CT --> CE
    CS --> DS
    CS --> CM
    CM --> NM
    CM --> RM
    CE --> WS
    WS --> OP
    OP --> CR
    OP --> PS
    DS --> API
    API --> DB
    API --> Cache
```

### 数据流架构

```mermaid
sequenceDiagram
    participant U1 as 用户 1
    participant U2 as 用户 2
    participant CT as ChainTable
    participant CS as 链条状态
    participant CE as 协作引擎
    participant WS as WebSocket
    participant OP as 操作处理器
    
    Note over U1,OP: 初始化加载
    U1->>CT: 打开 ChainTable
    CT->>CS: 初始化状态
    CS->>CS: 加载完整数据集
    CS->>CT: 渲染表格
    
    Note over U1,OP: 用户 1 编辑
    U1->>CT: 编辑单元格
    CT->>CS: 应用变更
    CS->>CS: 重新计算链条
    CS->>CE: 生成操作
    CE->>WS: 发送操作
    WS->>OP: 处理操作
    OP->>WS: 广播给其他用户
    WS->>U2: 接收操作
    
    Note over U1,OP: 用户 2 接收更新
    U2->>CE: 处理操作
    CE->>CS: 应用远程变更
    CS->>CS: 重新计算链条
    CS->>CT: 更新表格
```

## 数据模型

### 节点关系基础

```typescript
interface GraphNode {
  id: NodeId;
  label: string;                    // 节点标签
  type: string;                     // 节点类型
  dataSourceId: DataSourceId;       // 数据源ID
  properties: Record<string, any>;  // 属性集合
  constraints: NodeConstraint[];    // 约束条件
  metadata: NodeMetadata;           // 元数据
}

interface GraphRelation {
  id: RelationId;
  sourceId: NodeId;                 // 源节点ID
  targetId: NodeId;                 // 目标节点ID
  type: string;                     // 关系类型
  properties: Record<string, any>;  // 属性集合
  weight?: number;                  // 权重
  metadata: RelationMetadata;       // 元数据
}

interface NodeConstraint {
  field: string;                    // 字段名
  operator: 'equals' | 'contains' | 'greaterThan' | 'lessThan' | 'custom'; // 操作符
  value: any;                       // 值
  required: boolean;                // 是否必需
}
```

### 链条数据模型

```typescript
interface DataChain {
  id: ChainId;
  sourceNodeId: NodeId;             // 源节点ID
  path: NodePath[];                 // 节点路径
  constraints: ChainConstraint[];   // 链条约束
  computedValues: Record<string, any>; // 计算值
  dependencies: ChainDependency[];  // 依赖关系
  lastModified: Date;               // 最后修改时间
  version: number;                  // 版本号
}

interface NodePath {
  nodeId: NodeId;
  relationId: RelationId;
  depth: number;                    // 深度
  branchIndex?: number;             // 分支索引
}

interface ChainConstraint {
  nodeType: string;                 // 节点类型
  dataSourceType: string;           // 数据源类型
  relationshipType?: string;        // 关系类型
  customValidation?: (node: GraphNode) => boolean; // 自定义验证
}

interface ChainDependency {
  chainId: ChainId;
  dependencyType: 'parent' | 'child' | 'sibling'; // 依赖类型
  strength: number;                 // 依赖强度
}
```

### 表格状态模型

```typescript
interface TableState {
  chains: DataChain[];              // 链条集合
  columns: TableColumn[];           // 列集合
  rows: TableRow[];                 // 行集合
  cellMappings: Map<CellAddress, ChainCellMapping>; // 单元格映射
  metadata: TableMetadata;          // 表格元数据
  version: number;                  // 版本号
  lastSyncTime: Date;               // 最后同步时间
}

interface TableColumn {
  id: ColumnId;
  label: string;                    // 列标签
  dataType: 'string' | 'number' | 'date' | 'boolean' | 'object'; // 数据类型
  sourceField: string;              // 源字段
  width: number;                    // 宽度
  sortable: boolean;                // 可排序
  editable: boolean;                // 可编辑
}

interface TableRow {
  id: RowId;
  chainId: ChainId;                 // 关联链条ID
  cells: TableCell[];               // 单元格集合
  metadata: RowMetadata;            // 行元数据
}

interface TableCell {
  address: CellAddress;             // 单元格地址
  value: any;                       // 值
  displayValue: string;             // 显示值
  editable: boolean;                // 可编辑
  validated: boolean;               // 已验证
  dependents: CellAddress[];        // 依赖单元格
}

interface ChainCellMapping {
  chainId: ChainId;
  nodeId: NodeId;
  propertyPath: string;             // 属性路径
  transformFunction?: (value: any) => any; // 转换函数
}
```

## 协同编辑实现

### 基于操作的冲突解决

```typescript
interface ChainTableOperation {
  id: OperationId;
  type: OperationType;              // 操作类型
  userId: UserId;                   // 用户ID
  timestamp: Date;                  // 时间戳
  cellAddress: CellAddress;         // 单元格地址
  oldValue: any;                    // 旧值
  newValue: any;                    // 新值
  chainImpact: ChainImpact[];       // 链条影响
  version: number;                  // 版本号
}

type OperationType = 
  | 'cell_edit'        // 单元格编辑
  | 'row_insert'       // 插入行
  | 'row_delete'       // 删除行
  | 'column_insert'    // 插入列
  | 'column_delete'    // 删除列
  | 'chain_recalculate'; // 链条重新计算

interface ChainImpact {
  chainId: ChainId;
  impactType: 'structure' | 'value' | 'constraint'; // 影响类型
  affectedCells: CellAddress[];     // 受影响单元格
  recalculationRequired: boolean;   // 需要重新计算
}
```

### 冲突解决策略

```mermaid
flowchart TD
    A[接收操作] --> B{并发编辑?}
    B -->|否| C[应用操作]
    B -->|是| D[分析冲突]
    
    D --> E{冲突类型}
    E -->|相同单元格| F[最后写入优先合并]
    E -->|链条影响| G[依赖关系分析]
    E -->|结构变更| H[手动解决]
    
    F --> I[生成合并操作]
    G --> J[计算链条优先级]
    H --> K[用户冲突界面]
    
    I --> L[应用并广播]
    J --> M{可自动解决?}
    K --> N[用户选择]
    
    M -->|是| L
    M -->|否| K
    N --> L
    
    L --> O[更新链条依赖]
    O --> P[重新计算受影响链条]
    P --> Q[更新表格状态]
```

### 实时在线状态系统

```typescript
interface UserPresence {
  userId: UserId;
  userName: string;                 // 用户名
  color: string;                    // 用户颜色
  avatar?: string;                  // 头像
  currentCell?: CellAddress;        // 当前单元格
  selectedRange?: CellRange;        // 选中区域
  lastActivity: Date;               // 最后活动时间
  editingChain?: ChainId;           // 正在编辑的链条
}

interface CollaborationState {
  activeUsers: Map<UserId, UserPresence>;  // 活跃用户
  cellLocks: Map<CellAddress, CellLock>;   // 单元格锁
  pendingOperations: OperationQueue;       // 待处理操作
  conflictResolutions: ConflictResolution[]; // 冲突解决
}

interface CellLock {
  userId: UserId;
  cellAddress: CellAddress;
  lockType: 'soft' | 'hard';        // 锁类型（软锁/硬锁）
  expiresAt: Date;                  // 过期时间
  chainContext: ChainId[];          // 链条上下文
}
```

## 性能优化

### 前端数据同步

```typescript
class ChainDataSynchronizer {
  private dataCache: Map<string, any> = new Map();
  private syncQueue: SyncOperation[] = [];
  private lastSyncVersion: number = 0;
  
  async initializeFullSync(): Promise<void> {
    // 加载完整数据集到前端
    const fullData = await this.api.getFullGraphData();
    this.processFullDataset(fullData);
    this.setupIncrementalSync();
  }
  
  private processFullDataset(data: GraphData): void {
    // 构建本地索引以便快速访问
    this.buildNodeIndex(data.nodes);
    this.buildRelationIndex(data.relations);
    this.buildChainIndex(data.chains);
    this.calculateAllChains();
  }
  
  async syncChanges(): Promise<void> {
    const deltaChanges = await this.api.getDeltaChanges(this.lastSyncVersion);
    this.applyDeltaChanges(deltaChanges);
    this.recalculateImpactedChains(deltaChanges);
  }
}
```

### 链条计算优化

```typescript
class ChainCalculationEngine {
  private dependencyGraph: Map<ChainId, Set<ChainId>> = new Map();
  private calculationCache: Map<string, any> = new Map();
  
  calculateChains(impactedChains: ChainId[]): ChainCalculationResult {
    // 使用拓扑排序确定计算顺序
    const calculationOrder = this.getCalculationOrder(impactedChains);
    const results: ChainCalculationResult = {
      recalculated: [],    // 重新计算的
      unchanged: [],       // 未变更的
      errors: []           // 错误的
    };
    
    for (const chainId of calculationOrder) {
      try {
        const result = this.calculateSingleChain(chainId);
        if (result.changed) {
          results.recalculated.push(chainId);
          this.invalidateDownstreamCache(chainId);
        } else {
          results.unchanged.push(chainId);
        }
      } catch (error) {
        results.errors.push({ chainId, error });
      }
    }
    
    return results;
  }
  
  private calculateSingleChain(chainId: ChainId): ChainResult {
    const cacheKey = this.getCacheKey(chainId);
    if (this.calculationCache.has(cacheKey)) {
      return this.calculationCache.get(cacheKey);
    }
    
    const chain = this.getChain(chainId);
    const result = this.processChainPath(chain);
    this.calculationCache.set(cacheKey, result);
    return result;
  }
}
```

### 批量操作处理

```typescript
class BatchOperationProcessor {
  private operationBuffer: ChainTableOperation[] = [];
  private bufferTimeout: NodeJS.Timeout | null = null;
  private readonly BATCH_SIZE = 50;
  private readonly BATCH_TIMEOUT = 100; // 毫秒
  
  addOperation(operation: ChainTableOperation): void {
    this.operationBuffer.push(operation);
    
    if (this.operationBuffer.length >= this.BATCH_SIZE) {
      this.processBatch();
    } else if (!this.bufferTimeout) {
      this.bufferTimeout = setTimeout(() => this.processBatch(), this.BATCH_TIMEOUT);
    }
  }
  
  private processBatch(): void {
    if (this.operationBuffer.length === 0) return;
    
    const batch = [...this.operationBuffer];
    this.operationBuffer = [];
    this.clearTimeout();
    
    // 按受影响的链条分组操作
    const chainGroups = this.groupOperationsByChain(batch);
    
    // 使用优化的链条重新计算处理每个组
    for (const [chainId, operations] of chainGroups) {
      this.processChainOperations(chainId, operations);
    }
  }
}
```

## 用户界面组件

### 协同表格组件

```mermaid
classDiagram
class ChainTable {
+tableState: TableState               // 表格状态
+collaborationState: CollaborationState // 协作状态
+onCellEdit(address: CellAddress, value: any) // 单元格编辑
+onCellSelect(address: CellAddress)     // 单元格选择
+onRangeSelect(range: CellRange)        // 区域选择
+render(): JSX.Element                  // 渲染
}

class CellRenderer {
+cell: TableCell                        // 单元格
+userPresence: UserPresence[]           // 用户在线状态
+isLocked: boolean                      // 是否锁定
+onEdit(value: any)                     // 编辑事件
+onFocus()                              // 获取焦点
+onBlur()                               // 失去焦点
+render(): JSX.Element                  // 渲染
}

class PresenceIndicator {
+users: UserPresence[]                  // 用户列表
+currentCell: CellAddress               // 当前单元格
+showTooltip: boolean                   // 显示提示
+render(): JSX.Element                  // 渲染
}

class ConflictResolver {
+conflicts: ConflictResolution[]        // 冲突解决
+onResolve(resolution: ConflictResolution) // 解决事件
+onCancel()                             // 取消事件
+render(): JSX.Element                  // 渲染
}

ChainTable --> CellRenderer : 渲染
ChainTable --> PresenceIndicator : 显示
ChainTable --> ConflictResolver : 显示冲突
CellRenderer --> PresenceIndicator : 集成
```

### 实时指示器

```typescript
interface PresenceIndicatorProps {
  users: UserPresence[];                // 用户列表
  currentCell: CellAddress;             // 当前单元格
  maxDisplayedUsers?: number;           // 最大显示用户数
}

const PresenceIndicator: React.FC<PresenceIndicatorProps> = ({
  users,
  currentCell,
  maxDisplayedUsers = 3
}) => {
  const activeCellUsers = users.filter(
    user => user.currentCell?.equals(currentCell)
  );
  
  const displayedUsers = activeCellUsers.slice(0, maxDisplayedUsers);
  const hiddenCount = Math.max(0, activeCellUsers.length - maxDisplayedUsers);
  
  return (
    <div className="presence-indicator">
      {displayedUsers.map(user => (
        <Avatar
          key={user.userId}
          color={user.color}
          size="sm"
          tooltip={`${user.userName} 正在编辑`}
        />
      ))}
      {hiddenCount > 0 && (
        <Badge variant="secondary">+{hiddenCount}</Badge>
      )}
    </div>
  );
};
```

## 测试策略

### 单元测试方法

```typescript
describe('ChainCalculationEngine', () => {
  let engine: ChainCalculationEngine;
  let mockGraphModel: jest.Mocked<GraphModel>;
  
  beforeEach(() => {
    mockGraphModel = createMockGraphModel();
    engine = new ChainCalculationEngine(mockGraphModel);
  });
  
  describe('calculateChains', () => {
    it('应该计算简单线性链条', () => {
      const chain = createTestChain(['node1', 'node2', 'node3']);
      const result = engine.calculateSingleChain(chain.id);
      
      expect(result.path).toHaveLength(3);
      expect(result.computedValues).toBeDefined();
    });
    
    it('应该处理循环依赖', () => {
      const chain = createCircularChain(['node1', 'node2', 'node1']);
      
      expect(() => engine.calculateSingleChain(chain.id))
        .toThrow('检测到循环依赖');
    });
    
    it('应该缓存计算结果', () => {
      const chainId = 'test-chain';
      engine.calculateSingleChain(chainId);
      engine.calculateSingleChain(chainId);
      
      expect(mockGraphModel.getNode).toHaveBeenCalledTimes(1);
    });
  });
});
```

### 集成测试

```typescript
describe('协同编辑集成测试', () => {
  let tableComponent: ChainTable;
  let mockWebSocket: jest.Mocked<WebSocket>;
  let collaborationEngine: CollaborationEngine;
  
  it('应该在用户间同步单元格编辑', async () => {
    // 用户 1 编辑单元格
    await tableComponent.editCell('A1', '新值');
    
    // 验证操作已发送
    expect(mockWebSocket.send).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'cell_edit',
        cellAddress: 'A1',
        newValue: '新值'
      })
    );
    
    // 模拟远程操作
    const remoteOperation = {
      type: 'cell_edit',
      cellAddress: 'B1',
      newValue: '远程值',
      userId: 'user2'
    };
    
    collaborationEngine.handleRemoteOperation(remoteOperation);
    
    // 验证表格已更新
    expect(tableComponent.getCellValue('B1')).toBe('远程值');
  });
  
  it('应该正确解决冲突', async () => {
    // 设置并发编辑
    const operation1 = createEditOperation('A1', '值1', 'user1');
    const operation2 = createEditOperation('A1', '值2', 'user2');
    
    // 处理操作
    const resolution = await collaborationEngine.resolveConflict(
      operation1, 
      operation2
    );
    
    expect(resolution.strategy).toBe('last_write_wins');
    expect(resolution.finalValue).toBe('值2');
  });
});
```

### 性能测试

```typescript
describe('性能基准测试', () => {
  it('应该高效处理大型数据集', async () => {
    const largeDataset = generateTestDataset(10000); // 1万个节点
    const startTime = performance.now();
    
    const synchronizer = new ChainDataSynchronizer();
    await synchronizer.processFullDataset(largeDataset);
    
    const endTime = performance.now();
    const processingTime = endTime - startTime;
    
    expect(processingTime).toBeLessThan(5000); // 5秒
  });
  
  it('应该高效批量处理操作', async () => {
    const batchProcessor = new BatchOperationProcessor();
    const operations = generateTestOperations(100);
    
    const startTime = performance.now();
    operations.forEach(op => batchProcessor.addOperation(op));
    await batchProcessor.flush();
    
    const endTime = performance.now();
    expect(endTime - startTime).toBeLessThan(1000); // 1秒
  });
});
```