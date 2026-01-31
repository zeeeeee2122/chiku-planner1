import React, { useState, useEffect } from 'react';
import { Task, Priority } from '../types.ts';
import { Icons, COLORS } from '../constants.tsx';

interface TaskFormProps {
  onSave: (task: Omit<Task, 'id' | 'createdAt' | 'completed'>) => void;
  initialTask?: Task | null;
  onCancel: () => void;
}

const TaskForm: React.FC<TaskFormProps> = ({ onSave, initialTask, onCancel }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description);
      setPriority(initialTask.priority);
      setStartTime(initialTask.startTime || '');
      setEndTime(initialTask.endTime || '');
    }
  }, [initialTask]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({ 
      title, 
      description, 
      priority, 
      startTime: startTime || undefined, 
      endTime: endTime || undefined 
    });
  };

  return (
    <div className="fixed inset-0 bg-[#252525]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
      <form 
        onSubmit={handleSubmit}
        className="bg-[#2D2D2D] rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden animate-in zoom-in slide-in-from-bottom-4 duration-200 border-2 border-[#252525]"
      >
        <div className="px-6 py-5 flex justify-between items-center border-b border-[#252525]">
          <h2 className="text-xl font-black tracking-tight text-white">
            {initialTask ? 'Modify Goal' : 'New Goal'}
          </h2>
          <button 
            type="button" 
            onClick={onCancel}
            className="w-8 h-8 rounded-full flex items-center justify-center text-white/30 hover:text-[#A668A6] transition-colors"
          >
            <Icons.Trash />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="block text-[8px] font-black uppercase tracking-[0.2em] text-white/40 mb-2 ml-1">Task Title</label>
            <input
              autoFocus
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Physics Revision"
              className="w-full px-4 py-3.5 rounded-xl bg-[#252525] border border-transparent focus:outline-none focus:border-[#A668A6] transition-all font-bold text-sm text-white placeholder:text-white/10"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-[8px] font-black uppercase tracking-[0.2em] text-white/40 mb-2 ml-1">From</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3 py-3 rounded-xl bg-[#252525] border border-transparent focus:outline-none focus:border-[#A668A6] transition-all font-bold text-xs text-white"
                />
             </div>
             <div>
                <label className="block text-[8px] font-black uppercase tracking-[0.2em] text-white/40 mb-2 ml-1">Until</label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-3 py-3 rounded-xl bg-[#252525] border border-transparent focus:outline-none focus:border-[#A668A6] transition-all font-bold text-xs text-white"
                />
             </div>
          </div>

          <div>
            <label className="block text-[8px] font-black uppercase tracking-[0.2em] text-white/40 mb-2 ml-1">Priority Level</label>
            <div className="grid grid-cols-3 gap-2">
              {(['low', 'medium', 'high'] as Priority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${
                    priority === p 
                      ? 'bg-[#A668A6] border-[#A668A6] text-white' 
                      : 'bg-[#252525] border-transparent text-white/40 hover:text-white/60'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[8px] font-black uppercase tracking-[0.2em] text-white/40 mb-2 ml-1">Additional Details</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What specifically needs doing?"
              className="w-full px-4 py-3 rounded-xl bg-[#252525] border border-transparent focus:outline-none focus:border-[#A668A6] transition-all font-bold text-xs text-white placeholder:text-white/10 h-24 resize-none"
            />
          </div>
        </div>

        <div className="px-6 pb-8">
          <button
            type="submit"
            className="w-full py-4 rounded-2xl text-[11px] font-black uppercase tracking-[0.15em] text-white bg-[#A668A6] hover:bg-[#b87ab8] transition-all active:scale-[0.98] shadow-lg shadow-[#A668A6]/10"
          >
            {initialTask ? 'Update Intentions' : 'Lock It In'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TaskForm;