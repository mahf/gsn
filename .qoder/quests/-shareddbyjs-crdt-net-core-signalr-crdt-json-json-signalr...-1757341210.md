# Collaborative Editing Architecture Design

## Overview

A full-stack collaborative editing architecture that extends the existing GSN editor ecosystem with real-time document synchronization and CRDT-based conflict resolution. The system provides a frontend abstraction layer compatible with YJS and ShareDB, supported by a .NET Core SignalR backend for real-time communication.

### Core Features
- Real-time collaborative editing with conflict resolution
- Frontend abstraction layer supporting multiple CRDT implementations
- JSON-based minimal data transmission
- Support for nested JSON structures
- Real-time synchronization via SignalR WebSockets
- TypeScript support with type safety

### Supported Scenarios
- **Spreadsheet Editing**: Excel/Google Sheets collaborative editing
- **Document Collaboration**: Rich text editing with Plate.js integration
- **Code Collaboration**: Monaco Editor integration with live cursors
- **Canvas Collaboration**: Figma/Miro-style collaborative design
- **Multi-dimensional Tables**: Airtable/Notion collaborative data editing
- **Form Builders**: Dynamic form collaborative design
- **JSON Editors**: Configuration and API data collaborative editing

## Technology Stack

### Frontend Stack
- **Framework**: React 18+ (integrated with existing GSN ecosystem)
- **Language**: TypeScript 4.9+
- **State Management**: Redux Toolkit / Zustand
- **Real-time Communication**: SignalR JavaScript Client
- **CRDT Libraries**: YJS, ShareDB (adaptable)
- **Editor Integration**: Plate.js (existing GSN editor)
- **UI Components**: GSN Design System (@gsnjs/design)

### Backend Stack
- **Framework**: .NET Core 6+
- **Real-time Communication**: ASP.NET SignalR
- **Database**: Entity Framework Core with SQL Server/PostgreSQL
- **Serialization**: System.Text.Json
- **Authentication**: JWT Bearer Tokens
- **Caching**: Redis (document state and user sessions)
- **Message Queue**: RabbitMQ (operation persistence)

## Architecture Design

### System Overview

```mermaid
graph TB
    subgraph "Frontend Layer"
        A[GSN Editor Components] --> B[Collaborative Editor Wrapper]
        B --> C[Abstract Collaboration Layer]
        C --> D[CRDT Adapter Interface]
        D --> E[YJS Adapter]
        D --> F[ShareDB Adapter]
        D --> G[Custom JSON Adapter]
        C --> H[Scenario Provider Manager]
        H --> I[Spreadsheet Provider]
        H --> J[Document Provider]
        H --> K[Code Provider]
        H --> L[Canvas Provider]
    end
    
    subgraph "Communication Layer"
        C --> M[SignalR Client]
        M --> N[WebSocket Connection]
    end
    
    subgraph "Backend Layer"
        N --> O[SignalR Hub]
        O --> P[Core Collaboration Service]
        P --> Q[Operation Transformer]
        P --> R[Conflict Resolver]
        P --> S[Scenario Provider Registry]
        S --> T[Document Repository]
        T --> U[Database]
    end
    
    subgraph "Document State"
        V[Document Snapshots]
        W[Operation History]
        X[User Presence]
    end
    
    P --> V
    P --> W
    O --> X
```

### Core Collaboration Interface

```typescript
interface ICollaborationCore {
  connect(documentId: string): Promise<void>
  disconnect(): Promise<void>
  applyOperation(operation: Operation): Promise<void>
  onRemoteOperation(callback: (operation: Operation) => void): void
  registerScenarioProvider(scenario: ScenarioType, provider: IScenarioProvider): void
  getDocument(): any
  getUserPresence(): UserPresence[]
}

interface Operation {
  id: string
  documentId: string
  type: OperationType
  path: string[]
  data?: any
  position?: number
  length?: number
  timestamp: number
  userId: string
  clientId: string
  scenario: ScenarioType
  metadata?: Record<string, any>
}

enum OperationType {
  Insert = 'insert',
  Delete = 'delete',
  Replace = 'replace',
  Retain = 'retain',
  NoOp = 'noop'
}

enum ScenarioType {
  Spreadsheet = 'spreadsheet',
  Document = 'document',
  Code = 'code',
  Canvas = 'canvas',
  MultiDimensionalTable = 'multidim_table',
  Form = 'form',
  JSON = 'json'
}
```

## Scenario Provider System

