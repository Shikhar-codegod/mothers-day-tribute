/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, ChangeEvent, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Upload, Sparkles, RefreshCw, Camera, Flower, Loader2, Volume2, VolumeX, Share2, Check } from 'lucide-react';
import { generateMotherTribute } from './lib/gemini';

type ViewState = 'setup' | 'tribute';

interface UserData {
  motherName: string;
  message: string;
  photoUrl: string | null;
}

const SAMPLE_PHOTO = "https://images.unsplash.com/photo-1522672322303-343640245041?auto=format&fit=crop&q=80&w=400";

const DecorationGrid = () => {
  const flowerIds = [
    '1526047932273-341f2a7631f9',
    '1490750967868-88aa4486c946',
    '1533227268428-f9ed0900fb3b',
    '1518709268805-4e9042af9f23',
    '1507290439931-a861b5a38200',
    '1464822759023-fed622ff2c3b'
  ];

  return (
    <div className="absolute inset-0 grid grid-cols-2 md:grid-cols-3 grid-rows-3 gap-8 p-6 opacity-100 pointer-events-none overflow-hidden pb-40">
      {flowerIds.map((id, i) => (
        <div 
          key={id} 
          className={`bg-white p-3 rounded-[48px] transform shadow-[0_25px_60px_rgba(0,0,0,0.2)] overflow-hidden ${
            i % 2 === 0 ? 'rotate-3 scale-110' : '-rotate-6 scale-100'
          } ${i % 3 === 0 ? 'translate-y-8' : '-translate-y-8'} transition-all duration-1000`}
        >
          <img 
            src={`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&w=800`}
            className="w-full h-full object-cover saturate-[1.5] contrast-[1.1] brightness-[1.1]"
            alt=""
            referrerPolicy="no-referrer"
          />
        </div>
      ))}
      <div className="absolute inset-0 bg-white/10 backdrop-blur-[0.5px]" />
    </div>
  );
};

const StyledPhotoBackground = ({ url }: { url: string | null }) => {
  if (!url) return <DecorationGrid />;

  const styles = ['style-anime', 'style-ghibli', 'style-dreamy', 'style-pastel'];
  
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 bg-art-rose-light/40">
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0.6, y: '100vh' }}
          animate={{ 
            opacity: [0, 0.9, 0.9, 0],
            scale: [0.6, 1, 1.1, 0.6],
            y: ['110vh', '-20vh'],
            x: [
              `${(i * 15) % 100}vw`, 
              `${((i * 15) % 100) + (Math.sin(i) * 15)}vw`
            ],
            rotate: [i % 2 === 0 ? -15 : 15, i % 2 === 0 ? 15 : -15]
          }}
          transition={{
            duration: 18 + Math.random() * 12,
            repeat: Infinity,
            delay: i * 2,
            ease: "easeInOut"
          }}
          className={`absolute w-36 md:w-80 aspect-[4/5] rounded-[32px] md:rounded-[56px] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.15)] border-[8px] md:border-[12px] border-white/95 ${styles[i % styles.length]}`}
          style={{
            left: 0, // Positioned via x in animate
            top: 0,
          }}
        >
          <img src={url} className="w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
        </motion.div>
      ))}
      <div className="absolute inset-0 bg-white/5 backdrop-blur-[0.5px]" />
    </div>
  );
};

