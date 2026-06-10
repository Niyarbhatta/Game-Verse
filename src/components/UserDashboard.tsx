import React, { useState, useEffect } from 'react';
import { Star, Bookmark, Download, Award, Gift, Bell, RefreshCw, Zap } from 'lucide-react';

interface Game {
  id: string;
  title: string;
  genre: string;
  coverUrl: string;
}

interface Guide {
  id: string;
  gameId: string;
  title: string;
  author: string;
}

interface DashboardSummary {
  favorites: Game[];
  wishlist: Game[];
  bookmarkedGuides: Guide[];
  downloadHistory: Game[];
  achievements: string[];
  level: number;
  xp: number;
  role: string;
}

interface UserDashboardProps {
  token: string;
  onViewGame: (gameId: string) => void;
  onClaimDaily: (updatedUser: any) => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ token, onViewGame, onClaimDaily }) => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const authHeader = { 'Authorization': `Bearer ${token}` };
      const [resSum, resNot] = await Promise.all([
        fetch('/api/dashboard/summary', { headers: authHeader }),
        fetch('/api/notifications', { headers: authHeader })
      ]);

      if (resSum.ok) {
        setSummary(await resSum.json());
      } else {
        setError('Error retrieving profile configurations.');
      }

      if (resNot.ok) {
        setNotifications(await resNot.json());
      }
    } catch (err) {
      setError('Connection parameters blocked.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [token]);

  const handleClaimDailyReward = async () => {
    setClaiming(true);
    setMsg('');
    setError('');
    try {
      const res = await fetch('/api/auth/claim-daily', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        setMsg(data.message);
        onClaimDaily(data.user);
        fetchDashboardData();
      } else {
        setError(data.message || 'Reward already logged today.');
      }
    } catch (err) {
      setError('Communication channels interrupted.');
    } finally {
      setClaiming(false);
    }
  };

  const handleDismissNotifications = async () => {
    try {
      const res = await fetch('/api/notifications/read-all', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const calculateProgressXp = (xp: number) => {
    // Each level is 1000 XP
    const currentLvlXp = xp % 1000;
    return (currentLvlXp / 1000) * 100;
  };

  if (loading && !summary) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-zinc-950 border border-zinc-900 rounded-2xl">
        <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mb-4" />
        <p className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">Syncing Gameverse Node Account...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 select-text" id="user-dashboard-node">
      {summary && (
        <>
          {/* Dashboard Header Profile Banner */}
          <div className="bg-gradient-to-r from-zinc-900 via-indigo-950/20 to-zinc-900 border border-zinc-800 rounded-2xl p-6 relative overflow-hidden shadow-2xl">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
            
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
              {/* Profile Level ring badge */}
              <div className="relative w-24 h-24 rounded-2xl bg-zinc-950 border border-zinc-800/80 flex flex-col items-center justify-center p-3 text-center shrink-0 shadow-lg group">
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">LEVEL</span>
                <span className="text-4xl font-extrabold text-cyan-400 leading-none mt-1">{summary.level}</span>
                <span className="text-[9px] text-zinc-500 font-bold mt-1 uppercase bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800">
                  {summary.role}
                </span>
              </div>

              {/* User overview and XP metrics */}
              <div className="flex-grow space-y-4 w-full">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-black text-white tracking-tight uppercase">Dashboard Intelligence Overview</h2>
                    <p className="text-xs text-zinc-400 mt-0.5">Explore active profiles achievements, collections, and server-tier rewards</p>
                  </div>

                  <button
                    onClick={handleClaimDailyReward}
                    disabled={claiming}
                    className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-zinc-950 font-black text-xs uppercase rounded-xl border border-amber-400/20 flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg active:scale-95 disabled:opacity-50"
                  >
                    <Gift className="w-4 h-4 text-zinc-950" />
                    {claiming ? 'Claiming...' : 'Claim 100 XP Daily'}
                  </button>
                </div>

                {/* Micro Messages banners */}
                {msg && <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">{msg}</div>}
                {error && <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold">{error}</div>}

                {/* Interactive XP progress bar */}
                <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-3">
                  <div className="flex justify-between items-center text-xs text-zinc-300 font-bold mb-1.5">
                    <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-cyan-400 fill-cyan-400" /> Platform Experience Node</span>
                    <span>{summary.xp % 1000} / 1000 <span className="text-zinc-500">({summary.xp} Total XP)</span></span>
                  </div>
                  <div className="w-full bg-zinc-900 rounded-full h-3 border border-zinc-800/60 overflow-hidden p-0.5">
                    <div 
                      className="bg-gradient-to-r from-cyan-400 to-indigo-600 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${calculateProgressXp(summary.xp)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Achievements Grid section */}
          <div className="bg-zinc-950 border border-zinc-800 p-5 rounded-2xl select-none">
            <h3 className="font-extrabold text-sm text-zinc-200 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500 fill-amber-500" /> Secured Badges & Achievements
            </h3>
            {summary.achievements.length === 0 ? (
              <p className="text-zinc-600 text-xs py-3 text-center">No achievements unlocked yet. Secure XP through guides and games feedback!</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {summary.achievements.map((achievement, i) => (
                  <div key={i} className="bg-zinc-900/60 p-3 rounded-xl border border-zinc-800/80 hover:border-amber-400/40 text-center flex flex-col items-center justify-center transition-all duration-300 group">
                    <div className="w-9 h-9 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-2 group-hover:scale-110 transition-transform">
                      <Award className="w-5 h-5 fill-current" />
                    </div>
                    <span className="text-xs font-black text-zinc-200 line-clamp-1">{achievement}</span>
                    <span className="text-[9px] text-zinc-500 font-bold mt-0.5">UNLOCKED VERIFIED</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Multi items arrays container grids */}
          <div className="grid lg:grid-cols-3 gap-6">
            
            {/* FAVORITE COLLECTION list */}
            <div className="bg-zinc-900/40 p-5 border border-zinc-800/80 rounded-2xl flex flex-col h-[320px]">
              <h3 className="font-extrabold text-sm text-zinc-200 uppercase tracking-wider mb-3 flex items-center gap-1.5 pb-2 border-b border-zinc-800/60">
                <Star className="w-4 h-4 text-indigo-400 fill-indigo-400" /> Favorites ({summary.favorites.length})
              </h3>
              {summary.favorites.length === 0 ? (
                <div className="flex-grow flex items-center justify-center text-center">
                  <p className="text-xs text-zinc-500">No favorite games added.<br/>Browse the catalog and tap favorite icons!</p>
                </div>
              ) : (
                <div className="flex-grow overflow-y-auto space-y-2 pr-1">
                  {summary.favorites.map(g => (
                    <div key={g.id} className="flex items-center gap-3 p-2 bg-zinc-950/80 rounded-xl border border-zinc-800 hover:border-indigo-500/30 transition-all cursor-pointer" onClick={() => onViewGame(g.id)}>
                      <img src={g.coverUrl} className="w-10 h-10 rounded-lg object-cover shrink-0" onError={e=>(e.target as any).src='https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=150'} />
                      <div className="truncate">
                        <h4 className="text-xs font-bold text-zinc-200 group-hover:text-cyan-400 truncate">{g.title}</h4>
                        <p className="text-[10px] text-zinc-500 truncate">{g.genre}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* WISHLIST TRACKS list */}
            <div className="bg-zinc-900/40 p-5 border border-zinc-800/80 rounded-2xl flex flex-col h-[320px]">
              <h3 className="font-extrabold text-sm text-zinc-200 uppercase tracking-wider mb-3 flex items-center gap-1.5 pb-2 border-b border-zinc-800/60">
                <Bookmark className="w-4 h-4 text-cyan-400" /> Wishlist ({summary.wishlist.length})
              </h3>
              {summary.wishlist.length === 0 ? (
                <div className="flex-grow flex items-center justify-center text-center">
                  <p className="text-xs text-zinc-500">Your wishlist is empty.<br/>Bookmark awesome custom games!</p>
                </div>
              ) : (
                <div className="flex-grow overflow-y-auto space-y-2 pr-1">
                  {summary.wishlist.map(g => (
                    <div key={g.id} className="flex items-center gap-3 p-2 bg-zinc-950/80 rounded-xl border border-zinc-800 hover:border-cyan-500/30 transition-all cursor-pointer" onClick={() => onViewGame(g.id)}>
                      <img src={g.coverUrl} className="w-10 h-10 rounded-lg object-cover shrink-0" onError={e=>(e.target as any).src='https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=150'} />
                      <div className="truncate">
                        <h4 className="text-xs font-bold text-zinc-200 group-hover:text-cyan-400 truncate">{g.title}</h4>
                        <p className="text-[10px] text-zinc-500 truncate">{g.genre}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* BOOKMARKED STRATEGIES list */}
            <div className="bg-zinc-900/40 p-5 border border-zinc-800/80 rounded-2xl flex flex-col h-[320px]">
              <h3 className="font-extrabold text-sm text-zinc-200 uppercase tracking-wider mb-3 flex items-center gap-1.5 pb-2 border-b border-zinc-800/60">
                <Award className="w-4 h-4 text-emerald-400" /> Bookmarks ({summary.bookmarkedGuides.length})
              </h3>
              {summary.bookmarkedGuides.length === 0 ? (
                <div className="flex-grow flex items-center justify-center text-center">
                  <p className="text-xs text-zinc-500">No guides bookmarked.<br/>Browse beginner and pro tactics and hit bookmark!</p>
                </div>
              ) : (
                <div className="flex-grow overflow-y-auto space-y-2 pr-1">
                  {summary.bookmarkedGuides.map(gu => (
                    <div key={gu.id} className="p-2.5 bg-zinc-950/80 rounded-xl border border-zinc-800 flex items-center justify-between">
                      <div className="truncate shrink">
                        <h4 className="text-xs font-bold text-zinc-200 truncate">{gu.title}</h4>
                        <p className="text-[10px] text-zinc-500 truncate">By {gu.author} (for {gu.gameId})</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            
            {/* NOTIFICATIONS LOG */}
            <div className="bg-zinc-900/30 p-5 rounded-2xl border border-zinc-800">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800/60 mb-4">
                <h3 className="font-extrabold text-sm text-zinc-200 uppercase tracking-wider flex items-center gap-2">
                  <Bell className="w-4 h-4 text-amber-500 animate-bounce" /> Tactical Notifications ({notifications.length})
                </h3>
                {notifications.some(n=>!n.isRead) && (
                  <button onClick={handleDismissNotifications} className="text-[10px] font-bold text-cyan-400 hover:text-white transition-all cursor-pointer uppercase">
                    Mark Read
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <p className="text-xs text-zinc-600 text-center py-6">All channels clear. No active notification nodes.</p>
              ) : (
                <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                  {notifications.map(n => (
                    <div key={n.id} className={`p-3 rounded-xl border transition-all ${
                      n.isRead ? 'bg-zinc-950/40 border-zinc-900 text-zinc-400' : 'bg-zinc-900 border-zinc-800 text-zinc-100 shadow-md shadow-zinc-950/40'
                    }`}>
                      <h4 className="text-xs font-bold">{n.title}</h4>
                      <p className="text-[11px] mt-0.5 text-zinc-405 leading-relaxed">{n.message}</p>
                      <span className="text-[9px] text-zinc-600 font-bold block mt-1.5">{new Date(n.date).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* DOWNLOADING TRAVELS HISTORY */}
            <div className="bg-zinc-900/30 p-5 rounded-2xl border border-zinc-800">
              <h3 className="font-extrabold text-sm text-zinc-200 uppercase tracking-wider pb-3 border-b border-zinc-800/60 mb-4 flex items-center gap-2">
                <Download className="w-4 h-4 text-indigo-400" /> Recorded downloads ({summary.downloadHistory.length})
              </h3>
              {summary.downloadHistory.length === 0 ? (
                <p className="text-xs text-zinc-600 text-center py-6">No historical records available. Tap "Official Store Download" inside details pages!</p>
              ) : (
                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {summary.downloadHistory.map(g => (
                    <div key={g.id} className="flex items-center justify-between p-2.5 bg-zinc-950 rounded-lg border border-zinc-900 hover:border-zinc-800 cursor-pointer" onClick={() => onViewGame(g.id)}>
                      <div className="truncate shrink mr-2">
                        <h4 className="text-xs font-bold text-zinc-200 truncate">{g.title}</h4>
                        <p className="text-[10px] text-zinc-500 truncate">{g.genre}</p>
                      </div>
                      <span className="px-2 py-0.5 text-[9px] font-bold text-emerald-400 bg-emerald-500/5 border border-emerald-500/20 rounded uppercase">Downloaded</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </>
      )}
    </div>
  );
};