### Provider Interface

```typescript
interface IScenarioProvider {
  readonly scenarioType: ScenarioType
  transformLocalOperation(localOp: any): Operation
  transformRemoteOperation(remoteOp: Operation): any
  validateOperation(operation: Operation): ValidationResult
  resolveConflict(op1: Operation, op2: Operation): ConflictResolution
  applyOperation(operation: Operation, document: any): void
}
```

### GSN Editor Integration

```typescript
class GSNCollaborativeEditor extends React.Component {
  private collaboration: ICollaborationCore
  
  constructor(props) {
    super(props)
    this.collaboration = new CollaborationCore()
    this.setupProviders()
  }
  
  private setupProviders() {
    // Register GSN-specific providers
    this.collaboration.registerScenarioProvider(
      ScenarioType.Document, 
      new PlateJSDocumentProvider()
    )
    this.collaboration.registerScenarioProvider(
      ScenarioType.Spreadsheet,
      new SpreadsheetProvider()
    )
  }
  
  async componentDidMount() {
    await this.collaboration.connect(this.props.documentId)
    
    this.collaboration.onRemoteOperation((operation) => {
      this.handleRemoteOperation(operation)
    })
  }
  
  private handleRemoteOperation(operation: Operation) {
    const provider = this.getProvider(operation.scenario)
    const transformedOp = provider.transformRemoteOperation(operation)
    
    // Apply to GSN editor
    this.applyToGSNEditor(transformedOp)
  }
}
```

### Plate.js Document Provider

```typescript
class PlateJSDocumentProvider implements IScenarioProvider {
  readonly scenarioType = ScenarioType.Document
  
  transformLocalOperation(plateOp: any): Operation {
    // Convert Plate.js operations to standard format
    return {
      id: generateId(),
      documentId: this.documentId,
      type: this.mapPlateOpType(plateOp.type),
      path: plateOp.path || [],
      data: plateOp.properties || plateOp.text,
      position: plateOp.offset,
      timestamp: Date.now(),
      userId: getCurrentUserId(),
      clientId: getClientId(),
      scenario: ScenarioType.Document,
      metadata: {
        plateOpType: plateOp.type,
        selection: plateOp.selection
      }
    }
  }
  
  transformRemoteOperation(operation: Operation): any {
    // Convert standard operation back to Plate.js format
    return {
      type: this.mapToPlateOpType(operation.type),
      path: operation.path,
      properties: operation.data,
      offset: operation.position
    }
  }
  
  resolveConflict(op1: Operation, op2: Operation): ConflictResolution {
    // Text editing conflict resolution
    if (this.isTextEditConflict(op1, op2)) {
      return this.resolveTextConflict(op1, op2)
    }
    
    // Block-level conflicts (paragraphs, headings, etc.)
    if (this.isBlockConflict(op1, op2)) {
      return this.resolveBlockConflict(op1, op2)
    }
    
    return { strategy: ConflictResolutionStrategy.Merge, resolvedOperations: [op1, op2] }
  }
}
```

## Operation Transformation Engine

### Core Transformation Logic

```csharp
public class CoreOperationTransformer : IOperationTransformer
{
    private readonly IScenarioProviderRegistry _providerRegistry;
    
    public async Task<Operation> TransformAsync(Operation operation, Operation against)
    {
        var provider = await _providerRegistry.GetProviderAsync(operation.Scenario);
        
        if (provider != null)
        {
            return await provider.TransformOperationAsync(operation, against);
        }
        
        return await TransformGeneric(operation, against);
    }
    
    private async Task<Operation> TransformGeneric(Operation op1, Operation op2)
    {
        if (PathsConflict(op1.Path, op2.Path))
        {
            return op1.Timestamp > op2.Timestamp ? op1 : CreateNoOpOperation(op1);
        }
        
        return AdjustPositionReferences(op1, op2);
    }
    
    public async Task<List<Operation>> TransformAgainstHistoryAsync(
        Operation operation, List<Operation> history)
    {
        var result = new List<Operation> { operation };
        
        foreach (var historicalOp in history.OrderBy(op => op.Timestamp))
        {
            var transformed = new List<Operation>();
            
            foreach (var op in result)
            {
                var transformedOp = await TransformAsync(op, historicalOp);
                if (transformedOp.Type != OperationType.NoOp)
                {
                    transformed.Add(transformedOp);
                }
            }
            
            result = transformed;
        }
        
        return result;
    }
}
```

### Conflict Resolution Strategies

