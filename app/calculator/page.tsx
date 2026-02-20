'use client';

import { useMemo, useState } from 'react';
import servicesData from '@/data/services.json';
import type { ServiceGroup, ServiceItem } from '@/lib/types';
import { useQuoteStore } from '@/store/quote-store';
import { currency } from '@/lib/utils';
import { getDiscountRate, getTier, smartSuggestions } from '@/lib/pricing';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import jsPDF from 'jspdf';
import QRCode from 'qrcode';

const groups = servicesData as ServiceGroup[];
const allServices = groups.flatMap((group) => group.items);

const schema = z.object({
  name: z.string().min(2, 'الاسم مطلوب'),
  company: z.string().min(2, 'اسم الشركة مطلوب'),
  phone: z.string().min(8, 'رقم هاتف صحيح مطلوب'),
  email: z.string().email('بريد إلكتروني غير صحيح'),
  notes: z.string().optional()
});

type FormValues = z.infer<typeof schema>;

const readinessQuestions = [
  'هل لديك هوية بصرية واضحة؟',
  'هل لديك خطة محتوى شهرية؟',
  'هل تدير حملات إعلانية حاليًا؟'
];

export default function CalculatorPage() {
  const store = useQuoteStore();
  const [readiness, setReadiness] = useState([false, false, false]);
  const [adminMode, setAdminMode] = useState(false);
  const [priceFactor, setPriceFactor] = useState(1);
  const [pdfDone, setPdfDone] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: store.client
  });

  const selected = useMemo(() => allServices.filter((item) => store.selectedServices.includes(item.id)), [store.selectedServices]);
  const subtotal = selected.reduce((acc, item) => acc + item.price * priceFactor, 0);
  const discountRate = getDiscountRate(subtotal);
  const discount = subtotal * discountRate;
  const afterDiscount = subtotal - discount;
  const tax = store.includeTax ? afterDiscount * 0.15 : 0;
  const total = afterDiscount + tax;
  const duration = selected.reduce((acc, item) => acc + item.duration, 0);
  const tier = getTier(total);
  const suggestions = smartSuggestions(store.selectedServices);
  const readinessScore = Math.round((readiness.filter(Boolean).length / readiness.length) * 100);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const shareable = typeof window !== 'undefined'
    ? `${window.location.origin}/calculator?quote=${encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(store.selectedServices)))))}`
    : '';

  const onSubmit = async (data: FormValues) => {
    store.setClient(data);
    const quoteNo = `Q-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}`;
    const doc = new jsPDF();
    const qrData = await QRCode.toDataURL(shareable || 'https://example.com');

    doc.setFontSize(18);
    doc.text('Marketing Smart Quote', 20, 20);
    doc.setFontSize(12);
    doc.text(`Quote: ${quoteNo}`, 20, 30);
    doc.text(`Date: ${new Date().toLocaleDateString('ar-SA')}`, 20, 38);
    doc.text(`Client: ${data.name} - ${data.company}`, 20, 46);
    doc.text(`Phone: ${data.phone} | Email: ${data.email}`, 20, 54);

    let y = 70;
    selected.forEach((item: ServiceItem) => {
      doc.text(`${item.name} - ${item.price} SAR`, 20, y);
      y += 8;
    });

    doc.text(`Subtotal: ${subtotal.toFixed(0)} SAR`, 20, y + 4);
    doc.text(`Discount: ${discount.toFixed(0)} SAR`, 20, y + 12);
    doc.text(`Tax: ${tax.toFixed(0)} SAR`, 20, y + 20);
    doc.text(`Total: ${total.toFixed(0)} SAR`, 20, y + 28);
    doc.text(`Duration: ${duration} days`, 20, y + 36);
    doc.text(`Valid Until: ${expiresAt.toLocaleDateString('ar-SA')}`, 20, y + 44);
    doc.text('شكراً لثقتكم - فريقنا جاهز للانطلاق معكم.', 20, y + 58);
    doc.addImage(qrData, 'PNG', 150, 20, 40, 40);

    doc.save(`${quoteNo}.pdf`);
    setPdfDone(true);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-bold">حاسبة الباقات الذكية</h1>
      <p className="mt-2 text-muted">اختر خدماتك، راجع النتائج المباشرة، ثم حمّل عرض سعر PDF احترافي.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="space-y-5">
          {groups.map((group) => (
            <Card key={group.id}>
              <h2 className="mb-4 text-xl font-semibold text-gold">{group.title}</h2>
              <div className="grid gap-3">
                {group.items.map((item) => {
                  const checked = store.selectedServices.includes(item.id);
                  return (
                    <label key={item.id} className="flex items-center justify-between rounded-xl border border-gold/20 p-3">
                      <div>
                        <p>{item.name}</p>
                        <p className="text-sm text-muted">{currency(item.price * priceFactor)} • {item.duration} أيام</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <input type="checkbox" checked={checked} onChange={() => store.addOrRemoveService(item.id)} />
                        <button type="button" className="text-xs text-muted underline" onClick={() => store.toggleCompare(item.id)}>مقارنة</button>
                      </div>
                    </label>
                  );
                })}
              </div>
            </Card>
          ))}

          <Card>
            <h3 className="font-semibold">Business Readiness Score</h3>
            <div className="mt-3 space-y-2">
              {readinessQuestions.map((q, idx) => (
                <label key={q} className="flex items-center justify-between rounded-lg border border-gold/20 px-3 py-2 text-sm">
                  {q}
                  <input
                    type="checkbox"
                    checked={readiness[idx]}
                    onChange={() => setReadiness((prev) => prev.map((v, i) => (i === idx ? !v : v)))}
                  />
                </label>
              ))}
            </div>
            <p className="mt-3 text-gold">جاهزية المشروع: {readinessScore}%</p>
          </Card>

          <Card>
            <h3 className="font-semibold">بيانات العميل</h3>
            <form className="mt-4 grid gap-3" onSubmit={handleSubmit(onSubmit)}>
              <input className="rounded-lg bg-black/20 p-2" placeholder="الاسم" {...register('name')} />
              {errors.name && <p className="text-sm text-red-400">{errors.name.message}</p>}
              <input className="rounded-lg bg-black/20 p-2" placeholder="اسم الشركة" {...register('company')} />
              {errors.company && <p className="text-sm text-red-400">{errors.company.message}</p>}
              <input className="rounded-lg bg-black/20 p-2" placeholder="رقم الهاتف" {...register('phone')} />
              {errors.phone && <p className="text-sm text-red-400">{errors.phone.message}</p>}
              <input className="rounded-lg bg-black/20 p-2" placeholder="البريد الإلكتروني" {...register('email')} />
              {errors.email && <p className="text-sm text-red-400">{errors.email.message}</p>}
              <textarea className="rounded-lg bg-black/20 p-2" placeholder="ملاحظات" {...register('notes')} />
              <div className="flex flex-wrap gap-2">
                <Button type="submit">تحميل عرض السعر PDF</Button>
                <Button type="button" variant="outline" onClick={() => store.reset()}>إعادة تعيين</Button>
                <Button type="button" variant="outline" onClick={() => alert('سيتم توجيهك للاستشارة قريبًا')}>طلب استشارة</Button>
              </div>
            </form>
            {pdfDone && <p className="mt-3 text-sm text-green-400">تم إنشاء ملف PDF بنجاح.</p>}
          </Card>
        </section>

        <aside className="sticky top-4 h-fit space-y-4">
          <Card>
            <h3 className="font-semibold">ملخص العرض</h3>
            <p className="mt-2 text-sm text-muted">عدد الخدمات: {selected.length}</p>
            <p className="text-sm">الخصم: {discountRate * 100}%</p>
            <p className="text-sm">مستوى الباقة: <span className="text-gold">{tier}</span></p>
            <p className="mt-2 text-2xl font-bold">{currency(total)}</p>
            <label className="mt-3 flex items-center justify-between text-sm">
              إضافة ضريبة 15%
              <input type="checkbox" checked={store.includeTax} onChange={(e) => store.setIncludeTax(e.target.checked)} />
            </label>
            <p className="mt-2 text-sm text-muted">مدة التنفيذ المتوقعة: {duration} يوم</p>
            <p className="text-sm text-muted">صالح حتى: {expiresAt.toLocaleDateString('ar-SA')}</p>
          </Card>

          <Card>
            <h3 className="font-semibold">اقتراحات ذكية</h3>
            {suggestions.length ? (
              <ul className="mt-2 list-disc space-y-1 pr-5 text-sm text-muted">
                {suggestions.map((s) => <li key={s}>{s}</li>)}
              </ul>
            ) : <p className="mt-2 text-sm text-muted">اختياراتك متوازنة حاليًا.</p>}
          </Card>

          <Card>
            <h3 className="font-semibold">مقارنة باقتين</h3>
            <p className="mt-2 text-sm text-muted">{store.comparePlan.map((id) => allServices.find((s) => s.id === id)?.name).filter(Boolean).join(' vs ') || 'اختر خدمتين للمقارنة.'}</p>
          </Card>

          <Card>
            <button className="text-sm underline" onClick={() => navigator.clipboard.writeText(shareable)}>نسخ رابط العرض</button>
            <p className="mt-2 text-xs text-muted break-all">{shareable}</p>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Admin Mode</h3>
              <input type="checkbox" checked={adminMode} onChange={(e) => setAdminMode(e.target.checked)} />
            </div>
            {adminMode && (
              <label className="mt-3 block text-sm">
                معامل الأسعار
                <input
                  className="mt-1 w-full rounded-lg bg-black/20 p-2"
                  type="number"
                  min={0.5}
                  max={2}
                  step={0.1}
                  value={priceFactor}
                  onChange={(e) => setPriceFactor(Number(e.target.value) || 1)}
                />
              </label>
            )}
          </Card>
        </aside>
      </div>
    </main>
  );
}
