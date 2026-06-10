import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
app.use(express.json());

// Ensure Database and Directory Exist
const DATA_DIR = path.resolve('data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Low-budget JSON NoSQL DB with robust persistence
interface Database {
  users: any[];
  sessions: any[];
  games: any[];
  guides: any[];
  news: any[];
  tournaments: any[];
  posts: any[];
  reviews: any[];
  notifications: any[];
  gameRequests: any[];
}

const DEFAULT_DB: Database = {
  users: [
    {
      id: 'admin-id',
      username: 'admin',
      email: 'niyarbhatta@gmail.com', // Admin from user email
      passwordHash: '8c4f0aeb31a8ee56d5aef687233fbd8ebb7e56a8941f9ec91fffdb2ca03d1619', // SHA256 of "Niyar@123" with default_salt
      salt: 'default_salt',
      role: 'Admin',
      level: 10,
      xp: 4500,
      dailyClaimedAt: null,
      achievements: ['Core Member', 'Platform Moderator'],
      favorites: ['valorant', 'minecraft'],
      wishlist: ['gta-v'],
      bookmarkedGuides: ['mine-day1', 'val-aim'],
      downloadHistory: ['valorant']
    },
    {
      id: 'pro-gamer-id',
      username: 'ShroudJunior',
      email: 'shroudjr@gameverse.gg',
      passwordHash: '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918',
      salt: 'default_salt',
      role: 'User',
      level: 15,
      xp: 8900,
      dailyClaimedAt: null,
      achievements: ['Guide Master', 'Tournament Champ', 'Top Reviewer'],
      favorites: ['counter-strike-2', 'valorant'],
      wishlist: [],
      bookmarkedGuides: ['cs2-meta'],
      downloadHistory: ['counter-strike-2', 'valorant']
    }
  ],
  sessions: [],
  games: [
    {
      id: 'bgmi',
      title: 'BGMI (Battlegrounds Mobile India)',
      developer: 'Krafton',
      publisher: 'Krafton',
      releaseDate: '2021-07-02',
      genre: 'Battle Royale',
      platforms: ['Android', 'iOS'],
      coverUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=600',
      rating: 4.6,
      downloadCount: 145230,
      description: 'Battlegrounds Mobile India (BGMI) is the official Indian version of PUBG Mobile. It is a highly competitive tactical battle royale shooter where 100 players land on a massive island and fight to be the last squad standing.',
      requirements: {
        minimum: [
          'Android 6.0 or higher / iOS 11.0 or higher',
          'At least 2 GB RAM',
          'Stable internet connection'
        ],
        recommended: [
          'Android 10+ / iOS 14+',
          '4 GB+ RAM',
          '90Hz screen support'
        ]
      },
      downloadUrls: {
        Android: 'https://play.google.com/store/apps/details?id=com.pubg.imobile',
        iOS: 'https://apps.apple.com/in/app/battlegrounds-mobile-india/id1526436837'
      },
      media: [
        { type: 'image', url: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=800', caption: 'Drop into highly-detailed environments' },
        { type: 'image', url: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&q=80&w=800', caption: 'Intense tactical skirmishes and modern military gear' }
      ],
      category: 'Mobile'
    },
    {
      id: 'free-fire-max',
      title: 'Free Fire MAX',
      developer: 'Garena',
      publisher: 'Garena',
      releaseDate: '2021-09-28',
      genre: 'Battle Royale',
      platforms: ['Android', 'iOS'],
      coverUrl: 'https://images.unsplash.com/photo-1553481187-be93c21490a9?auto=format&fit=crop&q=80&w=600',
      rating: 4.4,
      downloadCount: 395120,
      description: 'Garena Free Fire MAX is designed exclusively to deliver a premium gameplay experience in Battle Royale. Enjoy a variety of exciting game modes with all Free Fire players via exclusive Firelink technology.',
      requirements: {
        minimum: [
          'Android 4.4+ / iOS 11.0+',
          '1.5 GB RAM',
          '1 GB available disk space'
        ],
        recommended: [
          'Android 7+ / iOS 13+',
          '3 GB+ RAM',
          '2 GB available disk space'
        ]
      },
      downloadUrls: {
        Android: 'https://play.google.com/store/apps/details?id=com.dts.freefiremax',
        iOS: 'https://apps.apple.com/us/app/garena-free-fire-max/id1480516829'
      },
      media: [
        { type: 'image', url: 'https://images.unsplash.com/photo-1553481187-be93c21490a9?auto=format&fit=crop&q=80&w=800', caption: 'Fast-paced, action-packed matches' }
      ],
      category: 'Mobile'
    },
    {
      id: 'cod-mobile',
      title: 'Call of Duty: Mobile',
      developer: 'TiMi Studio Group',
      publisher: 'Activision',
      releaseDate: '2019-10-01',
      genre: 'First-Person Shooter',
      platforms: ['Android', 'iOS'],
      coverUrl: 'https://images.unsplash.com/photo-1589241062272-c0a000072dfa?auto=format&fit=crop&q=80&w=600',
      rating: 4.7,
      downloadCount: 220450,
      description: 'Experience Console-quality HD gaming on your phone with customizable and intuitive controls, voice and text chat with your friends, and thrilling 3D graphics and sound. Battle on legendary multiplayer maps & modes.',
      requirements: {
        minimum: [
          'Android 5.1+ / iOS 10.0+',
          '2 GB RAM',
          '2 GB available storage'
        ],
        recommended: [
          'Android 9.0+ / iOS 13+',
          '4 GB+ RAM',
          '4 GB available storage'
        ]
      },
      downloadUrls: {
        Android: 'https://play.google.com/store/apps/details?id=com.activision.callofduty.shooter',
        iOS: 'https://apps.apple.com/us/app/call-of-duty-mobile/id1552528131'
      },
      media: [
        { type: 'image', url: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=800', caption: 'High fidelity multiplayer action maps' }
      ],
      category: 'Mobile'
    },
    {
      id: 'clash-of-clans',
      title: 'Clash of Clans',
      developer: 'Supercell',
      publisher: 'Supercell',
      releaseDate: '2012-08-02',
      genre: 'Strategy',
      platforms: ['Android', 'iOS'],
      coverUrl: 'https://images.unsplash.com/photo-1612287230202-1bf1d85d1bdf?auto=format&fit=crop&q=80&w=600',
      rating: 4.8,
      downloadCount: 854003,
      description: 'Join millions of players worldwide as you build your village, raise a clan, and compete in epic Clan Wars! Mustachioed Barbarians, fire-slinging Wizards, and other unique troops are waiting for you!',
      requirements: {
        minimum: ['Android 5.0+ / iOS 11.0+', '1 GB RAM', '500 MB free space'],
        recommended: ['Android 9.0+ / iOS 13+', '2 GB+ RAM', '1 GB free space']
      },
      downloadUrls: {
        Android: 'https://play.google.com/store/apps/details?id=com.supercell.clashofclans',
        iOS: 'https://apps.apple.com/us/app/clash-of-clans/id529479190'
      },
      media: [
        { type: 'image', url: 'https://images.unsplash.com/photo-1627856013091-fed6e4e30025?auto=format&fit=crop&q=80&w=800', caption: 'Build your custom base defense structures' }
      ],
      category: 'Mobile'
    },
    {
      id: 'roblox',
      title: 'Roblox',
      developer: 'Roblox Corporation',
      publisher: 'Roblox Corporation',
      releaseDate: '2006-09-01',
      genre: 'Sandbox / Game Creation',
      platforms: ['Android', 'iOS', 'PC', 'Xbox One', 'PS4'],
      coverUrl: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&q=80&w=600',
      rating: 4.5,
      downloadCount: 994012,
      description: 'Roblox is the ultimate virtual universe that lets you create, share experiences with friends, and be anything you can imagine. Join millions of people and discover an infinite variety of immersive worlds created by a global community!',
      requirements: {
        minimum: ['Android 5.0+ / iOS 11.0+ / Windows 7 / macOS 10.10', '1 GB RAM', '250 MB free space'],
        recommended: ['Recent Android / iOS / Windows 10', '4 GB+ RAM', '1 GB free space']
      },
      downloadUrls: {
        Android: 'https://play.google.com/store/apps/details?id=com.roblox.client',
        iOS: 'https://apps.apple.com/us/app/roblox/id431946152',
        PC: 'https://www.roblox.com/download'
      },
      media: [
        { type: 'image', url: 'https://images.unsplash.com/photo-1605901309584-818e25960a8f?auto=format&fit=crop&q=80&w=800', caption: 'Limitless user-created multi-dimensional mini games' }
      ],
      category: 'Mobile'
    },
    {
      id: 'minecraft',
      title: 'Minecraft',
      developer: 'Mojang Studios',
      publisher: 'Xbox Game Studios',
      releaseDate: '2011-11-18',
      genre: 'Sandbox / Survival',
      platforms: ['PC', 'Mac', 'PlayStation 5', 'Nintendo Switch', 'Xbox Series X/S', 'Android', 'iOS'],
      coverUrl: 'https://images.unsplash.com/photo-1605901309584-818e25960a8f?auto=format&fit=crop&q=80&w=600',
      rating: 4.9,
      downloadCount: 785632,
      description: 'Explore infinite worlds and build everything from the simplest of homes to the grandest of castles. Play in creative mode with unlimited resources or mine deep into the world in survival mode, fending off dangerous mobs.',
      requirements: {
        minimum: [
          'Intel Core i3-3210 / AMD A8-7600',
          '4 GB RAM',
          'Intel HD Graphics 4000 or AMD Radeon R5 series',
          'Windows 7 or newer / macOS High Sierra 10.13+'
        ],
        recommended: [
          'Intel Core i5-4690 / AMD A10-7800',
          '8 GB RAM',
          'GeForce 700 Series / AMD Radeon Rx 200 Series',
          'Windows 10/11'
        ]
      },
      downloadUrls: {
        PC: 'https://www.minecraft.net/download',
        Android: 'https://play.google.com/store/apps/details?id=com.mojang.minecraftpe',
        iOS: 'https://apps.apple.com/us/app/minecraft/id479516143'
      },
      media: [
        { type: 'image', url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=800', caption: 'Lush sandbox voxel worlds full of secrets' }
      ],
      category: 'PC / Console'
    },
    {
      id: 'valorant',
      title: 'Valorant',
      developer: 'Riot Games',
      publisher: 'Riot Games',
      releaseDate: '2020-06-02',
      genre: 'Tactical Shooter',
      platforms: ['PC'],
      coverUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=600',
      rating: 4.7,
      downloadCount: 521440,
      description: 'VALORANT is a free-to-play first-person tactical hero shooter. Blend your style and experience on a global, competitive stage. You have 13 rounds to attack and defend your side using sharp gunplay and tactical abilities.',
      requirements: {
        minimum: [
          'Intel Core 2 Duo E8400 / AMD Athlon 200GE',
          '4 GB RAM',
          'Intel HD 4000 / Radeon R5 200 (1GB VRAM)',
          'Windows 10 64-bit'
        ],
        recommended: [
          'Intel i3-4150 / AMD Ryzen 3 1200',
          '8 GB RAM',
          'GeForce GT 730 / Radeon R7 240 (2GB VRAM)',
          'Windows 11 (Secure Boot & TPM 2.0 active)'
        ]
      },
      downloadUrls: {
        PC: 'https://playvalorant.com/download'
      },
      media: [
        { type: 'image', url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=800', caption: 'High performance tactical agent combat interfaces' }
      ],
      category: 'PC / Console'
    },
    {
      id: 'fortnite',
      title: 'Fortnite',
      developer: 'Epic Games',
      publisher: 'Epic Games',
      releaseDate: '2017-07-21',
      genre: 'Battle Royale',
      platforms: ['PC', 'PlayStation 5', 'Xbox Series X/S', 'Nintendo Switch', 'Android'],
      coverUrl: 'https://images.unsplash.com/photo-1589241062272-c0a000072dfa?auto=format&fit=crop&q=80&w=600',
      rating: 4.5,
      downloadCount: 685304,
      description: 'Grab your gear, drop in, and make your play in Epic Games Fortnite. Team up with friends to build, fight, and compete in the legendary Battle Royale mode, or experience user-built worlds with Unreal Editor.',
      requirements: {
        minimum: [
          'Intel Core i3-3225 3.3 GHz',
          '4 GB RAM',
          'Intel HD 4000 on PC/Mac',
          'Windows 7/8/10 64-bit'
        ],
        recommended: [
          'Intel Core i5-7300U 3.5 GHz',
          '8 GB RAM',
          'NVIDIA GTX 960 / AMD R9 280 (2GB VRAM)',
          'Windows 10/11 64-bit'
        ]
      },
      downloadUrls: {
        PC: 'https://www.fortnite.com/download',
        Android: 'https://www.fortnite.com/mobile/android'
      },
      media: [
        { type: 'image', url: 'https://images.unsplash.com/photo-1589241062272-c0a000072dfa?auto=format&fit=crop&q=80&w=800', caption: 'Dynamic maps, building controls and massive action crossovers' }
      ],
      category: 'PC / Console'
    },
    {
      id: 'gta-v',
      title: 'GTA V (Grand Theft Auto V)',
      developer: 'Rockstar North',
      publisher: 'Rockstar Games',
      releaseDate: '2013-09-17',
      genre: 'Action-Adventure',
      platforms: ['PC', 'PlayStation 5', 'Xbox Series X/S', 'PlayStation 4', 'Xbox One'],
      coverUrl: 'https://images.unsplash.com/photo-1627856013091-fed6e4e30025?auto=format&fit=crop&q=80&w=600',
      rating: 4.8,
      downloadCount: 890453,
      description: 'When a young street hustler, a retired bank robber, and a terrifying psychopath find themselves entangled with some of the most frightening elements of the criminal underworld, they must pull off a series of dangerous heists.',
      requirements: {
        minimum: [
          'Intel Core 2 Quad Q6600 @ 2.40GHz / AMD Phenom 9850 Quad-Core @ 2.5GHz',
          '4 GB RAM',
          'NVIDIA 9800 GT 1GB / AMD HD 4870 1GB',
          'Windows 7 64-bit Service Pack 1'
        ],
        recommended: [
          'Intel Core i5 3470 @ 3.2GHz / AMD X8 FX-8350 @ 4GHz',
          '8 GB RAM',
          'NVIDIA GTX 660 2GB / AMD HD 7870 2GB',
          'Windows 10/11 64-bit'
        ]
      },
      downloadUrls: {
        PC: 'https://www.rockstargames.com/gta-v'
      },
      media: [
        { type: 'image', url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=800', caption: 'Los Santos - The ultimate urban crime sandbox simulator' }
      ],
      category: 'PC / Console'
    },
    {
      id: 'league-of-legends',
      title: 'League of Legends',
      developer: 'Riot Games',
      publisher: 'Riot Games',
      releaseDate: '2009-10-27',
      genre: 'MOBA',
      platforms: ['PC', 'Mac'],
      coverUrl: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&q=80&w=600',
      rating: 4.6,
      downloadCount: 450210,
      description: 'League of Legends is a team-based multiplayer online strategy game where two teams of five powerful champions face off to destroy each other\'s Base/Nexus. Select from over 140 champions.',
      requirements: {
        minimum: [
          'Intel Core i3-530 / AMD Phenom II X4 910',
          '2 GB RAM',
          'NVIDIA GeForce 9600GT / AMD Radeon HD 6570',
          'Windows 7 / macOS 10.12'
        ],
        recommended: [
          'Intel Core i5-3300 / AMD Ryzen 3 1200',
          '4 GB RAM',
          'NVIDIA GeForce GTX 560 / AMD Radeon HD 6950',
          'Windows 10/11'
        ]
      },
      downloadUrls: {
        PC: 'https://signup.leagueoflegends.com/en-us/signup/redownload'
      },
      media: [
        { type: 'image', url: 'https://images.unsplash.com/photo-1627856013091-fed6e4e30025?auto=format&fit=crop&q=80&w=800', caption: 'Epic strategy battles in the Summoners Rift' }
      ],
      category: 'PC / Console'
    },
    {
      id: 'counter-strike-2',
      title: 'Counter-Strike 2',
      developer: 'Valve',
      publisher: 'Valve',
      releaseDate: '2023-09-27',
      genre: 'Tactical Shooter',
      platforms: ['PC', 'Linux'],
      coverUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=600',
      rating: 4.8,
      downloadCount: 710214,
      description: 'Counter-Strike 2 is a massive technical leap forward, powering CS:GO to next-generation tactical play. Volumetric smokes, sub-tick updates, overhauled maps, and pristine Source 2 renderer styling.',
      requirements: {
        minimum: [
          'Intel Core i5 750 or higher',
          '8 GB RAM',
          '1 GB VRAM, Shader Model 5.0 compatible graphics card',
          'Windows 10 64-bit'
        ],
        recommended: [
          'Intel Core i7 9700 or AMD Ryzen 5 3600',
          '16 GB RAM',
          'GeForce GTX 1070 or AMD Radeon RX 5700',
          'Windows 11 64-bit'
        ]
      },
      downloadUrls: {
        PC: 'https://store.steampowered.com/app/730/CounterStrike_2/'
      },
      media: [
        { type: 'image', url: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=800', caption: 'Refined smoke grenades and classic Dust II maps' }
      ],
      category: 'PC / Console'
    },
    {
      id: 'fall-guys',
      title: 'Fall Guys',
      developer: 'Mediatonic',
      publisher: 'Epic Games',
      releaseDate: '2020-08-04',
      genre: 'Party / Battle Royale',
      platforms: ['PC', 'PlayStation 5', 'Xbox Series X/S', 'Nintendo Switch'],
      coverUrl: 'https://images.unsplash.com/photo-1551103782-8ab07afd45c1?auto=format&fit=crop&q=80&w=600',
      rating: 4.7,
      downloadCount: 421054,
      description: 'Fall Guys is a free-to-play, cross-platform, massively multiplayer party royale game where you and your fellow contestants compete through escalating rounds of absurd obstacle course chaos until one lucky victor remains!',
      requirements: {
        minimum: [
          'Intel Core i5 or AMD equivalent',
          '8 GB RAM',
          'NVIDIA GTX 660 or AMD Radeon HD 7950',
          'Windows 10 64-bit'
        ],
        recommended: [
          'Intel Core i7 or AMD Ryzen 5',
          '16 GB RAM',
          'NVIDIA GTX 960 or AMD Radeon R9 380',
          'Windows 11 64-bit'
        ]
      },
      downloadUrls: {
        PC: 'https://store.epicgames.com/en-US/p/fall-guys'
      },
      media: [
        { type: 'image', url: 'https://images.unsplash.com/photo-1551103782-8ab07afd45c1?auto=format&fit=crop&q=80&w=800', caption: 'Hilarious multiplayer stunt race runs' }
      ],
      category: 'PC / Console'
    },
    {
      id: 'stumble-guys',
      title: 'Stumble Guys',
      developer: 'Scopely',
      publisher: 'Scopely',
      releaseDate: '2021-02-12',
      genre: 'Party / Battle Royale',
      platforms: ['Android', 'iOS', 'PC', 'Xbox One', 'PS4'],
      coverUrl: 'https://images.unsplash.com/photo-1608889175123-8ec330b86f84?auto=format&fit=crop&q=80&w=600',
      rating: 4.6,
      downloadCount: 893122,
      description: 'Stumble Guys is a massive multiplayer party knockout game with up to 32 players online. Join millions of players and stumble to victory in this fun multiplayer physics-based battle royale!',
      requirements: {
        minimum: [
          'Android 6.0 / iOS 12 / Windows 10',
          '2 GB RAM',
          '500 MB free space'
        ],
        recommended: [
          'Android 10+ / iOS 15',
          '4 GB RAM',
          '1 GB free space'
        ]
      },
      downloadUrls: {
        Android: 'https://play.google.com/store/apps/details?id=com.kitkagames.fallguys',
        iOS: 'https://apps.apple.com/us/app/stumble-guys/id1541153364',
        PC: 'https://store.steampowered.com/app/1677740/Stumble_Guys/'
      },
      media: [
        { type: 'image', url: 'https://images.unsplash.com/photo-1608889175123-8ec330b86f84?auto=format&fit=crop&q=80&w=800', caption: 'Crazy stumble matches with up to 32 players' }
      ],
      category: 'Mobile'
    },
    {
      id: 'among-us',
      title: 'Among Us',
      developer: 'Innersloth',
      publisher: 'Innersloth',
      releaseDate: '2018-06-15',
      genre: 'Social Deduction / Party',
      platforms: ['Android', 'iOS', 'PC', 'Nintendo Switch', 'Xbox One', 'PS4'],
      coverUrl: 'https://images.unsplash.com/photo-1585647347483-22b66260dfff?auto=format&fit=crop&q=80&w=600',
      rating: 4.5,
      downloadCount: 991204,
      description: 'Play with 4-15 players online or via local WiFi as you attempt to prepare your spaceship for departure, but beware as one or more random players among the Crew are Impostors bent on killing everyone!',
      requirements: {
        minimum: [
          'iOS 13.0 / Android 6.0 / Windows 7',
          '2 GB RAM',
          '250 MB storage space'
        ],
        recommended: [
          'Recent iOS / Android / Windows 10',
          '4 GB RAM',
          '500 MB storage space'
        ]
      },
      downloadUrls: {
        Android: 'https://play.google.com/store/apps/details?id=com.innersloth.spacemafia',
        iOS: 'https://apps.apple.com/us/app/among-us/id1351168404',
        PC: 'https://store.steampowered.com/app/945360/Among_Us/'
      },
      media: [
        { type: 'image', url: 'https://images.unsplash.com/photo-1585647347483-22b66260dfff?auto=format&fit=crop&q=80&w=800', caption: 'Find the hidden impostor before it is too late' }
      ],
      category: 'Mobile'
    },
    {
      id: 'gang-beasts',
      title: 'Gang Beasts',
      developer: 'Boneloaf',
      publisher: 'Double Fine',
      releaseDate: '2017-12-12',
      genre: 'Beat \'em up / Party',
      platforms: ['PC', 'PlayStation 4', 'Xbox One', 'Nintendo Switch'],
      coverUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=600',
      rating: 4.6,
      downloadCount: 153022,
      description: 'Gang Beasts is a silly multiplayer party game with surly gelatinous characters, brutal slapstick fight sequences, and absurd hazardous environments, set in the mean streets of Beef City.',
      requirements: {
        minimum: [
          'Intel Core i3 or AMD equivalent',
          '4 GB RAM',
          'NVIDIA GTX 880 or AMD equivalent',
          'Windows 7'
        ],
        recommended: [
          'Intel Core i5',
          '8 GB RAM',
          'NVIDIA GTX 970',
          'Windows 10'
        ]
      },
      downloadUrls: {
        PC: 'https://store.steampowered.com/app/285900/Gang_Beasts/'
      },
      media: [
        { type: 'image', url: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=800', caption: 'Brutal slapstick physics-based wrestling fights' }
      ],
      category: 'PC / Console'
    }
  ],
  guides: [
    {
      id: 'mine-day1',
      gameId: 'minecraft',
      type: 'beginner',
      title: 'The Perfect Day 1 Survival Guide',
      author: 'SteveCraftMaster',
      content: [
        'Step 1: Punch Trees. Gather 5-6 logs. Craft them into wooden planks and then fashion a wooden Crafting Table.',
        'Step 2: Craft a wooden pickaxe, mine 3 pieces of cobblestone horizontally into dirt/stone cliffs, and upgrade instantly to a stone pickaxe.',
        'Step 3: Mine 10-15 additional wood logs and further stone block parts. Build a stone sword, stone shovel, and stone pickaxe.',
        'Step 4: Find Sheep! Kill 3 matching sheep to obtain wool for a Bed immediately. Skipping this forces you to survive a perilous first night outdoors.',
        'Step 5: Excavate a small 3x3 stone shelter inside a hill, place torches crafted from charcoal (furnace smelt raw wooden logs using wooden planks as fuel) or coal ore, set your bed, right-click to sleep and secure your spawn point!'
      ],
      likes: 850
    },
    {
      id: 'mine-mining',
      gameId: 'minecraft',
      type: 'beginner',
      title: 'Optimal Mining & Ore Depths Chart',
      author: 'MineExplorer',
      content: [
        'Iron Ore: Highly populated around height Y=16, though visible up to Y=256 in mountain ranges.',
        'Coal Ore: Peaks between Y=95 and Y=136. Check mountain surfaces for easy starter coal chunks.',
        'Gold: Available from Y=-64 to Y=32, with the peak resource rate at Y=-16. Extra gold veins appear in Badlands biomes at Y=28+.',
        'Diamonds: Only spawns below Y=16. The mathematical sweet spot is height Y=-58 to avoid flat bedrock blocks while maximizing deep slate diamond vein spawning!',
        'Emeralds: Only spawns in Mountain/Windswept biomes, peaking massively at Y=256. Walk summits instead of mining underground.'
      ],
      likes: 420
    },
    {
      id: 'mine-redstone',
      gameId: 'minecraft',
      type: 'advanced',
      title: 'Advanced Logic: Infinite Redstone Clock Circuits',
      author: 'SethRedstoneLegit',
      content: [
        'The Repeater Loop: Place two Redstone Repeaters facing completely opposite directions parallel to each other. Connect both ends with Redstone Dust. Tap a redstone torch and destroy it at light speed to inject a single high-frequency tick pulse.',
        'The Hopper Clock (Etho Clock): Place two Hoppers facing directly into one another. Fit secondary comparators behind each hopper outputting signals into direct solid blocks with redstone dust and pistons. Pack exactly 1 stack (64 items) inside, generating structured periodic block pulses!',
        'The Observer Clock: Place two Observers directly face-to-face. This generates immediate infinite tick cycles useful for high-efficiency auto sugar cane or cactus crop harvesters.'
      ],
      likes: 312
    },
    {
      id: 'bgmi-settings',
      gameId: 'bgmi',
      type: 'beginner',
      title: 'Pro Recoil & Camera Gyro Settings',
      author: 'MortalFanBoy99',
      content: [
        'Step 1: Enable Gyroscope (Always On). Gyroscope control allows millimeter precise adjustments for high recoil weapons without cluttering thumb movements.',
        'Step 2: 3rd Person No Scope Camera Sensitivity is recommended at 120%-140%. Set Red Dot / Holographic Camera Sensitivity to 65%-80%.',
        'Step 3: ADS Sensitivity (Camera Recoil control): 3rd Person No Scope: 95%, Red Dot: 60%, 3x Scope: 35%, 4x Scope: 25%, 6x Scope: 18%.',
        'Step 4: Enable Quick Scope Switch for instant swapping between mid-range and primary close-quarters optics. Set peaking buttons to "Tap + Hold" configurations.'
      ],
      likes: 1220
    },
    {
      id: 'val-aim',
      gameId: 'valorant',
      type: 'beginner',
      title: 'Primal Aim Routines & Crosshair Placement',
      author: 'TenZJunior',
      content: [
        'Core Drill 1: The Head-Level Invariant. Always trace wall corners at head height. Keep your crosshair positioned on corners where enemies are expected to peak, minimizing horizontal swipe offsets.',
        'Core Drill 2: Jiggle Peeking. Run to a solid corner, tap A then D rapidly to shoulder peak. This forces defensive operators with Operators or Marshals to fire early, letting you counter peak during chamber reset animations.',
        'Core Drill 3: Firing Range Routine. Set range bots to Medium. Fire 30 rounds with standard single-taps utilizing Vandal. Target a score of 18+ before queueing competitive.'
      ],
      likes: 740
    },
    {
      id: 'val-eco',
      gameId: 'valorant',
      type: 'advanced',
      title: 'Full Team Economy Strategy & Purchasing Tiers',
      author: 'ScreamOneTap',
      content: [
        'Tier 1: Full Buy (Approx 4500 Creds). Buy heavy shields, main weapon (Vandal or Phantom), and full utility skills. Only force this buy if 4 or more team members match.',
        'Tier 2: Light/Half Buy (Save up to 3900 for next turn). Purchase light armor and a Sheriff, Ares, or Marshall. Perfect for dynamic defense layers.',
        'Tier 3: Full Eco (Zero Buy). Keep credits above 2000. Force opponents to trigger resource utilities without giving up high-value weapons.'
      ],
      likes: 531
    }
  ],
  news: [
    {
      id: 'news-1',
      title: 'Riot Games announces Valorant Masters Tokyo Schedule & Stadium Revelations',
      category: 'Esports',
      date: '2026-06-08',
      summary: 'The biggest tactical shooter tournament of the summer brings together the top global franchise leagues in a brand new high-end arena in Japan.',
      content: 'Valorant fans worldwide, prepare yourself! The Masters bracket will feature double-elimination formats. Teams from VCT Americas, EMEA, and Pacific will compete for a grand prize pool of $1,000,000. Match broadcasts will integrate volumetric 3D camera placements for Twitch and YouTube, redefining modern esports viewing standards.',
      imageUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=800',
      author: 'VandrilNews'
    },
    {
      id: 'news-2',
      title: 'Minecraft 1.22 "Echoes of the Deep" Patch notes and Ancient Portal Mechanics',
      category: 'Updates',
      date: '2026-06-05',
      summary: 'Mojang officially deploys the deepest update yet, introducing the Deep Slate Biome updates, custom warden weapons, and Ancient City portals.',
      content: 'The official Mojang dev diary confirms the introduction of echo-shards upgrades which allow players to build dynamic compass structures mapping death markers. Sculk block variants now absorb experience points from distance parameters, and Warden pathfinding has been overhaulled to detect subtle block vibrations.',
      imageUrl: 'https://images.unsplash.com/photo-1605901309584-818e25960a8f?auto=format&fit=crop&q=80&w=800',
      author: 'MojangInsider'
    },
    {
      id: 'news-3',
      title: 'Gameverse Open $50K BGMI Summer Championship Registrations Open Now',
      category: 'Tournaments',
      date: '2026-06-09',
      summary: 'The ultimate South Asian amateur community mobile esports league registers squads starting today. Claim your share of the massive prize!',
      content: 'Gameverse officially launches the registrations for our annual BGMI cup. Standard squads of 4 can submit listings. Matches will play across Erangel, Miramar, and Sanhok classic layouts with official pro point rule configurations.',
      imageUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=800',
      author: 'GameverseOps'
    }
  ],
  tournaments: [
    {
      id: 'tour-1',
      title: 'Valorant Community Elite Cup',
      gameId: 'valorant',
      gameTitle: 'Valorant',
      status: 'Upcoming',
      registrationDeadline: '2026-06-20',
      matchDate: '2026-06-25',
      prizePool: '$5,000 USD',
      matchSchedule: [
        'Round 1: Bracket Stage Single Elimination (June 25, 14:00 UTC)',
        'Quarter-Finals: Bo3 Combat (June 26, 16:00 UTC)',
        'Grand Finals: Bo5 Arena Showdown (June 27, 18:00 UTC)'
      ],
      results: [],
      teamsRegistered: [
        { teamName: 'Sentinels Junior', players: ['ShroudJr', 'TenzLover', 'SinatraaPro', 'KyedaeSlayer', 'WardellX'] },
        { teamName: 'Apex Legends Infil', players: ['ApexGod', 'WraithKid', 'OctaneMain', 'PathfinderFan', 'GibbyTank'] }
      ]
    },
    {
      id: 'tour-2',
      title: 'BGMI South Asian Amateur League',
      gameId: 'bgmi',
      gameTitle: 'BGMI (Battlegrounds Mobile India)',
      status: 'Ongoing',
      registrationDeadline: '2026-06-05',
      matchDate: '2026-06-12',
      prizePool: '$10,000 INR Equiv',
      matchSchedule: [
        'Match 1: Erangel Classic - June 12, 10:00 UTC',
        'Match 2: Miramar Sniper Duel - June 12, 12:00 UTC',
        'Match 3: Sanhok Forest Ambush - June 12, 14:00 UTC'
      ],
      results: [
        '1st Place: Hydra Esports Junior - 45 Points',
        '2nd Place: Team Soul Elite - 39 Points',
        '3rd Place: GodLike Rookies - 32 Points'
      ],
      teamsRegistered: [
        { teamName: 'Hydra Esports Junior', players: ['Alpha', 'Beta', 'Gamma', 'Delta'] },
        { teamName: 'Team Soul Elite', players: ['Viper', 'Regaltos', 'ClutchGod', 'Goblin'] },
        { teamName: 'Slayers GG', players: ['Gamer1', 'Gamer2', 'Gamer3', 'Gamer4'] }
      ]
    }
  ],
  posts: [
    {
      id: 'post-1',
      userId: 'pro-gamer-id',
      username: 'ShroudJunior',
      gameId: 'valorant',
      title: 'Is Vandal still better than Phantom in patch 8.11?',
      content: 'We ran recoil resets and spray decay statistics in the firing range. Vandal still guarantees 1-shot headshot kills at 50 meters, making it the supreme gun for entry duelists, but Phantom spray control inside tight smoke layouts makes it much stronger for controllers. What do you all think?',
      likes: 124,
      likedBy: [],
      replies: [
        { id: 'rep-1', username: 'OmenMain', content: 'For controllers Phantom is 100% better because smoke bullet tracers are fully hidden!', date: '2026-06-09T18:30:00Z' },
        { id: 'rep-2', username: 'JettDash99', content: 'Always Vandal. That 1-tap sound is pure dopamine.', date: '2026-06-09T19:15:00Z' }
      ],
      createdAt: '2026-06-09T17:00:00Z'
    },
    {
      id: 'post-2',
      userId: 'admin-id',
      username: 'admin',
      gameId: 'minecraft',
      title: 'Weekly Community Base Showcase Challenge!',
      content: 'Welcome players! Reply to this post with screenshots or descriptions of your ultimate survival structures. The best bases will get featured on the main Gameverse homepage next week and gain an exclusive "Master Builder" platform badge!',
      likes: 56,
      likedBy: [],
      replies: [
        { id: 'rep-3', username: 'SteveCraftMaster', content: 'I finished a complete 1:1 scale replica of Hogwarts Castle in survival! Took me 3 months!', date: '2026-06-10T02:00:00Z' }
      ],
      createdAt: '2026-06-09T22:00:00Z'
    }
  ],
  reviews: [
    {
      id: 'rev-1',
      userId: 'pro-gamer-id',
      username: 'ShroudJunior',
      gameId: 'valorant',
      rating: 5,
      comment: 'As a competitive shooter enthusiast, Valorant satisfies everything. Zero-latency hit registration, incredible champion abilities, and constant updates make it an addictive tactical shooter.',
      likes: 45,
      replies: [],
      createdAt: '2026-06-09T18:00:00Z'
    },
    {
      id: 'rev-2',
      userId: 'admin-id',
      username: 'admin',
      gameId: 'minecraft',
      rating: 5,
      comment: 'Minecraft is the ultimate canvas for creativity. Whether you are 5 or 50 years old, it provides infinite exploration, structural architectures, and incredible relaxing sandbox loops.',
      likes: 21,
      replies: [],
      createdAt: '2026-06-08T12:00:00Z'
    }
  ],
  notifications: [
    {
      id: 'not-1',
      userId: 'pro-gamer-id',
      title: 'Tournament Starting Soon!',
      message: 'The Battle Royale match for BGMI is starting in 2 days. Prep your squad!',
      date: '2026-06-10T12:00:00Z',
      isRead: false
    }
  ],
  gameRequests: []
};

// Helper to Read & Write Database Synchronously to prevent conflicts
function readDB(): Database {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
      return DEFAULT_DB;
    }
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading database file, returning memory-fallback:', err);
    return DEFAULT_DB;
  }
}

function writeDB(db: Database) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing database to disk:', err);
  }
}

// REST AUTHENTICATION MIDDLEWARE
function authenticateToken(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(401).json({ message: 'Authorization header is missing.' });
  }
  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Token is missing.' });
  }

  const db = readDB();
  const session = db.sessions.find(s => s.token === token && new Date(s.expiresAt) > new Date());
  if (!session) {
    return res.status(403).json({ message: 'Session expired or invalid token.' });
  }

  const user = db.users.find(u => u.id === session.userId);
  if (!user) {
    return res.status(403).json({ message: 'User not found for this session.' });
  }

  (req as any).user = user;
  (req as any).token = token;
  next();
}

// --- API ENDPOINTS ---

// REGISTER SYSTEM WITH SALT HASHING
app.post('/api/auth/register', (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ message: 'Must supply username, email, and password.' });
  }

  const db = readDB();
  const existingUser = db.users.find(u => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return res.status(400).json({ message: 'Username or Email is already registered.' });
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = crypto.createHash('sha256').update(password + salt).digest('hex');

  // Create standard user with leveling & rewards parameters initialized
  const newUser = {
    id: 'user-' + crypto.randomUUID(),
    username,
    email,
    passwordHash,
    salt,
    role: 'User', // User roles: User, Admin
    level: 1,
    xp: 0,
    dailyClaimedAt: null,
    achievements: ['Newcomer Elite'],
    favorites: [],
    wishlist: [],
    bookmarkedGuides: [],
    downloadHistory: []
  };

  db.users.push(newUser);
  writeDB(db);

  res.status(201).json({ message: 'Account registered successfully! Welcome to Gameverse.' });
});

// LOGIN SYSTEM
app.post('/api/auth/login', (req, res) => {
  const { usernameOrEmail, password } = req.body;
  if (!usernameOrEmail || !password) {
    return res.status(400).json({ message: 'Username/Email and Password are required.' });
  }

  const db = readDB();
  const user = db.users.find(u => u.username.toLowerCase() === usernameOrEmail.toLowerCase() || u.email.toLowerCase() === usernameOrEmail.toLowerCase());
  if (!user) {
    return res.status(400).json({ message: 'Invalid username/email or password.' });
  }

  const calculatedHash = crypto.createHash('sha256').update(password + user.salt).digest('hex');
  if (calculatedHash !== user.passwordHash) {
    return res.status(400).json({ message: 'Invalid username/email or password.' });
  }

  // Session Token Generation
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7-day login session

  const session = {
    userId: user.id,
    token,
    expiresAt: expiresAt.toISOString(),
  };

  db.sessions.push(session);
  writeDB(db);

  const { passwordHash, salt, ...safeUser } = user;
  res.json({ token, user: safeUser });
});

// REMAINING USER INFO
app.get('/api/auth/me', authenticateToken, (req, res) => {
  const { passwordHash, salt, ...safeUser } = (req as any).user;
  res.json({ user: safeUser });
});

// DAILY CLAIMS & LEVEL ENGINE
app.post('/api/auth/claim-daily', authenticateToken, (req, res) => {
  const user = (req as any).user;
  const db = readDB();
  const dbUser = db.users.find(u => u.id === user.id);

  if (!dbUser) {
    return res.status(404).json({ message: 'User not found.' });
  }

  const now = new Date();
  if (dbUser.dailyClaimedAt) {
    const lastClaim = new Date(dbUser.dailyClaimedAt);
    const diffHours = (now.getTime() - lastClaim.getTime()) / (1000 * 60 * 60);
    if (diffHours < 24) {
      const waitHours = Math.ceil(24 - diffHours);
      return res.status(400).json({ message: `Daily reward already claimed today. Please wait ${waitHours} hours.` });
    }
  }

  dbUser.dailyClaimedAt = now.toISOString();
  dbUser.xp += 100;

  // Level progression loop: Level up every 1000 XP
  const oldLevel = dbUser.level;
  dbUser.level = Math.floor(dbUser.xp / 1000) + 1;

  if (dbUser.level > oldLevel) {
    dbUser.achievements = Array.from(new Set([...dbUser.achievements, `Level ${dbUser.level} Elite`]));
    // Add level up notification
    db.notifications.push({
      id: 'not-' + crypto.randomUUID(),
      userId: dbUser.id,
      title: 'Level Up!',
      message: `Congratulations! You unlocked Level ${dbUser.level}!`,
      date: now.toISOString(),
      isRead: false
    });
  }

  writeDB(db);
  const { passwordHash, salt, ...safeUser } = dbUser;
  res.json({ message: 'Daily reward of 100 XP claimed! Keep up the daily streak.', user: safeUser });
});

// GAME CATALOGUE
app.get('/api/games', (req, res) => {
  const db = readDB();
  res.json(db.games);
});

app.get('/api/games/:id', (req, res) => {
  const db = readDB();
  const game = db.games.find(g => g.id === req.params.id);
  if (!game) {
    return res.status(404).json({ message: 'Game not found.' });
  }
  res.json(game);
});

// ADMIN ACTION: ADD OR EDIT GAME
app.post('/api/games', authenticateToken, (req, res) => {
  const user = (req as any).user;
  if (user.role !== 'Admin') {
    return res.status(403).json({ message: 'Admin role is required.' });
  }

  const { title, developer, publisher, releaseDate, genre, platforms, coverUrl, description, requirements, downloadUrls, category } = req.body;
  if (!title || !developer || !publisher || !genre || !platforms || !coverUrl || !description || !category) {
    return res.status(400).json({ message: 'Missing required game catalog parameters.' });
  }

  const db = readDB();
  const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const newGame = {
    id,
    title,
    developer,
    publisher,
    releaseDate: releaseDate || new Date().toISOString().split('T')[0],
    genre,
    platforms,
    coverUrl,
    rating: 5.0,
    downloadCount: 0,
    description,
    requirements: requirements || { minimum: ['Standard specs'], recommended: ['High spec setup'] },
    downloadUrls: downloadUrls || { PC: 'https://images.unsplash.com' },
    media: [{ type: 'image', url: coverUrl, caption: title }],
    category
  };

  db.games.push(newGame);
  writeDB(db);
  res.status(201).json(newGame);
});

app.put('/api/games/:id', authenticateToken, (req, res) => {
  const user = (req as any).user;
  if (user.role !== 'Admin') {
    return res.status(403).json({ message: 'Admin privileges required.' });
  }

  const db = readDB();
  const gameIndex = db.games.findIndex(g => g.id === req.params.id);
  if (gameIndex === -1) {
    return res.status(404).json({ message: 'Game record not found.' });
  }

  db.games[gameIndex] = {
    ...db.games[gameIndex],
    ...req.body,
    id: req.params.id // lock id
  };

  writeDB(db);
  res.json(db.games[gameIndex]);
});

app.delete('/api/games/:id', authenticateToken, (req, res) => {
  const user = (req as any).user;
  if (user.role !== 'Admin') {
    return res.status(403).json({ message: 'Admin privileges required.' });
  }

  const db = readDB();
  db.games = db.games.filter(g => g.id !== req.params.id);
  writeDB(db);
  res.json({ message: 'Game record deleted successfully.' });
});

// REVIEWS & COMMUNITY RATINGS on games
app.get('/api/games/:id/reviews', (req, res) => {
  const db = readDB();
  const reviews = db.reviews.filter(r => r.gameId === req.params.id);
  res.json(reviews);
});

app.post('/api/games/:id/reviews', authenticateToken, (req, res) => {
  const user = (req as any).user;
  const { rating, comment } = req.body;
  if (!rating || !comment) {
    return res.status(400).json({ message: 'Rating and Comment are required parameters.' });
  }

  const db = readDB();
  const game = db.games.find(g => g.id === req.params.id);
  if (!game) {
    return res.status(404).json({ message: 'Game not found.' });
  }

  const newReview = {
    id: 'rev-' + crypto.randomUUID(),
    userId: user.id,
    username: user.username,
    gameId: req.params.id,
    rating: Number(rating),
    comment,
    likes: 0,
    replies: [],
    createdAt: new Date().toISOString()
  };

  db.reviews.push(newReview);

  // Recalculate game rating
  const gameReviews = db.reviews.filter(r => r.gameId === req.params.id);
  const totalRating = gameReviews.reduce((sum, r) => sum + r.rating, 0);
  game.rating = Number((totalRating / gameReviews.length).toFixed(1));

  // Reward XP for active feedback contribution
  const dbUser = db.users.find(u => u.id === user.id);
  if (dbUser) {
    dbUser.xp += 50;
    dbUser.level = Math.floor(dbUser.xp / 1000) + 1;
    if (!dbUser.achievements.includes('Vocal Reviewer')) {
      dbUser.achievements.push('Vocal Reviewer');
    }
  }

  writeDB(db);
  res.status(201).json(newReview);
});

// GUIDES FOR BEGINNER AND PROS
app.get('/api/guides', (req, res) => {
  const db = readDB();
  const { gameId, type } = req.query;

  let filtered = db.guides;
  if (gameId) {
    filtered = filtered.filter(g => g.gameId === gameId);
  }
  if (type) {
    filtered = filtered.filter(g => g.type === type);
  }

  res.json(filtered);
});

app.post('/api/guides', authenticateToken, (req, res) => {
  const user = (req as any).user;
  // Let's allow admins and Guide Master level players to post guides
  const db = readDB();
  const dbUser = db.users.find(u => u.id === user.id);

  const { gameId, type, title, content } = req.body;
  if (!gameId || !type || !title || !content || !Array.isArray(content)) {
    return res.status(400).json({ message: 'Missing gameId, type, title, or content array.' });
  }

  const newGuide = {
    id: 'guide-' + crypto.randomUUID(),
    gameId,
    type,
    title,
    author: user.username,
    content,
    likes: 0
  };

  db.guides.push(newGuide);
  if (dbUser) {
    dbUser.xp += 80; // Guides yield massive bonus
    dbUser.level = Math.floor(dbUser.xp / 1000) + 1;
  }

  writeDB(db);
  res.status(201).json(newGuide);
});



// TOURNAMENT SIGN UPS & EVENTS
app.get('/api/tournaments', (req, res) => {
  const db = readDB();
  res.json(db.tournaments);
});

app.post('/api/tournaments', authenticateToken, (req, res) => {
  const user = (req as any).user;
  if (user.role !== 'Admin') {
    return res.status(403).json({ message: 'Requires Admin privileges to post tournaments.' });
  }

  const { title, gameId, registrationDeadline, matchDate, prizePool, matchSchedule } = req.body;
  if (!title || !gameId || !prizePool) {
    return res.status(400).json({ message: 'Missing tournament title, gameId, or prize pool.' });
  }

  const db = readDB();
  const game = db.games.find(g => g.id === gameId);

  const newTournament = {
    id: 'tour-' + crypto.randomUUID(),
    title,
    gameId,
    gameTitle: game ? game.title : 'General Platform Title',
    status: 'Upcoming' as const,
    registrationDeadline: registrationDeadline || '2026-07-01',
    matchDate: matchDate || '2026-07-05',
    prizePool,
    matchSchedule: matchSchedule || ['Round 1: TBA'],
    results: [],
    teamsRegistered: []
  };

  db.tournaments.push(newTournament);
  writeDB(db);
  res.status(201).json(newTournament);
});

// Register Team for Tournament
app.post('/api/tournaments/:id/register', authenticateToken, (req, res) => {
  const user = (req as any).user;
  const { teamName, players } = req.body;
  if (!teamName || !Array.isArray(players) || players.length === 0) {
    return res.status(400).json({ message: 'Team Name and roster players are required.' });
  }

  const db = readDB();
  const tournament = db.tournaments.find(t => t.id === req.params.id);
  if (!tournament) {
    return res.status(404).json({ message: 'Tournament not found.' });
  }

  if (tournament.status !== 'Upcoming') {
    return res.status(400).json({ message: 'Registrations are closed for this tournament.' });
  }

  const alreadyRegistered = tournament.teamsRegistered.some((t: any) => t.teamName.toLowerCase() === teamName.toLowerCase());
  if (alreadyRegistered) {
    return res.status(400).json({ message: 'Team name already registered.' });
  }

  tournament.teamsRegistered.push({
    teamName,
    players: [user.username, ...players.slice(0, 4)] // Cap squad size
  });

  const dbUser = db.users.find(u => u.id === user.id);
  if (dbUser) {
    dbUser.xp += 150; // Massively reward tournament participations
    dbUser.level = Math.floor(dbUser.xp / 1000) + 1;
    if (!dbUser.achievements.includes('Championship Contender')) {
      dbUser.achievements.push('Championship Contender');
    }
  }

  writeDB(db);
  res.json({ message: 'Squad successfully registered! Check match schedule.', tournament });
});

// COMMUNITY DISCUSSIONS & POSTS
app.get('/api/community', (req, res) => {
  const db = readDB();
  // Sort posts descending by date
  const sorted = [...db.posts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json(sorted);
});

app.post('/api/community', authenticateToken, (req, res) => {
  const user = (req as any).user;
  const { title, content, gameId } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: 'Post Title and Content cannot be empty.' });
  }

  const db = readDB();
  const newPost = {
    id: 'post-' + crypto.randomUUID(),
    userId: user.id,
    username: user.username,
    gameId: gameId || null,
    title,
    content,
    likes: 0,
    likedBy: [],
    replies: [],
    createdAt: new Date().toISOString()
  };

  db.posts.unshift(newPost);

  const dbUser = db.users.find(u => u.id === user.id);
  if (dbUser) {
    dbUser.xp += 30;
    dbUser.level = Math.floor(dbUser.xp / 1000) + 1;
  }

  writeDB(db);
  res.status(201).json(newPost);
});

