import React, { useState, useEffect } from 'react';
import { Shield, PlusCircle, Trash, Award, Users, Database, LayoutDashboard, FileText, Calendar } from 'lucide-react';

interface Game {
  id: string;
  title: string;
  genre: string;
  developer: string;
  category: 'Mobile' | 'PC / Console';
}

interface User {
  id: string;
  username: string;
  email: string;
  role: 'User' | 'Admin';
  level: number;
  xp: number;
}

interface AdminPanelProps {
  token: string;
  onRefreshGames: () => void;
  games: Game[];
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ token, onRefreshGames, games }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [subTab, setSubTab] = useState<'analytics' | 'games' | 'users'>('analytics');
  
  // New Game Form
  const [newGame, setNewGame] = useState({
    title: '',
    developer: '',
    publisher: '',
    genre: '',
    category: 'PC / Console',
    coverUrl: '',
    platforms: 'PC',
    description: '',
    minSpecs: 'Standard gaming configuration (Intel i3, 8GB RAM)',
    recSpecs: 'Premium gaming configuration (Intel i7, 16GB RAM, RTX Graphics)'
  });



  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchUsersAndAnalytics = async () => {
    try {
      const authHeader = { 'Authorization': `Bearer ${token}` };
      
      const [resUsers, resAn] = await Promise.all([
        fetch('/api/admin/users', { headers: authHeader }),
        fetch('/api/admin/analytics', { headers: authHeader })
      ]);

      if (resUsers.ok) setUsers(await resUsers.json());
      if (resAn.ok) setAnalytics(await resAn.json());
    } catch (err) {
      console.error('Failed to load admin logs:', err);
    }
  };

  useEffect(() => {
    fetchUsersAndAnalytics();
  }, [token]);

  const handleRoleToggle = async (userId: string, currentRole: 'User' | 'Admin') => {
    const nextRole = currentRole === 'Admin' ? 'User' : 'Admin';
    try {
      const res = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role: nextRole })
      });
      if (res.ok) {
        setMessage(`Success: Changed role for User.`);
        fetchUsersAndAnalytics();
      } else {
        setError('Error updating user permissions.');
      }
    } catch (err) {
      setError('Failed communication server.');
    }
  };

  const handleAddGame = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');

    const platformsArray = newGame.platforms.split(',').map(p => p.trim());
    const requirementsObj = {
      minimum: newGame.minSpecs.split('\n').map(s => s.trim()),
      recommended: newGame.recSpecs.split('\n').map(s => s.trim())
    };

    const payload = {
      title: newGame.title,
      developer: newGame.developer,
      publisher: newGame.publisher,
      genre: newGame.genre,
      category: newGame.category,
      coverUrl: newGame.coverUrl || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=600',
      platforms: platformsArray,
      description: newGame.description,
      requirements: requirementsObj
    };

    try {
      const res = await fetch('/api/games', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(`Success: "${newGame.title}" published!`);
        setNewGame({
          title: '', developer: '', publisher: '', genre: '',
          category: 'PC / Console', coverUrl: '', platforms: 'PC',
          description: '', minSpecs: '', recSpecs: ''
        });
        onRefreshGames();
        fetchUsersAndAnalytics();
      } else {
        setError(data.message || 'Verification Error.');
      }
    } catch (err) {
      setError('Communication channels obstructed.');
    }
  };

  const handleDeleteGame = async (gameId: string) => {
    if (!window.confirm('Delete this game database record forever?')) return;
    try {
      const res = await fetch(`/api/games/${gameId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setMessage('Record removed successfully.');
        onRefreshGames();
        fetchUsersAndAnalytics();
      } else {
        setError('Failed deleting record.');
      }
    } catch (err) {
      setError('Connection refused.');
    }
  };



  return (
    <div className="bg-zinc-950 border border-zinc-800/80 rounded-2xl p-6 min-h-[600px] shadow-2xl relative select-text" id="admin-panel-console">
      {/* Tab Header console */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-zinc-800/60 mb-6">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-indigo-400 animate-pulse" />
          <div>
            <h2 className="text-xl font-black tracking-tight text-white uppercase font-sans">CONTROL DECK</h2>
            <p className="text-xs text-zinc-400">Security authorizations level: platform supreme administrator</p>
          </div>
        </div>

        {/* Subnavigation chips */}
        <div className="flex gap-1 bg-zinc-900 border border-zinc-800 p-1 rounded-xl">
          {(['analytics', 'games', 'users'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => { setSubTab(tab); setMessage(''); setError(''); }}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer capitalize transition-all ${
                subTab === tab 
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-zinc-950 font-black shadow-md' 
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {tab === 'analytics' && <LayoutDashboard className="w-3.5 h-3.5 inline mr-1" />}
              {tab === 'games' && <Database className="w-3.5 h-3.5 inline mr-1" />}
              {tab === 'users' && <Users className="w-3.5 h-3.5 inline mr-1" />}
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Success / Error Banners */}
      {message && <div className="p-3 mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">{message}</div>}
      {error && <div className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold">{error}</div>}

      {/* 1. ANALYTICS PREVIEW */}
      {subTab === 'analytics' && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Total Downloads</p>
                <h4 className="text-2xl font-black text-cyan-400 mt-1">{analytics.totalDownloads.toLocaleString()}</h4>
              </div>
              <Database className="w-8 h-8 text-cyan-500/20" />
            </div>
            <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Active Users</p>
                <h4 className="text-2xl font-black text-indigo-400 mt-1">{analytics.activeUsers}</h4>
              </div>
              <Users className="w-8 h-8 text-indigo-500/20" />
            </div>
            <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Review Logs</p>
                <h4 className="text-2xl font-black text-emerald-400 mt-1">{analytics.totalReviews}</h4>
              </div>
              <Award className="w-8 h-8 text-emerald-500/20" />
            </div>
            <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Tournaments</p>
                <h4 className="text-2xl font-black text-amber-500 mt-1">{analytics.totalTournaments}</h4>
              </div>
              <Calendar className="w-8 h-8 text-amber-500/20" />
            </div>
          </div>

          <div className="bg-zinc-900/40 p-5 rounded-2xl border border-zinc-800">
            <h3 className="font-bold text-small text-zinc-200 mb-3 flex items-center gap-1.5 uppercase tracking-wide">
              📊 Core Game Analytics
            </h3>
            <div className="grid md:grid-cols-2 gap-5">
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <p className="text-xs text-zinc-400">Supreme Download King</p>
                <h4 className="text-lg font-black text-white mt-1">{analytics.popularGame}</h4>
              </div>
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <p className="text-xs text-zinc-400">System Security Logs</p>
                <div className="flex items-center gap-1 px-2.5 py-1 text-emerald-400 border border-emerald-500/30 bg-emerald-500/5 rounded-lg text-xs font-bold mt-2.5 w-fit">
                  <Shield className="w-3.5 h-3.5" /> Core firewall status: ONLINE 200
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. MANAGE GAMES (CRUD) */}
      {subTab === 'games' && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Add Game Form */}
          <form onSubmit={handleAddGame} className="bg-zinc-900/40 p-5 border border-zinc-800/80 rounded-xl space-y-4">
            <h3 className="font-black text-sm text-zinc-200 flex items-center gap-2 uppercase tracking-wide">
              <PlusCircle className="w-4 h-4 text-cyan-400" /> Catalog New Game
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] text-zinc-400 font-bold mb-1">GAME TITLE</label>
                <input
                  required
                  type="text"
                  value={newGame.title}
                  onChange={e => setNewGame({...newGame, title: e.target.value})}
                  className="w-full bg-zinc-950 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500"
                  placeholder="e.g. Free Fire MAX"
                />
              </div>
              <div>
                <label className="block text-[10px] text-zinc-400 font-bold mb-1">GENRE</label>
                <input
                  required
                  type="text"
                  value={newGame.genre}
                  onChange={e => setNewGame({...newGame, genre: e.target.value})}
                  className="w-full bg-zinc-950 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-100 focus:outline-none"
                  placeholder="e.g. Tactical Shooter"
                />
              </div>
              <div>
                <label className="block text-[10px] text-zinc-400 font-bold mb-1">DEVELOPER</label>
                <input
                  required
                  type="text"
                  value={newGame.developer}
                  onChange={e => setNewGame({...newGame, developer: e.target.value})}
                  className="w-full bg-zinc-950 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-100 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] text-zinc-400 font-bold mb-1">PUBLISHER</label>
                <input
                  required
                  type="text"
                  value={newGame.publisher}
                  onChange={e => setNewGame({...newGame, publisher: e.target.value})}
                  className="w-full bg-zinc-950 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-100 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] text-zinc-400 font-bold mb-1">PLATFORMS (comma separated)</label>
                <input
                  type="text"
                  value={newGame.platforms}
                  onChange={e => setNewGame({...newGame, platforms: e.target.value})}
                  className="w-full bg-zinc-950 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-100 focus:outline-none"
                  placeholder="Android, iOS"
                />
              </div>
              <div>
                <label className="block text-[10px] text-zinc-400 font-bold mb-1">CATEGORY</label>
                <select
                  value={newGame.category}
                  onChange={e => setNewGame({...newGame, category: e.target.value as any})}
                  className="w-full bg-zinc-950 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-400 focus:outline-none"
                >
                  <option value="Mobile">Mobile</option>
                  <option value="PC / Console">PC / Console</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-zinc-400 font-bold mb-1">COVER ARTWORK URL</label>
              <input
                type="text"
                value={newGame.coverUrl}
                onChange={e => setNewGame({...newGame, coverUrl: e.target.value})}
                className="w-full bg-zinc-950 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-100 focus:outline-none placeholder:text-zinc-700"
                placeholder="https://images.unsplash.com/..."
              />
            </div>

            <div>
              <label className="block text-[10px] text-zinc-400 font-bold mb-1">GAME OVERVIEW DESCRIPTION</label>
              <textarea
                required
                rows={3}
                value={newGame.description}
                onChange={e => setNewGame({...newGame, description: e.target.value})}
                className="w-full bg-zinc-950 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-100 focus:outline-none resize-none"
                placeholder="Brief summary..."
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-cyan-500 text-zinc-950 font-black tracking-wider uppercase text-xs rounded-lg hover:bg-cyan-400 transition-all cursor-pointer"
            >
              Add records
            </button>
          </form>

          {/* Quick List & Delete */}
          <div className="bg-zinc-900/40 p-5 border border-zinc-800/80 rounded-xl">
            <h3 className="font-black text-sm text-zinc-200 uppercase tracking-wide mb-4">
              ⚔️ Active Records Management ({games.length})
            </h3>
            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
              {games.map(g => (
                <div key={g.id} className="flex items-center justify-between p-3 bg-zinc-900 rounded-lg border border-zinc-800/60">
                  <div>
                    <h4 className="text-xs font-bold text-zinc-200">{g.title}</h4>
                    <p className="text-[10px] text-zinc-500">{g.genre} • {g.developer}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteGame(g.id)}
                    className="p-1.5 rounded-lg bg-zinc-800 hover:bg-rose-600 border border-zinc-800 hover:border-rose-500 text-zinc-400 hover:text-white transition-all cursor-pointer"
                    title="Delete record"
                  >
                    <Trash className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. USER MANAGEMENT ROLE DECK */}
      {subTab === 'users' && (
        <div className="bg-zinc-900/30 p-5 rounded-xl border border-zinc-800">
          <h3 className="font-black text-sm text-zinc-200 uppercase mb-4 tracking-wide flex items-center gap-2">
            <Shield className="w-4 h-4 text-indigo-400" /> Platform Security Authorizations
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead>
                <tr className="border-b border-zinc-800 text-[10px] uppercase tracking-wider text-zinc-500">
                  <th className="py-2.5">Username</th>
                  <th className="py-2.5">Email</th>
                  <th className="py-2.5">Level/XP</th>
                  <th className="py-2.5">Role Authorization</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/40">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-zinc-900/20">
                    <td className="py-3 font-semibold text-zinc-200">{u.username}</td>
                    <td className="py-3 text-zinc-400">{u.email}</td>
                    <td className="py-3 font-semibold text-cyan-400">LV {u.level} <span className="text-zinc-500 font-normal">({u.xp} XP)</span></td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 text-[10px] rounded-full font-black ${
                        u.role === 'Admin' ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30' : 'bg-zinc-800 text-zinc-400'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      {u.username !== 'admin' && (
                        <button
                          onClick={() => handleRoleToggle(u.id, u.role)}
                          className="px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase bg-zinc-800 text-zinc-200 hover:bg-indigo-600 hover:text-white rounded-md border border-zinc-700 transition-all cursor-pointer"
                        >
                          Modify
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
