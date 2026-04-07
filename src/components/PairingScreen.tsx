import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Monitor, RefreshCw } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

interface PairingScreenProps {
  onPaired: (screenId: string) => void;
}

export default function PairingScreen({ onPaired }: PairingScreenProps) {
  const [pairingCode, setPairingCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchNewCode = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/pairing/new');
      if (response.ok) {
        const data = await response.json();
        setPairingCode(data.code);
      } else {
        setError('Falha ao gerar código de pareamento');
      }
    } catch (err) {
      setError('Erro de conexão com o servidor');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNewCode();
  }, []);

  useEffect(() => {
    if (!pairingCode) return;

    const checkStatus = async () => {
      try {
        const response = await fetch(`/api/pairing/status/${pairingCode}`);
        if (response.ok) {
          const data = await response.json();
          if (data.status === 'paired') {
            onPaired(data.screenId);
          }
        } else if (response.status === 404) {
          // Code expired
          fetchNewCode();
        }
      } catch (err) {
        console.error('Error checking pairing status:', err);
      }
    };

    const interval = setInterval(checkStatus, 3000);
    return () => clearInterval(interval);
  }, [pairingCode, onPaired]);

  const pairingUrl = `${window.location.origin}/screens?pair=${pairingCode}`;

  return (
    <div className="fixed inset-0 z-[200] bg-[#081425] text-white flex flex-col items-center justify-center p-8 overflow-hidden">
      {/* Background Accents */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#ffb95f]/5 blur-[120px] rounded-full"></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-12 items-center relative z-10"
      >
        <div className="space-y-8">
          <div className="w-16 h-16 bg-[#ffb95f]/10 rounded-2xl flex items-center justify-center border border-[#ffb95f]/20">
            <Monitor className="w-8 h-8 text-[#ffb95f]" />
          </div>
          
          <div className="space-y-4">
            <h1 className="text-5xl font-black tracking-tighter leading-tight">
              Conecte sua <span className="text-[#ffb95f]">Smart TV</span>
            </h1>
            <p className="text-xl text-slate-400 leading-relaxed">
              Siga os passos ao lado para vincular esta tela ao seu painel de gerenciamento TV Corp ADEC.
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sm font-bold shrink-0">1</div>
              <p className="text-slate-300">Acesse o painel no seu computador ou celular.</p>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sm font-bold shrink-0">2</div>
              <p className="text-slate-300">Vá em <span className="text-white font-bold">Gerenciar Telas</span> e clique em <span className="text-white font-bold">Adicionar Tela</span>.</p>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sm font-bold shrink-0">3</div>
              <p className="text-slate-300">Digite o código de 6 dígitos exibido ao lado.</p>
            </div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-10 flex flex-col items-center text-center space-y-8 shadow-2xl">
          {isLoading ? (
            <div className="py-20 flex flex-col items-center gap-4">
              <RefreshCw className="w-12 h-12 text-[#ffb95f] animate-spin" />
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Gerando Código...</p>
            </div>
          ) : error ? (
            <div className="py-20 flex flex-col items-center gap-4">
              <p className="text-red-400 font-bold">{error}</p>
              <button onClick={fetchNewCode} className="px-6 py-2 bg-white/10 rounded-full text-sm font-bold">Tentar Novamente</button>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-xs">Código de Pareamento</p>
                <div className="text-7xl font-mono font-black text-[#ffb95f] tracking-widest">
                  {pairingCode}
                </div>
              </div>

              <div className="w-full h-px bg-white/10"></div>

              <div className="space-y-6">
                <div className="bg-white p-4 rounded-3xl inline-block shadow-xl">
                  <QRCodeSVG value={pairingUrl} size={180} level="H" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-white">Ou aponte sua câmera</p>
                  <p className="text-xs text-slate-500">Para pareamento instantâneo via QR Code</p>
                </div>
              </div>
            </>
          )}
        </div>
      </motion.div>

      <div className="absolute bottom-12 left-0 right-0 flex justify-center items-center gap-8 text-slate-600 text-xs font-bold uppercase tracking-[0.2em]">
        <span>TV Corp ADEC</span>
        <div className="w-1 h-1 bg-slate-800 rounded-full"></div>
        <span>Assembleia de Deus</span>
        <div className="w-1 h-1 bg-slate-800 rounded-full"></div>
        <span>v1.2.0</span>
      </div>
    </div>
  );
}