```mermaid
flowchart TD
    A[Receive Concurrent Operations] --> B{Check Vector Clock}
    B -->|Causal Order| C[Direct Application]
    B -->|Concurrent Ops| D[Enter Conflict Resolution]
    
    D --> E{Conflict Type Analysis}
    E -->|Path Conflict| F[Path Conflict Handler]
    E -->|Semantic Conflict| G[Semantic Conflict Handler]
    E -->|Business Conflict| H[Business Conflict Handler]
    
    F --> I{Merge Possibility}
    I -->|Mergeable| J[Smart Merge Operations]
    I -->|Non-mergeable| K[Timestamp Priority]
    
    G --> L[Semantic Analysis]
    L --> M{Semantic Compatibility}
    M -->|Compatible| N[Preserve Both Operations]
    M -->|Incompatible| O[User Choice Resolution]
    
    H --> P[Business Rules Check]
    P --> Q{Rule Conflicts}
    Q -->|No Conflicts| R[Apply Both Operations]
    Q -->|Conflicts| S[Priority Rule Resolution]
    
    C --> T[Update Document State]
    J --> T
    K --> T
    N --> T
    R --> T
    S --> T
    
    O --> U[Await User Input]
    U --> V[User Selection Result]
    V --> T
    
    T --> W[Broadcast to Other Clients]
    T --> X[Update Vector Clock]
    T --> Y[Save Operation History]
```

## SignalR Hub Implementation

```csharp
[Hub]
public class CollaborationHub : Hub
{
    private readonly CoreCollaborationService _collaborationService;
    private readonly IUserPresenceService _presenceService;
    
    public async Task JoinDocument(string documentId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, documentId);
        
        var userInfo = GetCurrentUser();
        await _presenceService.UserJoinedAsync(documentId, userInfo);
        
        await Clients.Group(documentId).SendAsync("UserJoined", userInfo);
        
        var snapshot = await _collaborationService.GetDocumentSnapshotAsync(documentId);
        await Clients.Caller.SendAsync("DocumentSnapshot", snapshot);
    }
    
    public async Task SendOperation(OperationDto operationDto)
    {
        var operation = MapToOperation(operationDto);
        var result = await _collaborationService.ProcessOperationAsync(operation);
        
        if (result.IsSuccess)
        {
            await Clients.OthersInGroup(operation.DocumentId)
                .SendAsync("OperationReceived", result.AppliedOperations);
        }
        else
        {
            await Clients.Caller.SendAsync("OperationError", result.ErrorMessage);
        }
    }
    
    public async Task UpdateCursor(string documentId, CursorPositionDto cursor)
    {
        await _presenceService.UpdateCursorAsync(documentId, Context.UserIdentifier, cursor);
        
        await Clients.OthersInGroup(documentId)
            .SendAsync("CursorUpdated", Context.UserIdentifier, cursor);
    }
}
```

## Data Models

### Core Operation Model

```csharp
public class OperationEntity
{
    public string Id { get; set; }
    public string DocumentId { get; set; }
    public string Type { get; set; }
    public string Path { get; set; }     // JSON serialized array
    public string Data { get; set; }     // JSON serialized
    public int? Length { get; set; }
    public int? Position { get; set; }
    public long Timestamp { get; set; }
    public string UserId { get; set; }
    public string ClientId { get; set; }
    public string Scenario { get; set; }
    public string Metadata { get; set; } // JSON serialized
}

public class DocumentEntity
{
    public string Id { get; set; }
    public string Content { get; set; }  // JSON serialized
    public int Version { get; set; }
    public DateTime LastModified { get; set; }
    public string Scenario { get; set; }
    public List<OperationEntity> Operations { get; set; }
}
```

### Scenario-Specific Models

```typescript
// Spreadsheet Operations
interface SpreadsheetOperation extends Operation {
  cellAddress: string     // "A1", "B2:C5"
  sheetId: string
  formula?: string
}

// Document Operations  
interface DocumentOperation extends Operation {
  textRange: TextRange
  styleInfo?: StyleInfo
  blockType?: string
}

// Canvas Operations
interface CanvasOperation extends Operation {
  objectId: string
  layerId?: string
  transformInfo?: TransformInfo
}
```

## Performance Optimization

### Operation Compression

