import { Note, UserProfile } from '../types';
import {
  Settings,
  Database,
  BarChart4,
  RefreshCw,
  Sparkles,
  Layers,
  Flame,
  CheckCircle2,
  FileText,
  Sun,
  Moon,
  User,
  Mail,
  Briefcase,
  Camera,
  Check,
  Trash2,
  Download,
  Laptop,
  Smartphone
} from 'lucide-react';

interface SettingsViewProps {
  notes: Note[];
  onResetSeedData: () => void;
  onClearAllData: () => void;
  editorFont: 'sans' | 'mono' | 'display';
  setEditorFont: (font: 'sans' | 'mono' | 'display') => void;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  profile: UserProfile;
  setProfile: (profile: UserProfile) => void;
  onInstallApp?: () => void;
  isInstallable?: boolean;
  isAlreadyInstalled?: boolean;
}

export default function SettingsView({
  notes,
  onResetSeedData,
  onClearAllData,
  editorFont,
  setEditorFont,
  theme,
  setTheme,
  profile,
  setProfile,
  onInstallApp,
  isInstallable = false,
  isAlreadyInstalled = false
}: SettingsViewProps) {
  const activeNotes = notes.filter(n => n.folder !== 'trash');
  const deletedNotesCount = notes.filter(n => n.folder === 'trash').length;
  const allTasksCount = activeNotes.flatMap(n => n.tasks).length;
  const completedTasksCount = activeNotes.flatMap(n => n.tasks).filter(t => t.isCompleted).length;

  return (
    <div className="flex-1 bg-gray-950 p-8 overflow-y-auto space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-violet-600/10 border border-violet-500/20">
          <Settings className="w-6 h-6 text-violet-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight font-display">
            Configuration NoteFlow
          </h1>
          <p className="text-xs text-gray-400 font-mono">
            Optimisez et personnalisez votre environnement de rédaction de notes
          </p>
        </div>
      </div>

      {/* Analytics Bento Cards Grid */}
      <div className="space-y-3">
        <h2 className="text-xs uppercase font-bold tracking-wider text-gray-500 font-mono pl-1">
          Analyses de productivité
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-gray-900 bg-gray-900/15">
            <div className="flex justify-between items-start text-gray-500">
              <span className="text-[10px] uppercase font-bold font-mono">Notes Actives</span>
              <FileText className="w-4 h-4 text-violet-400" />
            </div>
            <div className="text-3xl font-bold text-white font-display mt-2">
              {activeNotes.length}
            </div>
            <span className="text-[10px] text-gray-500 mt-1 block">
              {deletedNotesCount} note(s) dans la corbeille
            </span>
          </div>

          <div className="p-4 rounded-xl border border-gray-900 bg-gray-900/15">
            <div className="flex justify-between items-start text-gray-500">
              <span className="text-[10px] uppercase font-bold font-mono">Checklists</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-3xl font-bold text-white font-display mt-2">
              {completedTasksCount}/{allTasksCount}
            </div>
            <span className="text-[10px] text-gray-500 mt-1 block">
              {allTasksCount > 0 ? Math.round((completedTasksCount / allTasksCount) * 100) : 0}% de taux de succès
            </span>
          </div>

          <div className="p-4 rounded-xl border border-gray-900 bg-gray-900/15">
            <div className="flex justify-between items-start text-gray-500">
              <span className="text-[10px] uppercase font-bold font-mono">Série active</span>
              <Flame className="w-4 h-4 text-orange-500" />
            </div>
            <div className="text-3xl font-bold text-white font-display mt-2">
              14 jours
            </div>
            <span className="text-[10px] text-orange-500/80 mt-1 block font-mono">
              Mode Flow activé ⚡
            </span>
          </div>

          <div className="p-4 rounded-xl border border-gray-900 bg-gray-900/15">
            <div className="flex justify-between items-start text-gray-500">
              <span className="text-[10px] uppercase font-bold font-mono">Type d'archivage</span>
              <Database className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-3xl font-bold text-white font-display mt-2">
              Local HTML5
            </div>
            <span className="text-[10px] text-gray-500 mt-1 block">
              Aucune latence réseau
            </span>
          </div>
        </div>
      </div>

      {/* Module Paramètres de Compte & Profil */}
      <div className="p-6 rounded-xl border border-gray-900 bg-gray-900/10 space-y-6 max-w-4xl">
        <div className="flex items-center gap-2 border-b border-gray-900 pb-3">
          <User className="w-5 h-5 text-violet-400" />
          <div>
            <h3 className="text-base font-semibold text-white font-display">
              Paramètres du Profil Utilisateur
            </h3>
            <p className="text-xs text-gray-400 font-mono mt-0.5">
              Gérez votre identité visuelle, votre statut de présence et vos coordonnées de compte
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left Column: Form Info */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider font-mono">
              Informations du Compte
            </h4>

            {/* Username input */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-400 flex items-center gap-1.5 font-mono">
                <User className="w-3.5 h-3.5 text-violet-400" />
                Nom complet
              </label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                placeholder="Ex. Alex Morgan"
                className="bg-gray-950/25 border border-gray-900/60 rounded-lg py-2 px-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 w-full transition"
              />
            </div>

            {/* Email Address input */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-400 flex items-center gap-1.5 font-mono">
                <Mail className="w-3.5 h-3.5 text-violet-400" />
                Adresse E-mail
              </label>
              <input
                type="text"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                placeholder="Ex. alex.morgan@noteflow.com"
                className="bg-gray-950/25 border border-gray-900/60 rounded-lg py-2 px-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 w-full transition"
              />
            </div>

            {/* Role input */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-400 flex items-center gap-1.5 font-mono">
                <Briefcase className="w-3.5 h-3.5 text-violet-400" />
                Rôle ou Profession
              </label>
              <input
                type="text"
                value={profile.role || ''}
                onChange={(e) => setProfile({ ...profile, role: e.target.value })}
                placeholder="Ex. Product Designer"
                className="bg-gray-950/25 border border-gray-900/60 rounded-lg py-2 px-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 w-full transition"
              />
            </div>
          </div>

          {/* Right Column: Avatar Editor & Status */}
          <div className="space-y-5">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider font-mono">
              Avatar & Statut
            </h4>

            {/* Photo Avatar Preset Chooser */}
            <div className="space-y-2.5">
              <label className="text-[11px] font-bold text-gray-400 flex items-center gap-1.5 font-mono">
                <Camera className="w-3.5 h-3.5 text-violet-400" />
                Sélectionner un Avatar
              </label>

              <div className="flex items-center gap-3 bg-gray-950/20 p-3 rounded-xl border border-gray-900/50">
                <div className="relative shrink-0">
                  <img
                    src={profile.avatarUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80"}
                    alt="Active Profile View"
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-full object-cover border border-violet-500"
                  />
                  <div className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-gray-950 ${
                    profile.status === 'online' ? 'bg-emerald-500' :
                    profile.status === 'away' ? 'bg-amber-500' : 'bg-gray-500'
                  }`} />
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
                    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&q=80',
                    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
                    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
                    'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80'
                  ].map((url, idx) => {
                    const isSelected = profile.avatarUrl === url;
                    return (
                      <button
                        key={idx}
                        onClick={() => setProfile({ ...profile, avatarUrl: url })}
                        className={`relative w-8 h-8 rounded-full overflow-hidden border transition-transform duration-150 hover:scale-110 ${
                          isSelected ? 'ring-2 ring-violet-500 border-transparent scale-105' : 'border-gray-800'
                        }`}
                      >
                        <img src={url} alt={`Preset ${idx}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        {isSelected && (
                          <div className="absolute inset-0 bg-violet-500/30 flex items-center justify-center">
                            <Check className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom URL input */}
              <div className="space-y-1">
                <span className="text-[10px] text-gray-500 font-mono block">Ou insérer un lien d'image personnalisé :</span>
                <input
                  type="text"
                  value={profile.avatarUrl}
                  onChange={(e) => setProfile({ ...profile, avatarUrl: e.target.value })}
                  placeholder="Coller l'URL de votre avatar..."
                  className="bg-gray-950/15 border border-gray-900/40 rounded-lg py-1.5 px-3 text-[11px] text-gray-300 placeholder-gray-600 focus:outline-none focus:border-violet-500 w-full font-mono transition"
                />
              </div>
            </div>

            {/* Online Presence Status Toggle Button block */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-gray-400 flex items-center gap-1.5 font-mono">
                <span className="relative flex h-2 w-2">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    profile.status === 'online' ? 'bg-emerald-400' :
                    profile.status === 'away' ? 'bg-amber-400' : 'bg-gray-400'
                  }`}></span>
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${
                    profile.status === 'online' ? 'bg-emerald-500' :
                    profile.status === 'away' ? 'bg-amber-500' : 'bg-gray-500'
                  }`}></span>
                </span>
                Statut de Présence
              </label>

              <div className="grid grid-cols-3 gap-2 bg-gray-950/20 p-1.5 rounded-lg border border-gray-900/60">
                {(['online', 'away', 'invisible'] as const).map((st) => {
                  const isActive = profile.status === st;
                  const label = st === 'online' ? 'En ligne' : st === 'away' ? 'Absent' : 'Invisible';
                  const indicatorColor = st === 'online' ? 'bg-emerald-500' : st === 'away' ? 'bg-amber-500' : 'bg-gray-400';
                  return (
                    <button
                      key={st}
                      onClick={() => setProfile({ ...profile, status: st })}
                      className={`py-1.5 px-2.5 rounded-md text-[10px] font-semibold font-mono flex items-center justify-center gap-1.5 transition ${
                        isActive
                          ? 'bg-violet-600/15 text-white border border-violet-500/40'
                          : 'text-gray-500 hover:text-gray-400 hover:bg-gray-900/10 border border-transparent'
                      }`}
                    >
                      <div className={`w-1.5 h-1.5 rounded-full ${indicatorColor}`} />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Real-time sync and save confirmation */}
        <div className="pt-3 border-t border-gray-900/80 flex items-center justify-between text-[11px] text-gray-500 font-mono">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-violet-400 animate-pulse" />
            Synchronisé avec localStorage local
          </span>
          <span className="text-emerald-500/90 font-semibold flex items-center gap-1">
            <Check className="w-3 h-3" /> Modifications enregistrées automatiquement
          </span>
        </div>
      </div>

      {/* Preferences & Settings panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
        {/* Typographical preference selector */}
        <div className="p-6 rounded-xl border border-gray-900 bg-gray-900/10 space-y-4">
          <div className="flex items-center gap-2 border-b border-gray-900 pb-3">
            <Layers className="w-4 h-4 text-violet-400" />
            <h3 className="text-sm font-semibold text-white font-display">
              Typographie de l'Éditeur
            </h3>
          </div>
          <p className="text-xs text-gray-400">
            Choisissez la police pour écrire et afficher vos articles en mode Aperçu.
          </p>

          <div className="space-y-2 pt-2">
            {[
              {
                id: 'sans',
                name: 'Inter (Sans-serif)',
                desc: 'Moderne, ergonomique et hautement lisible',
                fontClass: 'font-sans'
              },
              {
                id: 'display',
                name: 'Space Grotesk (Display)',
                desc: 'Aérodynamique, futuriste et élégant',
                fontClass: 'font-display'
              },
              {
                id: 'mono',
                name: 'JetBrains Mono (Technique)',
                desc: 'Écartements fixes, parfait pour la clarté',
                fontClass: 'font-mono'
              }
            ].map(fontOption => {
              const isActive = editorFont === fontOption.id;
              return (
                <button
                  key={fontOption.id}
                  onClick={() => setEditorFont(fontOption.id as any)}
                  className={`w-full text-left p-3 rounded-lg border transition ${
                    isActive
                      ? 'bg-violet-900/15 border-violet-500 text-white'
                      : 'border-gray-900 hover:border-gray-800 text-gray-400 hover:text-gray-300'
                  }`}
                >
                  <p className={`text-xs font-semibold ${fontOption.fontClass}`}>
                    {fontOption.name}
                  </p>
                  <span className="text-[10px] text-gray-500 mt-0.5 block">
                    {fontOption.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Theme preference selector */}
        <div className="p-6 rounded-xl border border-gray-900 bg-gray-900/10 space-y-4">
          <div className="flex items-center gap-2 border-b border-gray-900 pb-3">
            <Sun className="w-4 h-4 text-violet-400" />
            <h3 className="text-sm font-semibold text-white font-display">
              Thème de l'Apparence
            </h3>
          </div>
          <p className="text-xs text-gray-400">
            Basculez entre le mode d'éclairage clair standard ou l'expérience sombre néon.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => setTheme('dark')}
              className={`text-left p-3 rounded-lg border transition flex flex-col justify-between ${
                theme === 'dark'
                  ? 'bg-violet-900/15 border-violet-500 text-white font-semibold'
                  : 'border-gray-900 hover:border-gray-800 text-gray-400 hover:text-gray-300'
              }`}
            >
              <span className="flex items-center gap-1.5 text-xs font-semibold">
                <Moon className="w-3.5 h-3.5 text-indigo-400" />
                Mode Sombre
              </span>
              <span className="text-[10px] text-gray-500 mt-1.5 block">
                Néon spatial
              </span>
            </button>

            <button
              onClick={() => setTheme('light')}
              className={`text-left p-3 rounded-lg border transition flex flex-col justify-between ${
                theme === 'light'
                  ? 'bg-violet-900/15 border-violet-500 text-white font-semibold'
                  : 'border-gray-900 hover:border-gray-800 text-gray-400 hover:text-gray-300'
              }`}
            >
              <span className="flex items-center gap-1.5 text-xs font-semibold">
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                Mode Clair
              </span>
              <span className="text-[10px] text-gray-500 mt-1.5 block">
                Clarté cristalline
              </span>
            </button>
          </div>
        </div>

        {/* Data resetting utilities */}
        <div className="p-6 rounded-xl border border-gray-900 bg-gray-900/10 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-900 pb-3">
              <Database className="w-4 h-4 text-violet-400" />
              <h3 className="text-sm font-semibold text-white font-display">
                Entretien de la base de données
              </h3>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Si vous souhaitez réinitialiser l'application avec les exemples de démonstration premium (comme <em>Project Brainstorming</em> et les checklists), vous pouvez restaurer les paramètres d'usine.
            </p>
            <p className="text-xs text-red-400 bg-red-500/5 p-3 rounded border border-red-500/10">
              ⚠️ Attention : Cette action supprimera toutes les notes personnalisées que vous avez rédigées.
            </p>
          </div>

          <div className="pt-4 border-t border-gray-900 space-y-2.5">
            <button
              onClick={onResetSeedData}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-tr from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 p-2.5 rounded-lg text-xs font-semibold text-white shadow-lg transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Réinitialiser les données de démonstration</span>
            </button>

            <button
              onClick={onClearAllData}
              className="w-full flex items-center justify-center gap-2 bg-red-950/20 hover:bg-red-900/40 text-red-400 border border-red-900/50 p-2.5 rounded-lg text-xs font-semibold shadow-lg transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Vider toutes les données (Mettre à blanc / vierge)</span>
            </button>
          </div>
        </div>

        {/* PWA Downloader / Installer Panel */}
        <div className="p-6 rounded-xl border border-gray-900 bg-gray-900/10 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-900 pb-3">
              <Download className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-white font-display flex items-center gap-2">
                Application Bureau & Mobile (PWA)
              </h3>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Transformez Note App en une application native ultrarapide sur votre ordinateur ou votre téléphone. Vous bénéficierez d'un accès instantané sans barre de navigation web encombrante.
            </p>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="p-2.5 rounded-lg bg-gray-950/40 border border-gray-900/80 flex items-center gap-2 text-[11px] text-gray-400">
                <Laptop className="w-4 h-4 text-violet-400 shrink-0" />
                <div>
                  <span className="font-semibold text-white block">Ordinateur</span>
                  Windows, macOS, Linux
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-gray-950/40 border border-gray-900/80 flex items-center gap-2 text-[11px] text-gray-400">
                <Smartphone className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <span className="font-semibold text-white block">Mobile</span>
                  iPhone, Android, Tablette
                </div>
              </div>
            </div>

            <div className="text-[10px] text-gray-500 font-mono space-y-1 mt-2 leading-normal">
              <p>💡 <strong className="text-gray-400">Astuce d'installation :</strong></p>
              <p>• <strong className="text-gray-400">Safari iOS :</strong> Cliquez sur <span className="bg-gray-800 px-1 py-0.2 rounded text-gray-300">Partager</span> puis <span className="text-violet-400">Sur l'écran d'accueil</span>.</p>
              <p>• <strong className="text-gray-400">Chrome/Edge :</strong> Utilisez le bouton ci-dessous, ou cliquez sur l'icône d'installation dans la barre d'adresse de votre navigateur.</p>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-900">
            {isAlreadyInstalled ? (
              <div className="w-full flex items-center justify-center gap-2 bg-emerald-900/15 border border-emerald-500/30 text-emerald-400 p-2.5 rounded-lg text-xs font-semibold select-none">
                <Check className="w-4 h-4" />
                <span>Application installée sur cet appareil ✓</span>
              </div>
            ) : isInstallable && onInstallApp ? (
              <button
                onClick={onInstallApp}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-tr from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 p-2.5 rounded-lg text-xs font-semibold text-white shadow-lg transition duration-200 hover:scale-[1.01] cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Télécharger l'application Note App</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  alert("Pour installer l'application :\n\n- Sur Chrome/Edge : cliquez sur l'icône de téléchargement dans la barre d'adresse (ou dans le menu de l'app).\n- Sur Safari (iPhone) : cliquez sur Partager puis 'Sur l'écran d'accueil'.");
                }}
                className="w-full flex items-center justify-center gap-2 bg-gray-900 text-gray-300 hover:bg-gray-800 p-2.5 rounded-lg text-xs font-semibold border border-gray-800 transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Accéder au guide d'installation</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
