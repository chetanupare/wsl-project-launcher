import { useEffect, useState, useRef } from 'react';
import { Terminal, Code2, Rocket, ChevronRight, Box, Flame, Layout, Droplets, MousePointer2, Code, Zap, TerminalSquare, AlignLeft, Link2, Database, Server, Loader2 } from 'lucide-react';
import './index.css';

function App() {
  const [projects, setProjects] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);

  // Accordion details
  const [expandedProject, setExpandedProject] = useState(null);
  const [projectDetails, setProjectDetails] = useState({});
  const [detailsLoading, setDetailsLoading] = useState(false);

  const dropdownRef = useRef(null);

  useEffect(() => {
    async function load() {
      if (window.electronAPI) {
        const data = await window.electronAPI.fetchProjectsData();
        const activeContainers = await window.electronAPI.fetchActiveContainers();

        const pWithStatus = data.map(proj => {
           const isOnline = activeContainers.some(c => c.includes(`ddev-${proj.name}-web`));
           return { name: proj.name, type: proj.type, online: isOnline };
        });
        
        setProjects(pWithStatus);
        setLoadingList(false);
      }
    }
    load();
    
    const interval = setInterval(async () => {
        if (window.electronAPI) {
            const activeContainers = await window.electronAPI.fetchActiveContainers();
            setProjects(prev => prev.map(p => {
                const isOnline = activeContainers.some(c => c.includes(`ddev-${p.name}-web`));
                return { ...p, online: isOnline };
            }));
        }
    }, 5000);

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        clearInterval(interval);
    };
  }, []);

  const handleLaunch = async (name, ide) => {
    setDropdownOpen(null);
    if (window.electronAPI) {
        await window.electronAPI.launchProject(name, ide);
    }
  };

  const toggleCollapse = () => {
      const newState = !isCollapsed;
      setIsCollapsed(newState);
      if (window.electronAPI) {
          window.electronAPI.resizeWindow(newState);
      }
  };

  const handleCardClick = async (name) => {
      if (expandedProject === name) {
          setExpandedProject(null);
          return;
      }
      setExpandedProject(name);
      
      if (!projectDetails[name]) {
          setDetailsLoading(true);
          if (window.electronAPI) {
              const details = await window.electronAPI.fetchDdevDetails(name);
              setProjectDetails(prev => ({ ...prev, [name]: details }));
          }
          setDetailsLoading(false);
      }
  };

  const getGreeting = () => {
      const hour = new Date().getHours();
      if (hour < 12) return "Good Morning";
      if (hour < 17) return "Good Afternoon";
      return "Good Evening";
  };

  const moreEditors = [
      { name: 'cursor', icon: <MousePointer2 size={14} /> },
      { name: 'code', icon: <Code size={14} /> },
      { name: 'zed', icon: <Zap size={14} /> },
      { name: 'vim', icon: <TerminalSquare size={14} /> },
      { name: 'nano', icon: <AlignLeft size={14} /> },
      { name: 'nvim', icon: <Terminal size={14} /> }
  ];

  const getLogo = (type) => {
      if (type.includes('drupal')) return <Droplets size={20} className="text-cyan-400 mr-3 shrink-0" />;
      if (type.includes('laravel')) return <Flame size={20} className="text-red-500 mr-3 shrink-0" />;
      if (type.includes('wordpress')) return <Layout size={20} className="text-blue-400 mr-3 shrink-0" />;
      return <Box size={20} className="text-gray-400 mr-3 shrink-0" />;
  };

  if (isCollapsed) {
      return (
          <div className="w-screen h-screen bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-l-2xl flex flex-col items-center shadow-[-5px_0_20px_rgba(0,0,0,0.5)] transition-all group hover:bg-slate-800/60 relative overflow-hidden">
              {/* DRAG HANDLE */}
              <div style={{WebkitAppRegion: 'drag'}} className="w-full h-6 flex items-center justify-center pt-2 cursor-move opacity-50 hover:opacity-100 shrink-0">
                  <div className="w-3 h-1 border-y border-white/50"></div>
              </div>
              
              {/* CLICKABLE AREA */}
              <div className="flex-1 w-full flex items-center justify-center relative cursor-pointer" onClick={toggleCollapse} style={{WebkitAppRegion: 'no-drag'}} title="Expand WSL Projects">
                  <div className="absolute left-[2px] w-[1px] h-8 bg-white/30 rounded-full group-hover:bg-indigo-400 transition-colors shadow-[0_0_8px_rgba(255,255,255,0.2)] group-hover:shadow-[0_0_12px_rgba(129,140,248,0.6)]"></div>
                  <h1 className="text-white/70 font-bold tracking-[0.2em] text-[9px] whitespace-nowrap select-none" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>PROJECTS</h1>
              </div>
          </div>
      );
  }

  return (
    <div className="w-screen h-screen bg-slate-900/95 backdrop-blur-3xl border border-white/20 rounded-3xl p-5 text-white overflow-hidden flex flex-col shadow-[0_16px_40px_-5px_rgba(0,0,0,0.6)]">
        {/* DRAG REGION */}
        <div className="flex justify-between items-start mb-4" style={{WebkitAppRegion: 'drag'}}>
            <div>
                <p className="text-white/60 text-xs font-medium tracking-wide mb-1 select-none">{getGreeting()}, Chetan!</p>
                <h1 className="text-[17px] font-bold tracking-tight bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent select-none cursor-move pb-1 leading-tight">Which project you want to work on?</h1>
            </div>
            
            <button 
                onClick={toggleCollapse} 
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95 shrink-0 ml-3"
                style={{WebkitAppRegion: 'no-drag'}}
                title="Hide Widget"
            >
                <ChevronRight size={16} />
            </button>
        </div>
        
        {loadingList ? (
            <div className="flex-1 flex items-center justify-center" style={{WebkitAppRegion: 'no-drag'}}>
                <Loader2 size={32} className="animate-spin text-indigo-400" />
            </div>
        ) : (
            <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar" style={{WebkitAppRegion: 'no-drag'}}>
                {projects.map(p => (
                    <div key={p.name} className="group relative p-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-300 hover:shadow-lg">
                        
                        {/* Header Row (Clickable for details) */}
                        <div 
                            className="flex items-center justify-between mb-3 cursor-pointer group/header"
                            onClick={() => handleCardClick(p.name)}
                        >
                            <div className="flex items-center">
                                {getLogo(p.type)}
                                <h2 className="text-sm font-semibold tracking-tight group-hover/header:text-indigo-300 transition-colors">{p.name}</h2>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className={`w-2.5 h-2.5 rounded-full ${p.online ? 'bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.7)]' : 'bg-red-400 shadow-[0_0_10px_rgba(248,113,113,0.7)]'}`}></div>
                            </div>
                        </div>
                        
                        {/* Action Buttons */}
                        <div className="flex space-x-2">
                            <button onClick={() => handleLaunch(p.name, 'antigravity')} className="flex-1 flex items-center justify-center bg-indigo-500/20 hover:bg-indigo-500/40 active:scale-95 text-indigo-300 text-[11px] font-semibold py-1.5 rounded-xl border border-indigo-500/30 transition-all cursor-pointer">
                                <Rocket size={12} className="mr-1.5 shrink-0" /> Antigravity
                            </button>
                            <button onClick={() => handleLaunch(p.name, 'opencode')} className="flex-1 flex items-center justify-center bg-white/10 hover:bg-white/20 active:scale-95 text-white text-[11px] font-semibold py-1.5 rounded-xl border border-white/10 transition-all cursor-pointer">
                                <Code2 size={12} className="mr-1.5 shrink-0" /> OpenCode
                            </button>
                            
                            <div className="relative" style={{WebkitAppRegion: 'no-drag'}}>
                                <button onClick={() => setDropdownOpen(dropdownOpen === p.name ? null : p.name)} className="w-9 h-full bg-white/5 hover:bg-white/15 active:scale-95 text-white flex items-center justify-center rounded-xl border border-white/10 transition-all cursor-pointer">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
                                </button>

                                {dropdownOpen === p.name && (
                                    <div ref={dropdownRef} className="absolute right-0 top-full mt-2 w-max bg-slate-800/95 backdrop-blur-xl border border-white/20 rounded-xl shadow-2xl overflow-hidden z-50 py-1 flex flex-col items-start origin-top-right animate-in fade-in zoom-in-95 duration-200">
                                        {moreEditors.map(editor => (
                                            <button 
                                                key={editor.name}
                                                onClick={() => handleLaunch(p.name, editor.name)}
                                                className="w-full flex items-center px-4 py-2.5 text-[11px] font-medium text-gray-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer capitalize"
                                            >
                                                <span className="mr-3 opacity-70">{editor.icon}</span> {editor.name}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Expandable Details Accordion */}
                        <div 
                            className={`overflow-hidden transition-all duration-300 ease-in-out ${expandedProject === p.name ? 'max-h-40 opacity-100 mt-3' : 'max-h-0 opacity-0 mt-0'}`}
                        >
                            <div className="bg-black/20 rounded-xl p-3 border border-white/5 flex flex-col gap-2.5">
                                {expandedProject === p.name && detailsLoading && !projectDetails[p.name] ? (
                                    <div className="flex items-center justify-center py-4">
                                        <Loader2 size={16} className="animate-spin text-indigo-400" />
                                    </div>
                                ) : projectDetails[p.name] ? (
                                    <>
                                        <div className="flex items-center text-[11px] text-gray-300">
                                            <Link2 size={12} className="mr-2 text-indigo-400 shrink-0" />
                                            <span className="truncate">{projectDetails[p.name].url}</span>
                                        </div>
                                        <div className="flex items-center text-[11px] text-gray-300">
                                            <Server size={12} className="mr-2 text-blue-400 shrink-0" />
                                            <span>PHP {projectDetails[p.name].php}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-[11px] text-gray-300">
                                            <div className="flex items-center">
                                                <Database size={12} className="mr-2 text-green-400 shrink-0" />
                                                <span>{projectDetails[p.name].db}</span>
                                            </div>
                                            <span className="bg-white/10 px-1.5 py-0.5 rounded font-mono border border-white/5">{projectDetails[p.name].port}</span>
                                        </div>
                                    </>
                                ) : null}
                            </div>
                        </div>

                    </div>
                ))}
            </div>
        )}
    </div>
  );
}

export default App;
