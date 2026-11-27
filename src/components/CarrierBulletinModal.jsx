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

  // Escape key accessibility
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const { gemini } = corridor;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(gemini.carrierMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSend = () => {
    if (sending) return;
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setSentNow(true);
      onConfirmSend();
    }, 500);
  };

  const renderLine = (line, idx) => {
    const parts = line.split(/(\*[^*]+\*)/g);
    return (
      <span key={idx} className="block min-h-[0.9rem]">
        {parts.map((part, i) =>
          part.startsWith('*') && part.endsWith('*') ? (
            <strong key={i} className="font-bold text-slate-950">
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
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4 animate-fade-slide"
      role="dialog"
      aria-modal="true"
      aria-labelledby="carrier-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3
                id="carrier-modal-title"
                className="text-sm font-bold text-slate-900 leading-tight"
              >
                Mensagem Pronta para Transportadora / Motoristas
              </h3>
              <p className="text-xs text-slate-600">
                Texto simples gerado pela IA (Pressione Esc para fechar)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Fechar janela"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-3 bg-[#EFEAE2]">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 shadow-2xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-800 shrink-0">
                <Truck className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {gemini.carrierName}
                </p>
                <p className="text-[11px] text-emerald-800 truncate">
                  {corridor.corridorName} • Grupo Operacional
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-800 cursor-pointer shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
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
            <div className="max-w-[95%] rounded-2xl rounded-tr-xs bg-[#D9FDD3] border border-emerald-300 px-4 py-3 text-[13px] text-slate-900 leading-relaxed shadow-xs">
              <div className="space-y-0.5">
                {gemini.carrierMessage.split('\n').map(renderLine)}
              </div>
              <div className="mt-2 flex items-center justify-end gap-1 text-[10px] font-mono text-slate-600">
                <span>Agora</span>
                <CheckCheck
                  className={`w-3.5 h-3.5 ${
                    sentNow ? 'text-sky-700' : 'text-slate-500'
                  }`}
                />
              </div>
            </div>
          </div>

          {sentNow && (
            <div
              role="status"
              className="rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 flex items-center justify-between gap-2 animate-fade-slide"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Aviso enviado com sucesso para os motoristas!</span>
              </div>
              <span className="text-[10px] font-mono font-bold text-emerald-800">
                ENTREGUE ✓✓
              </span>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
          >
            Fechar
          </button>
          <button
            type="button"
            onClick={handleSend}
            disabled={sending}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
          >
            <Send className="w-3.5 h-3.5" />
            {sending
              ? 'Enviando...'
              : sentNow
              ? 'Reenviar no WhatsApp'
              : 'Enviar no WhatsApp'}
          </button>
        </div>
      </div>
    </div>
  );
}
