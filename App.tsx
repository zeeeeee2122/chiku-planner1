import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Task, Priority } from './types.ts';
import TaskItem from './components/TaskItem.tsx';
import TaskForm from './components/TaskForm.tsx';
import { Icons, COLORS } from './constants.tsx';

const LOCAL_STORAGE_KEY = 'focus-daily-tasks-v2';
const NOTIFICATION_LAST_SENT_KEY = 'focus-last-notification-date';

const FLIRTY_QUOTES = [
  "Crushing goals looks better on you than that outfit... and you look amazing.",
  "Your focus is so attractive. Don't stop now.",
  "Smart is the new sexy, and you're the smartest person I know.",
  "Finish that task and I might just give you another tulip. 😉",
  "Go get 'em, tiger. I'm already proud of you.",
  "I believe in you more than I believe in gravity... because you're out of this world.",
  "Seeing you productive is my favorite view.",
  "You're doing great, Chiku. Keep that energy up!",
  "Is it getting hot in here, or is it just your work ethic?",
  "You've got this. And I've got my eyes on you."
];

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [showCelebration, setShowCelebration] = useState(false);
  const [currentQuote, setCurrentQuote] = useState("");
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  const refreshQuote = useCallback(() => {
    setCurrentQuote((prev) => {
      const filtered = FLIRTY_QUOTES.filter(q => q !== prev);
      return filtered[Math.floor(Math.random() * filtered.length)];
    });
  }, []);

  const sendMorningNotification = useCallback(() => {
    const todayStr = new Date().toDateString();
    const lastSent = localStorage.getItem(NOTIFICATION_LAST_SENT_KEY);

    if (lastSent === todayStr) return;

    if (Notification.permission === 'granted') {
      new Notification("Morning sunshine", {
        body: "Ready to add tasks for the day?",
        icon: "https://cdn-icons-png.flaticon.com/512/3652/3652191.png"
      });
      localStorage.setItem(NOTIFICATION_LAST_SENT_KEY, todayStr);
    }
  }, []);

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      alert("Notifications are not supported on this browser.");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      setNotificationsEnabled(true);
      const now = new Date();
      if (now.getHours() >= 8 && now.getHours() <= 11) {
        sendMorningNotification();
      }
    } else {
      setNotificationsEnabled(false);
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        setTasks(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse tasks", e);
      }
    }
    refreshQuote();

    if ('Notification' in window) {
      setNotificationsEnabled(Notification.permission === 'granted');
    }

    const interval = setInterval(() => {
      const now = new Date();
      if (now.getHours() === 8 && now.getMinutes() === 0) {
        sendMorningNotification();
      }
    }, 60000);

    const now = new Date();
    if (now.getHours() >= 8 && now.getHours() <= 11) {
      sendMorningNotification();
    }

    return () => clearInterval(interval);
  }, [refreshQuote, sendMorningNotification]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, percent };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks
      .filter(t => {
        if (filter === 'pending') return !t.completed;
        if (filter === 'completed') return t.completed;
        return true;
      })
      .sort((a, b) => {
        const priorityOrder: Record<Priority, number> = { high: 0, medium: 1, low: 2 };
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        return b.createdAt - a.createdAt;
      });
  }, [tasks, filter]);

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'completed'>) => {
    const newTask: Task = {
      ...taskData,
      id: crypto.randomUUID(),
      completed: false,
      createdAt: Date.now(),
    };
    setTasks(prev => [newTask, ...prev]);
    setIsFormOpen(false);
  };

  const updateTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'completed'>) => {
    if (!editingTask) return;
    setTasks(prev => prev.map(t => 
      t.id === editingTask.id ? { ...t, ...taskData } : t
    ));
    setEditingTask(null);
    setIsFormOpen(false);
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        if (!t.completed) {
          setShowCelebration(true);
          setTimeout(() => setShowCelebration(false), 2500);
        }
        return { ...t, completed: !t.completed };
      }
      return t;
    }));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const startEdit = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const todayStr = new Date().toLocaleDateString('en-US', { 
    weekday: 'short', 
    month: 'short', 
    day: 'numeric' 
  });

  return (
    <div className="min-h-screen flex flex-col selection:bg-[#252525]/10 relative no-scrollbar bg-[#A668A6]">
      {showCelebration && (
        <div className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center bg-[#252525]/20 backdrop-blur-[2px]">
          <div className="flex flex-col items-center">
            <div className="mb-4">
              <span className="text-6xl animate-tulip inline-block">🌷</span>
            </div>
            <div className="bg-[#252525] px-8 py-4 rounded-3xl shadow-2xl animate-message border-4 border-[#A668A6]">
              <p className="text-white font-black text-lg tracking-tight italic text-center leading-tight">
                GOOD JOB!<br/>
                <span className="text-[#A668A6] text-sm uppercase tracking-widest">Here's a tulip for you</span>
              </p>
            </div>
          </div>
        </div>
      )}

      <header className="bg-[#252525] text-white px-6 py-8 rounded-b-[2.5rem] shadow-xl z-10">
        <div className="max-w-md mx-auto flex justify-between items-center">
          <div className="space-y-0.5">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-black tracking-tighter italic uppercase">CHIKU'S</h1>
              <button 
                onClick={requestNotificationPermission}
                className={`p-2 rounded-xl transition-all duration-300 ${notificationsEnabled ? 'text-[#A668A6] bg-[#A668A6]/10' : 'text-white/20 hover:text-white/40'}`}
                aria-label="Toggle notifications"
              >
                {notificationsEnabled ? <Icons.Bell /> : <Icons.BellOff />}
              </button>
            </div>
            <p className="text-[#A668A6] font-bold tracking-widest text-[9px] uppercase">{todayStr} • PLANNER</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-2xl font-black tabular-nums text-[#A668A6]">{stats.percent}%</div>
              <div className="text-[7px] font-black uppercase tracking-widest opacity-50">Done</div>
            </div>
            <div className="w-10 h-10 rounded-full border-2 border-[#A668A6]/20 flex items-center justify-center p-1">
               <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <path className="stroke-white/10" strokeWidth="4" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <path className="stroke-[#A668A6]" strokeWidth="4" strokeLinecap="round" fill="none" strokeDasharray={`${stats.percent}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
               </svg>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow px-6 pt-8 max-w-md mx-auto w-full flex flex-col">
        <div className="flex gap-2 mb-8 overflow-x-auto no-scrollbar">
          {(['all', 'pending', 'completed'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all duration-200 border-2 ${
                filter === f ? 'bg-[#252525] border-[#252525] text-white shadow-md' : 'bg-white/20 border-transparent text-white/60 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="space-y-3 flex-grow">
          {filteredTasks.length > 0 ? (
            filteredTasks.map(task => (
              <TaskItem key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} onEdit={startEdit} />
            ))
          ) : (
            <div className="py-20 text-center flex flex-col items-center gap-4 bg-white/10 rounded-[3rem] border-2 border-dashed border-white/20">
              <div className="w-14 h-14 bg-white/30 rounded-full flex items-center justify-center text-[#252525] float-animation text-xl">☕</div>
              <div className="px-6">
                <h3 className="text-white font-black text-sm italic">Peaceful Moment</h3>
                <p className="text-white/60 font-bold text-[10px] tracking-wide mt-1">Ready to set some new intentions, Chiku?</p>
              </div>
            </div>
          )}
        </div>

        <div 
          onClick={refreshQuote} 
          className="mt-16 -mx-6 px-10 py-12 text-center bg-[#2D2D2D] rounded-t-[3.5rem] border-t-2 border-[#252525] cursor-pointer hover:bg-[#333] active:scale-[0.99] transition-all shadow-[0_-15px_30px_-10px_rgba(0,0,0,0.3)]"
        >
           <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#A668A6] mb-4">Daily Whisper</p>
           <p className="text-base font-bold text-white/90 leading-relaxed italic">"{currentQuote}"</p>
           <div className="mt-6 flex justify-center opacity-20 gap-1.5">
             <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
             <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
             <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
           </div>
        </div>
      </main>

      <div className="fixed bottom-6 right-6 z-40">
        <button 
          onClick={() => { setEditingTask(null); setIsFormOpen(true); }} 
          className="w-14 h-14 bg-[#252525] text-[#A668A6] rounded-2xl flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-all border border-white/5"
        >
          <Icons.Plus />
        </button>
      </div>

      {isFormOpen && (
        <TaskForm 
          onSave={editingTask ? updateTask : addTask} 
          onCancel={() => { setIsFormOpen(false); setEditingTask(null); }} 
          initialTask={editingTask} 
        />
      )}
    </div>
  );
};

export default App;