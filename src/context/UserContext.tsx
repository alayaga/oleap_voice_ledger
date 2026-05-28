import { createContext, useContext, useState, ReactNode } from 'react';

export interface UserInfo {
  name: string;
  avatar: string | null;
  company: string;
  role: string;
  phone: string;
  employeeId: string;
}

export interface Task {
  id: number;
  time: string;
  title: string;
  status: string;
  fields: number;
}

interface UserContextValue {
  user: UserInfo;
  setUser: (u: UserInfo) => void;
  soundEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
  todayTasks: Task[];
  addToToday: (task: Task) => void;
  updateTaskStatus: (id: number, status: string) => void;
  industryClickCount: Record<string, number>;
  recordIndustryClick: (id: string) => void;
}

const DEFAULT_CLICK_COUNT: Record<string, number> = {
  logistics: 24, catering: 18, manufacturing: 15, property: 12,
  autorepair: 9, outfield: 7, medical: 6, farming: 5,
  security: 4, grid: 3, construction: 3, sales: 2, housekeeping: 1, campus: 1,
};

const DEFAULT_TODAY_TASKS: Task[] = [
  { id: 1, time: '09:15', title: '仓库A区入库单录入', status: '已完成', fields: 3 },
  { id: 2, time: '11:30', title: '冷库B区出库盘点', status: '待处理', fields: 5 },
  { id: 3, time: '14:00', title: '质检异常单上报', status: '待处理', fields: 4 },
];

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({
  children,
  initialUser,
}: {
  children: ReactNode;
  initialUser: import('../types/auth').UserInfo | null;
}) {
  const [user, setUser] = useState<UserInfo>({
    name: initialUser?.name ?? '用户名称',
    avatar: initialUser?.avatar ?? null,
    company: initialUser?.company ?? '黄鹂智声',
    role: initialUser?.role ?? '仓库管理员',
    phone: initialUser?.phone ?? '138****0000',
    employeeId: initialUser?.employee_id ?? 'EMP001',
  });
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [todayTasks, setTodayTasks] = useState<Task[]>(DEFAULT_TODAY_TASKS);
  const [industryClickCount, setIndustryClickCount] = useState<Record<string, number>>(DEFAULT_CLICK_COUNT);

  const addToToday = (task: Task) => {
    setTodayTasks(prev => {
      if (prev.find(t => t.id === task.id)) return prev;
      return [...prev, { ...task, status: '待处理', time: '今日' }];
    });
  };

  const updateTaskStatus = (id: number, status: string) => {
    setTodayTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  };

  const recordIndustryClick = (id: string) => {
    setIndustryClickCount(prev => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  };

  return (
    <UserContext.Provider value={{
      user, setUser,
      soundEnabled, setSoundEnabled,
      todayTasks, addToToday, updateTaskStatus,
      industryClickCount, recordIndustryClick,
    }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}

