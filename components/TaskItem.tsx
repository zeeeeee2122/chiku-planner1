import React, { useState } from 'react';
import { Task } from '../types.ts';
import { Icons, COLORS } from '../constants.tsx';
import { getSmartBreakdown } from '../services/geminiService.ts';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle, onDelete, onEdit }) => {
  const [isBreakingDown, setIsBreakingDown] = useState(false);
  const [suggestion, setSuggestion] = useState<string[] | null>(null);

  const handleSmartBreakdown = async () => {
    setIsBreakingDown(true);
    const result = await getSmartBreakdown(task.title, task.description);
    if (result) {
      setSuggestion(result.steps);
    }
    setIsBreakingDown(false);
  };

  const priorityStyles = {
    high: {
      container: 'bg-red-900/30 text-red-200 border-red-800/50 shadow-sm',
      dot: 'bg-red-500',
      animate: 'animate-priority-high'
    },
    medium: {
      container: 'bg-stone-800 text-stone-300 border-stone-700 shadow-sm',
      dot: 'bg-stone-500',
      animate: ''
    },
    low: {
      container: 'bg-stone-800 text-stone-500 border-stone-700 shadow-sm',
      dot: 'bg-stone-600',
      animate: ''
    },
  }[task.priority];

  const formatDisplayTime = (t: string) => {
    if (!t) return '';
    const [hours, minutes] = t.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'pm' : 'am';
    const displayH = h % 12 || 12;
    return `${displayH}:${minutes}${ampm}`;
  };

  const renderTimeRange = () => {
    if (!task.startTime && !task.endTime) return null;
    
    let timeString = '';
    if (task.startTime && task.endTime) {
      timeString = `${formatDisplayTime(task.startTime)} - ${formatDisplayTime(task.endTime)}`;
    } else if (task.startTime) {
      timeString = `Starts ${formatDisplayTime(task.startTime)}`;
    } else if (task.endTime) {
      timeString = `Until ${formatDisplayTime(task.endTime)}`;
    }

    return (
      <span className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-md bg-[#252525] text-white/40 border border-[#333] whitespace-nowrap">
        <Icons.Clock /> {timeString}
      </span>
    );
  };

  return (
    <div className={`task-enter group bg-[#2D2D2D] rounded-2xl border border-[#333] p-4 transition-all duration-200 hover:shadow-xl hover:border-[#444] ${task.completed ? 'opacity-50' : ''}`}>
      <div className="flex items-start gap-3">
        <button 
          onClick={() => onToggle(task.id)}
          className={`mt-0.5 flex-shrink-0 transition-all duration-200 active:scale-90`}
          style={{ color: task.completed ? '#A668A6' : '#444' }}
        >
          {task.completed ? <Icons.CheckCircle /> : <Icons.Circle />}
        </button>

        <div className="flex-grow min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h3 className={`font-bold text-base truncate tracking-tight`} style={{ color: task.completed ? '#666' : '#FFF', textDecoration: task.completed ? 'line-through' : 'none' }}>
              {task.title}
            </h3>
            
            <div className="flex items-center gap-1.5 ml-auto sm:ml-0">
              {renderTimeRange()}
              <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[8px] font-black uppercase tracking-widest transition-all ${priorityStyles.container} ${task.completed ? 'grayscale opacity-50' : priorityStyles.animate}`}>
                <span className={`w-1 h-1 rounded-full ${priorityStyles.dot} ${task.priority === 'high' && !task.completed ? 'animate-ping' : ''}`} />
                {task.priority === 'high' && <Icons.Alert />}
                {task.priority}
              </div>
            </div>
          </div>
          
          {task.description && (
            <p className={`text-xs mb-2 line-clamp-1 leading-relaxed font-medium`} style={{ color: task.completed ? '#444' : '#AAA' }}>
              {task.description}
            </p>
          )}

          {suggestion && (
            <div className="mt-3 bg-[#252525] rounded-xl p-3 border border-[#333] animate-in fade-in slide-in-from-top-1 duration-200">
              <p className="text-[9px] font-black uppercase tracking-widest mb-2 flex items-center gap-1 text-[#A668A6]">
                <Icons.Sparkles /> AI Guide
              </p>
              <ul className="text-xs space-y-1.5 font-medium text-white/70">
                {suggestion.map((step, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: '#A668A6' }}></span>
                    <span className="opacity-80">{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-center gap-4 mt-2 pt-2 border-t border-[#333] opacity-0 group-hover:opacity-100 transition-all duration-200">
            <button 
              onClick={handleSmartBreakdown}
              disabled={isBreakingDown}
              className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 disabled:opacity-50 hover:text-[#A668A6] transition-colors text-white/40"
            >
              <Icons.Sparkles /> {isBreakingDown ? '...' : 'Breakdown'}
            </button>
            <button 
              onClick={() => onEdit(task)}
              className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 transition-colors text-white/20 hover:text-white/60"
            >
              <Icons.Edit /> Edit
            </button>
            <button 
              onClick={() => onDelete(task.id)}
              className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 transition-colors text-white/10 hover:text-red-400"
            >
              <Icons.Trash /> Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskItem;