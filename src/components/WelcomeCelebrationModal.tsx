import React from 'react';
import { Gift, Heart, Home, Sparkles } from 'lucide-react';

interface WelcomeCelebrationModalProps {
  cityName: string;
  hostName: string;
  partnerName: string;
  onClaim: () => void;
}

export const WelcomeCelebrationModal: React.FC<WelcomeCelebrationModalProps> = ({
  cityName,
  hostName,
  partnerName,
  onClaim
}) => {
  return (
    <div className="modal-backdrop">
      <div className="modal-card" style={{ maxWidth: 460, textAlign: 'center', border: '3px solid #fda4af' }}>
        <div
          style={{
            background: 'linear-gradient(135deg, #f43f5e, #fb923c)',
            color: '#ffffff',
            padding: '26px 20px 22px',
            position: 'relative'
          }}
        >
          <div style={{ fontSize: 44, marginBottom: 6 }}>🎉🏡💖</div>
          <h2 className="font-display" style={{ margin: 0, fontSize: 26 }}>
            Welcome Home, {hostName} & {partnerName}!
          </h2>
          <p style={{ margin: '8px 0 0', fontSize: 13, opacity: 0.95 }}>
            Your two hearts just united in <strong>{cityName}</strong>. Here is your Couple Welcome Celebration!
          </p>
        </div>

        <div className="modal-body" style={{ alignItems: 'center' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, width: '100%' }}>
            <div className="card-box" style={{ background: '#fff1f2', borderColor: '#fecdd3' }}>
              <Home size={20} color="#e11d48" />
              <div style={{ fontWeight: 800, fontSize: 13, marginTop: 4 }}>Couple's Dream Villa</div>
              <div style={{ fontSize: 11, color: '#64748b' }}>Premium Gifted Starter Home</div>
            </div>
            <div className="card-box" style={{ background: '#ecfdf5', borderColor: '#a7f3d0' }}>
              <Gift size={20} color="#059669" />
              <div style={{ fontWeight: 800, fontSize: 13, marginTop: 4 }}>+$3,500 Cash</div>
              <div style={{ fontSize: 11, color: '#64748b' }}>Bonus Construction Capital</div>
            </div>
            <div className="card-box" style={{ background: '#f0f9ff', borderColor: '#bae6fd' }}>
              <Sparkles size={20} color="#0284c7" />
              <div style={{ fontWeight: 800, fontSize: 13, marginTop: 4 }}>+45 Diamonds</div>
              <div style={{ fontSize: 11, color: '#64748b' }}>Exclusive Decor & Gems</div>
            </div>
            <div className="card-box" style={{ background: '#fefce8', borderColor: '#fde047' }}>
              <Heart size={20} color="#ca8a04" />
              <div style={{ fontWeight: 800, fontSize: 13, marginTop: 4 }}>Blossom Lane</div>
              <div style={{ fontSize: 11, color: '#64748b' }}>First Neighbourhood Unlocked</div>
            </div>
          </div>

          <p style={{ fontSize: 13, color: '#475569', margin: '4px 0' }}>
            Build apartments, welcome tenants, go on cafe dates, and grow Blossom Lane into a glittering metropolis together!
          </p>

          <button className="btn btn-rose" style={{ width: '100%', padding: '13px 16px', fontSize: 15 }} onClick={onClaim}>
            Start Our Metropolitan Life Together ✨
          </button>
        </div>
      </div>
    </div>
  );
};