```typescript
interface MinimalOperation {
  p: string[]     // path (abbreviated)
  t: string       // type (single char: i/d/r/k)
  d?: any         // data
  l?: number      // length
  pos?: number    // position
  s?: string      // scenario type
  m?: any         // metadata (compressed)
}

class OperationCompressor {
  compress(operations: Operation[]): CompressedOperationBatch {
    const merged = this.mergeConsecutiveOperations(operations)
    const pathDictionary = this.createPathDictionary(merged)
    
    return {
      operations: merged.map(op => this.compressOperation(op, pathDictionary)),
      pathDictionary
    }
  }
}
```

### Caching Strategy

```csharp
public class DocumentCacheService
{
    private readonly IDistributedCache _cache;
    
    public async Task<DocumentState> GetDocumentAsync(string documentId)
    {
        var cached = await _cache.GetStringAsync($"doc:{documentId}");
        if (cached != null)
        {
            return JsonSerializer.Deserialize<DocumentState>(cached);
        }
        
        var document = await _repository.GetDocumentAsync(documentId);
        if (document != null)
        {
            await _cache.SetStringAsync($"doc:{documentId}", 
                JsonSerializer.Serialize(document), 
                new DistributedCacheEntryOptions
                {
                    SlidingExpiration = TimeSpan.FromMinutes(30)
                });
        }
        
        return document;
    }
}
```

## Integration with GSN Components

### Component Enhancement

```typescript
// Enhanced GSN Editor with Collaboration
export const CollaborativeGSNEditor: React.FC<{
  documentId: string
  scenario: ScenarioType
}> = ({ documentId, scenario }) => {
  const collaboration = useCollaboration(documentId, scenario)
  const editor = usePlateEditor()
  
  useEffect(() => {
    if (scenario === ScenarioType.Document) {
      const provider = new PlateJSDocumentProvider(editor)
      collaboration.registerProvider(scenario, provider)
    }
  }, [collaboration, editor, scenario])
  
  return (
    <div className="collaborative-editor">
      <UserPresenceIndicator users={collaboration.getUsers()} />
      <PlateEditor
        value={collaboration.getDocument()}
        onChange={(value) => collaboration.handleLocalChange(value)}
      />
      <CursorOverlay cursors={collaboration.getCursors()} />
    </div>
  )
}
```

### State Management Integration

```typescript
// Redux/Zustand integration
export const useCollaborationStore = create<CollaborationState>((set, get) => ({
  documentState: null,
  operations: [],
  userPresence: [],
  isConnected: false,
  
  actions: {
    applyLocalOperation: async (operation: Operation) => {
      const { operations, documentState } = get()
      
      // Optimistic update
      const newState = applyOperation(documentState, operation)
      set({ documentState: newState, operations: [...operations, operation] })
      
      // Send to server
      await collaborationClient.sendOperation(operation)
    },
    
    handleRemoteOperation: (operation: Operation) => {
      const { documentState, operations } = get()
      const transformed = transformAgainstLocal(operation, operations)
      const newState = applyOperation(documentState, transformed)
      
      set({ 
        documentState: newState, 
        operations: [...operations, transformed] 
      })
    }
  }
}))
```

## Testing Strategy

### Unit Testing

```typescript
describe('CollaborationCore', () => {
  test('should handle concurrent text insertions', async () => {
    const core = new CollaborationCore()
    await core.connect('test-doc')
    
    const op1 = createInsertOperation(['content'], 5, 'Hello')
    const op2 = createInsertOperation(['content'], 5, 'World')
    
    await core.applyOperation(op1)
    core.handleRemoteOperation(op2)
    
    expect(core.getDocument().content).toBe('HelloWorld')
  })
  
  test('should resolve path conflicts correctly', () => {
    const resolver = new IntelligentConflictResolver()
    const op1 = createReplaceOperation(['data', 'field'], 'value1')
    const op2 = createReplaceOperation(['data', 'field'], 'value2')
    
    const result = resolver.resolvePathConflict(op1, op2)
    expect(result.strategy).toBe(ConflictResolutionStrategy.LastWriterWins)
  })
})
```

### Integration Testing

```csharp
[Test]
public async Task CollaborationHub_ShouldBroadcastOperations()
{
    var hub = new CollaborationHub(_collaborationService, _presenceService);
    var mockClients = CreateMockHubClients(2);
    
    await hub.SendOperation(new OperationDto 
    { 
        DocumentId = "test-doc", 
        Type = "insert", 
        Data = "test" 
    });
    
    mockClients[0].Verify(c => 
        c.OperationReceived(It.IsAny<List<OperationDto>>()), Times.Once);
}
```