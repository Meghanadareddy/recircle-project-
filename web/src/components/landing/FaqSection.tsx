import React from 'react';
import { BackgroundProvider } from '../backgrounds/BackgroundProvider';
import { HelpCircleIcon } from 'hugeicons-react';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '../ui/accordion';

export const FaqSection: React.FC = () => {
  const faqs = [
    {
      id: 'faq-1',
      q: 'How does waste listing creation work on ReCircle?',
      a: 'Simply snap photos of your recyclable waste (plastic, paper, metal, glass, or e-waste), enter the estimated weight in kg, and set your pickup location pin. Partner factories review and accept your listing for dispatch.',
    },
    {
      id: 'faq-2',
      q: 'How are reward points and wallet payouts calculated?',
      a: 'Rewards are calculated based on algorithmic market rates per kg for each waste category. Once the factory weighs in the recyclables, reward points are credited instantly to your digital wallet.',
    },
    {
      id: 'faq-3',
      q: 'Are all recycling factories verified on ReCircle?',
      a: 'Yes. Every partner processing factory on ReCircle undergoes mandatory environmental license auditing and verification before receiving pickup dispatches.',
    },
    {
      id: 'faq-4',
      q: 'Can I track the pickup driver in real-time?',
      a: 'Absolutely! As soon as a factory assigns a driver, a live WebSocket GPS tracking stream becomes available on your pickup requests dashboard.',
    },
    {
      id: 'faq-5',
      q: 'How do I register as a partner recycling factory?',
      a: 'Select "Factory" during account registration. Once your business licenses are uploaded, our compliance team completes verification within 24 hours.',
    },
  ];

  return (
    <BackgroundProvider variant="boxes" id="faq">
      <section className="py-24 px-6 max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <div className="p-3 rounded-sm bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400 w-fit mx-auto">
            <HelpCircleIcon size={24} />
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-zinc-900 dark:text-white tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Everything you need to know about ReCircle waste pickup & rewards</p>
        </div>

        {/* Official Shadcn UI Accordion Component */}
        <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-sm shadow-md overflow-hidden">
          <Accordion defaultValue={[faqs[0].id]}>
            {faqs.map((faq) => (
              <AccordionItem key={faq.id} value={faq.id} className="border-b border-zinc-200 dark:border-zinc-800 px-4 py-2">
                <AccordionTrigger className="text-sm font-bold text-zinc-900 dark:text-white hover:no-underline py-3">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed pb-4">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </BackgroundProvider>
  );
};