export default function App() {
  const [view, setView] = useState<ViewState>('setup');
  const [userData, setUserData] = useState<UserData>({
    motherName: '',
    message: '',
    photoUrl: null,
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const n = params.get('n');
    const m = params.get('m');
    const p = params.get('p');
    
    if (n || m) {
      setUserData({
        motherName: n || '',
        message: m || '',
        photoUrl: p || null
      });
      setView('tribute');
    }
  }, []);

  useEffect(() => {
    if (view === 'tribute' && audioRef.current) {
      audioRef.current.play().catch(err => console.log('Autoplay blocked:', err));
    } else if (view === 'setup' && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [view]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const handleGenerateMessage = async () => {
    if (!userData.motherName) return;
    
    setIsGenerating(true);
    try {
      const generated = await generateMotherTribute(userData.motherName, userData.message);
      setUserData(prev => ({ ...prev, message: generated }));
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserData(prev => ({ ...prev, photoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStart = () => {
    if (userData.motherName.trim()) {
      setView('tribute');
      // Explicitly trigger play on user interaction to bypass autoplay blocks
      if (audioRef.current) {
        audioRef.current.play().catch(err => console.log('Playback failed:', err));
      }
    }
  };

  const reset = () => {
    window.history.pushState({}, '', window.location.pathname);
    setView('setup');
    setUserData({
      motherName: '',
      message: '',
      photoUrl: null,
    });
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const handleShare = () => {
    const params = new URLSearchParams();
    if (userData.motherName) params.set('n', userData.motherName);
    if (userData.message) params.set('m', userData.message);
    
    // Only share URL if it's not a local data URL (base64)
    if (userData.photoUrl && userData.photoUrl.startsWith('http')) {
      params.set('p', userData.photoUrl);
    }
    
    const baseUrl = window.location.origin + window.location.pathname;
    const shareUrl = `${baseUrl}?${params.toString()}`;

    if (navigator.share) {
      navigator.share({
        title: `Mother's Day Tribute for ${userData.motherName}`,
        text: `Happy Mother's Day! Check out this special tribute.`,
        url: shareUrl,
      }).catch(() => copyToClipboard(shareUrl));
    } else {
      copyToClipboard(shareUrl);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-art-rose-light">
      <audio
        ref={audioRef}
        src="https://www.chosic.com/wp-content/uploads/2021/05/Reflected-Light.mp3"
        loop
      />
      {view === 'setup' ? <DecorationGrid /> : <StyledPhotoBackground url={userData.photoUrl} />}
      {/* Dynamic Background Petals */}
      <div className="petals-container">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="petal"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 15}s`,
              animationDuration: `${10 + Math.random() * 10}s`,
              width: `${10 + Math.random() * 20}px`,
              height: `${10 + Math.random() * 20}px`,
              backgroundColor: i % 2 === 0 ? '#fce4ec' : '#f8bbd0',
              borderRadius: '50% 0 50% 50%',
            }}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {view === 'setup' ? (
          <motion.div
            key="setup"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative z-10 flex flex-col items-center justify-center min-h-screen p-6"
          >
            <div className="max-w-xl w-full p-12 flex flex-col items-center drop-shadow-[0_2px_10px_rgba(255,255,255,1)]">
              <div className="flex flex-col items-center mb-10">
                <div className="mb-6 flex space-x-2">
                  <div className="w-3 h-3 bg-rose-500 rounded-full shadow-sm"></div>
                  <div className="w-3 h-3 bg-rose-400 rounded-full shadow-sm"></div>
                  <div className="w-3 h-3 bg-rose-300 rounded-full shadow-sm"></div>
                </div>
                <h1 className="serif-display text-6xl text-center mb-4 drop-shadow-sm">
                  Create Your Tribute
                </h1>
                <p className="text-rose-900 font-bold text-center tracking-wide drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)]">
                  To the world, you are a mother. To our family, you are the world.
                </p>
              </div>

              <div className="space-y-10 w-full">
                <div className="relative group">
                  <label className="block text-xs font-black text-rose-950 uppercase tracking-[0.3em] mb-3 drop-shadow-sm">
                    Mother's Name
                  </label>
                  <input
                    type="text"
                    placeholder="Mama, Mom, Superwoman..."
                    value={userData.motherName}
                    onChange={(e) => setUserData(prev => ({ ...prev, motherName: e.target.value }))}
                    className="w-full bg-white/70 backdrop-blur-md border-2 border-white rounded-[24px] px-8 py-5 outline-none focus:ring-4 focus:ring-rose-200/50 transition-all text-rose-950 placeholder:text-rose-300 font-bold shadow-xl shadow-rose-900/5"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-end mb-3">
                    <label className="block text-xs font-black text-rose-950 uppercase tracking-[0.3em] drop-shadow-sm">
                      A Special Message
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateMessage}
                      disabled={!userData.motherName || isGenerating}
                      className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-rose-700 hover:text-rose-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed group bg-white/40 px-3 py-1.5 rounded-full backdrop-blur-sm border border-white/50"
                    >
                      {isGenerating ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Sparkles className="w-3 h-3 group-hover:scale-110 transition-transform" />
                      )}
                      {isGenerating ? 'Drafting...' : 'Magic Write'}
                    </button>
                  </div>
                  <textarea
                    placeholder="Tell her how much she means to you... or use Magic Write!"
                    value={userData.message}
                    onChange={(e) => setUserData(prev => ({ ...prev, message: e.target.value }))}
                    className="w-full bg-white/70 backdrop-blur-md border-2 border-white rounded-[28px] px-8 py-6 outline-none focus:ring-4 focus:ring-rose-200/50 transition-all text-rose-950 placeholder:text-rose-300 font-bold shadow-xl shadow-rose-900/5 min-h-[140px] resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-rose-950 uppercase tracking-[0.3em] mb-3 drop-shadow-sm">
                    Upload Her Favorite Photo
                  </label>
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full aspect-video bg-white/40 backdrop-blur-md border-3 border-dashed border-white rounded-[40px] flex flex-col items-center justify-center cursor-pointer hover:bg-white/60 hover:border-rose-100 transition-all overflow-hidden relative group shadow-xl shadow-rose-900/5"
                  >
                    {userData.photoUrl ? (
                      <>
                        <img src={userData.photoUrl} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <div className="absolute inset-0 bg-rose-900/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                          <Camera className="text-white w-10 h-10" />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                          <Upload className="text-rose-400 w-8 h-8" />
                        </div>
                        <span className="text-rose-900 font-semibold uppercase tracking-wider text-sm">Select Image</span>
                        <span className="text-rose-400 text-xs mt-1">Capture a moment she loves</span>
                      </>
                    )}
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                    />
                  </div>

                  {/* Styled Previews Grid */}
                  <div className="mt-8 pt-6 border-t border-rose-100/50">
                    <div className="flex items-center justify-center gap-2 mb-4">
                      <Sparkles className="w-3 h-3 text-rose-500" />
                      <label className="text-[10px] font-black text-rose-500 uppercase tracking-[0.25em]">
                        AI Art Studio Styles
                      </label>
                      <Sparkles className="w-3 h-3 text-rose-500" />
                    </div>
                    <div className="grid grid-cols-4 gap-4">
                      {['style-anime', 'style-ghibli', 'style-dreamy', 'style-pastel'].map((style, i) => (
                        <div 
                          key={style} 
                          className="group relative aspect-[3/4] rounded-2xl overflow-hidden shadow-xl border-4 border-white/40 bg-white/20 hover:scale-105 transition-transform duration-300"
                        >
                          <img 
                            src={userData.photoUrl || SAMPLE_PHOTO} 
                            className={`w-full h-full object-cover ${style} contrast-[1.1] saturate-[1.1]`} 
                            alt={`Style ${i+1}`}
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-rose-950/80 via-transparent to-transparent flex items-end justify-center p-2 pb-4">
                            <span className="text-[10px] text-white font-black uppercase tracking-widest drop-shadow-lg scale-90 group-hover:scale-100 transition-transform">
                              {style.replace('style-', '')}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    onClick={handleStart}
                    disabled={!userData.motherName}
                    className="w-full bg-rose-900 text-white rounded-2xl py-5 font-bold tracking-widest shadow-xl shadow-rose-900/20 hover:bg-rose-800 active:scale-98 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed uppercase group"
                  >
                    <Heart className="w-6 h-6 group-hover:scale-110 transition-transform" />
                    Send With Love
                  </button>
                  <div className="mt-10 flex items-center space-x-4 opacity-20">
                    <div className="h-[1px] flex-1 bg-rose-900"></div>
                    <span className="text-[10px] uppercase font-black text-rose-900 tracking-[0.3em]">Eternal Love</span>
                    <div className="h-[1px] flex-1 bg-rose-900"></div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="tribute"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10 flex flex-col items-center min-h-screen pt-12 md:pt-20 pb-12 px-4 md:px-6"
          >
            {/* Volume Toggle */}
            <button
              onClick={() => {
                setIsMuted(!isMuted);
                if (audioRef.current && audioRef.current.paused) {
                  audioRef.current.play().catch(e => console.log('Manual play failed:', e));
                }
              }}
              className="fixed top-6 right-6 md:top-8 md:right-8 z-50 p-3 md:p-4 bg-white/30 backdrop-blur-md border border-white/40 rounded-full text-rose-900 hover:bg-white/50 transition-all shadow-lg group"
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5 md:w-6 md:h-6 group-hover:scale-110 transition-transform" />
              ) : (
                <Volume2 className="w-5 h-5 md:w-6 md:h-6 group-hover:scale-110 transition-transform" />
              )}
            </button>
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3, type: 'spring', damping: 20 }}
              className="max-w-4xl w-full text-center space-y-16 relative z-10 glass-card p-16"
            >
              <header className="space-y-6">
                <motion.div
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="flex items-center justify-center gap-4 text-rose-500 mb-2"
                >
                  <div className="w-2 h-2 rounded-full bg-rose-600" />
                  <div className="w-2 h-2 rounded-full bg-rose-400" />
                  <div className="w-2 h-2 rounded-full bg-rose-200" />
                </motion.div>
                <h2 className="serif-display text-7xl md:text-8xl leading-tight">
                  Happy Mother's Day,
                </h2>
                <h3 className="serif-display text-5xl md:text-6xl italic opacity-80">
                  {userData.motherName}
                </h3>
              </header>

              <div className="flex flex-col items-center justify-center space-y-12">
                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 1 }}
                  className="space-y-10 text-center max-w-2xl"
                >
                  <div className="relative inline-block">
                    <div className="absolute -left-12 -top-12 text-9xl text-rose-900 opacity-5 serif-display pointer-events-none">"</div>
                    <p className="font-serif text-4xl md:text-5xl text-rose-900 italic leading-snug relative z-10">
                      {userData.message || "To the world, you are a mother. To our family, you are the world. We love you endlessly, Mom."}
                    </p>
                    <div className="absolute -right-12 -bottom-12 text-9xl text-rose-900 opacity-5 serif-display pointer-events-none">"</div>
                  </div>
                  
                  <div className="flex flex-col items-center gap-6">
                    <div className="h-px w-32 bg-rose-900 opacity-20" />
                    <div className="flex items-center gap-4 text-rose-900">
                      <div className="w-16 h-16 rounded-full bg-white shadow-lg flex items-center justify-center border border-rose-50">
                        <Heart className="w-8 h-8 fill-rose-900 text-rose-900 animate-pulse" />
                      </div>
                      <div className="text-left">
                        <span className="block font-black uppercase tracking-[0.4em] text-[10px] opacity-40">With All My Heart</span>
                        <span className="font-bold uppercase tracking-[0.2em] text-sm">Eternal Love</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Memory Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 p-2">
                {[
                  '1526047932273-341f2a7631f9',
                  '1490750967868-88aa4486c946',
                  '1533227268428-f9ed0900fb3b',
                  '1518709268805-4e9042af9f23'
                ].map((id, i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0.8, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    transition={{ delay: i * 0.1, duration: 0.8 }}
                    viewport={{ once: true }}
                    className="aspect-square bg-rose-100/50 rounded-[24px] overflow-hidden shadow-inner group p-2"
                  >
                    <img 
                      src={`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&w=400`}
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-125 rounded-[18px]"
                      alt="Decorative flower"
                      referrerPolicy="no-referrer"
                    />
                  </motion.div>
                ))}
              </div>

              <footer className="pt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  onClick={handleShare}
                  className="bg-white/40 backdrop-blur-md text-rose-900 border border-white/50 px-10 py-4 rounded-full text-xs font-black uppercase tracking-[0.2em] shadow-lg hover:bg-white/60 active:scale-95 transition-all flex items-center gap-3 min-w-[200px] justify-center"
                >
                  {copied ? <Check className="w-4 h-4 text-green-600" /> : <Share2 className="w-4 h-4" />}
                  {copied ? 'Linked!' : 'Share Tribute'}
                </button>
                <button
                  onClick={reset}
                  className="bg-rose-900 text-white px-10 py-4 rounded-full text-xs font-black uppercase tracking-[0.2em] shadow-lg shadow-rose-900/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-3 min-w-[200px] justify-center"
                >
                  <RefreshCw className="w-4 h-4" />
                  Create New
                </button>
              </footer>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
