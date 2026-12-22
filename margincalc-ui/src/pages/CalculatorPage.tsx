import PageHeader from "../components/common/PageHeader";

export default function CalculatorPage() {
  return (
    <>
      <PageHeader
        title="Tính giá"
        description="Giá hòa vốn, giá niêm yết gợi ý và lãi ròng theo kịch bản giá gốc, flash sale, voucher."
      />
      <div className="rounded-xl bg-white p-6 text-sm text-slate-600 shadow-sm ring-1 ring-brand-100">
        Form tính giá sẽ làm ở bước 5.
      </div>
    </>
  );
}