app.post('/api/community/:id/like', authenticateToken, (req, res) => {
  const user = (req as any).user;
  const db = readDB();
  const post = db.posts.find(p => p.id === req.params.id);
  if (!post) {
    return res.status(404).json({ message: 'Thread not found.' });
  }

  if (!post.likedBy) {
    post.likedBy = [];
  }

  const likedIndex = post.likedBy.indexOf(user.id);
  if (likedIndex > -1) {
    // Unlike
    post.likedBy.splice(likedIndex, 1);
    post.likes = Math.max(0, post.likes - 1);
  } else {
    // Like
    post.likedBy.push(user.id);
    post.likes += 1;
  }

  writeDB(db);
  res.json({ likes: post.likes, likedBy: post.likedBy });
});

app.post('/api/community/:id/replies', authenticateToken, (req, res) => {
  const user = (req as any).user;
  const { content } = req.body;
  if (!content) {
    return res.status(400).json({ message: 'Reply content required.' });
  }

  const db = readDB();
  const post = db.posts.find(p => p.id === req.params.id);
  if (!post) {
    return res.status(404).json({ message: 'Thread not found.' });
  }

  const newReply = {
    id: 'rep-' + crypto.randomUUID(),
    username: user.username,
    content,
    date: new Date().toISOString()
  };

  post.replies.push(newReply);

  const dbUser = db.users.find(u => u.id === user.id);
  if (dbUser) {
    dbUser.xp += 15;
    dbUser.level = Math.floor(dbUser.xp / 1000) + 1;
  }

  writeDB(db);
  res.json(post);
});

