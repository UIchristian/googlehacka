import { useState, useEffect } from 'react';
import {
  X,
  Send,
  Copy,
  Check,
  CheckCheck,
  Sparkles,
  Truck,
  ShieldCheck,
} from 'lucide-react';

export default function CarrierBulletinModal({
  isOpen,
  onClose,
  corridor,
  alreadySent,
  onConfirmSend,
}) {
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentNow, setSentNow] = useState(alreadySent);

  useEffect(() => {
    setSentNow(alreadySent);
    setSending(false);
    setCopied(false);
  }, [alreadySent, corridor.code, isOpen]);

  if (!isOpen) return null;

  const { gemini } = corridor;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(gemini.carrierMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const handleSend = () => {
    if (sending) return;
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setSentNow(true);
      onConfirmSend();
    }, 550);
  };

  const renderLine = (line, idx) => {
    const parts = line.split(/(\*[^*]+\*)/g);
    return (
      <span key={idx} className="block min-h-[0.9rem]">
        {parts.map((part, i) =>
          part.startsWith('*') && part.endsWith('*') ? (
            <strong key={i} className="font-semibold text-white">
              {part.slice(1, -1)}
            </strong>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </span>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-slide"
      role="dialog"
      aria-modal="true"
      aria-label="Boletim Operacional para Transportadora e Motoristas"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#27272A] bg-[#121215] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#27272A] bg-[#18181B]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white leading-tight">
                Boletim Pronto para Transportadora / Motoristas
              </h3>
              <p className="text-[11px] font-mono text-zinc-400">
                Gerado pelo Gemini • Linguagem direta para WhatsApp/Rádio
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label="Fechar boletim"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Message Preview */}
        <div className="p-4 overflow-y-auto space-y-3 bg-[#0B141A]">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-[#1F2C34] border border-white/5 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300 shrink-0">
                <Truck className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-zinc-100 truncate">
                  {gemini.carrierName}
                </p>
                <p className="text-[10px] text-emerald-300/80 truncate">
                  {corridor.corridorName} • {corridor.code}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-lg bg-zinc-900/80 hover:bg-zinc-900 border border-white/10 px-2.5 py-1.5 text-[11px] font-mono text-zinc-200 cursor-pointer shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copiar texto
                </>
              )}
            </button>
          </div>

          <div className="flex justify-end">
            <div className="max-w-[95%] rounded-2xl rounded-tr-sm bg-[#005C4B] border border-emerald-400/20 px-4 py-3 text-[12.5px] text-zinc-100 leading-relaxed shadow-md">
              <div className="space-y-0.5">
                {gemini.carrierMessage.split('\n').map(renderLine)}
              </div>
              <div className="mt-2 flex items-center justify-end gap-1 text-[10px] font-mono text-emerald-200/80">
                <span>Agora</span>
                <CheckCheck
                  className={`w-3.5 h-3.5 ${
                    sentNow ? 'text-sky-300' : 'text-emerald-200/60'
                  }`}
                />
              </div>
            </div>
          </div>

          {sentNow && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2.5 flex items-center justify-between gap-2 animate-fade-slide">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-200">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Boletim disparado com sucesso para a transportadora!</span>
              </div>
              <span className="text-[10px] font-mono text-emerald-300">
                ENVIADO ✓✓
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-[#27272A] bg-[#18181B] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#27272A] bg-[#111114] hover:bg-zinc-800 text-xs font-semibold text-zinc-300 cursor-pointer"
          >
            Fechar
          </button>
          <button
            type="button"
            onClick={handleSend}
            disabled={sending}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold transition-all cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            {sending
              ? 'Enviando...'
              : sentNow
              ? 'Reenviar via WhatsApp API'
              : 'Enviar via WhatsApp API'}
          </button>
        </div>
      </div>
    </div>
  );
}
