import React, { useState, useEffect } from 'react';
import { 
  Gamepad2, Search, Film, Star, Download, Flame, Trophy, Calendar, 
  Newspaper, Users, Cpu, Shield, User, LogIn, ChevronRight, Check,
  Bot, HelpCircle, ArrowRight, BookOpen, Send, Sparkles, MessageSquare, Plus, Mail, Heart, Clock,
  Bookmark
} from 'lucide-react';
import { GameCard } from './components/GameCard';
import { AIWidget } from './components/AIWidget';
import { AdminPanel } from './components/AdminPanel';
import { UserDashboard } from './components/UserDashboard';

interface Game {
  id: string;
  title: string;
  developer: string;
  publisher: string;
  releaseDate: string;
  genre: string;
  platforms: string[];
  coverUrl: string;
  rating: number;
  downloadCount: number;
  description: string;
  category: 'Mobile' | 'PC / Console';
  requirements: { minimum: string[]; recommended: string[] };
  downloadUrls: { [platform: string]: string };
  media: { type: string; url: string; caption: string }[];
}

interface News {
  id: string;
  title: string;
  category: 'Latest' | 'Updates' | 'Esports' | 'Tournaments';
  date: string;
  summary: string;
  content: string;
  imageUrl: string;
  author: string;
}

interface Tournament {
  id: string;
  title: string;
  gameId: string;
  gameTitle: string;
  status: 'Upcoming' | 'Ongoing' | 'Finished';
  registrationDeadline: string;
  matchDate: string;
  prizePool: string;
  matchSchedule: string[];
  results: string[];
  teamsRegistered: { teamName: string; players: string[] }[];
}

interface Post {
  id: string;
  userId: string;
  username: string;
  gameId: string | null;
  title: string;
  content: string;
  likes: number;
  likedBy?: string[];
  replies: { id?: string; username: string; content: string; date: string }[];
  createdAt: string;
}

interface Guide {
  id: string;
  gameId: string;
  type: 'beginner' | 'advanced';
  title: string;
  author: string;
  content: string[];
  likes: number;
}