// LEADERBOARDS SYSTEM
app.get('/api/leaderboard', (req, res) => {
  const db = readDB();
  // Sort users by level (and XP)
  const leaders = db.users
    .map(u => ({
      username: u.username,
      level: u.level,
      xp: u.xp,
      role: u.role,
      achievementsCount: u.achievements?.length || 0
    }))
    .sort((a, b) => b.xp - a.xp);

  res.json(leaders);
});

// NOTIFICATIONS
app.get('/api/notifications', authenticateToken, (req, res) => {
  const user = (req as any).user;
  const db = readDB();
  const userNotifications = db.notifications.filter(n => n.userId === user.id);
  res.json(userNotifications);
});

app.post('/api/notifications/read-all', authenticateToken, (req, res) => {
  const user = (req as any).user;
  const db = readDB();
  db.notifications.forEach(n => {
    if (n.userId === user.id) {
      n.isRead = true;
    }
  });
  writeDB(db);
  res.json({ message: 'Read status updated.' });
});

// INTERACTIVE ACTIONS: FAVORITE/WISHLIST/BOOKMARK/DOWNLOADS
app.get('/api/dashboard/summary', authenticateToken, (req, res) => {
  const user = (req as any).user;
  const db = readDB();
  const freshUser = db.users.find(u => u.id === user.id);
  if (!freshUser) {
    return res.status(404).json({ message: 'User record deleted.' });
  }

  const results = {
    favorites: db.games.filter(g => freshUser.favorites?.includes(g.id)),
    wishlist: db.games.filter(g => freshUser.wishlist?.includes(g.id)),
    bookmarkedGuides: db.guides.filter(g => freshUser.bookmarkedGuides?.includes(g.id)),
    downloadHistory: db.games.filter(g => freshUser.downloadHistory?.includes(g.id)),
    achievements: freshUser.achievements || [],
    level: freshUser.level,
    xp: freshUser.xp,
    role: freshUser.role
  };

  res.json(results);
});

