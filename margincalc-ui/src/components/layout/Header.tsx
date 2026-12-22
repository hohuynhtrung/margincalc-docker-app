import BackendStatus from "../common/BackendStatus";

export default function Header() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-brand-100 bg-white px-6">
      <h1 className="text-base font-semibold text-brand-800 md:text-lg">
        Bảng tính giá vốn &amp; kiểm soát biên lợi nhuận
      </h1>
      <BackendStatus />
    </header>
  );
}
