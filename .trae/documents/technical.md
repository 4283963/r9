# 自动化物流仓库 3D 可视化看板 — 技术架构文档

## 1. 架构设计
```mermaid
flowchart LR
    subgraph 前端
        A["React 18 + Vite"]
        B["Three.js + @react-three/fiber"]
        C["Zustand 状态管理"]
        D["TailwindCSS UI"]
    end
    subgraph 后端
        E["Express 4 + TS"]
        F["任务控制器"]
        G["货架/货位控制器"]
        H["记录控制器"]
        I["内存数据仓储 (Map)"]
    end
    subgraph 通信
        J["REST API"]
        K["WebSocket / SSE"]
    end
    A --> B
    A --> C
    A --> D
    B --> C
    J --> F
    J --> G
    J --> H
    F --> I
    G --> I
    H --> I
    C --> J
    C --> K
    K --> C
```

## 2. 技术说明
- 前端：React 18 + TypeScript + Vite
- 3D 渲染：three、@react-three/fiber、@react-three/drei、@react-three/postprocessing
- 状态管理：zustand
- UI 样式：tailwindcss 3、lucide-react 图标
- 后端：Express 4 + TypeScript（ESM）
- 数据存储：内存 Map（演示用，可扩展至 SQLite）
- 实时通信：Server-Sent Events（SSE）用于任务广播
- 构建工具：vite-init 模板 react-express-ts

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| `/` | 3D 看板主页 |
| `/data` | 数据管理页（货架/货位/记录） |

## 4. API 定义

### 货架
```ts
type Shelf = {
  id: string;
  name: string;
  rows: number;      // 行数（深度）
  columns: number;   // 列数（水平）
  levels: number;    // 层数（垂直）
  position: { x: number; z: number };
};

GET    /api/shelves
POST   /api/shelves
PUT    /api/shelves/:id
DELETE /api/shelves/:id
```

### 货位
```ts
type Slot = {
  id: string;
  shelfId: string;
  row: number;
  col: number;
  level: number;
  occupied: boolean;
  sku?: string;
  heatCount: number;
};

GET    /api/shelves/:shelfId/slots
PATCH  /api/slots/:id
```

### 任务
```ts
type Task = {
  id: string;
  type: 'inbound' | 'outbound';
  shelfId: string;
  row: number;
  col: number;
  level: number;
  status: 'pending' | 'running' | 'done' | 'failed';
  createdAt: string;
};

POST   /api/tasks      // 派发任务
GET    /api/tasks
GET    /api/tasks/stream  // SSE 端点
```

### 记录
```ts
type Record = {
  id: string;
  taskId: string;
  slotId: string;
  type: 'inbound' | 'outbound';
  sku?: string;
  createdAt: string;
};

GET /api/records
```

## 5. 后端架构图
```mermaid
flowchart TD
    A["路由层 routes/*.ts"] --> B["控制器层 controllers/*.ts"]
    B --> C["服务层 services/*.ts"]
    C --> D["仓储层 repositories/*.ts"]
    D --> E["内存数据层 (in-memory Maps)"]
    C --> F["SSE 广播通道"]
```

## 6. 数据模型

### 6.1 数据模型定义
```mermaid
erDiagram
    SHELF ||--o{ SLOT : contains
    SLOT ||--o{ RECORD : logs
    TASK ||--o| RECORD : generates
    SHELF {
        string id PK
        string name
        int rows
        int columns
        int levels
        float position_x
        float position_z
    }
    SLOT {
        string id PK
        string shelf_id FK
        int row
        int col
        int level
        bool occupied
        string sku
        int heat_count
    }
    TASK {
        string id PK
        string type
        string shelf_id FK
        int row
        int col
        int level
        string status
        datetime created_at
    }
    RECORD {
        string id PK
        string task_id FK
        string slot_id FK
        string type
        string sku
        datetime created_at
    }
```

### 6.2 数据定义语言（内存模型初始种子数据）
```ts
// 种子数据：创建 1 个 5×10×4 的货架
const seedShelf: Shelf = {
  id: 'shelf-1',
  name: 'A 区货架',
  rows: 4,
  columns: 10,
  levels: 5,
  position: { x: 0, z: 0 },
};
// 自动生成 4*10*5 = 200 个货位，随机占用与热度
```