app.post('/api/dashboard/actions', authenticateToken, (req, res) => {
  const user = (req as any).user;
  const { action, targetId } = req.body; // action: favorite/unfavorite, wishlist/unwishlist, bookmark/unbookmark, download
  if (!action || !targetId) {
    return res.status(400).json({ message: 'Action and TargetId properties are required.' });
  }

  const db = readDB();
  const dbUser = db.users.find(u => u.id === user.id);
  if (!dbUser) {
    return res.status(404).json({ message: 'User not found.' });
  }

  // Initialize arrays if missing
  if (!dbUser.favorites) dbUser.favorites = [];
  if (!dbUser.wishlist) dbUser.wishlist = [];
  if (!dbUser.bookmarkedGuides) dbUser.bookmarkedGuides = [];
  if (!dbUser.downloadHistory) dbUser.downloadHistory = [];

  let msg = '';
  if (action === 'claim-xp') {
     dbUser.xp += Number(targetId) || 0;
     dbUser.level = Math.floor(dbUser.xp / 1000) + 1;
     msg = `Awarded ${targetId} XP!`;
  } else if (action === 'favorite') {
    if (!dbUser.favorites.includes(targetId)) {
      dbUser.favorites.push(targetId);
      msg = 'Added to favorites.';
    }
  } else if (action === 'unfavorite') {
    dbUser.favorites = dbUser.favorites.filter((id: string) => id !== targetId);
    msg = 'Removed from favorites.';
  } else if (action === 'wishlist') {
    if (!dbUser.wishlist.includes(targetId)) {
      dbUser.wishlist.push(targetId);
      msg = 'Added to wishlist.';
    }
  } else if (action === 'unwishlist') {
    dbUser.wishlist = dbUser.wishlist.filter((id: string) => id !== targetId);
    msg = 'Removed from wishlist.';
  } else if (action === 'bookmark') {
    if (!dbUser.bookmarkedGuides.includes(targetId)) {
      dbUser.bookmarkedGuides.push(targetId);
      msg = 'Guide bookmarked.';
    }
  } else if (action === 'unbookmark') {
    dbUser.bookmarkedGuides = dbUser.bookmarkedGuides.filter((id: string) => id !== targetId);
    msg = 'Bookmark removed.';
  } else if (action === 'download') {
    if (!dbUser.downloadHistory.includes(targetId)) {
      dbUser.downloadHistory.push(targetId);
    }
    // Increment download count of the target game
    const targetGame = db.games.find(g => g.id === targetId);
    if (targetGame) {
      if (!targetGame.downloadCount) targetGame.downloadCount = 0;
      targetGame.downloadCount += 1;
    }
    msg = 'Download event logs saved.';
  }

  writeDB(db);
  const { passwordHash, salt, ...safeUser } = dbUser;
  res.json({ message: msg, user: safeUser });
});

