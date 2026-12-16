import { useState, type FormEvent } from 'react';
import { ArrowRight, Monitor, QrCode, Wifi } from 'lucide-react';
import { playerLink } from '../wifiLink';

export function WifiPage() {
  const [address, setAddress] = useState('');
  const [invalid, setInvalid] = useState(false);
  const join = (event: FormEvent) => {
    event.preventDefault();
    const destination = playerLink(address);
    if (!destination) {
      setInvalid(true);
      return;
    }
    window.location.assign(destination);
  };

  return (
    <main className="min-h-screen grid place-items-center bg-[radial-gradient(ellipse_at_top,#0d3640,#020617_70%)] px-4 py-6 font-sans">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-slate-900 shadow-2xl">
        <header className="relative isolate overflow-hidden bg-gradient-to-br from-emerald-900 to-teal-950 px-6 py-6 sm:px-8">
          <svg aria-hidden="true" viewBox="0 0 240 180" className="absolute -right-14 -top-3 -z-10 w-64 -rotate-12 text-emerald-200/20" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 6h228v168H6zM120 6v168M6 42h36v96H6M234 42h-36v96h36M6 68h15v44H6M234 68h-15v44h15" />
            <circle cx="120" cy="90" r="27" />
            <circle cx="120" cy="90" r="3" fill="currentColor" />
          </svg>
          <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-emerald-200">
            <Wifi size={16} /> WI-FI NỘI BỘ
          </div>
          <h1 className="mt-3 text-3xl font-black text-white">Family Quest</h1>
          <p className="mt-1 text-sm font-medium text-teal-100">Sút phạt đền · MLN131</p>
        </header>
        <div className="divide-y divide-white/10 px-6 sm:px-8">
          <section className="py-5">
            <h2 className="flex items-center gap-2 font-bold"><Monitor className="text-emerald-300" size={19} /> Chủ phòng</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Trên laptop, chạy <strong className="text-white">START_BACKEND.bat</strong> rồi mở phòng để hiện mã QR và bảng xếp hạng.
            </p>
            <a href="http://127.0.0.1:3001/host" rel="noreferrer"
              className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-3 py-3 text-sm font-extrabold text-slate-950 hover:bg-emerald-300">
              Mở phòng trên máy này <ArrowRight size={18} />
            </a>
          </section>
          <section className="py-5">
            <h2 className="flex items-center gap-2 font-bold"><QrCode className="text-sky-300" size={19} /> Người chơi</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Kết nối cùng Wi-Fi với laptop. Dùng camera quét mã QR hoặc nhập địa chỉ dưới mã.
            </p>
            <form onSubmit={join} className="mt-4">
              <div className="flex gap-2">
                <input aria-label="Địa chỉ Wi-Fi của máy chủ" aria-invalid={invalid}
                  value={address} onChange={e => { setAddress(e.target.value); setInvalid(false); }}
                  placeholder="VD: 192.168.1.10" autoComplete="off" spellCheck={false}
                  className="min-w-0 flex-1 rounded-xl border border-white/15 bg-slate-950 px-3 py-3 text-base text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none" />
                <button className="shrink-0 rounded-xl bg-sky-300 px-4 text-sm font-extrabold text-slate-950 hover:bg-sky-200">Vào sân</button>
              </div>
              {invalid && <p role="alert" className="mt-2 text-sm text-rose-300">Nhập IP nội bộ của laptop hoặc dán nguyên liên kết dưới mã QR.</p>}
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
