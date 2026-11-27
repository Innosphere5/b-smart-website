"use client";

import { useState } from "react";
import {
  HelpCircle,
  ChevronDown,
  Phone,
  Clock,
  Truck,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";

const FAQ_CATEGORIES = [
  "All",
  "Store & Schools",
  "Orders & Delivery",
  "Sizing & Returns",
];

const FAQ_ITEMS = [
  {
    id: "best-seller",
    category: "Store & Schools",
    question: "Who is the best uniform seller at Bathinda?",
    answer:
      "B'Smart Dresses is recognized as the best uniform seller at Bathinda, located at #MCB-Z304654, Dr. Mela Ram Hospital Road, Amrik Singh Road, Bathinda (PB) 151001. We stock verified premium school uniforms for DPS, St. Xavier, St. Joseph, Silver Oaks, DAV, and other leading Punjab schools with fast doorstep delivery.",
  },
  {
    id: "school-dress-shop",
    category: "Store & Schools",
    question: "Which is the best school dress shop in Bathinda?",
    answer:
      "B'Smart Dresses is Bathinda's trusted school dress shop offering a complete selection of school dresses — including shirts, trousers, skirts, blazers, sweaters, tracksuits, ties, and belts — crafted from durable, breathable fabrics tailored to each school's exact dress code.",
  },
  {
    id: "schools-covered",
    category: "Store & Schools",
    question: "Which schools in Bathinda does B'Smart Dresses provide uniforms for?",
    answer:
      "We supply complete uniforms for Delhi Public School (DPS) Bathinda, St. Xavier School, St. Joseph School, Silver Oaks School, Silver Oaks Global, DAV Public School, St. Paul's School, Xavier World, St. Kabir, and other regional schools. You can filter directly by your school and class from our catalog.",
  },
  {
    id: "buy-online",
    category: "Orders & Delivery",
    question: "Where can I buy the best uniform dresses online in Bathinda?",
    answer:
      "You can order school uniforms directly online at bsmartdresses.com. Simply select your school, class, and garment size, add items to your cart, and complete checkout for convenient doorstep delivery across Bathinda, Punjab.",
  },
  {
    id: "delivery-charges",
    category: "Orders & Delivery",
    question: "What are the delivery charges and minimum order value?",
    answer:
      "Home delivery across Bathinda is always FREE on every eligible order. The minimum order value for online checkout is ₹500, with fast dispatch and real-time order status updates available in your My Orders dashboard.",
  },
  {
    id: "sizing-guide",
    category: "Sizing & Returns",
    question: "How do I pick the right uniform size and class fit?",
    answer:
      "Each product page lets you filter by class group and choose exact garment sizes with live size-wise stock availability and transparent pricing. If you need sizing help before ordering, call our store helpline at 9888388170 and our staff will guide you.",
  },
  {
    id: "return-exchange",
    category: "Sizing & Returns",
    question: "What is your return and exchange policy for uniforms?",
    answer:
      "Returns or exchanges can be completed within 7 days of purchase at our physical store on Amrik Singh Road, Bathinda. Please bring the original receipt/invoice and ensure garments are unworn, unwashed, and have all original tags intact.",
  },
  {
    id: "timings-contact",
    category: "Store & Schools",
    question: "What are the store timings and phone number of B'Smart Dresses Bathinda?",
    answer:
      "Our physical store is open Monday through Saturday from 10:00 AM to 8:00 PM. You can reach our store helpline directly at +91 9888388170 for immediate assistance with sizing, school lists, or active orders.",
  },
];

export default function FaqSection() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [openId, setOpenId] = useState(FAQ_ITEMS[0].id);

  const visibleFaqs =
    activeCategory === "All"
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === activeCategory);

  const handleToggle = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-section-heading"
      className="w-full border-t-2 border-[#FCD34D]/60 bg-[#FEF8E7] py-10 sm:py-16"
    >
      <div className="mx-auto max-w-5xl px-3 sm:px-6 md:px-10">
        {/* Section Header */}
        <ScrollReveal direction="up" delay={40}>
          <div className="text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF08A] px-3.5 py-1 text-xs font-black text-[#7F1D1D] border border-[#FCD34D] shadow-xs mb-3">
              <HelpCircle size={14} className="text-[#9F1239]" />
              Parent &amp; Student Support
            </div>
            <h2
              id="faq-section-heading"
              className="text-2xl sm:text-3xl md:text-4xl font-black text-[#7F1D1D] tracking-tight"
            >
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-xs sm:text-sm font-semibold text-gray-600 max-w-xl mx-auto">
              Quick answers about school uniform availability, sizing, free Bathinda doorstep delivery, and store exchanges.
            </p>
          </div>
        </ScrollReveal>

        {/* Category Filter Tabs */}
        <ScrollReveal direction="up" delay={80}>
          <div
            role="tablist"
            aria-label="FAQ categories"
            className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-2"
          >
            {FAQ_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveCategory(category);
                    const nextList =
                      category === "All"
                        ? FAQ_ITEMS
                        : FAQ_ITEMS.filter((item) => item.category === category);
                    if (nextList.length > 0 && !nextList.some((item) => item.id === openId)) {
                      setOpenId(nextList[0].id);
                    }
                  }}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-black transition-all duration-200 active:scale-95 cursor-pointer ${
                    isActive
                      ? "bg-[#9F1239] text-white shadow-md border-2 border-[#7F1D1D]"
                      : "bg-white text-gray-700 hover:bg-[#FEF08A] border border-[#FCD34D]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Accordion List */}
        <div className="mt-6 sm:mt-8 space-y-3 sm:space-y-4">
          {visibleFaqs.map((item, idx) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-button-${item.id}`;

            return (
              <ScrollReveal key={item.id} direction="up" delay={(idx % 4) * 50}>
                <div
                  className={`overflow-hidden rounded-2xl border-2 bg-white transition-all duration-200 ${
                    isOpen
                      ? "border-[#9F1239] shadow-lg"
                      : "border-[#FCD34D] shadow-sm hover:border-[#9F1239]/50"
                  }`}
                >
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => handleToggle(item.id)}
                    className={`flex w-full items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4 text-left transition-colors cursor-pointer ${
                      isOpen ? "bg-[#FFFDF0]" : "bg-white hover:bg-[#FFFDF0]/70"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black border transition-colors ${
                          isOpen
                            ? "bg-[#9F1239] text-[#FACC15] border-[#7F1D1D]"
                            : "bg-[#FEF08A] text-[#7F1D1D] border-[#FCD34D]"
                        }`}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#9F1239]">
                          {item.category}
                        </span>
                        <span className="block text-sm sm:text-base font-black text-[#450A0A] leading-snug">
                          {item.question}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-all duration-200 ${
                        isOpen
                          ? "bg-[#9F1239] text-white border-[#7F1D1D] rotate-180"
                          : "bg-[#FEF8E7] text-[#7F1D1D] border-[#FCD34D]"
                      }`}
                    >
                      <ChevronDown size={17} />
                    </span>
                  </button>

                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="border-t border-[#FCD34D]/60 bg-white px-4 py-3.5 sm:px-6 sm:py-4 pl-14 sm:pl-[4.25rem]"
                    >
                      <p className="text-xs sm:text-sm font-semibold text-gray-700 leading-relaxed">
                        {item.answer}
                      </p>
                    </div>
                  )}
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Bottom Store Helpline Strip */}
        <ScrollReveal direction="up" delay={120}>
          <div className="mt-8 sm:mt-10 rounded-2xl sm:rounded-3xl border-2 border-[#FACC15] bg-[#881337] p-5 sm:p-7 text-white shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#7F1D1D] px-2.5 py-0.5 text-[10px] sm:text-xs font-black text-[#FACC15] border border-[#FACC15]/40">
                  <Sparkles size={12} /> Need Direct Assistance?
                </div>
                <h3 className="text-base sm:text-xl font-black text-white">
                  Still have questions about school dress codes or sizes?
                </h3>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] sm:text-xs font-semibold text-yellow-100/90">
                  <span className="inline-flex items-center gap-1">
                    <Clock size={13} className="text-[#FACC15]" /> Mon – Sat, 10:00 AM – 8:00 PM
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Truck size={13} className="text-[#FACC15]" /> Free Bathinda Delivery (Min. ₹500)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <RotateCcw size={13} className="text-[#FACC15]" /> 7-Day Store Exchange
                  </span>
                </div>
              </div>

              <a
                href="tel:9888388170"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] px-5 py-3 text-xs sm:text-sm font-black text-[#450A0A] shadow-md transition-all active:scale-95 shrink-0"
              >
                <Phone size={16} />
                <span>Call Helpline: 9888388170</span>
              </a>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