// GAME REQUEST VOTING SYSTEM
app.get('/api/requests', (req, res) => {
  const db = readDB();
  res.json(db.gameRequests || []);
});

app.post('/api/requests/create', authenticateToken, (req, res) => {
  const user = (req as any).user;
  const { title, platform, genre } = req.body;
  if (!title) {
    return res.status(400).json({ message: 'Requested game Title is required.' });
  }

  const db = readDB();
  if (!db.gameRequests) db.gameRequests = [];

  const alreadyRequested = db.gameRequests.find(r => r.title.toLowerCase() === title.toLowerCase());
  if (alreadyRequested) {
    return res.status(400).json({ message: 'This game has already been requested. Search the requests panel to vote!' });
  }

  const newRequest = {
    id: 'req-' + crypto.randomUUID(),
    title,
    platform: platform || 'PC',
    genre: genre || 'Action',
    votedUsers: [user.id],
    votesCount: 1,
    requester: user.username,
    createdAt: new Date().toISOString().split('T')[0]
  };

  db.gameRequests.push(newRequest);
  writeDB(db);
  res.status(201).json(newRequest);
});

app.post('/api/requests/:id/vote', authenticateToken, (req, res) => {
  const user = (req as any).user;
  const db = readDB();
  if (!db.gameRequests) db.gameRequests = [];

  const request = db.gameRequests.find(r => r.id === req.params.id);
  if (!request) {
    return res.status(404).json({ message: 'Request record not found.' });
  }

  if (!request.votedUsers) request.votedUsers = [];

  const idx = request.votedUsers.indexOf(user.id);
  if (idx > -1) {
    request.votedUsers.splice(idx, 1);
    request.votesCount = Math.max(1, request.votesCount - 1);
  } else {
    request.votedUsers.push(user.id);
    request.votesCount += 1;
  }

  writeDB(db);
  res.json(request);
});

