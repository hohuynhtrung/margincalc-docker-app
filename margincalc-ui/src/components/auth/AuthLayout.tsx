import type { ReactNode } from "react";
import { BarChart3, Calculator, ShieldCheck } from "lucide-react";

const features = [
  {
    icon: Calculator,
    text: "Giá hòa vốn và giá niêm yết gợi ý theo từng kịch bản",
  },
  { icon: BarChart3, text: "Lãi ròng từng SKU: gốc, flash sale, voucher" },
  {
    icon: ShieldCheck,
    text: "Dữ liệu SKU và cấu hình phí riêng cho mỗi tài khoản",
  },
];

interface Props {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

export default function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: Props) {
  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 flex-col justify-between bg-brand-500 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent-500 text-xl font-bold shadow-sm">
            M
          </div>
          <div>
            <p className="text-xl font-bold leading-tight">MarginCalc</p>
            <p className="text-sm text-white/90">Kiểm soát biên lợi nhuận</p>
          </div>
        </div>

        <div>
          <h2 className="text-3xl font-bold leading-snug">
            Biết chính xác mỗi đơn
            <br />
            TikTok Shop, Shopee lãi hay lỗ
          </h2>
          <ul className="mt-8 space-y-4">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-white">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/20">
                  <Icon className="h-5 w-5" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-white/80">
          Phí sàn trong ứng dụng là giá trị mẫu, hãy cập nhật theo biểu phí hiện
          hành.
        </p>
      </div>

      <div className="flex flex-1 items-center justify-center bg-white p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-500 text-lg font-bold text-white">
              M
            </div>
            <p className="text-lg font-bold text-brand-800">MarginCalc</p>
          </div>

          <h1 className="text-2xl font-bold text-brand-800">{title}</h1>
          <p className="mt-1 mb-6 text-sm text-slate-600">{subtitle}</p>
          {children}
          <p className="mt-6 text-center text-sm text-slate-600">{footer}</p>
        </div>
      </div>
    </div>
  );
}
