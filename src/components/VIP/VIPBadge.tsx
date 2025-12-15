import { Crown, Zap, Sparkles } from 'lucide-react';

interface VIPBadgeProps {
  tier: 'none' | 'vip' | 'vip_plus';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export default function VIPBadge({ tier, size = 'md', showLabel = true }: VIPBadgeProps) {
  if (tier === 'none') return null;

  const styles = <VIPBadgeStyles />;

  const sizes = {
    sm: 'w-5 h-5',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  const textSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  if (tier === 'vip') {
    return (
      <>
        {styles}
        <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 px-3 py-1 rounded-full shadow-lg shadow-yellow-500/50 animate-pulse relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-300/30 to-transparent animate-shimmer"></div>
          <Crown className={`${sizes[size]} text-white fill-white relative z-10 drop-shadow-lg`} />
          {showLabel && <span className={`${textSizes[size]} font-black text-white uppercase tracking-wider relative z-10 drop-shadow-md`}>VIP</span>}
          <Sparkles className={`${sizes[size]} text-yellow-200 relative z-10 animate-spin-slow`} />
        </div>
      </>
    );
  }

  if (tier === 'vip_plus') {
    return (
      <>
        {styles}
        <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-red-600 via-orange-500 to-red-600 px-3 py-1 rounded-full shadow-lg shadow-red-500/50 relative overflow-hidden group animate-pulse">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-orange-300/40 to-transparent animate-shimmer"></div>
          <Zap className={`${sizes[size]} text-white fill-white relative z-10 animate-pulse drop-shadow-lg`} />
          {showLabel && <span className={`${textSizes[size]} font-black text-white uppercase tracking-wider relative z-10 drop-shadow-md`}>VIP+</span>}
          <Crown className={`${sizes[size]} text-yellow-300 fill-yellow-300 relative z-10 animate-bounce-slow drop-shadow-lg`} />
        </div>
      </>
    );
  }

  return null;
}

const VIPBadgeStyles = () => (
  <style>{`
    @keyframes shimmer {
      0% {
        transform: translateX(-100%);
      }
      100% {
        transform: translateX(100%);
      }
    }
    @keyframes spin-slow {
      from {
        transform: rotate(0deg);
      }
      to {
        transform: rotate(360deg);
      }
    }
    @keyframes bounce-slow {
      0%, 100% {
        transform: translateY(0);
      }
      50% {
        transform: translateY(-3px);
      }
    }
    .animate-shimmer {
      animation: shimmer 3s infinite;
    }
    .animate-spin-slow {
      animation: spin-slow 4s linear infinite;
    }
    .animate-bounce-slow {
      animation: bounce-slow 2s ease-in-out infinite;
    }
  `}</style>
);

export function VIPLimitsDisplay({ profile }: { profile: any }) {
  if (profile.vip_tier === 'none') return null;

  const maxPosts = profile.vip_tier === 'vip' ? 20 : 45;
  const remaining = maxPosts - profile.daily_posts_count;
  const percentage = (profile.daily_posts_count / maxPosts) * 100;

  const getTimeUntilReset = () => {
    if (!profile.posts_reset_at) return '24 horas';

    const now = new Date();
    const reset = new Date(profile.posts_reset_at);
    const diff = reset.getTime() - now.getTime();

    if (diff < 0) return 'Pronto';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  return (
    <div className="bg-gradient-to-br from-zinc-900 to-zinc-800 border border-yellow-600/30 rounded-xl p-4 shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <VIPBadge tier={profile.vip_tier} size="sm" />
          <span className="text-white font-bold">Publicaciones Diarias</span>
        </div>
        <span className="text-yellow-500 font-bold">{remaining}/{maxPosts}</span>
      </div>

      <div className="relative w-full h-2 bg-zinc-700 rounded-full overflow-hidden mb-2">
        <div
          className={`absolute left-0 top-0 h-full rounded-full transition-all duration-500 ${
            percentage >= 90 ? 'bg-gradient-to-r from-red-600 to-red-500' :
            percentage >= 70 ? 'bg-gradient-to-r from-yellow-600 to-yellow-500' :
            'bg-gradient-to-r from-green-600 to-green-500'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {remaining === 0 && (
        <div className="flex items-center gap-2 text-red-400 text-sm">
          <Zap className="w-4 h-4" />
          <span>Reinicio en: {getTimeUntilReset()}</span>
        </div>
      )}

      {profile.vip_expires_at && (
        <div className="mt-3 pt-3 border-t border-zinc-700">
          <p className="text-xs text-gray-400">
            VIP expira: {new Date(profile.vip_expires_at).toLocaleDateString('es-ES', {
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            })}
          </p>
        </div>
      )}
    </div>
  );
}