// ADMIN ANALYTICS & USER MODERATION
app.get('/api/admin/analytics', authenticateToken, (req, res) => {
  const user = (req as any).user;
  if (user.role !== 'Admin') {
    return res.status(403).json({ message: 'Requires Admin access.' });
  }

  const db = readDB();
  const totalDownloads = db.games.reduce((sum, g) => sum + (g.downloadCount || 0), 0);
  const totalTournaments = db.tournaments.length;
  const activeUsersCount = db.users.length;
  const totalReviewsCount = db.reviews.length;

  res.json({
    totalDownloads,
    totalTournaments,
    activeUsers: activeUsersCount,
    totalReviews: totalReviewsCount,
    popularGame: db.games.reduce((max, g) => (g.downloadCount > (max.downloadCount || 0) ? g : max), db.games[0] || {})?.title || 'None'
  });
});

app.get('/api/admin/users', authenticateToken, (req, res) => {
  const user = (req as any).user;
  if (user.role !== 'Admin') {
    return res.status(403).json({ message: 'Requires Admin role.' });
  }

  const db = readDB();
  const safeUsers = db.users.map(({ passwordHash, salt, ...safe }) => safe);
  res.json(safeUsers);
});

app.put('/api/admin/users/:id/role', authenticateToken, (req, res) => {
  const user = (req as any).user;
  if (user.role !== 'Admin') {
    return res.status(403).json({ message: 'Requires Admin role.' });
  }

  const { role } = req.body;
  if (role !== 'User' && role !== 'Admin') {
    return res.status(400).json({ message: 'Role must be either User or Admin' });
  }

  const db = readDB();
  const targetUser = db.users.find(u => u.id === req.params.id);
  if (!targetUser) {
    return res.status(404).json({ message: 'User record not found.' });
  }

  targetUser.role = role;
  writeDB(db);
  res.json({ message: `User role changed to ${role} successfully` });
});

