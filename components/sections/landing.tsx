'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';

export function Landing() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <motion.section initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <p className="text-gold">Transform Your Brand Digitally</p>
        <h1 className="mt-4 text-4xl font-bold leading-tight md:text-6xl">منصة ذكية لحساب الباقات التسويقية في ثوانٍ</h1>
        <p className="mx-auto mt-4 max-w-2xl text-muted">حوّل زيارات موقعك إلى مبيعات حقيقية عبر تسعير ذكي، عرض سعر PDF احترافي، وخطة جاهزة للتوسع إلى Mini SaaS.</p>
        <Link href="/calculator" className="mt-8 inline-flex rounded-xl bg-gold px-4 py-2 font-medium text-black">
          ابدأ الآن
        </Link>
      </motion.section>

      <section className="mt-12 grid gap-4 md:grid-cols-3">
        {['اختر خدماتك', 'احسب التكلفة فورًا', 'حمّل عرض السعر PDF'].map((title) => (
          <Card key={title}>
            <h3 className="text-xl font-semibold">{title}</h3>
            <p className="mt-2 text-sm text-muted">تجربة تفاعلية مبنية على أفضل ممارسات التسويق النفسي واتخاذ القرار.</p>
          </Card>
        ))}
      </section>

      <section className="mt-12 grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="text-2xl font-semibold">لماذا نحن؟</h2>
          <ul className="mt-4 list-disc space-y-2 pr-5 text-muted">
            <li>دقة في التسعير مع خصومات تلقائية ومستوى باقة نفسي.</li>
            <li>جاهزية للربط مع الدفع، CRM، والتحليلات مستقبلًا.</li>
            <li>منصة عربية 100% وسريعة الأداء وملائمة لمحركات البحث.</li>
          </ul>
        </Card>
        <Card className="flex flex-col justify-center">
          <h2 className="text-2xl font-semibold">جاهز لتنمية مبيعاتك؟</h2>
          <p className="mt-2 text-muted">ابدأ بحاسبة الباقات الذكية الآن وأنشئ عرض سعر احترافي خلال دقائق.</p>
          <Link href="/calculator" className="mt-5 inline-flex w-fit rounded-xl bg-gold px-4 py-2 font-medium text-black">
            ابدأ التجربة
          </Link>
        </Card>
      </section>
    </main>
  );
}