export default function App() {
  // Global Navigation & Auth States
  const [activeTab, setActiveTab] = useState<'home' | 'library' | 'community' | 'tournaments' | 'leaderboard' | 'requests' | 'ai-assistant' | 'dashboard' | 'admin' | 'contact'>('home');
  const [token, setToken] = useState<string | null>(localStorage.getItem('gv_token'));
  const [user, setUser] = useState<any | null>(null);
  
  // Game Library Database states
  const [games, setGames] = useState<Game[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [communityPosts, setCommunityPosts] = useState<Post[]>([]);
  const [guides, setGuides] = useState<Guide[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);

  // Search, Filters & Sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [selectedPlatform, setSelectedPlatform] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All'); // Mobile / PC / Console
  const [sortBy, setSortBy] = useState<'rating' | 'popularity'>('rating');

  // Deep Views
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  // Modals & Action States
  const [loginForm, setLoginForm] = useState({ usernameOrEmail: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [registerError, setRegisterError] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState('');

  // Interactive content inputs
  const [reviewInput, setReviewInput] = useState({ rating: 5, comment: '' });
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [activeReviews, setActiveReviews] = useState<any[]>([]);
  const [newPostForm, setNewPostForm] = useState({ title: '', content: '', gameId: '' });
  const [postSuccess, setPostSuccess] = useState('');
  const [forumReplyInput, setForumReplyInput] = useState('');
  const [tourTeamForm, setTourTeamForm] = useState({ teamName: '', player1: '', player2: '', player3: '' });
  const [tourSuccess, setTourSuccess] = useState('');
  const [reqGameForm, setReqGameForm] = useState({ title: '', platform: 'PC', genre: '' });
  const [reqSuccess, setReqSuccess] = useState('');

  // Layout configs
  const [language, setLanguage] = useState<'EN' | 'ES' | 'HI'>('EN');
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactMsg, setContactMsg] = useState('');

  // Load Database Assets
  const safeFetchJson = async (url: string, options?: RequestInit) => {
    try {
      const res = await fetch(url, options);
      if (!res.ok) return null;
      const text = await res.text();
      const trimmed = text.trim();
      if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) {
        console.warn(`[safeFetchJson] URL ${url} did not return valid JSON structure.`);
        return null;
      }
      return JSON.parse(trimmed);
    } catch (err) {
      console.error(`[safeFetchJson] Failed parsing JSON from ${url}:`, err);
      return null;
    }
  };

  const fetchAllData = async () => {
    try {
      const [gamesData, tourData, comData, guiData, requestsData] = await Promise.all([
        safeFetchJson('/api/games'),
        safeFetchJson('/api/tournaments'),
        safeFetchJson('/api/community'),
        safeFetchJson('/api/guides'),
        safeFetchJson('/api/requests')
      ]);

      if (gamesData) setGames(gamesData);
      if (tourData) setTournaments(tourData);
      if (comData) setCommunityPosts(comData);
      if (guiData) setGuides(guiData);
      if (requestsData) setRequests(requestsData);
    } catch (e) {
      console.error('Failure synchronization with express storage nodes', e);
    }
  };

  const fetchUserProfile = async (tokenKey: string) => {
    try {
      const data = await safeFetchJson('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${tokenKey}` }
      });
      if (data && data.user) {
        setUser(data.user);
      } else {
        // Bad session index
        handleLogout();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const data = await safeFetchJson('/api/leaderboard');
      if (data) setLeaderboard(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAllData();
    fetchLeaderboard();
    if (token) {
      fetchUserProfile(token);
    }
  }, [token]);

  // Handle Authentication triggers
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('gv_token', data.token);
        setToken(data.token);
        setUser(data.user);
        setShowLoginModal(false);
        setLoginForm({ usernameOrEmail: '', password: '' });
      } else {
        setLoginError(data.message || 'Authentification refused.');
      }
    } catch (err) {
      setLoginError('Authentication server offline.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError('');
    setRegisterSuccess('');
    if (registerForm.password !== registerForm.confirmPassword) {
      setRegisterError('Passwords do not match.');
      return;
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: registerForm.username,
          email: registerForm.email,
          password: registerForm.password
        })
      });
      const data = await res.json();
      if (res.ok) {
        setRegisterSuccess('Platform logs verified! You can login now.');
        setRegisterForm({ username: '', email: '', password: '', confirmPassword: '' });
      } else {
        setRegisterError(data.message || 'Error occurred signing account.');
      }
    } catch (err) {
      setRegisterError('Verification stream obstructed.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('gv_token');
    setToken(null);
    setUser(null);
    setActiveTab('home');
    setSelectedGame(null);
  };

  // Game Click & Review Fetching
  const handleViewGameDetails = async (gameId: string) => {
    const target = games.find(g => g.id === gameId);
    if (!target) return;
    setSelectedGame(target);
    setActiveTab('library'); // shift
    
    // fetch reviews
    try {
      const res = await fetch(`/api/games/${gameId}/reviews`);
      if (res.ok) setActiveReviews(await res.json());
    } catch (err) {
       console.error(err);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedGame) return;
    setReviewSuccess('');
    try {
      const res = await fetch(`/api/games/${selectedGame.id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(reviewInput)
      });
      const data = await res.json();
      if (res.ok) {
        setReviewSuccess('Strategy review posted successfully! Unlocked +50 XP.');
        setReviewInput({ rating: 5, comment: '' });
        // Refresh reviews
        const resR = await fetch(`/api/games/${selectedGame.id}/reviews`);
        if (resR.ok) setActiveReviews(await resR.json());
        // Refresh games layout rating
        const resG = await fetch('/api/games');
        if (resG.ok) setGames(await resG.json());

        // Refresh user profile levels
        if (token) fetchUserProfile(token);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTriggerDownloadEvent = async (gameId: string, platform: string, targetUrl: string) => {
    window.open(targetUrl, '_blank');
    if (!token) return;

    try {
      await fetch('/api/dashboard/actions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ action: 'download', targetId: gameId })
      });
      // Fetch fresh profile state
      fetchUserProfile(token);
    } catch (err) {
      console.error(err);
    }
  };

  // Interactive buttons actions (Favorite / Wishlist / Bookmarks)
  const handleToggleInteraction = async (action: 'favorite' | 'wishlist' | 'unfavorite' | 'unwishlist', targetId: string) => {
    if (!token) {
      setShowLoginModal(true);
      return;
    }
    try {
      await fetch('/api/dashboard/actions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ action, targetId })
      });
      fetchUserProfile(token);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleGuideBookmark = async (guideId: string) => {
    if (!token) {
      setShowLoginModal(true);
      return;
    }
    const isBookmarked = user?.bookmarkedGuides?.includes(guideId);
    const action = isBookmarked ? 'unbookmark' : 'bookmark';
    try {
      await fetch('/api/dashboard/actions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ action, targetId: guideId })
      });
      fetchUserProfile(token);
    } catch (e) {
      console.error(e);
    }
  };

  // Submit Forum Thread
  const handleSubmitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setPostSuccess('');
    try {
      const res = await fetch('/api/community', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newPostForm)
      });
      if (res.ok) {
        setPostSuccess('Community thread published! Claimed +30 XP.');
        setNewPostForm({ title: '', content: '', gameId: '' });
        fetchAllData();
        fetchUserProfile(token);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleLikePost = async (postId: string) => {
    if (!token) {
      setShowLoginModal(true);
      return;
    }
    try {
      const res = await fetch(`/api/community/${postId}/like`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedPost || !forumReplyInput) return;
    try {
      const res = await fetch(`/api/community/${selectedPost.id}/replies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: forumReplyInput })
      });
      if (res.ok) {
        setForumReplyInput('');
        const updatedPost = await res.json();
        setSelectedPost(updatedPost);
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Tournament Squad Registration
  const handleRegisterTournament = async (e: React.FormEvent, tourId: string) => {
    e.preventDefault();
    setTourSuccess('');
    try {
      const res = await fetch(`/api/tournaments/${tourId}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          teamName: tourTeamForm.teamName,
          players: [tourTeamForm.player1, tourTeamForm.player2, tourTeamForm.player3]
        })
      });
      const data = await res.json();
      if (res.ok) {
        setTourSuccess('Squad successfully deployed into active bracket! Granted +150 XP.');
        setTourTeamForm({ teamName: '', player1: '', player2: '', player3: '' });
        fetchAllData();
        if (token) fetchUserProfile(token);
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Game Request submissions & Upvoting
  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setReqSuccess('');
    try {
      const res = await fetch('/api/requests/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(reqGameForm)
      });
      const data = await res.json();
      if (res.ok) {
        setReqSuccess(`Game request published! Vote for other games to support!`);
        setReqGameForm({ title: '', platform: 'PC', genre: '' });
        fetchAllData();
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleVoteRequest = async (reqId: string) => {
    if (!token) {
      setShowLoginModal(true);
      return;
    }
    try {
      const res = await fetch(`/api/requests/${reqId}/vote`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchAllData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Contact logs
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactMsg('Comm transmission successful! Our tactical admins will reply to your inbox.');
    setContactForm({ name: '', email: '', message: '' });
  };

  // Filters logic
  const filteredGames = games.filter(g => {
    const matchesSearch = g.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          g.developer.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          g.genre.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGenre = selectedGenre === 'All' || g.genre === selectedGenre;
    const matchesPlatform = selectedPlatform === 'All' || g.platforms.includes(selectedPlatform);
    const matchesCategory = selectedCategory === 'All' || g.category === selectedCategory;
    return matchesSearch && matchesGenre && matchesPlatform && matchesCategory;
  }).sort((a, b) => {
    if (sortBy === 'rating') return b.rating - a.rating;
    return b.downloadCount - a.downloadCount;
  });

  const genresList = Array.from(new Set(games.map(g => g.genre)));

  // Simulated Multilanguage mapping
  const localTranslation = { 
    EN: {
      hero_sub: 'The Vanguard Esports & Strategy Hub',
      hero_claim: 'Claim verified tactic nodes, pro guides, active community tournaments and dynamic AI play strategies',
      trending: 'Trending Now'
    },
    ES: {
      hero_sub: 'El Centro Definitivo De Esports',
      hero_claim: 'Reclama guías profesionales, torneos activos de la comunidad y tácticas inteligentes del copiloto de IA',
      trending: 'Tendencias'
    },
    HI: {
      hero_sub: 'वैश्विक गेमिंग और ई-स्पोर्ट्स हब',
      hero_claim: 'प्रो गाइड, सामुदायिक टूर्नामेंट और गेमिंग एआई सहायक से तुरंत गेमिंग युक्तियाँ प्राप्त करें',
      trending: 'ट्रेंडिंग गेम्स'
    }
  }[language];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans relative selection:bg-cyan-500 selection:text-zinc-950">
      
      {/* 1. TOP HEADER NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-zinc-900/90 backdrop-blur-md border-b border-zinc-800/80 px-6 py-4 flex items-center justify-between shadow-lg">
        
        {/* Dynamic Logo */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setActiveTab('home'); setSelectedGame(null); }}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-600 flex items-center justify-center shadow-md shadow-cyan-500/10">
            <Gamepad2 className="w-6 h-6 text-zinc-950 fill-zinc-950 font-black" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tighter text-white uppercase sm:text-xl flex items-center gap-1">
              GAMEVERSE <span className="text-[10px] font-black tracking-wider text-cyan-400 border border-cyan-500/30 bg-cyan-500/5 px-1.5 py-0.5 rounded uppercase hidden sm:inline">PRO HUB</span>
            </h1>
            <p className="text-[10px] text-zinc-500 hidden sm:block uppercase tracking-wider font-semibold">Ultimate Gaming Hub</p>
          </div>
        </div>

        {/* Universal Search Bar */}
        <div className="relative max-w-md w-full mx-4 hidden md:block">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); if (activeTab !== 'library') setActiveTab('library'); }}
            placeholder="Search game titles, genres, or developers..."
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-cyan-500 focus:outline-none rounded-xl pl-9 pr-4 py-2 text-xs text-zinc-100 transition-all placeholder:text-zinc-650"
          />
        </div>

        {/* Profile / Auth Widgets */}
        <div className="flex items-center gap-3">
          {/* Simulated Language */}
          <select 
            value={language} 
            onChange={(e) => setLanguage(e.target.value as any)}
            className="bg-zinc-800 text-zinc-300 text-[11px] font-bold border border-zinc-750 px-2 py-1 rounded-lg cursor-pointer focus:outline-none"
          >
            <option value="EN">EN</option>
            <option value="ES">ES</option>
            <option value="HI">HI</option>
          </select>

          {token && user ? (
            <div className="flex items-center gap-2">
              {/* Level XP summary */}
              <div 
                className="bg-zinc-950 border border-zinc-800/80 rounded-xl px-3 py-1.5 cursor-pointer hover:border-cyan-500/30 transition-all flex items-center gap-2"
                onClick={() => { setActiveTab('dashboard'); setSelectedGame(null); }}
              >
                <div className="w-6 h-6 rounded-lg bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-black text-xs">
                  {user.level}
                </div>
                <div className="hidden sm:block">
                  <p className="text-[10px] font-extrabold text-zinc-200 uppercase leading-none">{user.username}</p>
                  <p className="text-[9px] text-cyan-400 font-bold mt-0.5">{user.role}</p>
                </div>
              </div>

              {user.role === 'Admin' && (
                <button
                  onClick={() => { setActiveTab('admin'); setSelectedGame(null); }}
                  className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl border border-indigo-500/30 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-black uppercase tracking-wider"
                  title="Admin Deck"
                >
                  <Shield className="w-4 h-4 text-white" />
                  <span className="hidden lg:inline">Admin</span>
                </button>
              )}
              
              <button 
                onClick={handleLogout}
                className="px-3 py-2 text-xs font-bold text-zinc-400 hover:text-white transition-all cursor-pointer uppercase bg-zinc-800 rounded-xl hover:bg-zinc-700"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => { setShowLoginModal(true); setLoginError(''); }}
                className="px-4 py-2 bg-zinc-850 hover:bg-zinc-800 border border-zinc-750 text-xs font-bold text-zinc-100 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
              >
                <LogIn className="w-4 h-4 text-zinc-200" /> Login
              </button>
              <button
                onClick={() => { setShowRegisterModal(true); setRegisterError(''); setRegisterSuccess(''); }}
                className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 text-zinc-950 font-black hover:from-cyan-400 hover:to-indigo-500 text-xs rounded-xl transition-all cursor-pointer shadow-md shadow-indigo-500/5 hidden sm:inline-block"
              >
                Register
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="flex flex-1 relative">
        
        {/* 2. SIDEBAR NAVIGATION PANELS */}
        <nav className="w-16 lg:w-56 bg-zinc-900/40 border-r border-zinc-800/80 p-3 flex flex-col justify-between shrink-0 h-[calc(100vh-73px)] sticky top-[73px]">
          <div className="space-y-1">
            {[
              { id: 'home', label: 'Primary Deck', icon: Gamepad2 },
              { id: 'library', label: 'AAA Library', icon: Cpu },
              { id: 'community', label: 'Forums Discussion', icon: Users },
              { id: 'tournaments', label: 'Active Esports', icon: Trophy },
              { id: 'leaderboard', label: 'Leaderboard', icon: Flame },
              { id: 'requests', label: 'Requests Board', icon: Bookmark },
              { id: 'ai-assistant', label: 'AI Tactics Co-pilot', icon: Bot }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id as any); setSelectedGame(null); setSelectedPost(null); }}
                  className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all cursor-pointer uppercase ${
                    isActive 
                      ? 'bg-gradient-to-r from-cyan-500/10 to-indigo-600/10 border-l-4 border-l-cyan-400 text-cyan-400 font-black' 
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-800/45'
                  }`}
                >
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-cyan-400' : 'text-zinc-400 group-hover:text-white'}`} />
                  <span className="text-xs tracking-wider hidden lg:block line-clamp-1 truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-1 pt-4 border-t border-zinc-850">
            {token && (
              <button
                onClick={() => { setActiveTab('dashboard'); setSelectedGame(null); }}
                className={`w-full p-2.5 rounded-xl flex items-center gap-2.5 transition-all cursor-pointer uppercase text-left ${
                  activeTab === 'dashboard' ? 'bg-zinc-800 text-white font-bold' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <User className="w-4 h-4 shrink-0" />
                <span className="text-[10px] font-bold tracking-widest hidden lg:block uppercase truncate">Player Profile</span>
              </button>
            )}
            
            <button
              onClick={() => { setActiveTab('contact'); setSelectedGame(null); }}
              className={`w-full p-2.5 rounded-xl flex items-center gap-2.5 transition-all cursor-pointer uppercase text-left ${
                activeTab === 'contact' ? 'bg-zinc-800 text-white font-bold' : 'text-zinc-500 hover:text-white'
              }`}
            >
              <HelpCircle className="w-4 h-4 shrink-0" />
              <span className="text-[10px] font-extrabold tracking-widest hidden lg:block uppercase">FAQ & Contacts</span>
            </button>
          </div>
        </nav>

        {/* 3. MAIN DASHBOARD CHASSIS */}
        <main className="flex-grow p-6 overflow-y-auto h-[calc(100vh-73px)]">
          
          {/* TAB CONTENT: HOME PAGE */}
          {activeTab === 'home' && (
            <div className="space-y-10">
              
              {/* Dynamic Splash Hero Banner */}
              <div className="relative rounded-3xl overflow-hidden bg-zinc-900 border border-zinc-850 p-6 md:p-10 flex flex-col md:flex-row items-center gap-8 shadow-2xl">
                {/* Background graphic */}
                <div className="absolute inset-0 bg-cover bg-center opacity-10 filter blur-sm bg-[url('https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=1200')]"></div>
                
                <div className="flex-grow space-y-4 relative z-10 text-center md:text-left">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-full text-xs font-black uppercase tracking-wider animate-pulse">
                    <Sparkles className="w-3.5 h-3.5" /> {localTranslation.hero_sub}
                  </div>
                  <h2 className="text-3xl md:text-5xl font-black font-sans leading-none text-white tracking-tighter uppercase">
                    GAMEVERSE
                  </h2>
                  <p className="text-sm text-zinc-300 max-w-xl leading-relaxed">
                    {localTranslation.hero_claim}
                  </p>
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
                    <button 
                      onClick={() => setActiveTab('library')}
                      className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 text-zinc-950 hover:from-cyan-400 hover:to-indigo-500 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md shadow-cyan-500/5 flex items-center gap-1.5 cursor-pointer"
                    >
                      Browse library <ArrowRight className="w-4 h-4" />
                    </button>
                    {!token && (
                      <button 
                        onClick={() => setShowRegisterModal(true)}
                        className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer border border-zinc-750"
                      >
                        Join platform
                      </button>
                    )}
                  </div>
                </div>

                <div className="w-full md:w-80 shrink-0 relative z-10 rounded-2xl overflow-hidden border border-zinc-800 shadow-xl aspect-video md:aspect-square">
                  <img 
                    src="https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=500" 
                    className="w-full h-full object-cover" 
                    alt="Valorant" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent flex flex-col justify-end p-4">
                    <span className="text-[9px] font-black text-cyan-400 uppercase tracking-widest leading-none">FEATURED ATTRACTION</span>
                    <h3 className="font-extrabold text-white text-lg leading-tight mt-1">Valorant Hero meta</h3>
                    <button 
                      onClick={() => handleViewGameDetails('valorant')}
                      className="text-[10px] font-extrabold text-cyan-300 flex items-center gap-1 mt-2 hover:text-white transition-colors cursor-pointer"
                    >
                      Instant Details <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Browse Category chips */}
              <div className="flex gap-2 pb-1 overflow-x-auto">
                {['All', 'Mobile', 'PC / Console'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => { setSelectedCategory(cat); setActiveTab('library'); }}
                    className="px-4 py-2 bg-zinc-900 hover:bg-zinc-855 border border-zinc-800/80 rounded-xl text-xs font-bold transition-all text-zinc-300 cursor-pointer text-nowrap"
                  >
                    {cat} catalog
                  </button>
                ))}
              </div>

              {/* NEW RELEASES / TRENDING GRID */}
              <div className="space-y-4 select-none">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-900">
                  <h3 className="text-lg font-black tracking-wider uppercase text-white flex items-center gap-2">
                    <Flame className="w-5 h-5 text-indigo-400" /> {localTranslation.trending}
                  </h3>
                  <button onClick={() => setActiveTab('library')} className="text-xs font-bold text-cyan-400 hover:text-white flex items-center gap-1 cursor-pointer">
                    View Library <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {games.slice(0, 4).map(game => (
                    <GameCard
                      key={game.id}
                      game={game}
                      onViewDetails={handleViewGameDetails}
                      onToggleFavorite={(id) => handleToggleInteraction(user?.favorites?.includes(id) ? 'unfavorite' : 'favorite', id)}
                      isFavorite={user?.favorites?.includes(game.id)}
                    />
                  ))}
                </div>
              </div>

              {/* esports tournament promo cards */}
              <div className="bg-zinc-900/40 p-5 rounded-2xl border border-zinc-800">
                <div className="flex justify-between items-center border-b border-zinc-850 pb-3 mb-4">
                  <h3 className="font-extrabold text-zinc-200 text-sm uppercase tracking-wider flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 text-indigo-400" /> Active Tournaments
                  </h3>
                  <button onClick={() => { setActiveTab('tournaments'); }} className="text-xs font-bold text-cyan-400 hover:text-white transition-all cursor-pointer">
                    View brackets & rules →
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {tournaments.slice(0, 3).map(tour => (
                    <div key={tour.id} className="bg-zinc-950 p-4 rounded-xl border border-zinc-900 flex flex-col justify-between space-y-3 shadow-lg hover:border-cyan-500/20 transition-all">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="px-2 py-0.5 text-[8px] font-bold uppercase bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 rounded">
                            {tour.status}
                          </span>
                          <span className="text-[9px] text-zinc-500 font-bold">Ends: {tour.registrationDeadline}</span>
                        </div>
                        <h4 className="text-xs font-extrabold text-zinc-200 line-clamp-1">{tour.title}</h4>
                        <p className="text-[10px] text-zinc-400">Game: {tour.gameTitle}</p>
                      </div>
                      <p className="text-[11px] font-bold text-cyan-400">Prize Pool: {tour.prizePool}</p>
                    </div>
                  ))}
                  {tournaments.length === 0 && (
                    <div className="col-span-full py-6 text-center text-xs text-zinc-500">
                      No active platform tournaments scheduled. Check back soon!
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: GAME LIBRARY PAGE */}
          {activeTab === 'library' && (
            <div className="space-y-6">
              
              {/* Back to library parameters */}
              {selectedGame ? (
                // GAME DETAILED VIEW
                <div className="space-y-8 select-text">
                  <button 
                    onClick={() => setSelectedGame(null)}
                    className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-bold text-zinc-300 hover:text-white transition-all mb-4 cursor-pointer"
                  >
                    ← Catalog Library
                  </button>

                  {/* Header Billboard */}
                  <div className="bg-gradient-to-b from-zinc-900 to-zinc-950 p-6 rounded-3xl border border-zinc-800 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden shadow-2xl">
                    <img 
                      src={selectedGame.coverUrl} 
                      className="w-48 h-64 rounded-2xl object-cover shrink-0 shadow-lg border border-zinc-800" 
                      onError={e => (e.target as any).src='https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=400'} 
                    />
                    
                    <div className="space-y-4 w-full text-center md:text-left">
                      <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                        <span className="px-2 py-0.5 text-[9px] font-black uppercase bg-zinc-950/80 text-cyan-400 border border-cyan-500/20 rounded">
                          {selectedGame.category}
                        </span>
                        <span>•</span>
                        <span className="text-xs text-zinc-400 font-semibold">{selectedGame.genre}</span>
                      </div>

                      <h2 className="text-3xl md:text-4xl font-black text-white leading-tight uppercase font-sans">
                        {selectedGame.title}
                      </h2>

                      <p className="text-xs text-zinc-300 max-w-2xl leading-relaxed">
                        {selectedGame.description}
                      </p>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-xl text-xs py-3 bg-zinc-950/60 p-3 rounded-xl border border-zinc-900 text-zinc-400">
                        <div>
                          <p className="text-[10px] text-zinc-500 font-bold uppercase">DEVELOPER</p>
                          <p className="font-semibold text-zinc-300">{selectedGame.developer}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-zinc-500 font-bold uppercase">PUBLISHER</p>
                          <p className="font-semibold text-zinc-300">{selectedGame.publisher}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-zinc-500 font-bold uppercase">RELEASE DATE</p>
                          <p className="font-semibold text-zinc-300">{selectedGame.releaseDate}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-zinc-500 font-bold uppercase">AVERAGE RATING</p>
                          <p className="font-black text-white flex items-center justify-center md:justify-start gap-1">
                            <Star className="w-3 h-3 text-amber-500 fill-amber-500" /> {selectedGame.rating} / 5
                          </p>
                        </div>
                      </div>

                      {/* Download link buttons block */}
                      <div className="space-y-2 pt-3">
                        <p className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Official Download links (Copyright protected redirects)</p>
                        <div className="flex flex-wrap justify-center md:justify-start gap-2">
                          {Object.entries(selectedGame.downloadUrls || {}).map(([platform, url]) => (
                            <button
                              key={platform}
                              onClick={() => handleTriggerDownloadEvent(selectedGame.id, platform, url as string)}
                              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl border border-indigo-500/20 transition-all flex items-center gap-1.5 cursor-pointer shadow-lg"
                            >
                              <Download className="w-3.5 h-3.5" /> Download on {platform}
                            </button>
                          ))}

                          <button
                            onClick={() => handleToggleInteraction(user?.favorites?.includes(selectedGame.id) ? 'unfavorite' : 'favorite', selectedGame.id)}
                            className="px-4 py-2 bg-zinc-90 w-fit text-xs font-bold rounded-xl border border-zinc-800 transition-all text-zinc-300 cursor-pointer flex items-center justify-center hover:bg-zinc-800"
                          >
                            <Heart className={`w-3.5 h-3.5 mr-1 ${user?.favorites?.includes(selectedGame.id) ? 'fill-indigo-500 text-indigo-500' : ''}`} />
                            {user?.favorites?.includes(selectedGame.id) ? 'Favorited' : 'Add Favorite'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Requirements grid & screenshots media */}
                  <div className="grid lg:grid-cols-2 gap-8">
                    
                    {/* Media Screenshots */}
                    <div className="bg-zinc-900/30 p-5 rounded-2xl border border-zinc-800 select-none">
                      <h3 className="font-extrabold text-sm text-zinc-200 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <Film className="w-4 h-4 text-indigo-400" /> Media Gallery
                      </h3>
                      <div className="space-y-4">
                        {selectedGame.media?.map((m, i) => (
                          <div key={i} className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950">
                            <img src={m.url} className="w-full aspect-video object-cover" alt={m.caption} onError={e=>(e.target as any).src='https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=600'} />
                            <div className="p-2 text-[10px] text-zinc-400 text-center uppercase tracking-wider font-semibold font-sans">{m.caption}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Requirements specifications */}
                    <div className="bg-zinc-900/30 p-5 rounded-2xl border border-zinc-800 space-y-4">
                      <h3 className="font-extrabold text-sm text-zinc-200 uppercase tracking-wider flex items-center gap-2">
                        <Cpu className="w-4 h-4 text-cyan-400" /> Platform system requirements
                      </h3>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900">
                          <h4 className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider mb-2 pb-1 border-b border-zinc-900">Minimum requirements</h4>
                          <ul className="text-xs text-zinc-400 space-y-1.5 list-disc pl-3">
                            {selectedGame.requirements?.minimum?.map((m, i) => <li key={i}>{m}</li>)}
                          </ul>
                        </div>
                        <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900">
                          <h4 className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider mb-2 pb-1 border-b border-zinc-900">Recommended setup</h4>
                          <ul className="text-xs text-zinc-400 space-y-1.5 list-disc pl-3">
                            {selectedGame.requirements?.recommended?.map((r, i) => <li key={i}>{r}</li>)}
                          </ul>
                        </div>
                      </div>

                      {/* SIMILAR SUGGESTED GAMES MODULE */}
                      <div className="pt-4 border-t border-zinc-800/60">
                        <h4 className="text-xs uppercase font-extrabold text-zinc-400 mb-3 tracking-wider">Related games suggestions</h4>
                        <div className="grid grid-cols-2 gap-3">
                          {games.filter(g => g.id !== selectedGame.id && (g.genre === selectedGame.genre || g.category === selectedGame.category)).slice(0, 2).map(r => (
                            <div 
                              key={r.id} 
                              onClick={() => handleViewGameDetails(r.id)}
                              className="p-2 bg-zinc-950 rounded-xl border border-zinc-900 hover:border-zinc-800 flex items-center gap-3 cursor-pointer"
                            >
                              <img src={r.coverUrl} className="w-8 h-8 rounded-lg object-cover shrink-0" onError={e=>(e.target as any).src='https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=100'} />
                              <span className="text-xs font-bold text-zinc-300 truncate">{r.title}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* GUIDES FOR THIS SELECTED GAME SECTION */}
                  <div className="bg-zinc-950 border border-zinc-800 p-5 rounded-2xl space-y-4 select-none">
                    <h3 className="font-extrabold text-sm text-zinc-200 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-zinc-900">
                      <BookOpen className="w-4 h-4 text-cyan-400" /> Tactical Guides Overview
                    </h3>
                    <div className="grid md:grid-cols-2 gap-5">
                      <div>
                        <h4 className="text-[10px] font-black uppercase text-cyan-500 tracking-wider mb-2">BEGINNER GUIDES</h4>
                        <div className="space-y-2">
                          {guides.filter(g => g.gameId === selectedGame.id && g.type === 'beginner').map(gu => (
                            <div key={gu.id} className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800/80 space-y-2.5">
                              <h5 className="text-xs font-bold text-zinc-200 flex items-center justify-between">
                                {gu.title}
                                <span className="text-[10px] text-zinc-500">By {gu.author}</span>
                              </h5>
                              <ul className="text-[11px] text-zinc-400 space-y-1.5 list-decimal pl-3.5 leading-relaxed">
                                {gu.content.map((point, k) => <li key={k}>{point}</li>)}
                              </ul>
                              <button 
                                onClick={() => handleToggleGuideBookmark(gu.id)}
                                className={`px-2 py-1 text-[10px] font-bold rounded-lg ${
                                  user?.bookmarkedGuides?.includes(gu.id) ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:text-white'
                                }`}
                              >
                                {user?.bookmarkedGuides?.includes(gu.id) ? 'Bookmarked' : 'Bookmark Guide'}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-[10px] font-black uppercase text-indigo-500 tracking-wider mb-2">ADVANCED & PRO GUIDES</h4>
                        <div className="space-y-2">
                          {guides.filter(g => g.gameId === selectedGame.id && g.type === 'advanced').map(gu => (
                            <div key={gu.id} className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800/80 space-y-1.5">
                              <h5 className="text-xs font-bold text-zinc-200 flex items-center justify-between">
                                {gu.title}
                                <span className="text-[10px] text-zinc-500">By {gu.author}</span>
                              </h5>
                              <ul className="text-[11px] text-zinc-400 space-y-1.5 list-decimal pl-3.5 leading-relaxed">
                                {gu.content.map((point, k) => <li key={k}>{point}</li>)}
                              </ul>
                              <button 
                                onClick={() => handleToggleGuideBookmark(gu.id)}
                                className={`px-2 py-1 text-[10px] font-bold rounded-lg ${
                                  user?.bookmarkedGuides?.includes(gu.id) ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:text-white'
                                }`}
                              >
                                {user?.bookmarkedGuides?.includes(gu.id) ? 'Bookmarked' : 'Bookmark Guide'}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* REVIEWS & COMMUNITY FEEDBACK */}
                  <div className="bg-zinc-900/30 p-5 rounded-2xl border border-zinc-800 space-y-6">
                    <h3 className="font-extrabold text-sm text-zinc-200 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-zinc-800/40">
                      <Star className="w-4 h-4 text-amber-500 fill-amber-500" /> Player Strategy Reviews ({activeReviews.length})
                    </h3>

                    {/* Submit Review */}
                    {token ? (
                      <form onSubmit={handleSubmitReview} className="bg-zinc-950 p-4 rounded-xl border border-zinc-900 space-y-3">
                        <h4 className="text-xs font-bold text-zinc-200">POST PUBLIC ACTION REVIEW</h4>
                        {reviewSuccess && <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">{reviewSuccess}</div>}
                        
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] text-zinc-500 font-bold mb-1 uppercase tracking-wider">STAR RATING (1 TO 5)</label>
                            <select
                              value={reviewInput.rating}
                              onChange={e => setReviewInput({...reviewInput, rating: Number(e.target.value)})}
                              className="w-full bg-zinc-900 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-200 focus:outline-none focus:border-cyan-500"
                            >
                              <option value="5">⭐⭐⭐⭐⭐ 5 Stars</option>
                              <option value="4">⭐⭐⭐⭐ 4 Stars</option>
                              <option value="3">⭐⭐⭐ 3 Stars</option>
                              <option value="2">⭐⭐ 2 Stars</option>
                              <option value="1">⭐ 1 Star</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] text-zinc-500 font-bold mb-1 uppercase tracking-wider">FEEDBACK CRITIQUE</label>
                            <input
                              required
                              type="text"
                              value={reviewInput.comment}
                              onChange={e => setReviewInput({...reviewInput, comment: e.target.value})}
                              className="w-full bg-zinc-900 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-200 focus:outline-none focus:border-cyan-500"
                              placeholder="Describe structural mechanics, recoil resets or tactics..."
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-black tracking-wider uppercase text-xs rounded-xl cursor-pointer"
                        >
                          Send feedback
                        </button>
                      </form>
                    ) : (
                      <div className="p-4 bg-zinc-950 border border-zinc-900 rounded-xl text-center text-xs text-zinc-500">
                        Please <button onClick={() => setShowLoginModal(true)} className="text-cyan-400 font-bold underline cursor-pointer">Login</button> to post strategy reviews and claim +50 XP.
                      </div>
                    )}

                    {/* Reviews List */}
                    <div className="space-y-3">
                      {activeReviews.length === 0 ? (
                        <p className="text-xs text-zinc-650 text-center py-4">No reviews logged yet. Be the first to catalog tactical scores!</p>
                      ) : (
                        activeReviews.map(r => (
                          <div key={r.id} className="p-4 bg-zinc-950 rounded-xl border border-zinc-900 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-extrabold text-zinc-300">{r.username}</span>
                              <div className="flex gap-0.5">
                                {Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="w-3 h-3 text-amber-500 fill-amber-500" />)}
                              </div>
                            </div>
                            <p className="text-xs text-zinc-400 leading-relaxed">{r.comment}</p>
                            <span className="text-[9px] text-zinc-650 block pt-1 font-bold">{new Date(r.createdAt).toLocaleString()}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>
              ) : (
                // GAME LIBRARY BROWSER
                <div className="space-y-6 select-none">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-black text-white tracking-widest uppercase">AAA CORE LIBRARY</h2>
                      <p className="text-xs text-zinc-400">Filter, search, or sort the complete platform active game list</p>
                    </div>

                    {/* Sorting parameters */}
                    <div className="flex flex-wrap gap-2">
                      <select 
                        value={sortBy} 
                        onChange={e => setSortBy(e.target.value as any)}
                        className="bg-zinc-900 text-zinc-300 text-xs font-bold border border-zinc-800 px-3 py-2 rounded-xl focus:outline-none"
                      >
                        <option value="rating">Sort by Rating</option>
                        <option value="popularity">Sort by Downloads</option>
                      </select>

                      <select 
                        value={selectedCategory} 
                        onChange={e => setSelectedCategory(e.target.value)}
                        className="bg-zinc-900 text-zinc-300 text-xs font-bold border border-zinc-800 px-3 py-2 rounded-xl focus:outline-none text-nowrap"
                      >
                        <option value="All">All Categories</option>
                        <option value="Mobile">Mobile Games</option>
                        <option value="PC / Console">PC & Consoles</option>
                      </select>

                      <select
                        value={selectedGenre}
                        onChange={e => setSelectedGenre(e.target.value)}
                        className="bg-zinc-900 text-zinc-300 text-xs font-bold border border-zinc-800 px-3 py-2 rounded-xl focus:outline-none text-nowrap"
                      >
                        <option value="All">All Genres</option>
                        {genresList.map(g => <option key={g} value={g}>{g}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Filtered outputs */}
                  {filteredGames.length === 0 ? (
                    <div className="py-20 text-center bg-zinc-900/30 border border-zinc-800/60 rounded-2xl">
                      <Gamepad2 className="w-8 h-8 text-zinc-600 mx-auto mb-3 animate-bounce" />
                      <p className="text-zinc-405 text-sm">No game catalog matches the selected filters query.</p>
                      <button onClick={() => { setSearchQuery(''); setSelectedGenre('All'); setSelectedPlatform('All'); setSelectedCategory('All'); }} className="mt-3 px-3.5 py-1.5 text-xs font-bold text-cyan-400 bg-cyan-500/5 hover:bg-cyan-500/10 border border-cyan-500/20 rounded-xl transition-all cursor-pointer">
                        Reset filters
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {filteredGames.map(game => (
                        <GameCard
                          key={game.id}
                          game={game}
                          onViewDetails={handleViewGameDetails}
                          onToggleFavorite={(id) => handleToggleInteraction(user?.favorites?.includes(id) ? 'unfavorite' : 'favorite', id)}
                          isFavorite={user?.favorites?.includes(game.id)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

            </div>
          )}

          {/* TAB CONTENT: COMMUNITY FORUMS */}
          {activeTab === 'community' && (
            <div className="space-y-6">
              
              {selectedPost ? (
                // SPECIFIC THREAD VIEW
                <div className="space-y-6 select-text">
                  <button onClick={() => setSelectedPost(null)} className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs font-bold text-zinc-300 hover:text-white transition-all cursor-pointer">
                    ← Discussion Boards
                  </button>

                  <div className="bg-zinc-900/80 backdrop-blur-md p-6 rounded-2xl border border-zinc-800 space-y-4 shadow-xl">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-black text-indigo-400 bg-indigo-500/5 px-2 py-0.5 rounded border border-indigo-500/20">
                        {selectedPost.gameId || 'General'}
                      </span>
                      <span className="text-xs text-zinc-500">Started by {selectedPost.username}</span>
                    </div>

                    <h2 className="text-xl font-bold text-white uppercase">{selectedPost.title}</h2>
                    <p className="text-xs text-zinc-300 leading-relaxed font-sans">{selectedPost.content}</p>

                    <div className="flex items-center justify-between pt-4 border-t border-zinc-850">
                      <button 
                        onClick={() => handleLikePost(selectedPost.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1 cursor-pointer transition-all ${
                          selectedPost.likedBy?.includes(user?.id) 
                            ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400' 
                            : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                        }`}
                      >
                        <Heart className="w-3.5 h-3.5 fill-current" /> Like thread ({selectedPost.likes})
                      </button>
                    </div>
                  </div>

                  {/* Replies Node */}
                  <div className="space-y-4">
                    <h3 className="font-bold text-xs text-zinc-400 uppercase tracking-wider">Responses</h3>
                    
                    {/* Reply submissions form */}
                    {token ? (
                      <form onSubmit={handleSubmitReply} className="flex gap-2 bg-zinc-950 p-3 rounded-xl border border-zinc-900">
                        <input
                          required
                          type="text"
                          value={forumReplyInput}
                          onChange={e => setForumReplyInput(e.target.value)}
                          className="flex-grow bg-zinc-900 border border-zinc-800 focus:outline-none focus:border-cyan-500 rounded-lg px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-650"
                          placeholder="Contribute constructive tactic reviews..."
                        />
                        <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg cursor-pointer">
                          Reply
                        </button>
                      </form>
                    ) : (
                      <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-900 text-center text-xs text-zinc-500">
                        You must be signed in to contribute forum replies.
                      </div>
                    )}

                    {/* Replies mapping */}
                    <div className="space-y-2.5">
                      {selectedPost.replies.length === 0 ? (
                        <p className="text-xs text-zinc-600 text-center py-4">No responses posted here. Start the interaction!</p>
                      ) : (
                        selectedPost.replies.map((rep, idx) => (
                          <div key={idx} className="p-3 bg-zinc-900/60 rounded-xl border border-zinc-800/80 flex flex-col gap-1">
                            <div className="flex items-center justify-between text-[11px] text-zinc-500">
                              <span className="font-extrabold text-zinc-300">{rep.username}</span>
                              <span className="font-bold">{new Date(rep.date).toLocaleDateString()}</span>
                            </div>
                            <p className="text-xs text-zinc-400 leading-relaxed">{rep.content}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                // COMMUNITY BULLETIN THREADS LIST
                <div className="grid lg:grid-cols-3 gap-8">
                  
                  {/* Threads Feed */}
                  <div className="lg:col-span-2 space-y-4 select-none">
                    <div className="flex items-center justify-between pb-3 border-b border-zinc-900">
                      <div>
                        <h2 className="text-xl font-black text-white tracking-widest uppercase">TACTICAL DISCUSSION BOARDS</h2>
                        <p className="text-xs text-zinc-405 mt-0.5">Participate in strategy debates and earn up to +30 XP</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {communityPosts.map(post => (
                        <div 
                          key={post.id} 
                          onClick={() => setSelectedPost(post)}
                          className="bg-zinc-900/80 backdrop-blur-md p-5 rounded-2xl border border-zinc-800 hover:border-cyan-500/30 transition-all cursor-pointer flex flex-col gap-2 shadow-lg"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 text-[8px] font-black uppercase bg-cyan-400/10 text-cyan-400 rounded">
                                {post.gameId || 'General Group'}
                              </span>
                              <span className="text-[10px] text-zinc-500">Created by {post.username}</span>
                            </div>
                            <span className="text-[10px] text-zinc-500 font-bold">{new Date(post.createdAt).toLocaleDateString()}</span>
                          </div>

                          <h3 className="font-extrabold text-zinc-100 uppercase group-hover:text-cyan-400 text-sm">{post.title}</h3>
                          <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">{post.content}</p>
                          
                          <div className="flex gap-4 items-center pt-2.5 border-t border-zinc-850/40 text-[10px] text-zinc-400 font-bold">
                            <span className="flex items-center gap-1 hover:text-white" onClick={(e) => { e.stopPropagation(); handleLikePost(post.id); }}>
                              <Heart className="w-3.5 h-3.5" /> {post.likes} Likes
                            </span>
                            <span className="flex items-center gap-1">
                              <MessageSquare className="w-3.5 h-3.5" /> {post.replies.length} Replies
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Create post form */}
                  <div className="space-y-4">
                    {token ? (
                      <form onSubmit={handleSubmitPost} className="bg-zinc-900/65 p-5 rounded-2xl border border-zinc-800 space-y-4 shadow-xl">
                        <h3 className="font-extrabold text-white text-sm uppercase tracking-wide">Create New Thread</h3>
                        {postSuccess && <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">{postSuccess}</div>}
                        
                        <div>
                          <label className="block text-[10px] text-zinc-500 font-bold mb-1 uppercase tracking-wider">THREAD TARGET GAME</label>
                          <select
                            value={newPostForm.gameId}
                            onChange={e => setNewPostForm({...newPostForm, gameId: e.target.value})}
                            className="w-full bg-zinc-950 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-400 focus:outline-none"
                          >
                            <option value="">General Platform discussion</option>
                            {games.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] text-zinc-500 font-bold mb-1 uppercase tracking-wider">DISCUSSION TOPIC TITLE</label>
                          <input
                            required
                            type="text"
                            value={newPostForm.title}
                            onChange={e => setNewPostForm({...newPostForm, title: e.target.value})}
                            className="w-full bg-zinc-950 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-100 focus:outline-none"
                            placeholder="e.g. Best Vandal aim strategies"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-zinc-500 font-bold mb-1 uppercase tracking-wider">ARTICLE CONTENT</label>
                          <textarea
                            required
                            rows={4}
                            value={newPostForm.content}
                            onChange={e => setNewPostForm({...newPostForm, content: e.target.value})}
                            className="w-full bg-zinc-950 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-100 focus:outline-none resize-none"
                            placeholder="Write your guide outline or general question..."
                          />
                        </div>

                        <button type="submit" className="w-full py-2 bg-indigo-600 text-white font-extrabold uppercase text-xs tracking-wider rounded-lg hover:bg-indigo-500 cursor-pointer">
                          Publish thread
                        </button>
                      </form>
                    ) : (
                      <div className="bg-zinc-900/60 p-5 rounded-2xl border border-zinc-805 text-center text-xs text-zinc-500">
                        Login with a secure account to deploy tactical chat threads and claim structural XP.
                        <button onClick={() => setShowLoginModal(true)} className="block mt-4 w-full py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 text-zinc-950 font-black text-xs uppercase tracking-wider rounded-xl cursor-pointer">
                          Sign in
                        </button>
                      </div>
                    )}
                  </div>

                </div>
              )}

            </div>
          )}

          {/* TAB CONTENT: ACTIVE ESPORTS TOURNAMENTS */}
          {activeTab === 'tournaments' && (
            <div className="space-y-8 select-text">
              <div>
                <h2 className="text-xl font-black text-white tracking-widest uppercase">🎮 PLATFORM ACTIVE BRACKETS</h2>
                <p className="text-xs text-zinc-400 mt-0.5">Submit team registries into upcoming tournament schedules and play for cash prizes</p>
              </div>

              {tourSuccess && <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-xl mb-4">{tourSuccess}</div>}

              <div className="grid lg:grid-cols-3 gap-8">
                
                {/* Active Tournament bracket cards */}
                <div className="lg:col-span-2 space-y-6">
                  {tournaments.map(tour => (
                    <div key={tour.id} className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl space-y-4 shadow-xl">
                      <div className="flex items-center justify-between">
                        <span className={`px-2.5 py-0.5 text-[9px] font-black uppercase rounded ${
                          tour.status === 'Upcoming' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {tour.status}
                        </span>
                        <span className="text-xs text-zinc-500 font-semibold uppercase">Prize: {tour.prizePool}</span>
                      </div>

                      <h3 className="text-lg font-bold text-white uppercase">{tour.title}</h3>
                      <p className="text-xs font-bold text-zinc-405 leading-none">Target Game: {tour.gameTitle}</p>

                      {/* Schedule steps */}
                      <div className="bg-zinc-950/60 p-4 border border-zinc-900 rounded-xl select-none">
                        <h4 className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider mb-2">Bracket Progression Timeline</h4>
                        <div className="space-y-1 text-xs text-zinc-400">
                          {tour.matchSchedule?.map((sc, i) => (
                            <p key={i} className="flex items-center gap-1.5 leading-relaxed">
                              <Check className="w-3.5 h-3.5 text-cyan-400" /> {sc}
                            </p>
                          ))}
                        </div>
                      </div>

                      {/* Display Registrations rosters lists */}
                      <div className="space-y-2 select-none">
                        <h4 className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Registered Teams ({tour.teamsRegistered?.length || 0})</h4>
                        <div className="grid sm:grid-cols-2 gap-2 max-h-[140px] overflow-y-auto pr-1">
                          {tour.teamsRegistered?.map((team, idx) => (
                            <div key={idx} className="p-2.5 bg-zinc-950/65 rounded-xl border border-zinc-900 text-xs text-zinc-400">
                              <p className="font-bold text-zinc-200">{team.teamName}</p>
                              <p className="text-[10px] text-zinc-500 truncate">Roster: {team.players.join(', ')}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Registration Form trigger details */}
                      {tour.status === 'Upcoming' && (
                        token ? (
                          <form onSubmit={(e) => handleRegisterTournament(e, tour.id)} className="bg-zinc-950 p-4 rounded-xl border border-zinc-900 space-y-3">
                            <h4 className="text-[10px] font-black uppercase text-indigo-400 tracking-wider">DEPLOY SQUAD (ROSTER REGISTRY)</h4>
                            
                            <div className="grid sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[10px] text-zinc-500 font-bold mb-1">TEAM NAME</label>
                                <input
                                  required
                                  type="text"
                                  value={tourTeamForm.teamName}
                                  onChange={e => setTourTeamForm({...tourTeamForm, teamName: e.target.value})}
                                  className="w-full bg-zinc-900 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-200 focus:outline-none"
                                  placeholder="e.g. Sentinels Rookies"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-zinc-500 font-bold mb-1">PLAYER 2 USERNAME</label>
                                <input
                                  required
                                  type="text"
                                  value={tourTeamForm.player1}
                                  onChange={e => setTourTeamForm({...tourTeamForm, player1: e.target.value})}
                                  className="w-full bg-zinc-900 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-200 focus:outline-none"
                                  placeholder="Roster Player 2"
                                />
                              </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[10px] text-zinc-500 font-bold mb-1">PLAYER 3 USERNAME</label>
                                <input
                                  required
                                  type="text"
                                  value={tourTeamForm.player2}
                                  onChange={e => setTourTeamForm({...tourTeamForm, player2: e.target.value})}
                                  className="w-full bg-zinc-900 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-200 focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-zinc-500 font-bold mb-1">PLAYER 4 USERNAME</label>
                                <input
                                  required
                                  type="text"
                                  value={tourTeamForm.player3}
                                  onChange={e => setTourTeamForm({...tourTeamForm, player3: e.target.value})}
                                  className="w-full bg-zinc-900 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-200 focus:outline-none"
                                />
                              </div>
                            </div>

                            <button type="submit" className="w-full py-2 bg-indigo-600 text-white font-extrabold uppercase text-xs tracking-wider rounded-lg hover:bg-indigo-500 cursor-pointer">
                              Deploy roster
                            </button>
                          </form>
                        ) : (
                          <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl text-center text-xs text-zinc-500 select-none">
                            Please sign in to register team squads.
                          </div>
                        )
                      )}

                      {/* Display historic outcomes if finished */}
                      {tour.status === 'Finished' && (
                        <div className="bg-zinc-900/60 p-4 border border-zinc-850 rounded-xl text-zinc-400 text-xs space-y-1">
                          <p className="font-extrabold text-white text-[10px] uppercase tracking-wider mb-2 text-indigo-400">CHAMPIONSHIP PODIUM</p>
                          {tour.results?.map((res, i) => <p key={i}>{res}</p>)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Additional Guidelines Info */}
                <div className="bg-zinc-900/40 p-5 rounded-2xl border border-zinc-800 h-fit space-y-4">
                  <h3 className="font-extrabold text-sm text-zinc-200 uppercase tracking-wider border-b border-zinc-850 pb-2 flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-indigo-400" /> Esports Regulations
                  </h3>
                  <div className="text-xs text-zinc-400 space-y-3 font-sans leading-relaxed">
                    <p>1. **Anti-Cheat Mandate**: Every team member must run default game-client overlays. Any detection of tampering leads to instant disqualifications.</p>
                    <p>2. **Roster locks**: Registrations cannot undergo changes once the deadline expires.</p>
                    <p>3. **Ping caps**: Regional connection parameters apply. High-latency connections exceeding 150ms may require proxy re-routing.</p>
                  </div>
                </div>

              </div>
            </div>
          )}



          {/* TAB CONTENT: LEADERBOARD SYSTEM */}
          {activeTab === 'leaderboard' && (
            <div className="space-y-6 select-text max-w-4xl mx-auto">
              <div className="pb-3 border-b border-zinc-900 text-center">
                <h2 className="text-2xl font-black text-white tracking-widest uppercase">🔥 COMPETING ACTIVE CHAMPIONS</h2>
                <p className="text-xs text-zinc-450 mt-1">Real-time level ratings scoreboard derived from constructive guidelines postings</p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl p-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-zinc-300">
                    <thead>
                      <tr className="border-b border-zinc-800 text-[10px] uppercase text-zinc-500 tracking-wider">
                        <th className="py-3 px-4">Rank placement</th>
                        <th className="py-3 px-4">Gamer profile</th>
                        <th className="py-3 px-4">Claimed level</th>
                        <th className="py-3 px-4">Unlocked badges</th>
                        <th className="py-3 px-4 text-right">Experience score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-805">
                      {leaderboard.map((item, idx) => (
                        <tr key={idx} className="hover:bg-zinc-950/20">
                          <td className="py-3 px-4 font-black text-xs text-cyan-400">{idx + 1}</td>
                          <td className="py-3 px-4 font-bold text-zinc-200">{item.username}</td>
                          <td className="py-3 px-4 font-black text-cyan-400">LV {item.level}</td>
                          <td className="py-3 px-4 text-zinc-450">Verified badges ({item.achievementsCount || 1})</td>
                          <td className="py-3 px-4 text-right font-black text-white">{item.xp?.toLocaleString()} XP</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: GAME REQUESTS BOARD */}
          {activeTab === 'requests' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div>
                <h2 className="text-xl font-black text-white tracking-widest uppercase">🗳️ GAME REQUESTS & VOTING PORTAL</h2>
                <p className="text-xs text-zinc-400 mt-0.5">Submit games you want cataloged on Gameverse and vote to support other requests</p>
              </div>

              {reqSuccess && <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-xl mb-4">{reqSuccess}</div>}

              <div className="grid md:grid-cols-3 gap-6 select-text">
                
                {/* Requests input */}
                <div className="md:col-span-1 h-fit">
                  {token ? (
                    <form onSubmit={handleCreateRequest} className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl space-y-4 shadow-xl">
                      <h3 className="font-extrabold text-white text-sm uppercase tracking-wide">Request New Game</h3>
                      
                      <div>
                        <label className="block text-[10px] text-zinc-500 font-bold mb-1 uppercase">GAME TITLE</label>
                        <input
                          required
                          type="text"
                          value={reqGameForm.title}
                          onChange={e => setReqGameForm({...reqGameForm, title: e.target.value})}
                          className="w-full bg-zinc-950 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-100 focus:outline-none"
                          placeholder="e.g. Tekken 8"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-zinc-500 font-bold mb-1 uppercase">PLATFORM TARGET</label>
                        <select
                          value={reqGameForm.platform}
                          onChange={e => setReqGameForm({...reqGameForm, platform: e.target.value})}
                          className="w-full bg-zinc-950 text-xs border border-zinc-850 px-3 py-2 rounded-lg text-zinc-400 focus:outline-none"
                        >
                          <option value="PC">PC</option>
                          <option value="Mobile">Mobile (Android/iOS)</option>
                          <option value="PlayStation 5">PlayStation 5</option>
                          <option value="Xbox Series X">Xbox Series X</option>
                          <option value="Nintendo Switch">Nintendo Switch</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] text-zinc-500 font-bold mb-1 uppercase">GENRE</label>
                        <input
                          required
                          type="text"
                          value={reqGameForm.genre}
                          onChange={e => setReqGameForm({...reqGameForm, genre: e.target.value})}
                          className="w-full bg-zinc-950 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-200 focus:outline-none"
                          placeholder="e.g. Fighting"
                        />
                      </div>

                      <button type="submit" className="w-full py-2 bg-cyan-500 text-zinc-950 font-black uppercase text-xs tracking-wider rounded-lg hover:bg-cyan-400 cursor-pointer">
                        Publish request
                      </button>
                    </form>
                  ) : (
                    <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl text-center text-xs text-zinc-500 select-none">
                      Login to deploy game requests.
                    </div>
                  )}
                </div>

                {/* List of Game requests */}
                <div className="md:col-span-2 bg-zinc-900 border border-zinc-805 p-5 rounded-2xl select-none">
                  <h3 className="font-extrabold text-zinc-200 text-sm uppercase tracking-wide mb-4">
                    🗳️ Active Community Requests ({requests.length})
                  </h3>
                  
                  <div className="space-y-2.5 max-h-[400px] overflow-y-auto pr-1">
                    {requests.length === 0 ? (
                      <p className="text-xs text-zinc-650 text-center py-6">No game requests submitted yet. Submit targets on the left!</p>
                    ) : (
                      requests.sort((a,b)=>b.votesCount - a.votesCount).map((req, idx) => (
                        <div key={idx} className="p-3 bg-zinc-950 rounded-xl border border-zinc-900 flex items-center justify-between">
                          <div>
                            <h4 className="text-xs font-bold text-zinc-200 uppercase">{req.title}</h4>
                            <p className="text-[10px] text-zinc-500">Platform: {req.platform} • Genre: {req.genre}</p>
                            <span className="text-[9px] text-zinc-600 block mt-1 tracking-wider leading-none">Requested by: {req.requester}</span>
                          </div>
                          
                          <button
                            onClick={() => handleVoteRequest(req.id)}
                            className={`px-3 py-1.5 text-xs font-bold rounded-lg border cursor-pointer select-none transition-all flex items-center gap-1.5 ${
                              user && req.votedUsers?.includes(user.id) 
                                ? 'bg-cyan-500 text-zinc-950 border-cyan-400' 
                                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                            }`}
                          >
                            <Trophy className="w-3.5 h-3.5" /> Support ({req.votesCount})
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB CONTENT: AI ASSISTANT PANEL */}
          {activeTab === 'ai-assistant' && (
            <div className="max-w-3xl mx-auto space-y-4">
              <div className="text-center pb-2 border-b border-zinc-900">
                <h2 className="text-xl font-black text-white tracking-widest uppercase">💡 INTENTIONAL PRO CO-PILOT</h2>
                <p className="text-xs text-zinc-400 mt-1">Formulate head-level recalibrations, aim routines, or database configurations through server-side Gemini 3.5 Flash</p>
              </div>
              <AIWidget />
            </div>
          )}

          {/* TAB CONTENT: PLAYER DASHBOARD */}
          {activeTab === 'dashboard' && token && (
            <UserDashboard 
              token={token} 
              onViewGame={handleViewGameDetails} 
              onClaimDaily={(updated) => setUser(updated)} 
            />
          )}

          {/* TAB CONTENT: ADMINISTRATIVE CONSOLE */}
          {activeTab === 'admin' && token && user?.role === 'Admin' && (
            <AdminPanel 
              token={token} 
              onRefreshGames={fetchAllData} 
              games={games} 
            />
          )}

          {/* TAB CONTENT: HELP FAQ & CONTACTS */}
          {activeTab === 'contact' && (
            <div className="max-w-4xl mx-auto space-y-10 select-text font-sans">
              
              {/* FAQs Section */}
              <div className="space-y-4 select-none">
                <h3 className="text-lg font-black tracking-wider uppercase text-white pb-2 border-b border-zinc-900 flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-cyan-400" /> Platform FAQS & Guidelines
                </h3>
                <div className="space-y-4 text-xs font-medium">
                  <div className="bg-zinc-905 border border-zinc-805 p-4 rounded-xl">
                    <h4 className="font-bold text-zinc-200">Q: Does Gameverse host raw copyrighted game files?</h4>
                    <p className="text-zinc-400 mt-1.5 leading-relaxed">A: Absolutely not. All download markers redirect visitors to safe, verified Google Play Store indexes, Apple App Stores, or developer publisher landing pages. This protects absolute copyrighted guidelines.</p>
                  </div>
                  <div className="bg-zinc-905 border border-zinc-805 p-4 rounded-xl">
                    <h4 className="font-bold text-zinc-200">Q: What is the level/XP algorithm parameter?</h4>
                    <p className="text-zinc-400 mt-1.5 leading-relaxed">A: Level accounts operate on 1000 XP increments. Earn +100 XP upon Claiming Daily rewards, +50 XP writing gameplay strategy reviews, +30 XP posting chat threads, and +150 XP registrations inside tournaments!</p>
                  </div>
                </div>
              </div>

              {/* Contact grid */}
              <div className="grid md:grid-cols-2 gap-8 select-text">
                <form onSubmit={handleContactSubmit} className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl space-y-4 shadow-xl">
                  <h3 className="font-extrabold text-white text-sm uppercase tracking-wide flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-indigo-400" /> Contact Support Channels
                  </h3>
                  {contactMsg && <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">{contactMsg}</div>}
                  
                  <div>
                    <label className="block text-[10px] text-zinc-500 font-bold mb-1">YOUR FULL NAME</label>
                    <input
                      required
                      type="text"
                      value={contactForm.name}
                      onChange={e => setContactForm({...contactForm, name: e.target.value})}
                      className="w-full bg-zinc-950 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-200 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-zinc-500 font-bold mb-1">EMAIL INBOX ADDRESS</label>
                    <input
                      required
                      type="email"
                      value={contactForm.email}
                      onChange={e => setContactForm({...contactForm, email: e.target.value})}
                      className="w-full bg-zinc-950 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-200 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-zinc-500 font-bold mb-1">MESSAGE DESCRIPTION</label>
                    <textarea
                      required
                      rows={3}
                      value={contactForm.message}
                      onChange={e => setContactForm({...contactForm, message: e.target.value})}
                      className="w-full bg-zinc-950 text-xs border border-zinc-800 px-3 py-2 rounded-lg text-zinc-200 focus:outline-none resize-none"
                    />
                  </div>

                  <button type="submit" className="w-full py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 text-zinc-950 font-black uppercase text-xs tracking-wider rounded-lg hover:bg-cyan-400 cursor-pointer">
                    Submit message
                  </button>
                </form>

                {/* Privacy Policy and Terms and Conditions specifications */}
                <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl h-fit space-y-4">
                  <h3 className="font-extrabold text-sm text-zinc-200 uppercase tracking-wider pb-2 border-b border-zinc-850">
                    Terms & Privacy Guidelines
                  </h3>
                  <div className="text-[11px] text-zinc-500 space-y-3 font-sans leading-relaxed">
                    <p>**Terms of Service**: Users must protect security credentials. Any creation of bots, automated review spamming, or fraudulent registrations leads to instant session locks.</p>
                    <p>**Privacy Policy**: We do not capture secondary coordinates, geolocation metrics or external emails tracking cookies. All password indexes are securely encrypted via salt SHA256 configurations locally.</p>
                  </div>
                </div>

              </div>

            </div>
          )}

        </main>
      </div>

      {/* 4. PASS AUTHENTICATION DIALOG MODALS */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 w-full max-w-sm relative shadow-2xl select-text">
            
            <button 
              onClick={() => setShowLoginModal(false)}
              className="absolute top-4 right-4 bg-zinc-950 p-1.5 rounded-lg text-zinc-400 border border-zinc-800 hover:text-white"
            >
              ✕
            </button>

            <h3 className="text-lg font-black text-white uppercase tracking-wider mb-4 border-b border-zinc-850 pb-2">Login Secure Account</h3>
            {loginError && <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold mb-4">{loginError}</div>}

            <form onSubmit={handleLogin} className="space-y-3">
              <div>
                <label className="block text-[10px] text-zinc-500 font-bold mb-1">USERNAME OR EMAIL</label>
                <input
                  required
                  type="text"
                  value={loginForm.usernameOrEmail}
                  onChange={e => setLoginForm({...loginForm, usernameOrEmail: e.target.value})}
                  className="w-full bg-zinc-950 text-xs border border-zinc-800 focus:border-cyan-500 focus:outline-none rounded-lg px-3 py-2 text-zinc-100"
                  placeholder="admin or email..."
                />
              </div>

              <div>
                <label className="block text-[10px] text-zinc-500 font-bold mb-1">PASSWORD INDEX</label>
                <input
                  required
                  type="password"
                  value={loginForm.password}
                  onChange={e => setLoginForm({...loginForm, password: e.target.value})}
                  className="w-full bg-zinc-950 text-xs border border-zinc-850 focus:border-cyan-500 focus:outline-none rounded-lg px-3 py-2 text-zinc-100"
                  placeholder="For admin use: admin123"
                />
              </div>

              <div className="flex items-center justify-between text-[10px] text-zinc-450 pt-1 select-none">
                <label className="flex items-center gap-1">
                  <input type="checkbox" className="rounded" defaultChecked /> Remember me
                </label>
                <button type="button" onClick={() => alert('Forgot password? Try logging with username: admin / pwd: admin123')} className="hover:text-white underline">
                  Forgot Password?
                </button>
              </div>

              <button type="submit" className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-zinc-950 font-black uppercase text-xs tracking-wider rounded-xl cursor-pointer shadow-lg mt-3">
                Authorize connection
              </button>
            </form>

            <div className="text-[10px] text-center text-zinc-500 mt-4 select-none">
              New to Gameverse? <button onClick={() => { setShowLoginModal(false); setShowRegisterModal(true); setRegisterError(''); setRegisterSuccess(''); }} className="text-cyan-400 font-bold underline cursor-pointer">Register Core Account</button>
            </div>
          </div>
        </div>
      )}

      {showRegisterModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 w-full max-w-sm relative shadow-2xl select-text">
            
            <button 
              onClick={() => setShowRegisterModal(false)}
              className="absolute top-4 right-4 bg-zinc-950 p-1.5 rounded-lg text-zinc-400 border border-zinc-800 hover:text-white"
            >
              ✕
            </button>

            <h3 className="text-lg font-black text-white uppercase tracking-wider mb-4 border-b border-zinc-850 pb-2">Register Gamer Account</h3>
            {registerError && <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold mb-4">{registerError}</div>}
            {registerSuccess && <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-4">{registerSuccess}</div>}

            <form onSubmit={handleRegister} className="space-y-3">
              <div>
                <label className="block text-[10px] text-zinc-500 font-bold mb-1">USERNAME</label>
                <input
                  required
                  type="text"
                  value={registerForm.username}
                  onChange={e => setRegisterForm({...registerForm, username: e.target.value})}
                  className="w-full bg-zinc-950 text-xs border border-zinc-800 focus:border-indigo-500 focus:outline-none rounded-lg px-3 py-2 text-zinc-100"
                  placeholder="ProGamer99"
                />
              </div>

              <div>
                <label className="block text-[10px] text-zinc-500 font-bold mb-1">EMAIL ADDRESS</label>
                <input
                  required
                  type="email"
                  value={registerForm.email}
                  onChange={e => setRegisterForm({...registerForm, email: e.target.value})}
                  className="w-full bg-zinc-950 text-xs border border-zinc-800 focus:border-indigo-500 focus:outline-none rounded-lg px-3 py-2 text-zinc-100"
                  placeholder="gamer@domain.com"
                />
              </div>

              <div>
                <label className="block text-[10px] text-zinc-500 font-bold mb-1">PASSWORD</label>
                <input
                  required
                  type="password"
                  value={registerForm.password}
                  onChange={e => setRegisterForm({...registerForm, password: e.target.value})}
                  className="w-full bg-zinc-950 text-xs border border-zinc-850 focus:border-indigo-500 focus:outline-none rounded-lg px-3 py-2 text-zinc-100"
                />
              </div>

              <div>
                <label className="block text-[10px] text-zinc-500 font-bold mb-1">CONFIRM PASSWORD</label>
                <input
                  required
                  type="password"
                  value={registerForm.confirmPassword}
                  onChange={e => setRegisterForm({...registerForm, confirmPassword: e.target.value})}
                  className="w-full bg-zinc-950 text-xs border border-zinc-850 focus:border-indigo-500 focus:outline-none rounded-lg px-3 py-2 text-zinc-100"
                />
              </div>

              <button type="submit" className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white font-extrabold uppercase text-xs tracking-wider rounded-xl cursor-pointer shadow-lg mt-3">
                Verify Registry
              </button>
            </form>

            <div className="text-[10px] text-center text-zinc-500 mt-4 select-none">
              Already registered? <button onClick={() => { setShowRegisterModal(false); setShowLoginModal(true); setLoginError(''); }} className="text-cyan-400 font-bold underline cursor-pointer">Login here</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