// AI GAMING ASSISTANT
function generateProGamerFallbackResponse(prompt: string, games: any[], guides: any[]): string {
  const normPrompt = prompt.toLowerCase();
  
  // Try to find if user asked about a specific game in our list
  const matchedGame = games.find(g => 
    normPrompt.includes(g.id.toLowerCase()) || 
    normPrompt.includes(g.title.toLowerCase()) || 
    normPrompt.includes(g.genre.toLowerCase())
  );

  let gameAdvice = '';
  if (matchedGame) {
    const minSpecs = matchedGame.requirements?.minimum?.join(', ') || 'Standard specifications';
    gameAdvice = `### Matches game: **${matchedGame.title}** (${matchedGame.genre})
- **Pro-Tip**: Leverage strategic spacing and movement. In ${matchedGame.title}, team positioning and anticipation are keys to surviving high-intensity match rounds.
- **Platforms**: ${matchedGame.platforms.join(', ')}
- **Recommended Hardware Requirements**:
${matchedGame.requirements?.recommended?.map((r: string) => `  * ${r}`).join('\n') || '  * Quad-core CPU & discrete graphics card'}`;
  } else {
    // Pick a random game to recommend
    const randomGame = games[Math.floor(Math.random() * games.length)] || { title: 'Fall Guys', genre: 'Party / Battle Royale' };
    gameAdvice = `### Featured Tactic Spotlight: **${randomGame.title}** (${randomGame.genre})
- **Strategy Spotlight**: Anticipate physics and maintain momentum! Always predict player trajectories to succeed in chaotic situations.
- **Recommendations**: For the absolute best response nodes, play more ${randomGame.title} or checkout our current tournament schedules!`;
  }

  return `🎮 **[ESP-LINK DYNAMIC TACTICAL EMULATOR ACTIVE]**
*Arena telemetry channels are currently experiencing very heavy regional queue demand, so I have initiated high-speed local tactical cache lookup to keep your strategies optimized!*

### ⚡ Gameverse Pro Tactics & Insights:
1. **Optimize Your Reflexes**: Keep your polling rates at 1000Hz and adjust your mouse sensitivities dynamically (e.g. 400-800 DPI for precision tactical shooters like CS2/Valorant, 1200 DPI for fast-paced party-brawlers like Fall Guys or Stumble Guys).
2. **Platform Specs & Latency**: Ensure your framerate matches your monitor refresh rate (144Hz/240Hz). Close background resources of your CPU to minimize framing spikes and latency.
3. **Database Grounding Check**:
${gameAdvice}

---
*Gameverse Co-pilot systems fully armed. Would you like to check specific system requirements of any of our listed games or register for upcoming Tournaments in the Esports tab?*`;
}

app.post('/api/ai-assistant', async (req, res) => {
  const { prompt, chatHistory } = req.body;
  if (!prompt) {
    return res.status(400).json({ message: 'Prompt content is required.' });
  }

  const db = readDB();

  try {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === 'MY_GEMINI_API_KEY' || key.trim() === '') {
      return res.status(503).json({
        message: 'AI Gaming Assistant is currently offline (Gemini API Key missing or unconfigured). Admins can configure keys in Settings > Secrets.'
      });
    }

    const ai = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

    // Provide rich structural context from our database to ground the response perfectly
    const gameContextStr = db.games.map(g => `- **${g.title}**: ${g.genre} game by ${g.developer}. Platforms: ${g.platforms.join(', ')}. Details: Rating ${g.rating}/5, Total downloads on platform: ${g.downloadCount}.`).join('\n');
    const guideTitlesStr = db.guides.map(gu => `- Guide: "${gu.title}" for ${gu.gameId} (${gu.type} guide)`).join('\n');

    const systemInstruction = `You are a professional Esports Analyst, Gaming Pro, and AI Gaming Assistant for "Gameverse - Ultimate Gaming Hub".
Ground your answers deeply in actual games, mechanics, and strategies.
Here is the official catalog of active games on Gameverse:
${gameContextStr}

We have the following active official guides:
${guideTitlesStr}

Refer to these real guides, and give highly detailed beginner tips, aim advice, tier lists, or recommendations based on player preferences.
Always answer as a professional, passionate esports caster / pro gamer. Keep replies punchy, markdown formatted, and engaging. Avoid dry descriptions.`;

    const contents: any[] = [];
    if (chatHistory && Array.isArray(chatHistory)) {
      chatHistory.slice(-6).forEach(ch => {
        contents.push({
          role: ch.role === 'user' ? 'user' : 'model',
          parts: [{ text: ch.text }]
        });
      });
    }
    contents.push({ role: 'user', parts: [{ text: prompt }] });

    let responseText = '';
    let success = false;

    // Try primary model: gemini-3.5-flash
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents,
        config: {
          systemInstruction,
          temperature: 0.8
        }
      });
      responseText = response.text || '';
      success = true;
    } catch (primaryErr: any) {
      console.warn('Primary model (gemini-3.5-flash) overloaded/failed. Trying gemini-3.1-flash-lite...', primaryErr.message || primaryErr);
      
      // Try secondary model: gemini-3.1-flash-lite
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents,
          config: {
            systemInstruction,
            temperature: 0.8
          }
        });
        responseText = response.text || '';
        success = true;
      } catch (secondaryErr: any) {
        console.warn('Secondary model (gemini-3.1-flash-lite) failed. Trying gemini-3.1-flash-live-preview...', secondaryErr.message || secondaryErr);
        
        // Try third model: gemini-3.1-flash-live-preview
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-3.1-flash-live-preview',
            contents,
            config: {
              systemInstruction,
              temperature: 0.8
            }
          });
          responseText = response.text || '';
          success = true;
        } catch (thirdErr: any) {
          console.error('All Gemini API models failed/exhausted. Activating professional caster fallback engine.', thirdErr.message || thirdErr);
          responseText = generateProGamerFallbackResponse(prompt, db.games, db.guides);
          success = true;
        }
      }
    }

    res.json({ text: responseText });
  } catch (err: any) {
    console.error('Error handling AI assistant call:', err);
    // In case of any unpredicted error, fall back to our stunning local emulator rather than crashing the client
    const fallbackText = generateProGamerFallbackResponse(prompt, db.games, db.guides);
    res.json({ text: fallbackText });
  }
});


// Serve static Vite files in production, integrate Vite dev server in development
const isProd = process.env.NODE_ENV === 'production';
console.log(`Server launching in ${isProd ? 'production' : 'development'} mode...`);

if (!isProd) {
  // Start Vite dynamic dev server on top of Express
  createViteServer({
    server: { middlewareMode: true },
    appType: 'spa'
  }).then((vite) => {
    app.use(vite.middlewares);
    console.log('Vite development server linked to Express middleware.');
    listen();
  }).catch(err => {
    console.error('Vite failed to initialize:', err);
    listen();
  });
} else {
  // Static asset serving for Cloud Run production environment
  const distPath = path.resolve('dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
  listen();
}

function listen() {
  // Self-healing migration for niyarbhatta@gmail.com requested by user
  try {
    const db = readDB();
    let updated = false;

    let adminUser = db.users.find(u => u.email === 'niyarbhatta@gmail.com');
    if (!adminUser) {
      adminUser = db.users.find(u => u.username === 'admin');
    }

    const expectedHash = '8c4f0aeb31a8ee56d5aef687233fbd8ebb7e56a8941f9ec91fffdb2ca03d1619'; // Niyar@123 + default_salt

    if (adminUser) {
      if (adminUser.email !== 'niyarbhatta@gmail.com') {
        adminUser.email = 'niyarbhatta@gmail.com';
        updated = true;
      }
      if (adminUser.role !== 'Admin') {
        adminUser.role = 'Admin';
        updated = true;
      }
      if (adminUser.salt !== 'default_salt') {
        adminUser.salt = 'default_salt';
        updated = true;
      }
      if (adminUser.passwordHash !== expectedHash) {
        adminUser.passwordHash = expectedHash;
        updated = true;
        console.log('[System Boot] Restored admin password hash to Niyar@123 for niyarbhatta@gmail.com');
      }
    } else {
      // Seed completely new admin if missing
      db.users.push({
        id: 'admin-id',
        username: 'admin',
        email: 'niyarbhatta@gmail.com',
        passwordHash: expectedHash,
        salt: 'default_salt',
        role: 'Admin',
        level: 10,
        xp: 4500,
        dailyClaimedAt: null,
        achievements: ['Core Member', 'Platform Moderator'],
        favorites: ['valorant', 'minecraft'],
        wishlist: ['gta-v'],
        bookmarkedGuides: ['mine-day1', 'val-aim'],
        downloadHistory: ['valorant']
      });
      updated = true;
      console.log('[System Boot] Seeded new admin niyarbhatta@gmail.com with Niyar@123 password');
    }

    if (updated) {
      writeDB(db);
    }
  } catch (err) {
    console.error('Error during boot admin migration:', err);
  }

  app.listen(3000, '0.0.0.0', () => {
    console.log('Gameverse platform is LIVE on Port 3000 (accessible globally via proxy).');
  });
}
